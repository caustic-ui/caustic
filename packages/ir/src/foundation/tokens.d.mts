export declare const meta: {
  readonly name: string;
  readonly version: string;
  readonly prefix: string;
};
export declare const grayLight: Readonly<Record<number, number>>;
export declare const grayDark: Readonly<Record<number, number>>;
export declare const alphaSteps: readonly number[];
export declare const hues: Readonly<
  Record<string, readonly [number, Readonly<Record<number, readonly [number, number]>>]>
>;
export declare const primitives: Readonly<Record<string, readonly [number, number, number]>>;
export declare const categoryHues: readonly string[];
export declare const semantic: Readonly<Record<string, readonly [string, string]>>;
export declare const themes: {
  readonly light: Readonly<Record<string, string>>;
  readonly dark: Readonly<Record<string, string>>;
};
export declare const toneStateSteps: { readonly hover: number; readonly pressed: number };
/** Tone state faces: name → [face token, ink token, mix step toward the ink]. */
export declare const toneStates: Readonly<Record<string, readonly [string, string, number]>>;
export declare const contrastRules: readonly (readonly [string, string, number, string, string?])[];
export declare const spaceCanonical: readonly number[];
export declare const space: Readonly<Record<string, number>>;
export declare const spaceSemantic: Readonly<Record<string, number>>;
/** px per density. */
export interface SpaceDensityValues {
  readonly compact: number;
  readonly default: number;
  readonly spacious: number;
}
/** `inset` goes with p-*, px-*, py-*; `gap` with gap-*; `both` (divider) with either. */
export type SpaceRoleKind = 'inset' | 'gap' | 'both';
/** A space role as written in the source: px per density, two axes, an alias or a ratio of the surface inset. */
export type SpaceRoleSource =
  | (SpaceDensityValues & { readonly kind: SpaceRoleKind; readonly pad?: string })
  | {
      readonly kind: 'inset';
      readonly x: SpaceDensityValues;
      readonly y: SpaceDensityValues;
    }
  | { readonly kind: SpaceRoleKind; readonly alias: string }
  | { readonly kind: SpaceRoleKind; readonly ratio: number };
export declare const spaceRoles: Readonly<Record<string, SpaceRoleSource>>;
/** Every role resolved to px per density (x for two-axis roles, with `y` beside). */
export declare const spaceRoleScale: Readonly<
  Record<
    string,
    SpaceDensityValues & {
      readonly kind: SpaceRoleKind;
      readonly pad?: string;
      readonly alias?: string;
      readonly ratio?: number;
      readonly y?: SpaceDensityValues;
    }
  >
>;
export declare const surfaceRatioInset: string;
export declare const surfaceRatios: Readonly<Record<string, number>>;
/** Ladder steps that narrow in compact density, by default px. */
export declare const densitySteps: Readonly<Record<string, SpaceDensityValues>>;
/** Insets a surface can state, by default px: their px per density. */
export declare const surfaceInsetScale: Readonly<Record<string, SpaceDensityValues>>;
export declare const surfaceInsets: readonly number[];
/** Paddings that are no role but keep their distance from one: px per density. */
export declare const spaceFollowers: Readonly<Record<string, SpaceDensityValues>>;
/** The density levels of the theme editor: -2 compact, 0 default, 2 spacious. */
export declare const densityLevels: readonly number[];
export declare function spaceRolesAt(
  level: number,
): Readonly<Record<string, { readonly px: number; readonly y?: number }>>;
/** CSS variable (without the prefix) → px at a density level. */
export declare function densitySpaceVars(level: number): Readonly<Record<string, number>>;
export declare function surfaceRatioSpace(role: string, insetPx: number): number;
export declare const stroke: Readonly<Record<string, number>>;
export declare const inset: Readonly<Record<string, readonly [number, number]>>;
export declare const radius: Readonly<Record<string, number>>;
export declare const size: {
  readonly control: Readonly<Record<string, number>>;
  readonly 'control-compact': Readonly<Record<string, number>>;
  readonly field: Readonly<Record<string, number>>;
  readonly 'field-compact': Readonly<Record<string, number>>;
  readonly icon: Readonly<Record<string, number>>;
  readonly component: Readonly<Record<string, number>>;
  readonly 'hit-min': number;
  readonly row: Readonly<Record<string, number>>;
  readonly 'row-compact': Readonly<Record<string, number>>;
};
export declare const densityDesktop: {
  readonly field: Readonly<Record<string, number>>;
  readonly component: Readonly<Record<string, number>>;
};
export declare const font: Readonly<Record<string, string>>;
export declare const suitVersion: string;
export declare const fontHref: string;
export declare const suitFontHref: string;
export declare const suitWoff2Url: string;
export declare const suitLicenseUrl: string;
export declare const suitWoff2Sha256: string;
export declare const hangulUnicodeRange: string;
export declare const type: Readonly<
  Record<string, readonly [string, number, number, number, number]>
>;
/** Type role → the role whose size it takes at or under the compact breakpoint. */
export declare const typeCompact: Readonly<Record<string, string>>;
/** Icon size over font size for an icon beside text. */
export declare const iconTextRatio: number;
/** The icon step for text of a font size in px. */
export declare function textIconStep(sizePx: number): string;
/** Type role → icon step beside its text. */
export declare const textIconPair: Readonly<Record<string, string>>;
/** Type role → icon step of an icon-only button whose label would have that role. */
export declare const iconOnlyPair: Readonly<Record<string, string>>;
/** Weights that are no part of a type role: emphasis inside body text. */
export declare const weight: Readonly<Record<string, number>>;
export declare const tracking: Readonly<Record<string, number>>;
export declare const measure: Readonly<Record<string, string>>;
export declare const pageWidth: Readonly<Record<string, string>>;
export declare const hangul: {
  readonly lang: string;
  readonly tracking: readonly (readonly [number, number])[];
  readonly except: Readonly<Record<string, number>>;
};
export declare const elevation: {
  readonly light: Readonly<Record<string, string>>;
  readonly dark: Readonly<Record<string, string>>;
};
export declare const blur: Readonly<Record<string, number>>;
export declare const motion: {
  readonly duration: Readonly<Record<string, number>>;
  readonly easing: Readonly<Record<string, string>>;
  readonly spring: Readonly<
    Record<string, { readonly stiffness: number; readonly damping: number }>
  >;
  readonly scale: Readonly<Record<string, number>>;
  readonly shift: Readonly<Record<string, number>>;
  readonly stagger: { readonly step: number; readonly max: number };
};
export declare const opacity: Readonly<Record<string, number>>;
export declare const z: Readonly<Record<string, number>>;
export declare const breakpoint: Readonly<Record<string, number>>;
export declare const shell: Readonly<Record<string, number>>;
export declare const studio: Readonly<Record<string, number>>;
