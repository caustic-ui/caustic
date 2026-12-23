'use client';
import { createContext, useContext, type Context } from 'react';
import { nestedEmphasis } from './emphasis.generated.ts';

/**
 * True inside a surface: a Card, WellCard panel, SettingsList, Dialog, Sheet, Popover, SidePanel, FloatingPanel or a
 * separated Accordion item. A container that sits in one is a group inside another surface, so its emphasis is one rung
 * lower (EL2, nested-container) unless it sets a variant.
 */
export const SurfaceScopeContext: Context<boolean> = createContext(false);

/** The variant a container takes when none is set: `fallback` on the page, the nested-container rung in a surface. */
export function useContainerVariant<K extends keyof typeof nestedEmphasis, V extends string>(
  name: K,
  variant: V | undefined,
  fallback: V,
): V | (typeof nestedEmphasis)[K] {
  const nested = useContext(SurfaceScopeContext);
  return variant ?? (nested ? nestedEmphasis[name] : fallback);
}
