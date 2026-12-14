import {
  cleanFileName,
  filesOf,
  fontHref,
  weightDescriptor,
  type FontChoice,
  type FontFile,
} from '@caustic-ui/tokens/theme-input';

/*
 * Loading the fonts of the theme tool in this document. The font model (the
 * library, a font the user names, an uploaded font, validation and the
 * @font-face rule of the export) is in @caustic-ui/tokens/theme-input.
 *
 * Nothing is loaded up front. A stylesheet link is added to the document only
 * for a font that is chosen (ensureFontLoaded). The library is served by the
 * Google Fonts CSS API, which rejects a request that names a weight a family
 * lacks. Every weight list in the library was checked against the API (each
 * request answers 200). A request that fails anyway is tried once more without
 * a weight axis, which loads the family's default 400, and is then reported as
 * failed so the list can say so (fontLoadState).
 *
 * A font can also come from files the user uploads. Their bytes stay in this
 * module's memory only: the theme state keeps the family name, the file names
 * and each file's weight, never the bytes. After a reload the names are still
 * there and the files are not, and the panel asks for them again.
 */

export type FontLoadState = 'idle' | 'loading' | 'ready' | 'error';

const loadStates = new Map<string, FontLoadState>();
const fontListeners = new Set<() => void>();
let fontsVersion = 0;

function notifyFonts(): void {
  fontsVersion += 1;
  for (const listener of fontListeners) listener();
}

/** For useSyncExternalStore: the version changes when a stylesheet or an uploaded file loads, fails or leaves. */
export function subscribeFonts(listener: () => void): () => void {
  fontListeners.add(listener);
  return () => {
    fontListeners.delete(listener);
  };
}

export function getFontsVersion(): number {
  return fontsVersion;
}

/** Whether the stylesheet of a choice arrived. 'idle' when the choice has none or it was never asked for. */
export function fontLoadState(choice: FontChoice): FontLoadState {
  const href = fontHref(choice);
  return href === undefined ? 'idle' : (loadStates.get(href) ?? 'idle');
}

function appendStylesheet(href: string, onLoad: () => void, onError: () => void): void {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.dataset['cxFont'] = '';
  link.addEventListener('load', onLoad, { once: true });
  link.addEventListener(
    'error',
    () => {
      link.remove();
      onError();
    },
    { once: true },
  );
  document.head.append(link);
}

/**
 * Add the stylesheet of a chosen font to the document, once. A library request
 * that fails is tried again without its weight axis. A stylesheet that still
 * does not arrive is marked failed; the preview then shows the fallbacks of the
 * font stack, which is what the same theme would do in an app.
 */
export function ensureFontLoaded(href: string | undefined): void {
  if (href === undefined || href === '' || typeof document === 'undefined' || loadStates.has(href))
    return;
  const settle = (state: FontLoadState): void => {
    loadStates.set(href, state);
    notifyFonts();
  };
  loadStates.set(href, 'loading');
  notifyFonts();
  const bare = href.includes(':wght@') ? href.replace(/:wght@[0-9;]+/, '') : undefined;
  appendStylesheet(
    href,
    () => settle('ready'),
    () => {
      if (bare === undefined) settle('error');
      else
        appendStylesheet(
          bare,
          () => settle('ready'),
          () => settle('error'),
        );
    },
  );
}

// ── Uploaded files ───────────────────────────────────────────────────────────

/** Maximum uploaded font buffers retained in memory per page load. */
const MAX_UPLOAD_BYTES = 24;

/** The bytes of the files uploaded in this page load, by file name. Never stored, never put in a link. */
const uploadBytes = new Map<string, ArrayBuffer>();
/** The faces registered with the document, by family, file, weight and style. */
const uploadFaces = new Map<string, FontFace>();
const uploadErrors = new Set<string>();

export type FontFileState = 'ready' | 'missing' | 'error';

/** 'missing' is a file the theme names but this page load has no bytes for: it was uploaded before a reload. */
export function fontFileState(name: string): FontFileState {
  if (uploadErrors.has(name)) return 'error';
  return uploadBytes.has(name) ? 'ready' : 'missing';
}

/** Release the cached bytes and faces for a removed font file if no longer referenced. */
export function releaseFontFile(name: string, stillReferenced: boolean): void {
  if (stillReferenced) return;
  uploadBytes.delete(name);
  uploadErrors.delete(name);
  for (const [key, face] of uploadFaces) {
    if (key.split('|')[1] === name) {
      if (typeof document !== 'undefined') document.fonts.delete(face);
      uploadFaces.delete(key);
    }
  }
  notifyFonts();
}

/** Keep the bytes of the chosen files. Resolves with the names kept, in order; files that are not fonts are skipped. */
export async function keepFontFiles(files: readonly File[]): Promise<readonly string[]> {
  const candidates = files
    .map((file) => ({ file, name: cleanFileName(file.name) }))
    .filter((item) => item.name !== '');
  const read = await Promise.all(
    candidates.map(async ({ file, name }) => {
      try {
        return { name, bytes: await file.arrayBuffer() };
      } catch {
        // A file that cannot be read is left out.
        return null;
      }
    }),
  );
  const kept: string[] = [];
  for (const item of read) {
    if (!item) continue;
    const { name, bytes } = item;
    // Refresh insertion order for bounded LRU eviction.
    uploadBytes.delete(name);
    uploadBytes.set(name, bytes);
    uploadErrors.delete(name);
    while (uploadBytes.size > MAX_UPLOAD_BYTES) {
      const oldest = uploadBytes.keys().next().value;
      if (oldest === undefined) break;
      uploadBytes.delete(oldest);
      uploadErrors.delete(oldest);
    }
    // A face made from older bytes of the same name is stale.
    for (const [key, face] of uploadFaces) {
      if (key.split('|')[1] === name) {
        document.fonts.delete(face);
        uploadFaces.delete(key);
      }
    }
    kept.push(name);
  }
  if (kept.length > 0) notifyFonts();
  return kept;
}

/**
 * Make the document's font faces match the uploaded fonts the theme names:
 * one FontFace per file that has bytes, under the theme's family name, and
 * none for a file, family or weight the theme no longer names.
 */
export function syncUploadedFonts(choices: readonly FontChoice[]): void {
  if (typeof document === 'undefined' || typeof FontFace === 'undefined') return;
  const wanted = new Map<string, { family: string; file: FontFile }>();
  for (const choice of choices) {
    if (choice.source !== 'upload') continue;
    for (const file of filesOf(choice)) {
      wanted.set(`${choice.family}|${file.name}|${file.weight}|${file.style}`, {
        family: choice.family,
        file,
      });
    }
  }
  for (const [key, face] of uploadFaces) {
    if (wanted.has(key)) continue;
    document.fonts.delete(face);
    uploadFaces.delete(key);
  }
  for (const [key, { family, file }] of wanted) {
    const bytes = uploadBytes.get(file.name);
    if (uploadFaces.has(key) || bytes === undefined || uploadErrors.has(file.name)) continue;
    const face = new FontFace(family, bytes, {
      weight: weightDescriptor(file.weight),
      style: file.style,
    });
    uploadFaces.set(key, face);
    void (async () => {
      try {
        await face.load();
        // The theme may have moved on while the file was parsed.
        if (uploadFaces.get(key) === face) document.fonts.add(face);
        notifyFonts();
      } catch {
        uploadFaces.delete(key);
        uploadErrors.add(file.name);
        notifyFonts();
      }
    })();
  }
}
