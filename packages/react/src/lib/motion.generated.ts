// Generated from @caustic-ui/ir — do not edit by hand.

export type Bezier = readonly [number, number, number, number];

export const EASE: {
  readonly standard: Bezier;
  readonly enter: Bezier;
  readonly panel: Bezier;
  readonly exit: Bezier;
} = {
  standard: [0.2, 0, 0, 1],
  enter: [0.22, 1, 0.36, 1],
  panel: [0.32, 0.72, 0, 1],
  exit: [0.4, 0, 1, 1],
};

export const DUR: {
  readonly micro: number;
  readonly enter: number;
  readonly layout: number;
  readonly exit: number;
  readonly exitLayout: number;
} = {
  micro: 0.12,
  enter: 0.2,
  layout: 0.28,
  exit: 0.12,
  exitLayout: 0.18,
};

export const SHIFT: {
  readonly block: number;
  readonly screen: number;
  readonly exit: number;
} = {
  block: 6,
  screen: 8,
  exit: 2,
};

export const ENTER_BLUR: number = 4;
