import { cva } from 'class-variance-authority';
import { gapClass, radiusClass, type Gap, type Radius } from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

// Choice group. A bare grid: the items are the visible boxes. layout (answer, card) sets the item skin, the gap and the
// default columns. Every item reads the common props:
//   surface  borderless matte bg-surface option rows/cards (default)
//   outline  transparent with a 1px schematic hairline
// selection says how a chosen item is marked (the group's selection prop):
//   invert  the default: the chosen item inverts to ink (surface-inverse with text-inverse) in every variant, and its
//           indicator inverts with it (the mark is paper with an ink dot)
//   tint    no inversion: the chosen item takes the fill-selected wash with its text unchanged, and a 1px inside edge
//           one step stronger than the resting edge (border-strong). The indicator is an ink disc with a paper dot.
// Hover is the fill-hover overlay, a background image over the face, so the face colour stays under it. Disabled is a
// colour, not opacity, and drops the chosen marking of either selection.

export type ChoiceGroupVariant = 'surface' | 'outline';

/** How a chosen item is marked: ink (invert, the default) or a wash with a stronger edge (tint). */
export type ChoiceSelection = 'invert' | 'tint';

type ChoiceGroupVariantAxes = {
  layout?: 'card' | 'answer';
  columns?: 'auto' | '1' | '2' | '3' | '4' | '5';
  gap?: Gap;
};

/** Root: the grid and its gap. auto keeps the gap of the layout (card 10, answer 6). */
export const choiceGroupVariants: VariantFn<ChoiceGroupVariantAxes> = cva('grid w-full', {
  variants: {
    layout: {
      card: 'grid-cols-[repeat(auto-fit,minmax(min(100%,calc(var(--spacing)*180)),1fr))]',
      answer: '',
    },
    columns: {
      auto: '',
      '1': 'grid-cols-1',
      '2': 'grid-cols-2',
      '3': 'grid-cols-3',
      '4': 'grid-cols-4',
      '5': 'grid-cols-5',
    },
    // Space between items (the gap axis). auto is the layout's own gap below.
    gap: gapClass,
  },
  compoundVariants: [
    { gap: 'auto', layout: 'card', className: 'gap-tiles' },
    { gap: 'auto', layout: 'answer', className: 'gap-8' },
  ],
  defaultVariants: { layout: 'answer', columns: 'auto', gap: 'auto' },
});

// The question: balanced prose heading, 4px extra breathing under it so the items group under it. It spans every column.
export const choiceGroupQuestionVariants: StaticVariantFn = cva(
  'col-span-full pb-4 font-ui text-prose text-balance text-text',
);

type ChoiceGroupCardVariantAxes = {
  variant?: ChoiceGroupVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: Radius;
  selection?: 'invert' | 'tint';
};

// ---- layout card ----------------------------------------------------------------------------------------------------
// The card item is a button with its own look: a two-column grid (content | indicator), the face of the variant, the
// padding of the size, the hover and pressed overlays, the focus ring and the chosen marking (selection invert or tint).
export const choiceGroupCardVariants: VariantFn<ChoiceGroupCardVariantAxes> = cva(
  [
    'group/choice relative grid min-w-0 grid-cols-[1fr_auto] content-start items-start font-ui text-text',
    'cursor-pointer text-left no-underline outline-none transition-[box-shadow,background-color,color] duration-quick ease-out',
    'hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
    'active:bg-[image:linear-gradient(var(--cs-color-fill-pressed),var(--cs-color-fill-pressed))]',
    'focus-visible:shadow-focus',
    // Chosen: no elevation and no edge of its own (the selection sets the edge it wants); the focus ring stays.
    'data-[state=checked]:not-disabled:shadow-none data-[state=checked]:not-disabled:inset-ring-0 data-[state=checked]:not-disabled:focus-visible:shadow-focus',
    // Disabled is a colour, not opacity, and drops the inversion. A checked disabled card keeps a 1.5px edge.
    'disabled:pointer-events-none disabled:bg-surface-muted disabled:text-text-disabled disabled:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
    'data-[state=checked]:disabled:shadow-[inset_0_0_0_1.5px_var(--cs-color-border-subtle)]',
    'disabled:[&_[data-slot^=choice-group-]]:text-text-disabled',
  ],
  {
    variants: {
      variant: {
        surface: 'bg-surface',
        outline:
          'bg-transparent inset-ring inset-ring-border-subtle data-[state=unchecked]:not-disabled:hover:inset-ring-border',
      },
      size: {
        xs: 'gap-title-desc p-step-8',
        sm: 'gap-title-desc p-step-12',
        md: 'gap-title-desc p-step-16',
        lg: 'gap-step-8 p-step-24',
      },
      radius: radiusClass,
      selection: {
        // The unchosen hover overlay (every variant) and the ink of a chosen card.
        invert:
          'data-[state=unchecked]:not-disabled:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))] data-[state=checked]:not-disabled:bg-surface-inverse data-[state=checked]:not-disabled:text-text-inverse data-[state=checked]:not-disabled:inset-ring-transparent',
        // The chosen card keeps its text and takes the fill-selected wash and a 1px inside edge one step stronger.
        tint: 'data-[state=checked]:not-disabled:text-text data-[state=checked]:not-disabled:inset-ring data-[state=checked]:not-disabled:bg-fill-selected data-[state=checked]:not-disabled:inset-ring-border-strong',
      },
    },
    compoundVariants: [
      {
        selection: 'tint',
        variant: 'surface',
        className:
          'data-[state=unchecked]:not-disabled:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
      },
      {
        selection: 'tint',
        variant: 'outline',
        className:
          'data-[state=unchecked]:not-disabled:hover:bg-none data-[state=unchecked]:not-disabled:hover:inset-ring-border-strong',
      },
    ],
    defaultVariants: {
      variant: emphasisDefault.ChoiceGroup,
      size: 'md',
      radius: 'md',
      selection: 'invert',
    },
  },
);

type ChoiceGroupCardTitleVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selection?: 'invert' | 'tint';
};

export const choiceGroupCardTitleVariants: VariantFn<ChoiceGroupCardTitleVariantAxes> = cva(
  'col-start-1 row-start-1 font-medium text-balance text-text',
  {
    variants: {
      size: {
        xs: 'text-small font-medium',
        sm: 'text-body',
        md: 'text-body font-medium',
        lg: 'text-title-sm',
      },
      selection: {
        invert: 'group-data-[state=checked]/choice:group-enabled/choice:text-text-inverse',
        tint: '',
      },
    },
    defaultVariants: { size: 'md', selection: 'invert' },
  },
);

type ChoiceGroupCardIndicatorWrapVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

export const choiceGroupCardIndicatorWrapVariants: VariantFn<ChoiceGroupCardIndicatorWrapVariantAxes> =
  cva('col-start-2 row-start-1 inline-flex h-lh shrink-0 items-center text-balance', {
    variants: {
      size: {
        xs: 'text-small',
        sm: 'text-body',
        md: 'text-body',
        lg: 'text-title-sm',
      },
    },
    defaultVariants: { size: 'md' },
  });

type ChoiceGroupCardIndicatorVariantAxes = { selection?: 'invert' | 'tint' };

/**
 * The indicator of a card, top-right: a disc with a dot (single) or a check (multiple). Unchosen it is the surface with a
 * strong edge. Chosen, it is paper with an ink dot under invert, and an ink disc with a paper dot under tint. A disabled
 * indicator drops the marking: disabled face and edge, the dot or check in disabled text.
 */
export const choiceGroupCardIndicatorVariants: VariantFn<ChoiceGroupCardIndicatorVariantAxes> = cva(
  [
    'pointer-events-none inline-grid size-check flex-none place-items-center rounded-full transition-control [&_svg]:size-icon-sm',
    'bg-surface text-surface shadow-[inset_0_0_0_1px_var(--cs-color-border-strong)]',
    'group-data-[type=checkbox]/choice:rounded-sm',
    'group-data-[state=checked]/choice:shadow-none',
    'group-disabled/choice:bg-surface-muted group-disabled/choice:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
    'group-data-[state=checked]/choice:group-disabled/choice:bg-surface-muted group-data-[state=checked]/choice:group-disabled/choice:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
  ],
  {
    variants: {
      selection: {
        invert:
          'group-data-[state=checked]/choice:bg-text-inverse group-data-[state=checked]/choice:text-surface-inverse',
        tint: 'group-data-[state=checked]/choice:bg-surface-inverse group-data-[state=checked]/choice:text-text-inverse',
      },
    },
    defaultVariants: { selection: 'invert' },
  },
);

type ChoiceGroupCardDescriptionVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selection?: 'invert' | 'tint';
};

// Description one short line under the title, tertiary; price a large figure on its own row in tabular figures, its unit
// 4px after it, so the digits line up from card to card and the unit stays attached to the number. Under invert the
// chosen text is the inverted paper (the secondary lines at 75%); under tint it keeps its colour.
// The description is text-small (12px), text-body (13px) on the large card.
export const choiceGroupCardDescriptionVariants: VariantFn<ChoiceGroupCardDescriptionVariantAxes> =
  cva('col-start-1 font-normal text-pretty text-text-secondary', {
    variants: {
      size: { xs: 'text-small', sm: 'text-small', md: 'text-small', lg: 'text-body' },
      selection: {
        invert:
          'group-data-[state=checked]/choice:group-enabled/choice:text-text-inverse-secondary',
        tint: '',
      },
    },
    defaultVariants: { size: 'md', selection: 'invert' },
  });
type ChoiceGroupPriceVariantAxes = { selection?: 'invert' | 'tint' };

export const choiceGroupPriceVariants: VariantFn<ChoiceGroupPriceVariantAxes> = cva(
  'col-span-full inline-flex items-baseline gap-4 pt-8 text-title-lg tabular-nums text-text',
  {
    variants: {
      selection: {
        invert: 'group-data-[state=checked]/choice:group-enabled/choice:text-text-inverse',
        tint: '',
      },
    },
    defaultVariants: { selection: 'invert' },
  },
);
type ChoiceGroupPriceUnitVariantAxes = { selection?: 'invert' | 'tint' };

export const choiceGroupPriceUnitVariants: VariantFn<ChoiceGroupPriceUnitVariantAxes> = cva(
  'text-caption text-text-tertiary',
  {
    variants: {
      selection: {
        invert:
          'group-data-[state=checked]/choice:group-enabled/choice:text-text-inverse-secondary',
        tint: '',
      },
    },
    defaultVariants: { selection: 'invert' },
  },
);

/** Decorative glyph beside a card title. */
export const choiceGroupIconVariants: StaticVariantFn = cva(
  'inline-grid size-check place-items-center text-text [&_svg]:size-full',
);

type ChoiceGroupAnswerVariantAxes = {
  variant?: ChoiceGroupVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  radius?: Radius;
  selection?: 'invert' | 'tint';
};

// ---- layout answer --------------------------------------------------------------------------------------------------
// Rows of an indicator column and the text. variant is the row face, size the padding and type, radius by token.
export const choiceGroupAnswerVariants: VariantFn<ChoiceGroupAnswerVariantAxes> = cva(
  [
    'group grid grid-cols-[var(--cs-icon-lg)_1fr] items-start gap-8 text-left font-ui text-text',
    'outline-none transition-control focus-visible:shadow-focus',
    // Chosen: no elevation of the row's own; the selection sets its edge. The focus ring stays in both.
    'data-[state=checked]:not-disabled:shadow-none data-[state=checked]:not-disabled:focus-visible:shadow-focus',
    // Disabled is a colour: the text and edge drop to the disabled text colour; a chosen disabled row keeps a 1.5px edge.
    'disabled:pointer-events-none disabled:text-text-disabled disabled:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
    'data-[state=checked]:disabled:shadow-[inset_0_0_0_1.5px_var(--cs-color-border-subtle)]',
  ],
  {
    variants: {
      variant: {
        surface: 'bg-surface',
        // The hairline steps from border-subtle to border on hover, keeping resting rows quiet.
        outline:
          'bg-transparent inset-ring inset-ring-border-subtle data-[state=unchecked]:not-disabled:hover:inset-ring-border',
      },
      size: {
        xs: 'p-step-8 text-caption',
        sm: 'p-step-8 text-small font-medium',
        md: 'p-step-12 text-body',
        lg: 'p-step-16 text-body font-medium',
      },
      radius: radiusClass,
      selection: {
        // The unchosen hover overlay (every variant) and the ink of a chosen row.
        invert:
          'data-[state=unchecked]:not-disabled:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))] data-[state=checked]:not-disabled:bg-surface-inverse data-[state=checked]:not-disabled:text-text-inverse data-[state=checked]:not-disabled:inset-ring-transparent',
        // The chosen row takes the fill-selected wash and a 1px inside edge one step stronger. Its text keeps its colour.
        tint: 'data-[state=checked]:not-disabled:inset-ring data-[state=checked]:not-disabled:bg-fill-selected data-[state=checked]:not-disabled:inset-ring-border-strong',
      },
    },
    compoundVariants: [
      {
        selection: 'tint',
        variant: 'surface',
        className:
          'data-[state=unchecked]:not-disabled:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]',
      },
    ],
    defaultVariants: {
      variant: emphasisDefault.ChoiceGroup,
      size: 'md',
      radius: 'md',
      selection: 'invert',
    },
  },
);

type ChoiceGroupAnswerIndicatorVariantAxes = {
  type?: 'single' | 'multiple';
  selection?: 'invert' | 'tint';
};

// The mark of a row: a disc (single) or a rounded square (multiple) with its dot or check in currentColor. Chosen, it is
// paper with an ink dot under invert, and an ink disc with a paper dot under tint.
export const choiceGroupAnswerIndicatorVariants: VariantFn<ChoiceGroupAnswerIndicatorVariantAxes> =
  cva(
    [
      'pointer-events-none inline-grid size-check shrink-0 place-items-center bg-surface text-surface shadow-[inset_0_0_0_1px_var(--cs-color-border-strong)] group-data-[state=checked]:shadow-none transition-control',
      'group-disabled:bg-surface-muted group-disabled:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] group-disabled:text-text-disabled',
      'group-data-[state=checked]:group-disabled:bg-surface-muted group-data-[state=checked]:group-disabled:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
    ],
    {
      variants: {
        type: { single: 'rounded-full', multiple: 'rounded-sm' },
        selection: {
          invert:
            'group-data-[state=checked]:bg-text-inverse group-data-[state=checked]:text-surface-inverse',
          tint: 'group-data-[state=checked]:bg-surface-inverse group-data-[state=checked]:text-text-inverse',
        },
      },
      defaultVariants: { type: 'single', selection: 'invert' },
    },
  );

type ChoiceGroupAnswerDescriptionVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selection?: 'invert' | 'tint';
};

// The description sits inside the title block, 4px under the label, so it aligns with the label. Under invert a chosen
// description is the inverted paper at 75%; under tint it keeps its colour. xs and sm are caption, md and lg are small.
export const choiceGroupAnswerDescriptionVariants: VariantFn<ChoiceGroupAnswerDescriptionVariantAxes> =
  cva(
    'block pt-4 font-normal text-pretty text-text-secondary group-disabled:text-text-disabled group-data-[state=checked]:group-disabled:text-text-disabled',
    {
      variants: {
        size: { xs: 'text-caption', sm: 'text-caption', md: 'text-small', lg: 'text-small' },
        selection: { invert: 'group-data-[state=checked]:text-text-inverse-secondary', tint: '' },
      },
      defaultVariants: { size: 'md', selection: 'invert' },
    },
  );

/** The layout values of the group: answer rows (the default) or whole-card options. */
export type ChoiceLayout = 'answer' | 'card';
