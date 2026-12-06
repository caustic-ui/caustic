'use client';
import { createContext, type Context } from 'react';

/**
 * Internal. When true, a Combobox draws its list or panel in flow, with no portal or positioning. A surface that owns the
 * layer (the command palette dialog) and docs specimens set it; it is not a prop of Combobox and is not exported from the package.
 */
export const ComboboxInPlace: Context<boolean> = createContext(false);
