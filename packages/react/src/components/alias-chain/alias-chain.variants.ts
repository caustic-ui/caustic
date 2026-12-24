import { cva } from 'class-variance-authority';
import { gapClass, type Gap } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

// AliasChain has no colour, variant, radius or elevation prop: it is a read-only path of token chips (the token Badge) joined by
// an arrow (the ArrowRight icon, text.tertiary). size is passed to the chips; gap spaces chip and arrow.

const GAP_AUTO = 'gap-6';

/** The chain: a wrapping line. Its own gap is fixed at 6px (between a chip and the next segment, and between wrapped lines); the gap prop only spaces an arrow from its chip. */
export const aliasChainVariants: StaticVariantFn = cva(
  'm-0 flex list-none flex-wrap items-center gap-6 p-0',
);

type AliasChainItemVariantAxes = { gap?: Gap };

/** A chip with the arrow that leads into it (every item but the first), so a wrapped line starts with its arrow and the arrow never dangles at a line end. The arrow lives inside the li: an ol holds only list items. */
export const aliasChainItemVariants: VariantFn<AliasChainItemVariantAxes> = cva(
  'inline-flex items-center',
  {
    variants: { gap: gapClass },
    defaultVariants: { gap: 'auto' },
    compoundVariants: [{ gap: 'auto', className: GAP_AUTO }],
  },
);

type AliasChainArrowVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/** The arrow, sized by the name in the chip; its centre is the chip centre; tertiary like the other separators. */
export const aliasChainArrowVariants: VariantFn<AliasChainArrowVariantAxes> = cva(
  'inline-flex flex-none items-center justify-center text-text-tertiary',
  {
    variants: {
      size: {
        xs: '[&_svg]:size-icon-code-sm',
        sm: '[&_svg]:size-icon-code-sm',
        md: '[&_svg]:size-icon-code-sm',
        lg: '[&_svg]:size-icon-code',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** The resolved chip: one step stronger edge, primary text, medium weight. */
export const aliasChainResolvedClass = 'font-medium [--chip-edge:var(--cs-color-border-strong)]';

/** The chip has no leading icon or swatch, so the token form's 4px start inset (made for an icon) would lean the name to the left: the inset is symmetric and equals Badge's chip padding at the same size (6 / 8 / 10 / 12). Height already matches Badge (20 / 24 / 28 / 32). */
export const aliasChainChipPadding = { xs: 'px-6', sm: 'px-8', md: 'px-10', lg: 'px-12' } as const;
