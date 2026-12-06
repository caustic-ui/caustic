'use client';
// The motion surface for UI code. Import motion from this file and motion-presets.tsx, not from motion/react directly.
// Character: "crystal". It starts fast, settles softly at the end, and never overshoots.
// Bezier y control points stay within 0..1, and the spring is critically damped (bounce 0).
// Durations match Caustic duration tokens (micro 120 = quick, enter 200 ~ swift 180, layout 280 = gentle).

import type { CSSProperties } from 'react';

export { AnimatePresence, MotionConfig, motion, useIsPresent } from 'motion/react';

/** Cubic-bezier control points [x1, y1, x2, y2] */
export type Bezier = readonly [number, number, number, number];

export const EASE: {
  /** Color and collapse: things that stay in place */
  readonly standard: Bezier;
  /** Entering (strong deceleration) */
  readonly enter: Bezier;
  /** Panels, sheets, layout moves */
  readonly panel: Bezier;
  /** Exiting (accelerates; use for short exits only) */
  readonly exit: Bezier;
} = {
  standard: [0.2, 0, 0, 1],
  enter: [0.22, 1, 0.36, 1],
  panel: [0.32, 0.72, 0, 1],
  exit: [0.4, 0, 1, 1],
};

/** Seconds. An exit runs at roughly 60% of the matching enter */
export const DUR: {
  /** Subtle color and opacity changes */
  readonly micro: number;
  /** Blocks, bands, and screens entering */
  readonly enter: number;
  /** Panels, expanding height, layout moves */
  readonly layout: number;
  /** Blocks and bands exiting */
  readonly exit: number;
  /** Panels and expanded height collapsing */
  readonly exitLayout: number;
} = {
  micro: 0.12,
  enter: 0.2,
  layout: 0.28,
  exit: 0.12,
  exitLayout: 0.18,
};

/** Travel distance in px */
export const SHIFT: {
  /** Block enter: rise this far from below */
  readonly block: number;
  /** Screen and band enter */
  readonly screen: number;
  /** Exit: drift this far upward while fading out */
  readonly exit: number;
} = { block: 6, screen: 8, exit: 2 };

/** Starting blur (px) for a block entering. It animates to 0, like coming into focus */
export const ENTER_BLUR = 4;

/** Spring for motion's `transition` prop, used as-is. bounce 0 is critically damped, so it never overshoots. Use it when releasing a drag and when taking over a position from a running animation */
export const SPRING: {
  readonly type: 'spring';
  readonly bounce: number;
  readonly visualDuration: number;
} = {
  type: 'spring',
  bounce: 0,
  visualDuration: DUR.layout,
};

/**
 * The style type of a motion element. Motion takes its own transforms (x, y, z, scale, rotate, perspective) from its
 * transform props, so its CSS style type leaves those names out. csstype also declares them (SVG x and y, the CSS
 * scale and rotate), which is why a plain CSSProperties does not fit a motion element under exactOptionalPropertyTypes.
 */
export type MotionCss = Omit<CSSProperties, 'rotate' | 'scale' | 'perspective' | 'x' | 'y' | 'z'>;

/** The style object of a motion element. Returns the same object; only its type drops the names above. */
export function motionStyle(style: CSSProperties | undefined): MotionCss | undefined {
  return style;
}
