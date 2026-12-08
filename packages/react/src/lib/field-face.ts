// The face of a field control (input, number field, select, combobox trigger, picker trigger, textarea, tag input, number
// stepper). Three emphasis tiers (outline, soft, ghost) and the field heights; a field imports these and adds only what
// differs (hover, readonly, padding, type size). Focus keeps the edge or lifts soft onto surface and adds the focus ring (--cs-focus).

import type { FieldSize, FieldVariant } from './common-props.ts';

/** Field emphasis: outline (default, matte surface with a subtle edge), soft (borderless recessed matte fill), or ghost (bare inline field). */
export type { FieldSize, FieldVariant };

/** The 1px border edge a field draws with an inset shadow (the hairline does not change the box size). */
const EDGE =
  'shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] hover:shadow-[inset_0_0_0_1px_var(--cs-color-border)]';
const EDGE_FOCUS =
  'focus-within:shadow-[var(--cs-focus-field)] hover:focus-within:shadow-[var(--cs-focus-field)]';

/** The edge ring of an outline field: the resting edge, and the calm focus edge + halo while focused. */
const fieldEdgeClass: string = `${EDGE} ${EDGE_FOCUS}`;

/** Faces by emphasis. outline = surface and border-subtle edge crispening on hover/focus, soft = borderless recessed matte fill lifting to surface on focus, ghost = no face or edge. */
export const fieldFaceClass: Readonly<Record<FieldVariant, string>> = {
  outline: `bg-surface ${fieldEdgeClass}`,
  soft: 'bg-bg-sunken hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))] focus-within:bg-surface focus-within:shadow-[var(--cs-focus-field)] hover:focus-within:bg-surface',
  ghost: 'bg-transparent focus-within:shadow-[var(--cs-focus-field)]',
} as const;

/** The same faces drawn from the --field-edge custom property, for fields whose root sets it (tag input, number stepper). */
export const fieldFaceVarClass: Readonly<Record<FieldVariant, string>> = {
  outline:
    'bg-surface shadow-[inset_0_0_0_1px_var(--field-edge)] hover:shadow-[inset_0_0_0_1px_var(--cs-color-border)] focus-within:shadow-[var(--cs-focus-field)]',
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

/** Disabled is a colour (disabled fill, text and edge), not opacity. */
export const fieldDisabledClass =
  'data-[disabled]:pointer-events-none data-[disabled]:bg-surface-muted data-[disabled]:text-text-disabled data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]';

/** The danger edge of an enabled invalid field, with the soft focus halo added while focused. */
export const fieldInvalidClass =
  'data-[invalid]:not-data-[disabled]:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge)] data-[invalid]:focus-within:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge),var(--cs-focus-field-halo)]';
