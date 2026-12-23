import { tokenFont } from './source.ts';

/*
 * The font inputs of a theme: a short library of well-known web fonts that
 * suit interfaces, a font the user names with a stylesheet address, and a
 * font the user uploads. The model keeps names and file names, never bytes.
 * Loading fonts in a document is left to the app.
 */

export type FontRole = 'ui' | 'mono';
export type FontKind = 'sans' | 'serif' | 'mono';

export interface FontOption {
  readonly family: string;
  readonly kind: FontKind;
  /** The wght list of the CSS API request. */
  readonly weights: string;
}

// Type roles use 400 and 500, emphasis inside body text 600 (--cs-weight-emphasis). A variable family serves all three
// from one file; only Poppins, IBM Plex Serif and IBM Plex Mono add a file for 600, and Open Sans answers with a larger one. A family that has no 600 asks for the
// two it has, and its emphasis falls back to the browser's own bold.
const W456 = '400;500;600';
const W45 = '400;500';

export const FONT_LIBRARY: readonly FontOption[] = [
  { family: 'Inter', kind: 'sans', weights: W456 },
  { family: 'Roboto', kind: 'sans', weights: W456 },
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
  { family: 'Newsreader', kind: 'serif', weights: W456 },
  { family: 'Source Serif 4', kind: 'serif', weights: W456 },
  { family: 'Lora', kind: 'serif', weights: W456 },
  { family: 'IBM Plex Serif', kind: 'serif', weights: W456 },
  { family: 'JetBrains Mono', kind: 'mono', weights: W456 },
  { family: 'IBM Plex Mono', kind: 'mono', weights: W456 },
  { family: 'Fira Code', kind: 'mono', weights: W456 },
  { family: 'Source Code Pro', kind: 'mono', weights: W456 },
  { family: 'Roboto Mono', kind: 'mono', weights: W456 },
  { family: 'DM Mono', kind: 'mono', weights: W45 },
  { family: 'Inconsolata', kind: 'mono', weights: W456 },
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
export const DEFAULT_FAMILY: Readonly<Record<FontRole, string>> = {
  ui: 'Geist',
  mono: 'Geist Mono',
};

const UI_STACK = tokenFont('ui') ?? 'ui-sans-serif, system-ui, sans-serif';
const MONO_STACK = tokenFont('mono') ?? 'ui-monospace, monospace';
const SERIF_FALLBACK =
  '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif';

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
      return (
        other !== undefined &&
        file.name === other.name &&
        file.weight === other.weight &&
        file.style === other.style
      );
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

/**
 * A file name that is safe inside a quoted CSS url() and a path, preserving Unicode letters and digits
 * (e.g. Hangul such as "프리텐다드.woff2"). Empty when it is not a font file or has no stem before its extension.
 */
export function cleanFileName(text: string): string {
  const name = text
    .replace(/[^\p{L}\p{M}\p{N}._ -]/gu, '')
    .replace(/\.{2,}/g, '.')
    .replace(/^\.+/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(-96);
  const format = fontFormat(name);
  if (format === undefined) return '';
  const stem = name.replace(/\.[A-Za-z0-9]+$/, '').trim();
  return stem === '' ? '' : name;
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
    if (option && (role === 'ui' || option.kind === 'mono'))
      return { source: 'library', family: option.family, url: '' };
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

/** The font-weight descriptor of a file: a range for a variable font. */
export function weightDescriptor(weight: FileWeight): string {
  return weight === 0 ? '100 900' : String(weight);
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
