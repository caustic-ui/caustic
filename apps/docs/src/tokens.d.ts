// Typed view of packages/tokens/dist/tokens.mjs (the build output has no declarations).
declare module '@caustic-ui/tokens/tokens' {
  type Rgba = { hex: string; alpha: number };
  type Role = [
    family: 'ui' | 'mono',
    size: number,
    lineHeight: number,
    weight: number,
    tracking: number,
    transform?: string,
  ];
  interface Tokens {
    meta: { name: string; version: string; prefix: string };
    grayLight: Record<string, number>;
    grayDark: Record<string, number>;
    /** hue name → [hue angle, step → [lightness, chroma]] */
    hues: Record<string, [number, Record<string, [number, number]>]>;
    /** Semantic group id → heading, in display order. */
    semanticGroups: Record<string, string>;
    /** Semantic token → its group id. */
    semanticGroupOf: Record<string, string>;
    /** Semantic token → what it is for. */
    semanticUse: Record<string, string>;
    themes: { light: Record<string, string>; dark: Record<string, string> };
    resolved: { light: Record<string, Rgba>; dark: Record<string, Rgba> };
    primitiveHex: Record<string, string>;
    space: Record<string, number>;
    /** Semantic gaps and paddings: name → px. */
    spaceSemantic: Record<string, number>;
    /** Line widths in px (never spacing). */
    stroke: Record<string, number>;
    hangul: { lang: string; tracking: [number, number][] };
    inset: Record<string, [number, number]>;
    radius: Record<string, number>;
    size: Record<string, Record<string, number>>;
    type: Record<string, Role>;
    font: Record<string, string>;
    fontHref: string;
    suitFontHref: string;
    hangulUnicodeRange: string;
    elevation: { light: Record<string, string>; dark: Record<string, string> };
    blur: Record<string, number>;
    motion: {
      duration: Record<string, number>;
      easing: Record<string, string>;
      spring: Record<string, { stiffness: number; damping: number }>;
      scale: Record<string, number>;
      shift: Record<string, number>;
      stagger: { step: number; max: number };
    };
    studio: Record<string, number>;
    z: Record<string, number>;
    breakpoint: Record<string, number>;
    contrastRules: [fg: string, bg: string, min: number, note: string][];
  }
  const tokens: Tokens;
  export default tokens;
}

declare module '@caustic-ui/tokens/contrast' {
  interface ContrastResult {
    theme: 'light' | 'dark';
    fg: string;
    bg: string;
    min: number;
    ratio: number;
    pass: boolean;
    warn: boolean;
    note: string;
    sweep: boolean;
    worstHue: number | null;
  }
  const contrast: { version: string; hueSweep: number[]; results: ContrastResult[] };
  export default contrast;
}
