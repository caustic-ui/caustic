'use client';
import { useRef, type ComponentProps, type KeyboardEvent, type JSX } from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import type { Radius, Size, Variant } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import {
  colorPickerSwatchDotVariants,
  colorPickerSwatchVariants,
  colorPickerSwatchesVariants,
} from './color-picker-swatches.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

export interface SwatchItem {
  id: string;
  /** Any CSS color: a hex or a var(--cs-...) token color. */
  color: string;
  /** Accessible name; token labels should say so ("accent token"). */
  label: string;
  /** Token swatch: carries the token dot. */
  token?: boolean;
}

export interface ColorPickerSwatchesProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'children'
> {
  /** Swatch items rendered in the radio group. */
  items: SwatchItem[];
  /** Swatch frame: outline (default, a hairline on each swatch), solid (bare colour), soft (hairline on a tray) or ghost (hairline under the pointer). */
  variant?: Exclude<Variant, 'subtle'>;
  /** Swatch corner radius, by radius token (default sm). */
  radius?: Radius;
  /** Gap between swatches: xs, sm, md (default) or lg. */
  size?: Exclude<Size, 'xl'>;
  /** Controlled id of the picked swatch. */
  value?: string;
  /** Uncontrolled initial swatch id. */
  defaultValue?: string;
  /** Called when a swatch is picked. */
  onValueChange?: (id: string) => void;
  /** Grid columns: 9 in the full picker, 8 in the compact one. */
  columns?: number;
}

/**
 * ColorPicker.Swatches: a radio group of equal palette swatches; the checked one is marked by a 2px ink outline set 2px off the swatch
 * (no ring), token swatches carry a token dot. ColorPicker renders it in the swatches section; it also works on its own.
 */
export function ColorPickerSwatches({
  items,
  value,
  defaultValue = '',
  onValueChange,
  columns = 9,
  variant,
  radius,
  size,
  className,
  style,
  onKeyDown,
  ref: forwardedRef,
  ...props
}: ColorPickerSwatchesProps): JSX.Element {
  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const ref = useRef<HTMLDivElement>(null);
  const tabbable = items.some((i) => i.id === current) ? current : items[0]?.id;
  const keyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    const nodes = [...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? [])];
    const i = nodes.findIndex((n) => n === document.activeElement);
    const next = nodes[(Math.max(i, 0) + step + nodes.length) % nodes.length];
    if (!next) return;
    e.preventDefault();
    next.focus();
    setCurrent(next.dataset.id ?? '');
  };
  const mergedRef = useMergedRefs(ref, forwardedRef);
  return (
    <div
      role="radiogroup"
      data-slot="color-picker-swatches"
      className={cn(
        colorPickerSwatchesVariants({ swatchVariant: variant, swatchGap: size }),
        className,
      )}
      {...props}
      ref={mergedRef}
      style={{ ...cssVars({ '--swatch-cols': `repeat(${columns}, minmax(0, 1fr))` }), ...style }}
      onKeyDown={keyDown}
    >
      {items.map((item) => {
        const checked = item.id === current;
        return (
          <button
            key={item.id}
            type="button"
            role="radio"
            data-slot="color-picker-swatch"
            data-id={item.id}
            data-token={item.token || undefined}
            aria-checked={checked}
            aria-label={item.label}
            tabIndex={item.id === tabbable ? 0 : -1}
            onClick={() => setCurrent(item.id)}
            className={colorPickerSwatchVariants({ swatchVariant: variant, swatchRadius: radius })}
            style={cssVars({ '--swatch': item.color })}
          >
            {item.token ? (
              <span
                data-slot="color-picker-swatch-dot"
                aria-hidden
                className={colorPickerSwatchDotVariants()}
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
