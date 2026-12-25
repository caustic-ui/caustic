'use client';
import { createContext, useContext, type Context } from 'react';
import { nestedEmphasis } from './emphasis.generated.ts';

/**
 * What a container sits in: null on the page; 'inset' in a surface that keeps its own space around the content (a Card,
 * WellCardPanel, SettingsList, Dialog, Sheet, Popover, FloatingPanel or a separated Accordion item); 'edge' in a surface whose
 * content runs to its edge (a flush Card or WellCardPanel, a SidePanel).
 */
export type SurfaceScope = 'inset' | 'edge' | null;

/**
 * The surface around a container. A container that sits in one is a group inside another surface, so its emphasis is one rung
 * lower (EL2, nested-container) unless it sets a variant.
 */
export const SurfaceScopeContext: Context<SurfaceScope> = createContext<SurfaceScope>(null);

/** The variant a container takes when none is set: `fallback` on the page, the nested-container rung in a surface. */
export function useContainerVariant<K extends keyof typeof nestedEmphasis, V extends string>(
  name: K,
  variant: V | undefined,
  fallback: V,
): V | (typeof nestedEmphasis)[K] {
  const nested = useContext(SurfaceScopeContext) !== null;
  return variant ?? (nested ? nestedEmphasis[name] : fallback);
}

/**
 * Whether rows without a face line up with the surface around them (AL1): their text starts where the title of the surface
 * starts, and the hover and selection fill reaches outward (alignedRowsClass). In a surface without an inset of its own the
 * rows keep their padding, or their text would touch the edge.
 */
export function useAlignedRows(look: string): boolean {
  return useContext(SurfaceScopeContext) === 'inset' && look === 'ghost';
}

/**
 * The box of aligned rows: 8 wider than the content on each side, and the rows pad themselves by the same 8. Every surface inset
 * is 12 or more, so the fill never reaches the edge of the surface.
 */
export const alignedRowsClass = '-mx-8 w-[calc(100%+var(--spacing)*16)]';
