// The face of a field control (input, number field, select, combobox trigger, picker trigger, textarea, tag input, number
// stepper). soft is the default (EL2: a field rests on the soft rung), ghost is the inline field and outline the exception on a
// surface of the same lightness. A field imports these and adds only what differs (hover, readonly, padding, type size).
// Focus is the quiet edge plus the soft halo (--cs-focus-field), never a second or a darker line. It lifts soft onto surface.

import type { FieldSize, FieldVariant } from './common-props.ts';

/** Field emphasis: soft (default, recessed matte fill), ghost (bare inline field), or outline (matte surface with a subtle edge, for a surface of the same lightness). */
export type { FieldSize, FieldVariant };

/** The 1px border edge a field draws with an inset shadow (the hairline does not change the box size). */
const EDGE =
  'shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] hover:shadow-[inset_0_0_0_1px_var(--cs-color-border)]';
const EDGE_FOCUS =
  'focus-within:shadow-[var(--cs-focus-field)] hover:focus-within:shadow-[var(--cs-focus-field)]';

/**
 * Forced colours (Windows high contrast) drop the shadows that draw the edge and the halo, so a focused field takes a system
 * outline there.
 */
export const fieldForcedFocusClass =
  'forced-colors:focus-within:outline-2 forced-colors:focus-within:outline-offset-1 forced-colors:focus-within:outline-[Highlight] forced-colors:focus-within:outline-solid';

/** The edge of an outline field: the resting edge, and the same quiet edge + halo while focused. */
const fieldEdgeClass: string = `${EDGE} ${EDGE_FOCUS} ${fieldForcedFocusClass}`;

/** Faces by emphasis. outline = surface and border-subtle edge crispening on hover/focus, soft = recessed matte fill (a faint edge in dark) lifting to surface on focus, ghost = no face or edge. */
export const fieldFaceClass: Readonly<Record<FieldVariant, string>> = {
  outline: `bg-surface ${fieldEdgeClass}`,
  soft: `bg-bg-sunken shadow-[inset_0_0_0_1px_var(--cs-color-field-edge)] hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))] focus-within:bg-surface focus-within:shadow-[var(--cs-focus-field)] hover:focus-within:bg-surface ${fieldForcedFocusClass}`,
  ghost: `bg-transparent focus-within:shadow-[var(--cs-focus-field)] ${fieldForcedFocusClass}`,
} as const;

/** The same faces drawn from the --field-edge custom property, for fields whose root sets it (tag input, number stepper). */
export const fieldFaceVarClass: Readonly<Record<FieldVariant, string>> = {
  outline: `bg-surface shadow-[inset_0_0_0_1px_var(--field-edge)] hover:shadow-[inset_0_0_0_1px_var(--cs-color-border)] focus-within:shadow-[var(--cs-focus-field)] ${fieldForcedFocusClass}`,
  soft: fieldFaceClass.soft,
  ghost: fieldFaceClass.ghost,
} as const;

/** Field heights 32, 36, 40. */
export const fieldHeightClass: Readonly<Record<FieldSize, string>> = {
  sm: 'h-field-sm',
  md: 'h-field-md',
  lg: 'h-field-lg',
} as const;

/** Field minimum heights (32, 36, 40), for fields that grow with their content. */
export const fieldMinHeightClass: Readonly<Record<FieldSize, string>> = {
  sm: 'min-h-field-sm',
  md: 'min-h-field-md',
  lg: 'min-h-field-lg',
} as const;

/** Disabled is a colour (disabled fill and text), not opacity. Its edge is the soft field edge, so light draws no line. */
export const fieldDisabledClass =
  'data-[disabled]:pointer-events-none data-[disabled]:bg-surface-muted data-[disabled]:text-text-disabled data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-field-edge)]';

/** The danger edge of an enabled invalid field, with the soft focus halo added while focused. */
export const fieldInvalidClass =
  'data-[invalid]:not-data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge)] data-[invalid]:focus-within:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge),var(--cs-focus-field-halo)]';
