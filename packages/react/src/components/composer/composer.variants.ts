import { cva } from 'class-variance-authority';
import type { StaticVariantFn } from '../../lib/cva-types.ts';
import { fieldForcedFocusClass } from '../../lib/field-face.ts';

// The chat input: a raised box with a 20px corner and a resting 1px edge. Focus keeps that edge and adds the
// soft halo outside it, as every text field does; there is no drop shadow. The text starts 48px high and grows with its content up
// to 240px (about eleven lines), then scrolls inside. The footer is one 36px row under the text: attach and the left chips at
// the start, the right chips, stop and send at the end. A disabled box takes the disabled fill and edge.
export const composerVariants: StaticVariantFn = cva([
  'grid min-w-0 cursor-text rounded-xl bg-surface-raised transition-control',
  'shadow-[inset_0_0_0_1px_var(--cs-color-border)] hover:shadow-[inset_0_0_0_1px_var(--cs-color-border-strong)]',
  'focus-within:shadow-[inset_0_0_0_1px_var(--cs-color-border),var(--cs-focus-field-halo)] hover:focus-within:shadow-[inset_0_0_0_1px_var(--cs-color-border),var(--cs-focus-field-halo)]',
  fieldForcedFocusClass,
  'data-[disabled]:pointer-events-none data-[disabled]:bg-surface-muted data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
]);

/** The text: 16px start, end and top, none below (the footer owns the space under it), body text. */
export const composerInputVariants: StaticVariantFn = cva(
  'block max-h-stream-max-h min-h-48 w-full resize-none border-0 bg-transparent px-16 pt-16 pb-0 [[data-slot=composer-context]+&]:pt-16 text-body text-pretty text-text outline-none [field-sizing:content] placeholder:text-text-placeholder disabled:text-text-disabled disabled:placeholder:text-text-disabled',
);

/** The attachment block at the top inside the box: the image row, then the file-chip row below it, 8px apart; 16px start, end and top like the text. The text below it gets 16px top padding, a clear break from the attachments. */
export const composerContextVariants: StaticVariantFn = cva('flex flex-col gap-8 px-16 pt-16');

/** One attachment row (images, or file chips): wraps, items centred, 8px between them. */
export const composerContextRowVariants: StaticVariantFn = cva(
  'flex flex-wrap items-center gap-chips',
);

/** A notice above the box: a sunken band, 56px at least, the text one medium body line. */
export const composerNoticeVariants: StaticVariantFn = cva(
  'flex min-h-56 items-center gap-12 rounded-xl bg-bg-sunken contrast-edge px-16 py-12 text-body font-medium text-pretty text-text',
);

/** The footer row: 8px sides and bottom, 4px top breathing room under the text. */
export const composerFooterVariants: StaticVariantFn = cva(
  'flex items-center justify-between gap-8 px-8 pt-4 pb-8',
);
export const composerActionsVariants: StaticVariantFn = cva(
  'flex shrink-0 items-center gap-icon-buttons',
);
/** The end of the footer: two groups 12px apart (the chip group, then the stop and send group). */
export const composerControlsVariants: StaticVariantFn = cva(
  'flex min-w-0 items-center gap-button-groups',
);
/** Group A: the reasoning-level and model chips, 4px apart. */
export const composerChipsVariants: StaticVariantFn = cva(
  'flex min-w-0 items-center gap-buttons-sm',
);
/** Group B: stop and send, 8px apart (one step wider than the chips). */
export const composerSubmitVariants: StaticVariantFn = cva(
  'flex shrink-0 items-center gap-buttons',
);

/** An image attachment above the box: a 56px rounded thumbnail (object-cover) with the remove button on its corner. */
export const composerImageVariants: StaticVariantFn = cva(
  'group/image relative inline-block size-56 shrink-0 overflow-hidden rounded-lg bg-surface-muted shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
);
export const composerImageImgVariants: StaticVariantFn = cva('size-full object-cover');
export const composerImageRemoveVariants: StaticVariantFn = cva(
  'absolute end-4 top-4 inline-grid size-20 place-items-center rounded-full bg-surface-inverse text-text-inverse outline-none transition-control hover:opacity-64 focus-visible:focus-ring focus-visible:outline-offset-0 [&_svg]:size-icon-only-caption',
);

/** The chips of the footer (a ghost sm Button): 13px normal weight tertiary, 8px sides, hover only fills. */
export const composerChipVariants: StaticVariantFn = cva(
  'min-w-0 gap-icon-text-sm px-8 font-normal text-text-tertiary hover:text-text-secondary [&_svg]:size-icon-body [&_svg]:shrink-0',
);
