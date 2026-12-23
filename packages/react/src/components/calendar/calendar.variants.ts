import { cva } from 'class-variance-authority';
import {
  blockRadiusClass,
  shadowClass,
  type BlockRadius,
  type Shadow,
} from '../../lib/common-props.ts';
import type { StaticVariantFn, VariantFn } from '../../lib/cva-types.ts';

type CalendarVariantAxes = {
  radius?: BlockRadius;
  shadow?: Shadow;
};

/**
 * Matte surface panel. Uses surface-raised with a whisper-quiet hairline and flat resting shadow (none);
 * overlay hosts such as DatePicker opt into shadow="lg".
 * Common props (lib/common-props.ts); each axis' default is the own look:
 *   radius / shadow the panel (md, elevation none).
 *   size: the day cells, xs 28, sm 32, md 36 (own), lg 40.
 */
export const calendarVariants: VariantFn<CalendarVariantAxes> = cva(
  'relative grid w-calendar max-w-full gap-16 bg-surface-raised p-16 text-text [--cs-focus-offset:var(--color-surface-raised)] inset-ring inset-ring-border-subtle',
  {
    variants: {
      radius: blockRadiusClass,
      shadow: shadowClass,
    },
    defaultVariants: { radius: 'md', shadow: 'none' },
  },
);

export const calendarHeaderVariants: StaticVariantFn = cva(
  'flex items-center justify-between gap-8',
);

/** The title is a button that opens the month/year picker: the month title plus a small chevron, neutral.hover on hover. */
export const calendarTitleVariants: StaticVariantFn = cva(
  'group inline-flex h-control-lg items-center gap-icon-text-sm rounded-sm px-8 text-body font-medium text-text outline-none transition-control hover:bg-fill-hover focus-visible:focus-ring data-[state=open]:bg-fill-hover',
);

/** No column gap: the range span is one continuous box per week. The rows keep a 4px Polar breathing gap. */
export const calendarGridVariants: StaticVariantFn = cva(
  'grid grid-cols-7 gap-x-0 gap-y-4 text-center',
);

export const calendarWeekdayVariants: StaticVariantFn = cva(
  'grid h-control-sm place-items-center text-caption font-normal text-text-tertiary',
);

type CalendarDayVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * A day cell. Selected endpoints fill with the ink solid (surface-inverse with text-inverse, hover included); the days
 * between invert (selected utility: ink fill, paper text, no edge; hover selection.fill-hover). The span (endpoints and
 * the days between) is one continuous box per week: cells touch (no column gap) and the corners round only at a
 * segment's start and end (week, month or range edge). Today is a grey fill (neutral.track, hover neutral.selected)
 * while it is not selected or in range; the dot is gone.
 * Focus is the focus-ring utility, raised above the neighbours, so its gap follows the panel or, on an in-range day, the
 * ink fill (--cs-focus-offset).
 */
export const calendarDayVariants: VariantFn<CalendarDayVariantAxes> = cva(
  [
    'group relative rounded-sm tabular-nums text-text outline-none transition-control',
    'not-data-[today]:hover:bg-fill-hover focus-visible:z-10 focus-visible:focus-ring',
    'data-[today]:not-data-[selected]:not-data-[in-range]:bg-surface-muted data-[today]:not-data-[selected]:not-data-[in-range]:hover:bg-fill-selected',
    'data-[in-range]:not-disabled:selected data-[in-range]:hover:bg-surface-inverse',
    // The selected endpoints: the ink solid, hover included.
    'data-[selected]:bg-surface-inverse data-[selected]:text-text-inverse data-[selected]:hover:bg-surface-inverse',
    'data-[span]:not-data-[segment-start]:rounded-l-none data-[span]:not-data-[segment-end]:rounded-r-none',
    'data-[selected]:font-medium',
    'disabled:pointer-events-none disabled:text-text-disabled',
  ],
  {
    variants: {
      size: {
        xs: 'h-control-md text-small font-medium',
        sm: 'h-control-lg text-small font-medium',
        md: 'h-calendar-day text-body',
        lg: 'h-control-xl text-body font-medium',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** Shortcut row: hairline on top, symmetric 16px above and below the divider. */
export const calendarFooterVariants: StaticVariantFn = cva(
  'flex flex-wrap gap-8 border-t border-border-subtle pt-16',
);

/** Month/year picker (inside a Popover size xs): two scrolling columns side by side. */
export const calendarPickerVariants: StaticVariantFn = cva('grid grid-cols-2 gap-4');

/** One column: a listbox that scrolls (max 220px); 4px padding keeps the option focus ring inside the scroll clip. */
export const calendarPickerColumnVariants: StaticVariantFn = cva(
  'relative grid max-h-listbox-max content-start gap-4 overflow-y-auto overscroll-contain p-4 outline-none',
);

/** A month or year row: 32px, sm radius, fill-hover on hover; the shown month and year use the selected utility. */
export const calendarPickerOptionVariants: StaticVariantFn = cva(
  'flex h-control-lg shrink-0 cursor-default select-none items-center rounded-sm px-12 py-4 text-body tabular-nums text-text outline-none transition-control hover:bg-fill-hover focus-visible:focus-ring data-[selected]:selected data-[selected]:hover:bg-surface-inverse',
);
