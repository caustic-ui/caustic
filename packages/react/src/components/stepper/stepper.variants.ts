import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

type StepperVariantAxes = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  stepGap?: 'auto' | 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
};

// The root. --stepper-solid is the colour of the busy glint and the default particles: ink (surface-inverse, the 2.0 emphasis).
// size steps the whole step, not only its type:
//   --stepper-line   the line height of the name, which the marks and the vertical separator groove centre on
//   --stepper-rail   the height of the major groove (the separator); a fine groove is half of it
//   --stepper-glyph  the check, cross and dash
//   --stepper-live   the live mark box (the default particles scale to it from their 14px drawing)
//   --stepper-vgap-auto the space between steps of a column when stepGap is unset (12, 16, 24, 32)
//   --stepper-rail-gap  the vertical space between the horizontal groove rail and the step head below
//   --stepper-head-gap  the horizontal space between the step mark and the title/description column
// The name's type steps with it: xs caption 11/16, sm small 12/16, md body 14/20, lg prose 16/24.
export const stepperVariants: VariantFn<StepperVariantAxes> = cva(
  'w-full text-start [--stepper-solid:var(--cs-color-surface-inverse)]',
  {
    variants: {
      size: {
        xs: '[--stepper-line:16px] [--stepper-rail:10px] [--stepper-groove:6px] [--stepper-glyph:12px] [--stepper-live:12px] [--stepper-live-scale:0.857] [--stepper-vgap-auto:12px] [--stepper-rail-gap:8px] [--stepper-head-gap:8px]',
        sm: '[--stepper-line:16px] [--stepper-rail:12px] [--stepper-groove:7px] [--stepper-glyph:14px] [--stepper-live:14px] [--stepper-live-scale:1] [--stepper-vgap-auto:16px] [--stepper-rail-gap:12px] [--stepper-head-gap:8px]',
        md: '[--stepper-line:20px] [--stepper-rail:14px] [--stepper-groove:8px] [--stepper-glyph:16px] [--stepper-live:16px] [--stepper-live-scale:1.143] [--stepper-vgap-auto:24px] [--stepper-rail-gap:12px] [--stepper-head-gap:8px]',
        lg: '[--stepper-line:24px] [--stepper-rail:16px] [--stepper-groove:10px] [--stepper-glyph:16px] [--stepper-live:20px] [--stepper-live-scale:1.429] [--stepper-vgap-auto:32px] [--stepper-rail-gap:16px] [--stepper-head-gap:12px]',
      },
      // The space between steps. auto gives horizontal columns 24px of clear separation (so interactive focus rings never
      // collide with the sibling index) and vertical steps their size's own rhythm.
      stepGap: {
        auto: '[--stepper-gap:24px]',
        none: '[--stepper-gap:0px] [--stepper-vgap:0px]',
        xs: '[--stepper-gap:var(--cs-gap-xs)] [--stepper-vgap:8px]',
        sm: '[--stepper-gap:var(--cs-gap-sm)] [--stepper-vgap:12px]',
        md: '[--stepper-gap:var(--cs-gap-md)] [--stepper-vgap:16px]',
        lg: '[--stepper-gap:var(--cs-gap-lg)] [--stepper-vgap:24px]',
        xl: '[--stepper-gap:var(--cs-gap-xl)] [--stepper-vgap:32px]',
      },
    },
    defaultVariants: { size: 'md', stepGap: 'auto' },
  },
);

type StepperStepsVariantAxes = { layout?: 'horizontal' | 'vertical' };

/** The step list: a row of equal columns (horizontal) or a column (max-width 420). */
export const stepperSteps: VariantFn<StepperStepsVariantAxes> = cva(
  'm-0 w-full list-none p-0 [--stepper-lit:var(--cs-color-surface-inverse)]',
  {
    variants: {
      layout: {
        horizontal: 'flex min-w-0 items-start gap-x-[var(--stepper-gap,0px)]',
        vertical: 'grid max-w-stepper-max',
      },
    },
    defaultVariants: { layout: 'horizontal' },
  },
);

type StepperItemVariantAxes = { orientation?: 'horizontal' | 'vertical' };

// Horizontal: equal columns, the groove rail over the head. A narrow row (data-compact) lets the current column take its own width
// and the others share the rest, never less than their marks. Vertical: the rail down the start edge, the text one rail and 12px in, stepGap between steps.
export const stepperItem: VariantFn<StepperItemVariantAxes> = cva('relative', {
  variants: {
    orientation: {
      horizontal:
        'grid flex-1 basis-0 content-start gap-y-(--stepper-rail-gap) min-w-0 in-data-compact:not-data-[status=current]:min-w-16 data-[status=current]:in-data-[compact=current]:flex-initial',
      vertical:
        'min-w-0 [--stepper-text-inset:12px] ps-[calc(var(--stepper-rail)+var(--stepper-text-inset))] pb-[var(--stepper-vgap,var(--stepper-vgap-auto))] last:pb-0',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});

/** The head of a step: mark and text column, aligned flush with the groove bar start. */
export const stepperHeadClass =
  'flex w-full min-w-0 items-start text-start gap-(--stepper-head-gap)';

type StepperRailVariantAxes = { orientation?: 'horizontal' | 'vertical' };

// The groove rail: a lens profile unrolled. Each step is one run of grooves whose spacing tightens toward the next step,
// opened by a major groove anchor. Done steps light every groove in crisp 2px surface-inverse ink; the current step lights
// its leading grooves (or runs a glint while busy) against quiet 1px border grooves so progress is scannable at a glance.
export const stepperRail: VariantFn<StepperRailVariantAxes> = cva('block', {
  variants: {
    orientation: {
      horizontal: 'relative h-(--stepper-rail) w-full',
      vertical: 'absolute start-0 top-0 h-full w-(--stepper-rail)',
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});
type StepperMajorVariantAxes = { orientation?: 'horizontal' | 'vertical'; lit?: boolean };

/** The separator groove at the start of the step. Bold 2px ink once reached, quiet 1px border when upcoming. */
export const stepperMajor: VariantFn<StepperMajorVariantAxes> = cva(
  'absolute rounded-full transition-colors duration-slow ease-out',
  {
    variants: {
      orientation: {
        horizontal: 'start-0 top-0 h-(--stepper-rail)',
        vertical: 'start-0 top-[calc(var(--stepper-line)/2-0.5px)] w-(--stepper-rail)',
      },
      lit: { true: 'bg-surface-inverse opacity-100', false: 'bg-border' },
    },
    compoundVariants: [
      { orientation: 'horizontal', lit: true, className: 'w-2' },
      { orientation: 'horizontal', lit: false, className: 'w-px' },
      {
        orientation: 'vertical',
        lit: true,
        className: 'top-[calc(var(--stepper-line)/2-1px)] h-2',
      },
      { orientation: 'vertical', lit: false, className: 'h-px' },
    ],
    defaultVariants: { orientation: 'horizontal', lit: false },
  },
);
type StepperGrooveVariantAxes = {
  orientation?: 'horizontal' | 'vertical';
  light?: 'lit' | 'dim' | 'rest' | 'glint' | 'danger';
  skipped?: boolean;
};

/** One groove. Its place along the rail is set inline: t(1.35 − 0.35t), t = k/n. */
export const stepperGroove: VariantFn<StepperGrooveVariantAxes> = cva(
  'absolute rounded-full transition-colors duration-slow ease-out',
  {
    variants: {
      orientation: {
        horizontal:
          'start-(--at) top-[calc((var(--stepper-rail)-var(--stepper-groove))/2)] h-(--stepper-groove)',
        vertical:
          'start-[calc((var(--stepper-rail)-var(--stepper-groove))/2)] top-(--at) w-(--stepper-groove)',
      },
      light: {
        lit: 'bg-surface-inverse opacity-100',
        dim: 'bg-text opacity-100',
        rest: 'bg-border',
        glint: 'animate-glint bg-(--stepper-solid) [animation-delay:var(--delay)]',
        danger: 'bg-danger-solid opacity-100',
      },
      skipped: { true: '', false: '' },
    },
    compoundVariants: [
      { orientation: 'horizontal', light: ['lit', 'dim', 'danger'], className: 'w-2' },
      { orientation: 'horizontal', light: 'glint', className: 'w-[1.5px]' },
      { orientation: 'horizontal', light: 'rest', className: 'w-px' },
      { orientation: 'vertical', light: ['lit', 'dim', 'danger'], className: 'h-2' },
      { orientation: 'vertical', light: 'glint', className: 'h-[1.5px]' },
      { orientation: 'vertical', light: 'rest', className: 'h-px' },
      {
        orientation: 'horizontal',
        skipped: true,
        className: 'top-[calc((var(--stepper-rail)-2px)/2)] h-2',
      },
      {
        orientation: 'vertical',
        skipped: true,
        className: 'start-[calc((var(--stepper-rail)-2px)/2)] w-2',
      },
    ],
    defaultVariants: { orientation: 'horizontal', light: 'rest', skipped: false },
  },
);

type StepperMarkVariantAxes = {
  status?: 'done' | 'current' | 'upcoming' | 'failed' | 'skipped';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

// The mark before the name, on the name's line (--stepper-line high):
//   upcoming  the two-digit index, text-tertiary (tabular)
//   current   the live mark: the app's own (live prop) or the default particle orb; still unless busy
//   done      a crisp check stroke, text
//   failed    a cross stroke, danger-text
//   skipped   a dash, text-tertiary
export const stepperMark: VariantFn<StepperMarkVariantAxes> = cva(
  'relative grid h-(--stepper-line) min-w-(--stepper-glyph) shrink-0 place-items-center [&_svg]:size-(--stepper-glyph)',
  {
    variants: {
      status: {
        done: 'text-text',
        current: 'w-(--stepper-live)',
        upcoming: 'text-text-tertiary tabular-nums',
        failed: 'text-danger-text',
        skipped: 'text-text-tertiary',
      },
      size: { xs: '', sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      { status: 'upcoming', size: ['xs', 'sm'], className: 'text-caption font-medium' },
      { status: 'upcoming', size: ['md', 'lg'], className: 'text-small font-medium' },
    ],
    defaultVariants: { status: 'upcoming', size: 'md' },
  },
);

type StepperLabelVariantAxes = {
  status?: 'done' | 'current' | 'upcoming' | 'failed' | 'skipped';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  orientation?: 'horizontal' | 'vertical';
};

// Titles stay primary across states: done and current take crisp medium ink; upcoming steps step down to text-secondary
// so titles always clearly lead their subordinate descriptions.
export const stepperLabel: VariantFn<StepperLabelVariantAxes> = cva(
  'block font-ui font-medium text-balance',
  {
    variants: {
      status: {
        done: 'text-text',
        current: 'text-text',
        upcoming: 'text-text-secondary',
        failed: 'text-danger-text',
        skipped: 'font-normal text-text-tertiary line-through decoration-border-strong',
      },
      size: {
        xs: 'text-caption leading-16',
        sm: 'text-small leading-16',
        md: 'text-body leading-20',
        lg: 'text-prose leading-24',
      },
      orientation: { horizontal: 'truncate', vertical: '' },
    },
    defaultVariants: { status: 'done', size: 'md', orientation: 'horizontal' },
  },
);

/** Text beside the mark: title over description, cleanly indented under the title with a 4px lockup gap. */
export const stepperTextClass = 'grid min-w-0 flex-1 gap-title-desc';
export const stepperCompactHideClass = 'sr-only';

type StepperDescriptionVariantAxes = {
  orientation?: 'horizontal' | 'vertical';
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/** Description under the title: unmistakably subordinate regular tertiary copy spaced via parent gap. */
export const stepperDescription: VariantFn<StepperDescriptionVariantAxes> = cva(
  'font-ui font-normal text-pretty text-text-tertiary',
  {
    variants: {
      orientation: { horizontal: 'block truncate', vertical: '' },
      size: { xs: 'text-caption', sm: 'text-caption', md: 'text-small', lg: 'text-body' },
    },
    defaultVariants: { orientation: 'horizontal', size: 'md' },
  },
);

/** Header parts (StepperHeader, StepperTitle, StepperCount): title row, space-between, small medium; the count is tertiary tabular numerals. */
export const stepperHeaderClass =
  'flex items-center justify-between px-4 pb-8 pt-4 text-small font-medium text-text';
export const stepperCountClass = 'font-normal tabular-nums text-text-tertiary';

/** A pressable step (onStepClick): padded rounded-sm button offset by 4px so content stays flush with the rail start. It is 4px
 *  wider than the column for that offset, so the name keeps the width it has in a step that is not pressable. In a
 *  narrow row the mark reaches the end of the button, so the focus band sits just outside it. */
export const stepperPressClass =
  'press cursor-pointer -ms-4 -my-4 w-[calc(100%+var(--spacing)*4)] rounded-sm p-4 transition-control hover:bg-fill-hover outline-none focus-visible:focus-ring focus-visible:outline-offset-0';
