// Shared pure types for the theme input model and contrast evaluator (leaf module to avoid cycles).
import type { FontChoice } from './fonts.ts';

export type HueName =
  | 'green'
  | 'yellow'
  | 'coral'
  | 'blue'
  | 'purple'
  | 'cobalt'
  | 'teal'
  | 'orange'
  | 'pink';
export type HueAngles = Readonly<Record<HueName, number>>;

export type Appearance = 'light' | 'dark' | 'both';
export type Mode = 'light' | 'dark';

/** The inputs one appearance has of its own. */
export interface ModeInputs {
  /** Hue angle of the backgrounds, 0 to 359. */
  readonly paperHue: number;
  /** Chroma of the backgrounds in thousandths, 0 to 30. */
  readonly paperChroma: number;
  /** Hue angle of text and emphasis, 0 to 359. */
  readonly inkHue: number;
  /** Chroma of text and emphasis in thousandths, 0 to 160. */
  readonly inkChroma: number;
  /** Shadow strength in percent, 0 (flat) to 200. */
  readonly depth: number;
  /** Strength of the edge of a soft field in percent of ink, 0 (no line) to 16. */
  readonly fieldEdge: number;
}

export type LockId = 'paper' | 'ink' | 'hues' | 'corner' | 'depth' | 'font' | 'scale' | 'density';
export type Locks = Readonly<Record<LockId, boolean>>;

/**
 * 0 keeps the weight each heading step has in the tokens. Caustic sets headings in 400 and 500 (FOUNDATION.md, mood
 * invariant 5; `caustic check` typo-semibold-banned). 600 is the emphasis weight, and a theme whose font does not show
 * the difference between 400 and 500 may lift its headings to it.
 */
export type HeadingWeight = 0 | 400 | 500 | 600;

export interface ThemeState {
  readonly light: ModeInputs;
  readonly dark: ModeInputs;
  /** One angle per status and category ramp, shared by both appearances. */
  readonly hues: HueAngles;
  /** Radius of a medium control in px, 0 to 24. */
  readonly corner: number;
  readonly uiFont: FontChoice;
  readonly monoFont: FontChoice;
  /** Type scale in percent, 90 to 112. */
  readonly scale: number;
  readonly headingWeight: HeadingWeight;
  /** Density level, -2 to 2. */
  readonly density: number;
  /** The appearance the preview shows. Not an input: it is not exported and not undone. */
  readonly appearance: Appearance;
  /** The appearance the panel edits. Not an input. */
  readonly focus: Mode;
  /** Not an input. */
  readonly locks: Locks;
}
