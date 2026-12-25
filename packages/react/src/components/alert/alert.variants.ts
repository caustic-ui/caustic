import { cva } from 'class-variance-authority';
import type { Tone } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Alert emphasis: soft (default, tinted status wash) or outline (matte surface + status edge, for a surface of the same lightness). */
export type AlertVariant = 'soft' | 'outline';

// Foundation 2.0 (D6): Alert is the only inline notice. Axes: tone (status), variant, size. One layout: the card / form notice
// (rounded box, grid of icon, text with its actions, and dismiss).
//   variant  outline = the surface with the status -edge border, text ink and the status icon;
//            soft (default) = the -wash fill with -text ink (neutral: surface-muted and text), no edge; buttons inside are soft buttons.
//   size     steps height, padding, type and icon: xs 32, sm 36, md 40, lg 48.
// The classes are literal names so Tailwind sees them.
const TONES = ['neutral', 'success', 'warning', 'danger', 'info'] as const;
const EDGE_ALL = {
  neutral: 'shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
  success: 'shadow-[inset_0_0_0_1px_var(--cs-color-success-edge)]',
  warning: 'shadow-[inset_0_0_0_1px_var(--cs-color-warning-edge)]',
  danger: 'shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge)]',
  info: 'shadow-[inset_0_0_0_1px_var(--cs-color-info-edge)]',
} as const;
const SOFT = {
  neutral: 'bg-surface-muted text-text',
  success: 'bg-success-wash text-success-text',
  warning: 'bg-warning-wash text-warning-text',
  danger: 'bg-danger-wash text-danger-text',
  info: 'bg-info-wash text-info-text',
} as const;

type AlertVariantAxes = {
  variant?: AlertVariant;
  tone?: Tone;
  trailing?: boolean;
  dismissible?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

export const alertVariants: VariantFn<AlertVariantAxes> = cva(
  // Icon aligns on line 1 via h-lh; body starts at line 1; trailing action and dismiss self-center.
  // content-center centres a one-line alert inside its min-height.
  'animate-enter grid grid-cols-[auto_minmax(0,1fr)_auto] items-start content-center rounded-md font-ui',
  {
    variants: {
      variant: { outline: 'bg-surface text-text', soft: '' },
      tone: { neutral: '', success: '', warning: '', danger: '', info: '' },
      // A trailing xs control (action or dismiss) sits concentric with the corner, so the end padding tightens
      // only when one is present (handled in compoundVariants per size).
      trailing: { true: '', false: '' },
      dismissible: { true: '', false: '' },
      // md is the alert role (12); the sizes beside it are density steps, so the ladder keeps its order in compact density.
      size: {
        xs: 'min-h-32 gap-icon-text py-step-8 pl-alert text-small',
        sm: 'min-h-36 gap-icon-text py-step-8 pl-alert text-small',
        md: 'min-h-40 gap-media-text py-alert pl-alert text-body',
        lg: 'min-h-48 gap-media-text py-step-16 pl-step-16 text-body',
      },
    },
    compoundVariants: [
      ...TONES.map((tone) => ({ variant: 'soft' as const, tone, className: SOFT[tone] })),
      ...TONES.map((tone) => ({ variant: 'outline' as const, tone, className: EDGE_ALL[tone] })),
      // Actions without a dismiss button end on the end padding: no third column, or its gap would stay.
      { trailing: true, dismissible: false, className: 'grid-cols-[auto_minmax(0,1fr)]' },
      { size: 'xs', trailing: false, className: 'pr-alert' },
      { size: 'xs', trailing: true, className: 'pr-8' },
      { size: 'sm', trailing: false, className: 'pr-alert' },
      { size: 'sm', trailing: true, className: 'pr-8' },
      { size: 'md', trailing: false, className: 'pr-alert' },
      { size: 'md', trailing: true, className: 'pr-8' },
      {
        size: 'lg',
        trailing: false,
        className: 'pr-step-16',
      },
      { size: 'lg', trailing: true, className: 'pr-12' },
    ],
    defaultVariants: {
      variant: emphasisDefault.Alert,
      tone: 'info',
      trailing: false,
      dismissible: false,
      size: 'md',
    },
  },
);

type AlertIconVariantAxes = {
  variant?: AlertVariant;
  tone?: Tone;
  size?: 'xs' | 'sm' | 'md' | 'lg';
};

/** The status icon: the status mark colour on outline; on soft it takes the -text ink with the message. */
// The box is one text line high (h-lh) so the glyph sits centred on the first line of the message.
export const alertIcon: VariantFn<AlertIconVariantAxes> = cva(
  'inline-flex flex-none items-center justify-center',
  {
    variants: {
      variant: { outline: '', soft: 'text-current' },
      tone: { neutral: '', success: '', warning: '', danger: '', info: '' },
      // The box is one text line high (h-lh) so its zero-width text and the glyph share the first line's centre.
      size: {
        xs: 'h-lh w-icon-small [&_svg]:size-icon-small',
        sm: 'h-lh w-icon-small [&_svg]:size-icon-small',
        md: 'h-lh w-icon-body [&_svg]:size-icon-body',
        lg: 'h-lh w-icon-body [&_svg]:size-icon-body',
      },
    },
    compoundVariants: [
      { variant: 'outline', tone: 'neutral', className: 'text-text-tertiary' },
      { variant: 'outline', tone: 'success', className: 'text-success' },
      { variant: 'outline', tone: 'warning', className: 'text-warning' },
      { variant: 'outline', tone: 'danger', className: 'text-danger' },
      { variant: 'outline', tone: 'info', className: 'text-info' },
    ],
    defaultVariants: { variant: emphasisDefault.Alert, tone: 'info', size: 'md' },
  },
);

type AlertRowVariantAxes = { stacked?: boolean };

/**
 * The message and its actions. The actions stand beside the message, centred on it, while the message keeps its least width
 * (section-text-min); in a narrower alert they go under it, on its start line, and wrap.
 */
export const alertRow: VariantFn<AlertRowVariantAxes> = cva('flex min-w-0', {
  variants: { stacked: { true: 'flex-col items-start gap-8', false: 'items-start [gap:inherit]' } },
  defaultVariants: { stacked: false },
});

/** The actions. Beside the message the box is one text line high, so the taller buttons never add height to the row. */
export const alertActions: VariantFn<AlertRowVariantAxes> = cva(
  'flex w-max flex-none items-center gap-buttons-sm',
  {
    variants: { stacked: { true: 'max-w-full flex-wrap', false: 'ms-auto h-lh self-center' } },
    defaultVariants: { stacked: false },
  },
);

/** The message: a <b> or <strong> is emphasis inside the message (TL5): the emphasis weight in the ink of the message, which a soft
 *  alert tints. A <b> lead-in is balanced if block; body copy wraps cleanly at body measure. */
export const alertBody =
  'max-w-measure-body text-pretty [&_b]:font-emphasis [&_b]:text-balance [&_strong]:font-emphasis';

/**
 * A quiet action on a soft alert. The soft face of a button is the face of the alert, so it would read as plain text; it
 * rests on the hover step of that face and goes one step deeper under the pointer.
 */
export const alertSoftAction: Readonly<Record<Tone, string>> = {
  neutral: 'bg-fill-hover hover:bg-fill-pressed',
  success: 'bg-success-wash-hover hover:bg-success-wash-pressed',
  warning: 'bg-warning-wash-hover hover:bg-warning-wash-pressed',
  danger: 'bg-danger-wash-hover hover:bg-danger-wash-pressed',
  info: 'bg-info-wash-hover hover:bg-info-wash-pressed',
};

/**
 * The dismiss slot: centred on the whole alert (align-self center), not on the first text line. With one line of text the
 * button lines up with it; with a title and a description it sits at the middle of the content block. The box is one text
 * line high so the taller xs button overflows into the padding and never adds height to the row (the text stays centred). With the
 * actions under the message it stays on the first line.
 */
export const alertDismiss: VariantFn<AlertRowVariantAxes> = cva(
  'inline-flex h-lh flex-none items-center justify-center',
  {
    variants: { stacked: { true: 'self-start', false: 'self-center' } },
    defaultVariants: { stacked: false },
  },
);
