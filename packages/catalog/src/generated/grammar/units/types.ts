// Generated from @caustic-ui/ir — do not edit by hand.
// The three archetype units and what they hold. A frame holds sections, a section holds modules and components, and a
// module holds components and text. A component is not written here: it is a CatalogEntry, and `jobs` says what it does.
import type {
  MeasureToken,
  PageWidthToken,
  RadiusTokenId,
} from '../../foundation/token-scales.generated.ts';
import type { InvariantGrammar, SpaceRoleOrNone } from '../grammar-values.ts';
import type {
  ArchetypeDensity,
  ArchetypeFamily,
  ArchetypeMixRule,
  ScrollModel,
  SurfaceMode,
  ZoneBorder,
  ZoneEmphasis,
  ZoneRung,
  ZoneSurface,
} from '../archetypes/_schema.ts';

export const UNITS = ['frame', 'section', 'module', 'component'] as const;
export type Unit = (typeof UNITS)[number];

/** Where a section stands. A pane or an overlay is a place, not a unit of its own. */
export const SECTION_PLACES = ['page', 'pane', 'overlay'] as const;
export type SectionPlace = (typeof SECTION_PLACES)[number];

/** What a piece of text is for. */
export const TEXT_JOBS = [
  'title',
  'label',
  'description',
  'eyebrow',
  'body',
  'figure',
  'caption',
  'note',
] as const;
export type TextJob = (typeof TEXT_JOBS)[number];

/** What a component does at a place. An archetype names the job; the catalog knows which components can do it. */
export const COMPONENT_JOBS = [
  'main-action',
  'quiet-action',
  'more-actions',
  'pick-view',
  'pick-one',
  'pick-many',
  'switch-on-off',
  'enter-text',
  'enter-long-text',
  'enter-code',
  'enter-number',
  'pick-date',
  'add-file',
  'search',
  'filter',
  'write-prompt',
  'go-to-place',
  'go-to-page',
  'show-path',
  'show-steps',
  'show-status',
  'show-person',
  'show-progress',
  'show-notice',
  'show-nothing-yet',
  'list-records',
  'compare-records',
  'list-facts',
  'list-events',
  'show-message',
  'show-tool-run',
  'show-thinking',
  'ask-approval',
  'show-diff',
  'show-code-output',
  'show-picture',
  'show-chart',
  'move-cards',
  'edit-document',
  'show-map',
] as const;
export type ComponentJob = (typeof COMPONENT_JOBS)[number];

// ---- what a slot takes ----

/** A frame in the place of a page: its panes divide that place again. The inner frame holds no third one. */
export interface FrameFill {
  take: 'frame';
  id?: string;
  families?: readonly ArchetypeFamily[];
}
export interface TextFill {
  take: 'text';
  job: TextJob;
}
export interface ComponentFill {
  take: 'component';
  job: ComponentJob;
}
export interface ModuleFill {
  take: 'module';
  /** One module by id, or any module of these families. */
  id?: string;
  families?: readonly ArchetypeFamily[];
}
export interface SectionFill {
  take: 'section';
  place: SectionPlace;
  id?: string;
  families?: readonly ArchetypeFamily[];
}

/** How many of the same thing stand here, and which one leads. */
export interface SlotCount {
  min: number;
  typical: number;
  /** Unset, there is no limit: turns of a conversation, records of a list. */
  max?: number;
  lead?: 'first' | 'center' | 'chosen';
  /** Between one and the next, when it is not the gap of the group around the slot. */
  gap?: SpaceRoleOrNone;
}

/**
 * The look of a box. Every value is a token or a space role, so a theme can change it. A divider on a slot that repeats
 * stands between the items: the first one has none.
 */
export interface UnitBox {
  surface?: ZoneSurface;
  rung?: ZoneRung;
  pad?: SpaceRoleOrNone;
  radius?: RadiusTokenId;
  border?: ZoneBorder;
  measure?: MeasureToken;
  /** The type pairing of this part (TL3), when the archetype uses more than one. */
  typography?: string;
  /** Takes the width that is left in its row. */
  grow?: boolean;
  /** This box scrolls by itself instead of with the page. */
  ownScroll?: boolean;
  /** Stays in view while its neighbour scrolls. */
  sticky?: boolean;
}

/** One place. When it repeats, its box is the box of each item; a surface around all of them belongs to a group. */
export interface UnitSlot<Fill> extends UnitBox {
  kind: 'slot';
  id: string;
  /** What this place says or does, in one sentence. */
  role: string;
  emphasis: ZoneEmphasis;
  /** What may stand here, the best fit first. */
  takes: readonly [Fill, ...Fill[]];
  count?: SlotCount;
  /** A slot a screen may leave out. */
  optional?: boolean;
  /** What stays when there is no content: nothing, a message, or the empty space. */
  whenEmpty?: 'hide' | 'message' | 'keep-space';
  /** Grid cells this slot covers in a grid. */
  span?: number;
  /** Pushed to the end of its stack, so neighbours line up. */
  atEnd?: boolean;
}

// ---- how slots stand together ----

interface Group<Fill> extends UnitBox {
  id?: string;
  gap: SpaceRoleOrNone;
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  children: readonly [UnitLayout<Fill>, ...UnitLayout<Fill>[]];
}
/** One under the other. */
export interface StackNode<Fill> extends Group<Fill> {
  kind: 'stack';
}
/** Side by side at their own width. */
export interface RowNode<Fill> extends Group<Fill> {
  kind: 'row';
  spread?: 'start' | 'between' | 'center' | 'end';
  wrap?: boolean;
}
/** Side by side in fixed proportions. */
export interface SplitNode<Fill> extends Group<Fill> {
  kind: 'split';
  tracks: string;
  /** Below this width the parts stand one under the other, or only the part with the focal slot stays open. */
  collapseBelow?: InvariantGrammar;
  whenNarrow?: 'stack' | 'stack-reversed' | 'keep-focal';
}
/** Equal cells. */
export interface GridNode<Fill> extends Group<Fill> {
  kind: 'grid';
  flow: 'even' | 'bento' | 'masonry';
  columns: { count: number } | { minWidth: string };
  /** Below this width there is one column. */
  collapseBelow?: InvariantGrammar;
}
export type UnitLayout<Fill> =
  | UnitSlot<Fill>
  | StackNode<Fill>
  | RowNode<Fill>
  | SplitNode<Fill>
  | GridNode<Fill>;

// ---- the design method that travels with a unit ----

/** Content a layout has to survive. */
export const METHOD_CASES = ['few', 'many', 'long-text', 'empty', 'narrow'] as const;
export type MethodCase = (typeof METHOD_CASES)[number];

export interface ArchetypeMethod {
  /** Why it has this shape. */
  why: string;
  /** What may not change, or it stops being this archetype. */
  keep: readonly [string, ...string[]];
  /** What may change, to what, and when. */
  vary: readonly { what: string; options: readonly string[]; when: string }[];
  cases: Readonly<Record<MethodCase, string>>;
}

// ---- the three archetype units ----

interface UnitArchetypeHead {
  id: string;
  name: string;
  family: ArchetypeFamily;
  secondaryFamilies?: readonly ArchetypeFamily[];
  summary: string;
  bestFor: string;
  avoid: readonly [string, ...string[]];
  keywords: readonly string[];
  sampleQueries: readonly [string, ...string[]];
  density: ArchetypeDensity;
  surfaceMode: SurfaceMode;
  typographyPairings: readonly string[];
  mixes: readonly ArchetypeMixRule[];
  method: ArchetypeMethod;
}

/** Gives the whole window its places and says what scrolls. */
export interface FrameArchetype extends UnitArchetypeHead {
  unit: 'frame';
  scrollModel: ScrollModel;
  /** Unset, the frame takes the whole window. */
  pageWidth?: PageWidthToken;
  layout: UnitLayout<FrameFill | SectionFill | ModuleFill | ComponentFill>;
}
/** Finishes one purpose of a screen. Take it away and that purpose is gone. */
export interface SectionArchetype extends UnitArchetypeHead {
  unit: 'section';
  places: readonly [SectionPlace, ...SectionPlace[]];
  pageWidth: PageWidthToken;
  layout: UnitLayout<ModuleFill | ComponentFill | TextFill>;
}
/** One item made of components and text. Take it away and there is one item less. */
export interface ModuleArchetype extends UnitArchetypeHead {
  unit: 'module';
  layout: UnitLayout<ModuleFill | ComponentFill | TextFill>;
}
export type UnitArchetype = FrameArchetype | SectionArchetype | ModuleArchetype;
export type AnyFill = FrameFill | SectionFill | ModuleFill | ComponentFill | TextFill;

/** `CatalogEntry` gains this one field. It is the only link between archetypes and component ids. */
export type JobsByComponent = Readonly<Record<string, readonly ComponentJob[]>>;
