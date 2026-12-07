'use client';
// The motion surface for UI code. Timings and curves derive from @caustic-ui/ir via ./motion.generated.ts.
import type { CSSProperties } from 'react';
import { DUR } from './motion.generated.ts';

export { AnimatePresence, MotionConfig, motion, useIsPresent } from 'motion/react';
export { DUR, EASE, ENTER_BLUR, SHIFT, type Bezier } from './motion.generated.ts';

/** Spring for motion's `transition` prop, used as-is. bounce 0 is critically damped, so it never overshoots. */
export const SPRING: {
  readonly type: 'spring';
  readonly bounce: number;
  readonly visualDuration: number;
} = {
  type: 'spring',
  bounce: 0,
  visualDuration: DUR.layout,
};

/** The style type of a motion element, omitting transform props managed by motion. */
export type MotionCss = Omit<CSSProperties, 'rotate' | 'scale' | 'perspective' | 'x' | 'y' | 'z'>;

/** The style object of a motion element. Returns the same object; only its type drops transform keys. */
export function motionStyle(style: CSSProperties | undefined): MotionCss | undefined {
  return style;
}
