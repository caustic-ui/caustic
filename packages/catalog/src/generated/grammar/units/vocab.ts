// Generated from @caustic-ui/ir — do not edit by hand.
// The words the units share: families, densities, surfaces, emphasis, borders, and how two archetypes meet.
import type { SpaceRoleOrNone } from '../grammar-values.ts';

export const ARCHETYPE_FAMILIES = [
  'navigation-frame',
  'messaging',
  'authoring',
  'collection',
  'pipeline',
  'record-detail',
  'review-triage',
  'ledger',
  'analytics',
  'configuration',
  'reading-viewer',
  'narrative',
  'showcase',
  'comparison',
  'proof',
  'conversion',
  'entry',
  'state',
] as const;
export type ArchetypeFamily = (typeof ARCHETYPE_FAMILIES)[number];

export const ARCHETYPE_DENSITIES = ['default', 'spacious', 'compact'] as const;
export type ArchetypeDensity = (typeof ARCHETYPE_DENSITIES)[number];

export const SURFACE_MODES = ['M1', 'M2', 'M3', 'M1/M2', 'M2/M3'] as const;
export type SurfaceMode = (typeof SURFACE_MODES)[number];

export const SCROLL_MODELS = [
  'document',
  'independent-panes',
  'sticky-companion',
  'viewport-stage',
] as const;
export type ScrollModel = (typeof SCROLL_MODELS)[number];

export const BOX_SURFACES = ['bg-bg', 'bg-bg-sunken', 'bg-surface', 'bg-surface-raised'] as const;
export type BoxSurface = (typeof BOX_SURFACES)[number];

export const SLOT_EMPHASES = ['focal', 'primary', 'supporting', 'chrome'] as const;
export type SlotEmphasis = (typeof SLOT_EMPHASES)[number];

/** A box rests on ghost (no fill of its own) or soft (a quiet fill). solid belongs to an action, never to a region. */
export const BOX_RUNGS = ['ghost', 'soft'] as const;
export type BoxRung = (typeof BOX_RUNGS)[number];

/**
 * What draws the edge of a box. A divider on a box without an inset of its own has the divider space on both sides of its
 * line, whatever the gap of the stack around it (BL3).
 */
export const BOX_BORDERS = [
  'none',
  'hairline',
  'divider-top',
  'divider-bottom',
  'concentric-tray',
] as const;
export type BoxBorder = (typeof BOX_BORDERS)[number];

export const MIX_RELATIONS = ['stack-band', 'contains', 'nest-inside', 'companion-pane'] as const;
export type MixRelation = (typeof MIX_RELATIONS)[number];

export const MIX_BOUNDARIES = [
  'space-only',
  'surface-shift',
  'symmetric-hairline',
  'pane-hairline',
] as const;
export type MixBoundary = (typeof MIX_BOUNDARIES)[number];

/** How this archetype stands with another one. Names either one archetype or a family. */
export interface ArchetypeMixRule {
  with?: string | undefined;
  withFamily?: ArchetypeFamily | undefined;
  slot?: string | undefined;
  relation: MixRelation;
  boundary: MixBoundary;
  /** divider across a rule, page-sections between page bands, columns side by side, sections when nested. */
  gap?: SpaceRoleOrNone | undefined;
  note: string;
}
