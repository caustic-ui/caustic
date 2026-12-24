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
    /** Space roles as written in the source (gap-header-body, p-dialog): px per density, two axes, an alias or a ratio. */
    spaceRoles: Record<string, { kind: 'inset' | 'gap' | 'both' } & Record<string, unknown>>;
    /** Every space role resolved to px per density (x for two-axis roles, `y` beside); data-density on the root picks one. */
    spaceRoleScale: Record<
      string,
      {
        kind: 'inset' | 'gap' | 'both';
        compact: number;
        default: number;
        spacious: number;
        pad?: string;
        alias?: string;
        ratio?: number;
        y?: { compact: number; default: number; spacious: number };
      }
    >;
    /** Share of the surface inset per ratio role (header-body, blocks, body-footer). */
    surfaceRatios: Record<string, number>;
    /** The inset whose value sizes the ratio roles per density. */
    surfaceRatioInset: string;
    /** Large type roles and the role they step down to below breakpoint.compact. */
    typeCompact: Record<string, string>;
    /** Line widths in px (never spacing). */
    stroke: Record<string, number>;
    hangul: { lang: string; tracking: [number, number][] };
    inset: Record<string, [number, number]>;
    radius: Record<string, number>;
    size: Record<string, Record<string, number>>;
    /** Text role → icon step beside it, and in a button without a label. */
    textIconPair: Record<string, string>;
    iconOnlyPair: Record<string, string>;
    /** Font weights a theme may set: emphasis. */
    weight: Record<string, number>;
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
    /** Page container widths (rem): narrow, md, lg, xl. */
    pageWidth: Record<string, string>;
    /** Shell chrome sizes in px: header-h, rail, sidebar-sm … */
    shell: Record<string, number>;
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
    theme: 'light' | 'dark' | 'light-more' | 'dark-more';
    fg: string;
    bg: string;
    min: number;
    ratio: number;
    pass: boolean;
    warn: boolean;
    note: string;
    /** Checked again over the tint inputs (hueSweep). */
    sweep: boolean;
    /** The tint with the lowest ratio, or null when no tint input reaches the pair. */
    worstHue: SweepPoint | null;
  }
  /** One point of the tint input space: hue angles and OKLCH chroma of paper and ink. */
  interface SweepPoint {
    ratio: number;
    paperHue: number;
    paperChroma: number;
    inkHue: number;
    inkChroma: number;
  }
  interface HueSweep {
    hueStep: number;
    paperChroma: number[];
    inkChroma: number[];
    pairs: number;
    /** Pairs whose worst ratio is under their minimum. */
    below: {
      theme: string;
      fg: string;
      bg: string;
      min: number;
      warn: boolean;
      ratio: number;
      worst: SweepPoint;
    }[];
  }
  const contrast: { version: string; hueSweep: HueSweep; results: ContrastResult[] };
  export default contrast;
}
