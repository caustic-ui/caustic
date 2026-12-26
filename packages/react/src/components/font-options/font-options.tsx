'use client';
import type { ComponentProps, ReactNode, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { NumberField } from '../number-field/number-field.tsx';
import { Slider } from '../slider/slider.tsx';
import {
  fontOptionsAxesVariants,
  fontOptionsAxisTagVariants,
  fontOptionsAxisVariants,
  fontOptionsSampleVariants,
  fontOptionsStageVariants,
  fontOptionsVariants,
} from './font-options.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

export interface FontAxis {
  tag: string;
  /** Accessible name of the slider and the field of this axis ("Weight"); used as it is. */
  label: string;
  min: number;
  max: number;
}
export interface FontOptionsValue {
  axes: Record<string, number>;
}

export interface FontOptionsProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  /** Sample text. */
  sample?: ReactNode;
  /** font-family of the sample (data), e.g. "Newsreader, serif". */
  cssFamily?: string;
  axes: FontAxis[];
  value?: FontOptionsValue;
  defaultValue?: FontOptionsValue;
  disabled?: boolean;
  onValueChange?: (value: FontOptionsValue) => void;
  /** Corner radius of the sample stage (default lg). */
  radius?: BlockRadius | undefined;
}

const DEFAULT_VALUE: FontOptionsValue = { axes: { wght: 600, opsz: 36 } };

/** Variable axes of a font, with a live sample set in the current face. */
export function FontOptions({
  sample = 'Quiet glass, 0.5 fl oz',
  cssFamily,
  axes,
  value,
  defaultValue,
  disabled = false,
  onValueChange,
  radius,
  className,
  ...props
}: FontOptionsProps): JSX.Element {
  const [current, setCurrent] = useControllableState<FontOptionsValue>({
    value,
    defaultValue: defaultValue ?? DEFAULT_VALUE,
    onChange: onValueChange,
  });
  const axisValue = (a: FontAxis) => current.axes[a.tag] ?? a.min;
  const setAxis = (tag: string, v: number) =>
    setCurrent({ ...current, axes: { ...current.axes, [tag]: v } });

  const vars = cssVars({
    '--face': cssFamily ?? 'inherit',
    '--fvs': axes.map((a) => `"${a.tag}" ${axisValue(a)}`).join(', ') || 'normal',
  });

  return (
    <div data-slot="font-options" className={cn(fontOptionsVariants(), className)} {...props}>
      <div data-slot="font-options-stage" className={cn(fontOptionsStageVariants({ radius }))}>
        <div
          data-slot="font-options-sample"
          aria-hidden
          className={fontOptionsSampleVariants()}
          style={vars}
        >
          {sample}
        </div>
      </div>
      <div data-slot="font-options-axes" className={fontOptionsAxesVariants()}>
        {axes.map((a) => (
          <div key={a.tag} data-slot="font-options-axis" className={fontOptionsAxisVariants()}>
            <span data-slot="font-options-axis-tag" className={fontOptionsAxisTagVariants()}>
              {a.tag}
            </span>
            <Slider
              data-slot="font-options-axis-slider"
              aria-label={a.label}
              min={a.min}
              max={a.max}
              step={1}
              value={axisValue(a)}
              disabled={disabled}
              onValueChange={(v) => setAxis(a.tag, v)}
            />
            <span data-slot="font-options-axis-field" className="flex w-axis-field-w">
              <NumberField
                aria-label={a.label}
                min={a.min}
                max={a.max}
                step={1}
                value={axisValue(a)}
                disabled={disabled}
                containerClassName="w-full"
                onValueChange={(v) => setAxis(a.tag, v)}
              />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
