'use client';
import { createContext, useContext, type Context } from 'react';

/**
 * Where floating layers (Menu, Select, Popover, Tooltip, Dialog, DatePicker, Combobox, SuggestionList, ColorPicker
 * popover) mount their portal. Without a provider they mount in `document.body`. Provide an element to keep the layers
 * inside a scoped subtree, for example a preview pane that sets its own theme variables: a layer mounted in `body`
 * would not inherit them.
 */
export const PortalContainerContext: Context<HTMLElement | null> =
  createContext<HTMLElement | null>(null);

/** The element floating layers mount in, or null for `document.body`. */
export function usePortalContainer(): HTMLElement | null {
  return useContext(PortalContainerContext);
}
