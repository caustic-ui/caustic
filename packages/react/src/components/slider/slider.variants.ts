import { cva } from 'class-variance-authority';
import { blockRadiusClass, type BlockRadius, type Tone } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type SliderVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

// Common props. Solid bar slider: neutral track with the tone solid range and crisp control thumb.
// tone colours the range (neutral, the ink, by default). The thumb stays the control thumb.
// radius: unset keeps the track's own corner (xs); a value sets that token.
export const sliderVariants: VariantFn<SliderVariantAxes> = cva(
  [
    'group relative flex min-w-0 flex-1 touch-none select-none items-center data-[disabled]:pointer-events-none',
    // The thumb and the range follow the pointer with a short ease-out, so the value stays in step with the pointer.
    '[&>span[style*=left]]:transition-[left] [&>span[style*=left]]:duration-quick [&>span[style*=left]]:ease-out',
    '[&_[data-slot=slider-range]]:transition-[right] [&_[data-slot=slider-range]]:duration-quick [&_[data-slot=slider-range]]:ease-out',
    'motion-reduce:[&>span[style*=left]]:transition-none motion-reduce:[&_[data-slot=slider-range]]:transition-none',
  ],
  {
    variants: {
      size: { xs: 'h-12', sm: 'h-16', md: 'h-20', lg: 'h-control-inline' },
    },
    defaultVariants: { size: 'md' },
  },
);

type SliderTrackVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: BlockRadius;
};

// Disabled is a colour, not opacity: the track takes disabled.fill and the amount disabled.text.
export const sliderTrack: VariantFn<SliderTrackVariantAxes> = cva(
  'relative h-4 grow overflow-hidden rounded-xs bg-surface-muted data-[disabled]:bg-surface-muted',
  {
    variants: {
      size: {
        xs: 'h-2',
        sm: '',
        md: '',
        // lg: a 6px bar so the 26px control does not look empty around a 4px line.
        lg: 'h-6',
      },
      // After size, so an explicit radius wins over the track's own corner.
      radius: blockRadiusClass,
    },
    defaultVariants: { size: 'md' },
  },
);

type SliderRangeVariantAxes = { tone?: Tone };

/** The amount from the start to the thumb: the tone solid; disabled.text when disabled. */
export const sliderRange: VariantFn<SliderRangeVariantAxes> = cva(
  'absolute inset-y-0 data-[disabled]:bg-text-disabled',
  {
    variants: {
      tone: {
        neutral: 'bg-surface-inverse',
        success: 'bg-success-solid',
        warning: 'bg-warning-solid',
        danger: 'bg-danger-solid',
        info: 'bg-info-solid',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
);

type SliderThumbVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * The thumb box (Radix Thumb): a transparent, focusable square that carries the hit area (6px past the face) and the value
 * bubble. The face inside it is what scales, so hover and press never move the bubble or the hit area.
 */
export const sliderThumb: VariantFn<SliderThumbVariantAxes> = cva(
  'group/thumb relative block shrink-0 rounded-full outline-none focus-visible:shadow-none before:absolute before:-inset-6 before:content-[""]',
  {
    variants: {
      size: { xs: 'size-10', sm: 'size-12', md: 'size-16', lg: 'size-20' },
    },
    defaultVariants: { size: 'md' },
  },
);

/**
 * The thumb face: a clean white disc with the thumb shadow. No hover change. Pressing grows the disc to 1.5 with a soft
 * overshoot (a spring peak about 15% past the travel, settling in about 280ms), and releasing returns it to 1 on the quick
 * ease-out. Focus shows the focus ring. No motion under prefers-reduced-motion.
 */
export const sliderFace: StaticVariantFn = cva([
  'pointer-events-none absolute inset-0 rounded-full bg-control-thumb shadow-edge-strong',
  'transition-[scale,box-shadow] duration-quick ease-out motion-reduce:transition-none',
  'group-active:scale-150 group-active:duration-gentle group-active:ease-spring-soft group-focus-visible/thumb:focus-ring',
]);

/** The value bubble above the thumb: ink pill with the current value, shown while the slider is pressed or the thumb has keyboard focus. */
export const sliderBubble: StaticVariantFn = cva([
  'pointer-events-none absolute bottom-full left-1/2 mb-12 grid h-20 min-w-28 -translate-x-1/2 translate-y-4 scale-90 place-items-center whitespace-nowrap rounded-sm bg-surface-inverse px-8',
  'text-caption font-medium tabular-nums text-text-inverse opacity-0 shadow-thumb-sm',
  'transition-[opacity,translate,scale] duration-quick ease-spring motion-reduce:transition-none',
  'group-active:translate-y-0 group-active:scale-100 group-active:opacity-100 group-focus-visible/thumb:translate-y-0 group-focus-visible/thumb:scale-100 group-focus-visible/thumb:opacity-100',
  'group-data-[disabled]:hidden',
]);

// ── Row: label + slider + field ──────────────────────────────────────────────────────────────────

type SliderRowVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The row: size steps the gap (8, 8, 12 and 16). flex-1 so it fills a flex parent as the bare slider does. */
export const sliderRowVariants: VariantFn<SliderRowVariantAxes> = cva(
  'flex min-w-0 flex-1 items-center',
  {
    variants: { size: { xs: 'gap-8', sm: 'gap-8', md: 'gap-12', lg: 'gap-16' } },
    defaultVariants: { size: 'md' },
  },
);

type SliderLabelVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Row label: fixed column (size-slider-label-w), secondary text, hint type (ui-xs at xs, ui-sm at lg). */
export const sliderLabelVariants: VariantFn<SliderLabelVariantAxes> = cva(
  'w-slider-label-w shrink-0 text-text-secondary',
  {
    variants: {
      size: {
        xs: 'text-caption',
        sm: 'text-caption',
        md: 'text-caption',
        lg: 'text-small font-medium',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** Field column: size-slider-field-w (64px): narrow, so the slider keeps its length in a 240px inspector,
 *  and just wide enough for the italic "Mixed" placeholder next to a % unit (a 58px column clipped it). */
export const sliderFieldVariants: StaticVariantFn = cva('w-slider-field-w shrink-0');

// ── Discrete levels track ────────────────────────────────────────────────────────────────────────

type SliderToneVarsVariantAxes = { tone?: Tone };

/** Sets --tone-solid, the chosen amount of the levels track (filled marks and the current mark ring). */
export const sliderToneVars: VariantFn<SliderToneVarsVariantAxes> = cva('', {
  variants: {
    tone: {
      neutral: '[--tone-solid:var(--cs-color-surface-inverse)]',
      success: '[--tone-solid:var(--cs-color-success-solid)]',
      warning: '[--tone-solid:var(--cs-color-warning-solid)]',
      danger: '[--tone-solid:var(--cs-color-danger-solid)]',
      info: '[--tone-solid:var(--cs-color-info-solid)]',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

/** Levels track: header, the strip and the end captions in an 8px stack. */
export const sliderLevelsVariants: StaticVariantFn = cva('grid min-w-0 flex-1 gap-8');

/** Levels header: label (tertiary) left, the current level name (primary, medium) right. */
export const sliderHeaderLabelVariants: StaticVariantFn = cva(
  'text-small font-normal text-text-tertiary',
);
export const sliderValueVariants: StaticVariantFn = cva(
  'ms-auto text-small font-medium tabular-nums text-text',
);

type SliderControlVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Levels strip: the interactive area (role slider), as high as the continuous root at each size. */
export const sliderControlVariants: VariantFn<SliderControlVariantAxes> = cva(
  'group relative grid cursor-pointer touch-none items-center rounded-xs outline-none focus-visible:focus-ring aria-disabled:cursor-not-allowed',
  {
    variants: { size: { xs: 'h-12', sm: 'h-16', md: 'h-20', lg: 'h-control-inline' } },
    defaultVariants: { size: 'md' },
  },
);

/** Levels fill: the range, from the start to the current level, following with a spring. */
export const sliderLevelsRange: StaticVariantFn = cva(
  'left-0 w-(--fill) transition-[width] duration-snappy ease-snappy',
);

/** One level mark: 8px hollow dot; filled in the tone up to the current level; the current level is a 16px white thumb
 *  with a 2px tone ring and the small thumb shadow, so it closes the fill. */
export const sliderMarkVariants: StaticVariantFn = cva([
  'size-8 rounded-full bg-surface shadow-[inset_0_0_0_1px_var(--cs-color-border-strong)] transition-[width,height,background-color,box-shadow] duration-swift ease-standard',
  'data-[state=on]:bg-(--tone-solid) data-[state=on]:shadow-none group-aria-disabled:data-[state=on]:bg-text-disabled data-[state=current]:size-16 data-[state=current]:bg-control-thumb',
  'data-[state=current]:shadow-[0_0_0_2px_var(--tone-solid),var(--cs-elevation-thumb-sm)] group-aria-disabled:data-[state=current]:shadow-[0_0_0_2px_var(--cs-color-text-disabled),var(--cs-elevation-thumb-sm)]',
]);

/** Levels end captions. */
export const sliderEndsVariants: StaticVariantFn = cva(
  'flex justify-between text-caption text-text-tertiary',
);
