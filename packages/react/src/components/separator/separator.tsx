'use client';
import type { ComponentProps, ReactNode, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { Size } from '../../lib/common-props.ts';
import {
  separatorLabelVariants,
  separatorLineVariants,
  separatorVariants,
} from './separator.variants.ts';

export interface SeparatorProps extends Omit<ComponentProps<'div'>, 'children'> {
  orientation?: 'horizontal' | 'vertical';
  /** Line thickness and the label type and gap: xs, sm, md (default) or lg. */
  size?: Exclude<Size, 'xl'> | undefined;
  /** Space kept on both sides across the line (above and below a horizontal rule, beside a vertical one): none (default), xs 4, sm 8, md 16, lg 24, xl 32 px. */
  spacing?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** true (default) removes the separator role; false keeps role="separator" with aria-orientation. */
  decorative?: boolean;
  /** Centered label; horizontal only. */
  label?: ReactNode;
  /** Voice of the label. kicker (default): an uppercase section heading. text: a sentence in the flow (an event line such as "Model changed to Sonnet"), keeping its case and normal tracking. */
  labelStyle?: 'kicker' | 'text';
}

/** A divider that fills its container (the full width, or the full height of its row): horizontal, vertical, or a rule with a centered label. */
export function Separator({
  orientation = 'horizontal',
  decorative = true,
  label,
  labelStyle,
  size,
  spacing,
  className,
  ...props
}: SeparatorProps): JSX.Element {
  const labeled =
    label !== null && label !== undefined && label !== false && orientation === 'horizontal';
  const a11y = decorative
    ? { role: 'none' as const }
    : {
        role: 'separator' as const,
        'aria-orientation': orientation === 'vertical' ? ('vertical' as const) : undefined,
      };
  const line = separatorLineVariants({ size });
  return (
    <div
      data-slot="separator"
      data-orientation={orientation}
      {...a11y}
      className={cn(separatorVariants({ orientation, labeled, size, spacing }), className)}
      {...props}
    >
      {labeled ? (
        <>
          <span data-slot="separator-line" aria-hidden className={line} />
          <span
            data-slot="separator-label"
            data-label-style={labelStyle ?? 'kicker'}
            className={separatorLabelVariants({ labelStyle })}
          >
            {label}
          </span>
          <span data-slot="separator-line" aria-hidden className={line} />
        </>
      ) : null}
    </div>
  );
}
