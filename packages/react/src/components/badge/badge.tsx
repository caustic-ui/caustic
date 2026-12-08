'use client';
import type { ComponentProps, ReactNode, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { Radius, Size, Tone } from '../../lib/common-props.ts';
import { DotOrb } from '../../icons/dot-orb.tsx';
import {
  categoryKey,
  categoryTagClass,
  type CategoryIndex,
  type CategoryKind,
} from '../../lib/category.ts';
import {
  badgeCategoryTokenClass,
  badgeIconVariants,
  badgeLeadVariants,
  badgeTokenLabelClass,
  badgeTokenVariants,
  badgeSwatchVariants,
  badgeVariants,
  type BadgeVariant,
} from './badge.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

export interface BadgeProps extends ComponentProps<'span'> {
  /** Colour family. neutral is ink; the status tones carry their own wash, solid, edge and text. category takes one of the nine category hues, chosen with category, for a plugin kind or group; never for a status. */
  tone?: Tone | 'category';
  /** The hue of tone category: 1 to 9 (1 green … 9 pink), or a kind: inject cobalt, hook yellow, drive purple, tool green, block neutral. Unset is blue. Ignored unless tone is category. */
  category?: CategoryIndex | CategoryKind;
  /** Emphasis: soft (default) tinted fill or outline hairline edge. */
  variant?: BadgeVariant;
  /** Corner radius: full (pill) by default, xs is the square tag. Mono and lead default to sm. */
  radius?: Radius;
  /** Height and type: xs 18, sm 20 (default), md 24, lg 28. */
  size?: Exclude<Size, 'xl'>;
  /** Leading icon (with token: the token kind icon, tertiary). */
  icon?: ReactNode;
  /** Leading status mark: a 1.5px ring in the tone colour. Never a solid disc. */
  dot?: boolean;
  /** Leading colour square: a CSS colour string, or an element rendered inside it. Ringed in border. */
  swatch?: ReactNode;
  /** Token name form: the label sits on the sunken well (or the tone wash) with an edge; the label truncates from the start. */
  token?: boolean;
  /** Leading grade ("AA"): the tone solid with its on colour. Gives the contrast shape. */
  lead?: ReactNode;
  /** Label or count. */
  children?: ReactNode;
}

const present = (n: ReactNode) => n !== null && n !== undefined && n !== false;

/** Small read-only status or count label, token name (token, swatch) or graded result (lead). Use Chip for removable tokens and Kbd for keys. */
export function Badge({
  tone: toneProp,
  variant: variantProp,
  radius: radiusProp,
  category,
  size,
  icon,
  dot = false,
  swatch,
  token = false,
  lead,
  className,
  children,
  ...props
}: BadgeProps): JSX.Element {
  const tone: Tone | 'category' = toneProp ?? 'neutral';
  const variant: BadgeVariant = variantProp ?? 'soft';
  const sz = size ?? 'xs';
  const hasLead = present(lead);
  // The token and lead forms keep their own sm corner unless a radius is given.
  const radius: Radius | undefined = radiusProp ?? (token || hasLead ? 'sm' : undefined);
  // Category: the hue of the index or kind (blue when unset). block is the neutral kind, so it takes the neutral classes.
  const key = tone === 'category' ? categoryKey(category) : undefined;
  const hueClass =
    key !== undefined && key !== 'block'
      ? token
        ? badgeCategoryTokenClass[key]
        : categoryTagClass(variant, key)
      : '';
  const colour: Tone | 'category' = tone === 'category' && hueClass === '' ? 'neutral' : tone;
  const root = token
    ? badgeTokenVariants({ tone: colour, variant, radius: radius ?? 'sm', size: sz })
    : badgeVariants({ tone: colour, variant, radius, size: sz, lead: hasLead });
  const color = typeof swatch === 'string' ? swatch : undefined;
  return (
    <span
      data-slot="badge"
      data-tone={tone}
      data-category={key}
      data-variant={variant}
      data-token={token || undefined}
      className={cn(root, hueClass, className)}
      {...props}
    >
      {present(swatch) ? (
        <span
          data-slot="badge-swatch"
          aria-hidden
          className={badgeSwatchVariants({ size: sz })}
          style={color ? cssVars({ '--swatch': color }) : undefined}
        >
          {color ? null : swatch}
        </span>
      ) : null}
      {icon ? (
        <span data-slot="badge-icon" aria-hidden className={badgeIconVariants({ size: sz, token })}>
          {icon}
        </span>
      ) : null}
      {/* The status mark is the still DotOrb in the badge text colour, so it follows tone and variant. */}
      {dot ? (
        <span
          data-slot="badge-dot"
          aria-hidden
          className="inline-flex size-icon-xs shrink-0 items-center justify-center"
        >
          <DotOrb state="listening" tone="current" kind="mark" size={12} live={false} />
        </span>
      ) : null}
      {/* The lead pill is neutral for a category badge: the grade reads as ink, and the hue stays on the root. */}
      {hasLead ? (
        <span
          data-slot="badge-lead"
          className={badgeLeadVariants({
            tone: tone === 'category' ? 'neutral' : tone,
            on: variant,
            size: sz,
          })}
        >
          {lead}
        </span>
      ) : null}
      {token && present(children) ? (
        // A long path truncates from the front so the useful end (".solid") stays visible: the label runs rtl (ellipsis at
        // the start) and the text sits in an ltr isolate so the dots keep their order. title carries the full path.
        <span
          data-slot="badge-label"
          title={typeof children === 'string' ? children : undefined}
          className={badgeTokenLabelClass}
        >
          <bdi dir="ltr">{children}</bdi>
        </span>
      ) : hasLead && present(children) ? (
        <span data-slot="badge-label">{children}</span>
      ) : (
        children
      )}
    </span>
  );
}
