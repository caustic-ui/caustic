'use client';
import type { ComponentProps, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Size } from '../../lib/common-props.ts';
import { parseHex } from '../../lib/color-math.ts';
import {
  colorTileAuditVariants,
  colorTileFooterVariants,
  colorTileMarkVariants,
  colorTileNameVariants,
  colorTileValueVariants,
  colorTileVariants,
} from './color-tile.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

export interface ColorTileAudit {
  /** Label of the background tested against ("White"). */
  against: string;
  ratio: number;
  /** ratio >= 4.5 */
  pass: boolean;
}

export interface ColorTileProps extends Omit<ComponentProps<'div'>, 'children' | 'color'> {
  /** Token name, the display line. */
  name: string;
  /** CSS color that fills the whole tile; set as --tile-bg. */
  color: string;
  /** Text color on the tile; set as --tile-fg. Unset: light or dark text, whichever contrasts more with a hex color (light for any other CSS color). */
  onColor?: string | undefined;
  /** Value text, as written ("#B4532A"). */
  value: string;
  audit: ColorTileAudit[];
  /** Hidden word after the ratio of a passing audit; the check mark is decorative. Default "passes". */
  passLabel?: string | undefined;
  /** Hidden word after the ratio of a failing audit; the cross is decorative. Default "fails". */
  failLabel?: string | undefined;
  /** Width and type: xs, sm, md (default), lg. The tile is always portrait, 3:4 (taller than wide). */
  size?: Exclude<Size, 'xl'> | undefined;
  /** Corner of the tile. Default lg. */
  radius?: BlockRadius | undefined;
}

const channel = (v: number) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

/** Light or dark text for a hex background: the one with the higher contrast ratio. Other CSS colors fall back to light. */
function onColorFor(color: string): string {
  const rgb = color.startsWith('#') ? parseHex(color.slice(1)) : null;
  if (!rgb) return '#fff';
  const lum = 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
  return 1.05 / (lum + 0.05) >= (lum + 0.05) / 0.05 ? '#fff' : '#000';
}

/** Read-only color token card: the color fills the tile, the name, value and contrast audit overlay it in a serif display face. */
export function ColorTile({
  name,
  color,
  onColor,
  value,
  audit,
  passLabel = 'passes',
  failLabel = 'fails',
  size,
  radius,
  className,
  style,
  ...props
}: ColorTileProps): JSX.Element {
  const vars = {
    ...style,
    ...cssVars({ '--tile-bg': color, '--tile-fg': onColor ?? onColorFor(color) }),
  };
  return (
    <div
      role="group"
      aria-label={name}
      data-slot="color-tile"
      data-size={size ?? 'md'}
      className={cn(colorTileVariants({ size, radius }), className)}
      style={vars}
      {...props}
    >
      <b data-slot="color-tile-name" className={colorTileNameVariants({ size })}>
        {name}
      </b>
      <div data-slot="color-tile-footer" className={colorTileFooterVariants()}>
        <span data-slot="color-tile-value" className={colorTileValueVariants()}>
          {value}
        </span>
        <div data-slot="color-tile-audit" className={colorTileAuditVariants()}>
          {audit.map((a) => {
            const result = a.pass ? 'pass' : 'fail';
            return (
              <span
                key={a.against}
                data-slot="color-tile-audit-item"
                className="inline-flex items-baseline gap-4"
              >
                <span>{a.against}</span>
                <span
                  data-slot="color-tile-mark"
                  data-result={result}
                  className={colorTileMarkVariants({ result })}
                >
                  {/* The glyph is decorative: the hidden word carries the result. */}
                  <span aria-hidden="true">{a.pass ? '✓' : '✗'}</span> {a.ratio.toFixed(1)}
                  <span className="sr-only"> {a.pass ? passLabel : failLabel}</span>
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
