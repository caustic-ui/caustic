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
export declare const spaceRoles: Readonly<
  Record<
    string,
    {
      readonly kind: 'inset' | 'gap';
      readonly compact: number;
      readonly default: number;
      readonly spacious: number;
      readonly pad?: string;
    }
  >
>;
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
