import tokens from '@caustic-ui/tokens/tokens';

/*
 * The fonts of the theme tool: a short library of well-known web fonts that
 * suit interfaces, and a font the user brings.
 *
 * Nothing is loaded up front. A stylesheet link is added to the document only
 * for a font that is chosen (ensureFontLoaded). The library is served by the
 * Google Fonts CSS API, which rejects a request that names a weight a family
 * lacks. Every weight list below was checked against the API (each request
 * answers 200). A request that fails anyway is tried once more without a
 * weight axis, which loads the family's default 400, and is then reported as
 * failed so the list can say so (fontLoadState).
 *
 * A font can also come from files the user uploads. Their bytes stay in this
 * module's memory only: the theme state keeps the family name, the file names
 * and each file's weight, never the bytes. After a reload the names are still
 * there and the files are not, and the panel asks for them again.
 */

export type FontRole = 'ui' | 'mono';
export type FontKind = 'sans' | 'serif' | 'mono';

export interface FontOption {
  readonly family: string;
  readonly kind: FontKind;
  /** The wght list of the CSS API request. */
  readonly weights: string;
}

const W456 = '400;500;600';

export const FONT_LIBRARY: readonly FontOption[] = [
  { family: 'Inter', kind: 'sans', weights: W456 },
  { family: 'Roboto', kind: 'sans', weights: '400;500;700' },
  { family: 'Open Sans', kind: 'sans', weights: W456 },
  { family: 'Noto Sans', kind: 'sans', weights: W456 },
  { family: 'Source Sans 3', kind: 'sans', weights: W456 },
  { family: 'IBM Plex Sans', kind: 'sans', weights: W456 },
  { family: 'DM Sans', kind: 'sans', weights: W456 },
  { family: 'Manrope', kind: 'sans', weights: W456 },
  { family: 'Plus Jakarta Sans', kind: 'sans', weights: W456 },
  { family: 'Figtree', kind: 'sans', weights: W456 },
  { family: 'Public Sans', kind: 'sans', weights: W456 },
  { family: 'Work Sans', kind: 'sans', weights: W456 },
  { family: 'Outfit', kind: 'sans', weights: W456 },
  { family: 'Space Grotesk', kind: 'sans', weights: W456 },
  { family: 'Lexend', kind: 'sans', weights: W456 },
  { family: 'Montserrat', kind: 'sans', weights: W456 },
  { family: 'Poppins', kind: 'sans', weights: W456 },
  { family: 'Nunito Sans', kind: 'sans', weights: W456 },
  { family: 'Rubik', kind: 'sans', weights: W456 },
  { family: 'Mulish', kind: 'sans', weights: W456 },
  { family: 'Lato', kind: 'sans', weights: '400;700' },
  { family: 'Newsreader', kind: 'serif', weights: W456 },
  { family: 'Source Serif 4', kind: 'serif', weights: W456 },
  { family: 'Lora', kind: 'serif', weights: W456 },
  { family: 'IBM Plex Serif', kind: 'serif', weights: W456 },
  { family: 'Merriweather', kind: 'serif', weights: '400;700' },
  { family: 'JetBrains Mono', kind: 'mono', weights: W456 },
  { family: 'IBM Plex Mono', kind: 'mono', weights: W456 },
  { family: 'Fira Code', kind: 'mono', weights: W456 },
  { family: 'Source Code Pro', kind: 'mono', weights: W456 },
  { family: 'Roboto Mono', kind: 'mono', weights: W456 },
  { family: 'DM Mono', kind: 'mono', weights: '400;500' },
  { family: 'Inconsolata', kind: 'mono', weights: W456 },
  { family: 'Space Mono', kind: 'mono', weights: '400;700' },
  { family: 'Ubuntu Mono', kind: 'mono', weights: '400;700' },
] as const;

export type FontSource = 'default' | 'library' | 'custom' | 'upload';

/** 0 is a variable font: one file that covers every weight. */
export const FILE_WEIGHTS = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
export type FileWeight = (typeof FILE_WEIGHTS)[number];
export type FileStyle = 'normal' | 'italic';

/** One uploaded font file as the theme remembers it: its name and what it is, not its bytes. */
export interface FontFile {
  readonly name: string;
  readonly weight: FileWeight;
  readonly style: FileStyle;
}

export interface FontChoice {
  readonly source: FontSource;
  /** Empty for the default. */
  readonly family: string;
  /** A stylesheet to import for a custom font; empty when the app already loads the font. */
  readonly url: string;
  /** The files of an uploaded font. Absent for every other source. */
  readonly files?: readonly FontFile[];
}

export const DEFAULT_FONT: FontChoice = { source: 'default', family: '', url: '' };

/** The family the default stack leads with. */
export const DEFAULT_FAMILY: Readonly<Record<FontRole, string>> = { ui: 'Geist', mono: 'Geist Mono' };

const UI_STACK = tokens.font['ui'] ?? 'ui-sans-serif, system-ui, sans-serif';
const MONO_STACK = tokens.font['mono'] ?? 'ui-monospace, monospace';
const SERIF_FALLBACK = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif';

export function libraryFont(family: string): FontOption | undefined {
  return FONT_LIBRARY.find((option) => option.family === family);
}

export function filesOf(choice: FontChoice): readonly FontFile[] {
  return choice.files ?? [];
}

export function sameFont(a: FontChoice, b: FontChoice): boolean {
  const fa = filesOf(a);
  const fb = filesOf(b);
  return (
    a.source === b.source &&
    a.family === b.family &&
    a.url === b.url &&
    fa.length === fb.length &&
    fa.every((file, index) => {
      const other = fb[index];
      return other !== undefined && file.name === other.name && file.weight === other.weight && file.style === other.style;
    })
  );
}

/** A family name that is safe inside a quoted CSS string and a share link. */
export function cleanFamily(text: string): string {
  return Array.from(text)
    .filter((char) => (char.codePointAt(0) ?? 0) >= 32 && char !== '\u007f')
    .join('')
    .replace(/["'\\;{}<>()@:,_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 64);
}

/** An https stylesheet address, normalised; anything else is dropped. */
export function cleanUrl(text: string): string {
  const trimmed = text.trim();
  if (trimmed === '') return '';
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'https:') return '';
    return url.href.replace(/["\\\s]/g, '');
  } catch {
    return '';
  }
}

export const FONT_FILE_TYPES = ['.woff2', '.woff', '.ttf', '.otf'] as const;

/** The CSS format() name of a font file, from its extension. Undefined for anything that is not a font file. */
export function fontFormat(name: string): string | undefined {
  const lower = name.toLowerCase();
  if (lower.endsWith('.woff2')) return 'woff2';
  if (lower.endsWith('.woff')) return 'woff';
  if (lower.endsWith('.ttf')) return 'truetype';
  if (lower.endsWith('.otf')) return 'opentype';
  return undefined;
}

/** A file name that is safe inside a quoted CSS url() and a path. Empty when it is not a font file. */
export function cleanFileName(text: string): string {
  const name = text
    .replace(/[^A-Za-z0-9._ -]/g, '')
    .replace(/\.{2,}/g, '.')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(-96);
  return fontFormat(name) === undefined ? '' : name;
}

export function fileWeightOf(value: unknown): FileWeight | undefined {
  return FILE_WEIGHTS.find((weight) => weight === value || String(weight) === value);
}

const WEIGHT_WORDS: readonly (readonly [pattern: RegExp, weight: FileWeight])[] = [
  [/variable|\bvf\b|wght/, 0],
  [/extra ?light|ultra ?light/, 200],
  [/extra ?bold|ultra ?bold/, 800],
  [/semi ?bold|demi ?bold/, 600],
  [/thin|hairline/, 100],
  [/light/, 300],
  [/medium/, 500],
  [/black|heavy/, 900],
  [/bold/, 700],
  [/regular|normal|book/, 400],
] as const;

/** The words of a file name, lower case, without its extension: "Inter-SemiBoldItalic.woff2" gives "inter semi bold italic". */
function nameWords(fileName: string): string {
  return fileName
    .replace(/\.[A-Za-z0-9]+$/, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_.]+/g, ' ')
    .toLowerCase();
}

/** What a file name says about its weight and style. A name that says nothing is a 400 upright. */
export function guessFile(fileName: string): { weight: FileWeight; style: FileStyle } {
  const words = nameWords(fileName);
  const weight = WEIGHT_WORDS.find(([pattern]) => pattern.test(words))?.[1] ?? 400;
  return { weight, style: /italic|oblique/.test(words) ? 'italic' : 'normal' };
}

/** A family name from a file name: the part before the weight and style words. */
export function familyFromFile(fileName: string): string {
  const base = fileName.replace(/\.[A-Za-z0-9]+$/, '');
  const lead = base.split(/[-_]/)[0] ?? base;
  const spaced = lead
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(
      /\b(variable|vf|thin|hairline|extra ?light|ultra ?light|light|regular|normal|book|medium|semi ?bold|demi ?bold|extra ?bold|ultra ?bold|bold|black|heavy|italic|oblique)\b/gi,
      ' ',
    );
  return cleanFamily(spaced) || cleanFamily(lead) || 'Custom font';
}

function filesFrom(data: unknown): readonly FontFile[] {
  if (!Array.isArray(data)) return [];
  const out: FontFile[] = [];
  const items: readonly unknown[] = data;
  for (const item of items.slice(0, 18)) {
    const name = cleanFileName(textOf(fieldOf(item, 'name')));
    if (name === '' || out.some((file) => file.name === name)) continue;
    out.push({
      name,
      weight: fileWeightOf(fieldOf(item, 'weight')) ?? 400,
      style: fieldOf(item, 'style') === 'italic' ? 'italic' : 'normal',
    });
  }
  return out;
}

function textOf(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function fieldOf(data: unknown, name: string): unknown {
  if (typeof data !== 'object' || data === null) return undefined;
  return Object.entries(data).find(([key]) => key === name)?.[1];
}

/** A font read from storage or a link, validated. A mono role accepts only mono library fonts. */
export function sanitizeFont(data: unknown, role: FontRole): FontChoice {
  const source = fieldOf(data, 'source');
  const family = textOf(fieldOf(data, 'family'));
  if (source === 'library') {
    const option = libraryFont(family);
    if (option && (role === 'ui' || option.kind === 'mono')) return { source: 'library', family: option.family, url: '' };
    return DEFAULT_FONT;
  }
  if (source === 'custom') {
    const name = cleanFamily(family);
    if (name === '') return DEFAULT_FONT;
    return { source: 'custom', family: name, url: cleanUrl(textOf(fieldOf(data, 'url'))) };
  }
  if (source === 'upload') {
    const name = cleanFamily(family);
    const files = filesFrom(fieldOf(data, 'files'));
    if (name === '' || files.length === 0) return DEFAULT_FONT;
    return { source: 'upload', family: name, url: '', files };
  }
  return DEFAULT_FONT;
}

export function libraryHref(option: FontOption): string {
  return `https://fonts.googleapis.com/css2?family=${option.family.replace(/ /g, '+')}:wght@${option.weights}&display=swap`;
}

/** The stylesheet a choice needs, or undefined when there is nothing to load. */
export function fontHref(choice: FontChoice): string | undefined {
  if (choice.source === 'library') {
    const option = libraryFont(choice.family);
    return option ? libraryHref(option) : undefined;
  }
  if (choice.source === 'custom' && choice.url !== '') return choice.url;
  return undefined;
}

/** The font-family value of a choice: its family, then the fallbacks of its kind. Undefined for the default. */
export function fontStack(choice: FontChoice, role: FontRole): string | undefined {
  if (choice.source === 'default' || choice.family === '') return undefined;
  const lead = `"${choice.family}"`;
  if (role === 'mono') return `${lead}, ${MONO_STACK}`;
  const kind = choice.source === 'library' ? libraryFont(choice.family)?.kind : undefined;
  if (kind === 'serif') return `${lead}, ${SERIF_FALLBACK}`;
  if (kind === 'mono') return `${lead}, ${MONO_STACK}`;
  return `${lead}, ${UI_STACK}`;
}

/** The name shown for a choice. */
export function fontLabel(choice: FontChoice, role: FontRole): string {
  return choice.source === 'default' || choice.family === '' ? DEFAULT_FAMILY[role] : choice.family;
}

// ── Loading ──────────────────────────────────────────────────────────────────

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
  link.dataset['cx7Font'] = '';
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
  if (href === undefined || href === '' || typeof document === 'undefined' || loadStates.has(href)) return;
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

/** Keep the bytes of the chosen files. Resolves with the names kept, in order; files that are not fonts are skipped. */
export async function keepFontFiles(files: readonly File[]): Promise<readonly string[]> {
  const kept: string[] = [];
  for (const file of files) {
    const name = cleanFileName(file.name);
    if (name === '') continue;
    try {
      uploadBytes.set(name, await file.arrayBuffer());
      uploadErrors.delete(name);
      // A face made from older bytes of the same name is stale.
      for (const [key, face] of uploadFaces) {
        if (key.split('|')[1] === name) {
          document.fonts.delete(face);
          uploadFaces.delete(key);
        }
      }
      kept.push(name);
    } catch {
      // A file that cannot be read is left out.
    }
  }
  if (kept.length > 0) notifyFonts();
  return kept;
}

function weightDescriptor(weight: FileWeight): string {
  return weight === 0 ? '100 900' : String(weight);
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
      wanted.set(`${choice.family}|${file.name}|${file.weight}|${file.style}`, { family: choice.family, file });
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
    const face = new FontFace(family, bytes, { weight: weightDescriptor(file.weight), style: file.style });
    uploadFaces.set(key, face);
    face.load().then(
      () => {
        // The theme may have moved on while the file was parsed.
        if (uploadFaces.get(key) === face) document.fonts.add(face);
        notifyFonts();
      },
      () => {
        uploadFaces.delete(key);
        uploadErrors.add(file.name);
        notifyFonts();
      },
    );
  }
}

/** The @font-face rule the export writes for one uploaded file, served from fonts/ beside the stylesheet. */
export function fontFaceRule(family: string, file: FontFile): string {
  const format = fontFormat(file.name);
  return [
    '@font-face {',
    `  font-family: "${family}";`,
    `  src: url("./fonts/${file.name}")${format === undefined ? '' : ` format("${format}")`};`,
    `  font-weight: ${weightDescriptor(file.weight)};`,
    `  font-style: ${file.style};`,
    '  font-display: swap;',
    '}',
  ].join('\n');
}
