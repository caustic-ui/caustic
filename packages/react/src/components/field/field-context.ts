'use client';
import { createContext, useContext, type Context } from 'react';
import type { FieldSize } from './field.variants.ts';
import type { FieldVariant } from '../../lib/field-face.ts';

/**
 * Lets a control inside <Field> pick up its id, description ids and invalid state.
 * `variant` and `size` are the Field's face and size for the control inside it (an explicit control prop wins).
 * With multiControl there is no single control: `id` is undefined and controls only read invalid, disabled and required.
 */
export interface FieldContextValue {
  id?: string | undefined;
  describedBy?: string | undefined;
  invalid: boolean;
  disabled: boolean;
  required: boolean;
  variant?: FieldVariant | undefined;
  size?: FieldSize | undefined;
}
export const FieldContext: Context<FieldContextValue | null> =
  createContext<FieldContextValue | null>(null);
export const useFieldContext = (): FieldContextValue | null => useContext(FieldContext);
