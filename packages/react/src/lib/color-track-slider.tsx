'use client';
import * as S from '@radix-ui/react-slider';
import { cva } from 'class-variance-authority';
import { useState, type ComponentProps, type JSX, type ReactNode } from 'react';
import { useControllableState } from '../hooks/use-controllable-state.ts';
import { cn } from './cn.ts';
import type { Size } from './common-props.ts';
import { cssVars } from './css-vars.ts';
import type { StaticVariantFn, VariantFn } from './cva-types.ts';
import { useMergedRefs } from './merge-refs.ts';
import {
  NumberField,
  type NumberFieldDraft,
  type NumberFieldProps,
} from '../components/number-field/number-field.tsx';

type ColorTrackSliderSize = Exclude<Size, 'xl'>;

type ColorTrackRootAxes = { size?: ColorTrackSliderSize };
type ColorTrackBarAxes = { alpha?: boolean; size?: ColorTrackSliderSize };
type ColorTrackThumbAxes = { size?: ColorTrackSliderSize };
type ColorTrackRowAxes = { size?: ColorTrackSliderSize };

const colorTrackRootVariants: VariantFn<ColorTrackRootAxes> = cva(
  [
    'group relative flex min-w-0 flex-1 touch-none select-none items-center data-[disabled]:pointer-events-none',
    '[&>span[style*=left]]:transition-[left] [&>span[style*=left]]:duration-quick [&>span[style*=left]]:ease-out',
    'motion-reduce:[&>span[style*=left]]:transition-none',
  ],
  {
    variants: {
      size: { xs: 'h-12', sm: 'h-16', md: 'h-20', lg: 'h-control-inline' },
    },
    defaultVariants: { size: 'md' },
  },
);

const colorTrackBarVariants: VariantFn<ColorTrackBarAxes> = cva(
  'relative h-12 grow rounded-sm shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
  {
    variants: {
      alpha: {
        false: 'bg-(image:--track)',
        true: [
          'bg-[image:var(--track),conic-gradient(var(--cs-color-surface-muted)_25%,var(--cs-color-surface)_0_50%,var(--cs-color-surface-muted)_0_75%,var(--cs-color-surface)_0)]',
          'bg-size-[100%_100%,calc(var(--spacing)*8)_calc(var(--spacing)*8)]',
        ],
      },
      size: { xs: '', sm: '', md: '', lg: 'h-slider-track-lg rounded-md' },
    },
    defaultVariants: { alpha: false, size: 'md' },
  },
);

const colorTrackThumbVariants: VariantFn<ColorTrackThumbAxes> = cva(
  'group/thumb relative block shrink-0 rounded-full outline-none focus-visible:shadow-none before:absolute before:-inset-6 before:content-[""]',
  {
    variants: {
      size: { xs: 'size-16', sm: 'size-20', md: 'size-20', lg: 'size-24' },
    },
    defaultVariants: { size: 'md' },
  },
);

const colorTrackFaceVariants: StaticVariantFn = cva([
  'pointer-events-none absolute inset-0 rounded-full bg-(color:--swatch) shadow-thumb-swatch',
  'transition-[scale,box-shadow] duration-quick ease-out motion-reduce:transition-none',
  'group-active:scale-150 group-active:duration-gentle group-active:ease-spring-soft group-focus-visible/thumb:shadow-none group-focus-visible/thumb:focus-ring',
  'group-data-[disabled]/thumb:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle),var(--cs-elevation-thumb-sm)]',
]);

const colorTrackBubbleVariants: StaticVariantFn = cva([
  'pointer-events-none absolute bottom-full left-1/2 mb-12 grid h-20 min-w-28 -translate-x-1/2 translate-y-4 scale-90 place-items-center whitespace-nowrap rounded-sm bg-surface-inverse px-8',
  'text-caption font-medium tabular-nums text-text-inverse opacity-0 shadow-thumb-sm',
  'transition-[opacity,translate,scale] duration-quick ease-spring motion-reduce:transition-none',
  'group-active:translate-y-0 group-active:scale-100 group-active:opacity-100 group-focus-visible/thumb:translate-y-0 group-focus-visible/thumb:scale-100 group-focus-visible/thumb:opacity-100',
  'group-data-[disabled]:hidden',
]);

const colorTrackRowVariants: VariantFn<ColorTrackRowAxes> = cva(
  'flex min-w-0 flex-1 items-center',
  {
    variants: { size: { xs: 'gap-8', sm: 'gap-8', md: 'gap-12', lg: 'gap-16' } },
    defaultVariants: { size: 'md' },
  },
);

const colorTrackLabelVariants: VariantFn<ColorTrackRowAxes> = cva(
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

const colorTrackFieldVariants: StaticVariantFn = cva('w-slider-field-w shrink-0');

export type ColorTrackSliderFieldOptions = Omit<
  NumberFieldProps,
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'min'
  | 'max'
  | 'step'
  | 'suffix'
  | 'placeholder'
  | 'readOnly'
  | 'locked'
  | 'commitMode'
  | 'onDraftChange'
  | 'onPreviewChange'
  | 'disabled'
>;

export interface ColorTrackSliderProps extends Omit<
  ComponentProps<typeof S.Root>,
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'onValueCommit'
  | 'asChild'
  | 'orientation'
  | 'inverted'
  | 'minStepsBetweenThumbs'
> {
  /** Paint a checkerboard beneath the gradient track (alpha channel). */
  alpha?: boolean | undefined;
  /** CSS gradient painted on the track. */
  gradient?: string | undefined;
  /** CSS color shown inside the swatch thumb. */
  thumbColor?: string | undefined;
  size?: ColorTrackSliderSize | undefined;
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  label?: ReactNode;
  field?: boolean | ColorTrackSliderFieldOptions | undefined;
  unit?: ReactNode;
  fieldScale?: number | undefined;
  readOnly?: boolean | undefined;
  mixedLabel?: string | undefined;
  commitMode?: 'live' | 'release' | undefined;
  onDraftChange?: ((draft: NumberFieldDraft) => void) | undefined;
  onPreviewChange?: ((value: number | null) => void) | undefined;
}

const round = (v: number) => Math.round(v * 1e6) / 1e6;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Gradient and alpha-checkerboard track slider, also used by ChannelSlider and ColorPicker. */
export function ColorTrackSlider({
  alpha = false,
  gradient,
  thumbColor,
  size,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  label,
  field,
  unit,
  fieldScale = 1,
  readOnly = false,
  mixedLabel,
  commitMode = 'live',
  onDraftChange,
  onPreviewChange,
  className,
  style,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ref,
  ...props
}: ColorTrackSliderProps): JSX.Element {
  const mixed = value === null;
  const [current, setCurrent] = useControllableState<number>({
    value: value === null ? min : value,
    defaultValue: defaultValue ?? min,
    onChange: onValueChange,
  });
  const [preview, setPreview] = useState<number | null>(null);
  const rootRef = useMergedRefs<HTMLElement>(ref);
  const vars = {
    ...style,
    ...cssVars({
      ...(gradient ? { '--track': gradient } : {}),
      ...(thumbColor ? { '--swatch': thumbColor } : {}),
    }),
  };
  const name = ariaLabel ?? (typeof label === 'string' ? label : undefined);
  const inert = disabled || readOnly;
  const release = commitMode === 'release';
  const row = (label !== null && label !== undefined) || !!field;

  const control = (
    <S.Root
      data-slot={row ? 'slider-control' : 'slider'}
      data-size={size ?? 'md'}
      data-mixed={mixed || undefined}
      data-readonly={readOnly || undefined}
      aria-disabled={readOnly || undefined}
      value={[mixed ? min : (preview ?? current)]}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onValueChange={([v = min]) => {
        if (inert) return;
        if (release) {
          setPreview(v);
          onPreviewChange?.(v);
        } else setCurrent(v);
      }}
      onValueCommit={([v = min]) => {
        if (inert) return;
        if (release) {
          setPreview(null);
          setCurrent(v);
          onPreviewChange?.(null);
        }
        onValueCommit?.(v);
      }}
      className={cn(colorTrackRootVariants({ size }), !row && className)}
      style={row ? undefined : vars}
      ref={row ? undefined : ref}
      {...(row ? {} : props)}
    >
      <S.Track data-slot="slider-track" className={cn(colorTrackBarVariants({ alpha, size }))} />
      <S.Thumb
        data-slot="slider-thumb"
        aria-label={name}
        aria-labelledby={ariaLabelledBy}
        aria-valuetext={mixed && mixedLabel ? mixedLabel : undefined}
        className={cn(colorTrackThumbVariants({ size }))}
      >
        <span data-slot="slider-face" aria-hidden className={colorTrackFaceVariants()} />
        <span data-slot="slider-bubble" aria-hidden className={colorTrackBubbleVariants()}>
          {mixed ? (
            mixedLabel
          ) : (
            <>
              {round((preview ?? current) / fieldScale)}
              {unit}
            </>
          )}
        </span>
      </S.Thumb>
    </S.Root>
  );

  if (!row) return control;

  const fieldProps = typeof field === 'object' ? field : {};
  return (
    <div
      data-slot="slider"
      data-size={size ?? 'md'}
      aria-busy={readOnly || undefined}
      className={cn(colorTrackRowVariants({ size }), className)}
      style={vars}
      {...props}
      ref={rootRef}
    >
      {label !== null && label !== undefined && (
        <span data-slot="slider-label" className={colorTrackLabelVariants({ size })}>
          {label}
        </span>
      )}
      {control}
      {field && (
        <div data-slot="slider-field" className={colorTrackFieldVariants()}>
          <NumberField
            aria-label={name}
            {...fieldProps}
            suffix={unit}
            disabled={disabled}
            readOnly={readOnly}
            locked={false}
            placeholder={mixedLabel}
            commitMode={commitMode}
            value={mixed ? null : round((preview ?? current) / fieldScale)}
            onValueChange={(v) => {
              const next = clamp(round(v * fieldScale), min, max);
              setCurrent(next);
              onValueCommit?.(next);
            }}
            onPreviewChange={(v) => {
              const next = v === null ? null : clamp(round(v * fieldScale), min, max);
              setPreview(next);
              onPreviewChange?.(next);
            }}
            onDraftChange={(d) =>
              onDraftChange?.({
                ...d,
                value: d.value === null ? null : round(d.value * fieldScale),
              })
            }
            min={min / fieldScale}
            max={max / fieldScale}
            step={step / fieldScale}
          />
        </div>
      )}
    </div>
  );
}
