'use client';
import { createContext, useContext, type Context } from 'react';
import type { Tone, Variant } from './common-props.ts';

/**
 * The tone a coloured container (Alert) hands to the controls inside it. A Button or IconButton without its own tone
 * takes the container's tone so an action in a danger strip is a danger button, never a grey neutral one.
 * Floating layers (Popover, Menu, Dialog) reset it to null: what opens from the strip is not part of the strip.
 */
export interface ToneScope {
  tone: Tone;
  /** The container's emphasis. On a solid container the controls take the raised neutral button instead. */
  variant: Variant;
}

export const ToneScopeContext: Context<ToneScope | null> = createContext<ToneScope | null>(null);

/**
 * The face of a soft control on a soft container of the same tone. Both would be the same wash, so the control would read as plain
 * text; it rests on the hover step of that face and goes one step deeper under the pointer.
 */
const SOFT_ON_SOFT: Readonly<Record<Tone, string>> = {
  neutral: 'bg-fill-hover contrast-edge hover:bg-fill-pressed',
  success: 'bg-success-wash-hover contrast-edge hover:bg-success-wash-pressed',
  warning: 'bg-warning-wash-hover contrast-edge hover:bg-warning-wash-pressed',
  danger: 'bg-danger-wash-hover contrast-edge hover:bg-danger-wash-pressed',
  info: 'bg-info-wash-hover contrast-edge hover:bg-info-wash-pressed',
};

/** The face a control adds to its own classes in a scope: SOFT_ON_SOFT where its fill would be the fill under it. */
export function scopedFace(
  scope: ToneScope | null,
  tone: Tone,
  variant: Variant | undefined,
): string | undefined {
  return scope?.variant === 'soft' && variant === 'soft' && scope.tone === tone
    ? SOFT_ON_SOFT[tone]
    : undefined;
}

/** The scope a control sits in, or null outside any coloured container. */
export function useToneScope(): ToneScope | null {
  return useContext(ToneScopeContext);
}

/**
 * Resolves the tone and variant of a control in a scope. An explicit tone wins (the scope only fills a missing one).
 * In a solid container every control takes the neutral fallback variant; otherwise the scope tone with the given variant,
 * or `fallback` when the control has none.
 */
export function scopedTone<V extends Variant = Variant>(
  scope: ToneScope | null,
  tone: Tone | undefined,
  variant: V | undefined,
  fallback: V,
): { tone: Tone | undefined; variant: V | undefined } {
  if (scope === null || tone !== undefined) return { tone, variant };
  if (scope.variant === 'solid') return { tone: 'neutral', variant: fallback };
  return { tone: scope.tone, variant: variant ?? fallback };
}
