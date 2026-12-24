// Generated from @caustic-ui/ir — do not edit by hand.
// The runtime form of types.ts, for archetypes that arrive as data. `satisfies` makes a field that is in the type and not
// here a compile error; z.ZodType<...> does the same for a field whose values differ.
import { z } from 'zod';
import {
  MEASURE_TOKENS,
  PAGE_WIDTH_TOKENS,
  RADIUS_TOKENS,
} from '../../foundation/token-scales.generated.ts';
import { GapRoleRef, InsetRoleRef, Invariant } from '../grammar-values.ts';
import {
  ARCHETYPE_DENSITIES,
  ARCHETYPE_FAMILIES,
  MIX_BOUNDARIES,
  MIX_RELATIONS,
  SCROLL_MODELS,
  SURFACE_MODES,
  ZONE_BORDERS,
  ZONE_EMPHASES,
  ZONE_RUNGS,
  ZONE_SURFACES,
  type ArchetypeMixRule,
} from './vocab.ts';
import { slotCountProblem } from './rules.ts';
import {
  COMPONENT_JOBS,
  SECTION_PLACES,
  TEXT_JOBS,
  type ArchetypeMethod,
  type ComponentFill,
  type FrameArchetype,
  type FrameFill,
  type GridNode,
  type MethodCase,
  type ModuleArchetype,
  type ModuleFill,
  type RowNode,
  type SectionArchetype,
  type SectionFill,
  type SlotCount,
  type SplitNode,
  type StackNode,
  type TextFill,
  type UnitArchetype,
  type UnitBox,
  type UnitLayout,
  type UnitSlot,
} from './types.ts';

/** One schema per field of T, the optional ones too. */
type Shape<T> = Record<keyof T, z.ZodType>;

const kebabId = z.string().regex(/^[a-z][a-z0-9-]*$/, {
  error: 'write the id in lower case with hyphens, such as plan-card',
});
const text = (what: string) => z.string({ error: what }).trim().min(1, { error: what });
/** The message for an entry that is not there: an empty tuple misses its first one. */
const missing = (what: string) => ({
  error: (issue: { input?: unknown }) => (issue.input === undefined ? what : undefined),
});
const flag = z.boolean().exactOptional();
const count = z.number().int().min(1);

// ---- what a slot takes ----

const families = z.array(z.enum(ARCHETYPE_FAMILIES)).min(1).exactOptional();
const oneWay = (fill: { id?: string; families?: readonly string[] }): boolean =>
  fill.id === undefined || fill.families === undefined;
const ONE_WAY = {
  error: 'names an id and families; keep the id, and add the families as a second fill',
};

const textFill = z.strictObject({
  take: z.literal('text'),
  job: z.enum(TEXT_JOBS),
} satisfies Shape<TextFill>);
const componentFill = z.strictObject({
  take: z.literal('component'),
  job: z.enum(COMPONENT_JOBS),
} satisfies Shape<ComponentFill>);
const moduleFill = z
  .strictObject({
    take: z.literal('module'),
    id: kebabId.exactOptional(),
    families,
  } satisfies Shape<ModuleFill>)
  .refine(oneWay, ONE_WAY);
const frameFill = z
  .strictObject({
    take: z.literal('frame'),
    id: kebabId.exactOptional(),
    families,
  } satisfies Shape<FrameFill>)
  .refine(oneWay, ONE_WAY);
const sectionFill = z
  .strictObject({
    take: z.literal('section'),
    place: z.enum(SECTION_PLACES),
    id: kebabId.exactOptional(),
    families,
  } satisfies Shape<SectionFill>)
  .refine(oneWay, ONE_WAY);

const slotCount: z.ZodType<SlotCount> = z
  .strictObject({
    min: z.number().int().min(0),
    typical: z.number().int().min(0),
    max: count.exactOptional(),
    lead: z.enum(['first', 'center', 'chosen']).exactOptional(),
    gap: GapRoleRef.exactOptional(),
  } satisfies Shape<SlotCount>)
  .superRefine((c, ctx) => {
    const problem = slotCountProblem(c);
    if (problem) ctx.addIssue({ code: 'custom', message: problem });
  });

const NO_FILL = missing(
  'takes is empty; list at least one thing that may stand here, the best fit first',
);

// ---- how slots stand together ----

const pairing = z.string().regex(/^TL3-\d+$/, { error: 'write a type pairing id, such as TL3-1' });
const box = {
  surface: z.enum(ZONE_SURFACES).exactOptional(),
  rung: z.enum(ZONE_RUNGS).exactOptional(),
  pad: InsetRoleRef.exactOptional(),
  radius: z.enum(RADIUS_TOKENS).exactOptional(),
  border: z.enum(ZONE_BORDERS).exactOptional(),
  measure: z.enum(MEASURE_TOKENS).exactOptional(),
  typography: pairing.exactOptional(),
  grow: flag,
  ownScroll: flag,
  sticky: flag,
} satisfies Shape<UnitBox>;

function layoutOf<Fill>(fill: z.ZodType<Fill>): z.ZodType<UnitLayout<Fill>> {
  const layout: z.ZodType<UnitLayout<Fill>> = z.lazy(() => node);
  const group = {
    ...box,
    id: kebabId.exactOptional(),
    gap: GapRoleRef,
    align: z.enum(['start', 'center', 'end', 'stretch', 'baseline']).exactOptional(),
    children: z.tuple([layout], layout),
  };
  const slot = z.strictObject({
    ...box,
    kind: z.literal('slot'),
    id: kebabId,
    role: text('say in one sentence what this place says or does'),
    emphasis: z.enum(ZONE_EMPHASES),
    takes: z.tuple([fill], fill),
    count: slotCount.exactOptional(),
    optional: flag,
    whenEmpty: z.enum(['hide', 'message', 'keep-space']).exactOptional(),
    span: count.exactOptional(),
    atEnd: flag,
  } satisfies Shape<UnitSlot<Fill>>);
  const stack = z.strictObject({
    ...group,
    kind: z.literal('stack'),
  } satisfies Shape<StackNode<Fill>>);
  const row = z.strictObject({
    ...group,
    kind: z.literal('row'),
    spread: z.enum(['start', 'between', 'center', 'end']).exactOptional(),
    wrap: flag,
  } satisfies Shape<RowNode<Fill>>);
  const split = z.strictObject({
    ...group,
    kind: z.literal('split'),
    tracks: text('write the grid tracks, such as minmax(0, 2fr) minmax(0, 1fr)'),
    collapseBelow: Invariant.exactOptional(),
    whenNarrow: z.enum(['stack', 'stack-reversed', 'keep-focal']).exactOptional(),
  } satisfies Shape<SplitNode<Fill>>);
  const grid = z.strictObject({
    ...group,
    kind: z.literal('grid'),
    flow: z.enum(['even', 'bento', 'masonry']),
    columns: z.union([
      z.strictObject({ count }),
      z.strictObject({ minWidth: text('write the narrowest column, such as 17.5rem') }),
    ]),
    collapseBelow: Invariant.exactOptional(),
  } satisfies Shape<GridNode<Fill>>);
  const node = z.discriminatedUnion(
    'kind',
    [slot, stack, row, split, grid],
    missing('children is empty; put at least one slot in the group, or remove the group'),
  );
  return layout;
}

// ---- the design method ----

const texts = z.array(text('write a sentence, or remove the entry'));
const someTexts = (what: string) => z.tuple([text(what)], text(what));

const method: z.ZodType<ArchetypeMethod> = z.strictObject({
  why: text('say why it has this shape'),
  keep: someTexts('say at least one thing that may not change'),
  vary: z.array(
    z.strictObject({
      what: text('say what may change'),
      options: texts.min(1),
      when: text('say when to change it'),
    }),
  ),
  cases: z.strictObject({
    few: text('say what the layout does with little content'),
    many: text('say what the layout does with a lot of content'),
    'long-text': text('say what the layout does when the text is long'),
    empty: text('say what stays when there is no content'),
    narrow: text('say what the layout does in a narrow window'),
  } satisfies Record<MethodCase, z.ZodType>),
} satisfies Shape<ArchetypeMethod>);

// ---- how two archetypes meet ----

const mixRule: z.ZodType<ArchetypeMixRule> = z
  .object({
    with: kebabId.optional(),
    withFamily: z.enum(ARCHETYPE_FAMILIES).optional(),
    slot: kebabId.optional(),
    relation: z.enum(MIX_RELATIONS),
    boundary: z.enum(MIX_BOUNDARIES),
    gap: GapRoleRef.optional(),
    note: z.string().min(1),
  })
  .superRefine((mix, ctx) => {
    if (!mix.with && !mix.withFamily) {
      ctx.addIssue({
        code: 'custom',
        path: ['with'],
        message: 'mix rule requires either "with" archetype id or "withFamily"',
      });
    }
    if (mix.with && mix.withFamily) {
      ctx.addIssue({
        code: 'custom',
        path: ['withFamily'],
        message: 'mix rule cannot specify both "with" and "withFamily"',
      });
    }
  });

// ---- the three archetype units ----

type Head = Omit<ModuleArchetype, 'unit' | 'layout'>;
const head = {
  id: kebabId,
  name: text('give the archetype a name'),
  family: z.enum(ARCHETYPE_FAMILIES),
  secondaryFamilies: z.array(z.enum(ARCHETYPE_FAMILIES)).exactOptional(),
  summary: text('say in one sentence what it looks like'),
  bestFor: text('say what it is best for'),
  avoid: someTexts('say at least one thing to avoid'),
  keywords: texts.min(3, { error: 'write at least three keywords' }),
  sampleQueries: someTexts('write at least one request that should find this archetype'),
  density: z.enum(ARCHETYPE_DENSITIES),
  surfaceMode: z.enum(SURFACE_MODES),
  typographyPairings: z.array(pairing).min(1),
  mixes: z.array(mixRule),
  method,
} satisfies Shape<Head>;

const contentLayout = layoutOf(
  z.discriminatedUnion('take', [moduleFill, componentFill, textFill], NO_FILL),
);

const frame = z.strictObject({
  ...head,
  unit: z.literal('frame'),
  scrollModel: z.enum(SCROLL_MODELS),
  pageWidth: z.enum(PAGE_WIDTH_TOKENS).exactOptional(),
  layout: layoutOf(
    z.discriminatedUnion('take', [frameFill, sectionFill, moduleFill, componentFill], NO_FILL),
  ),
} satisfies Shape<FrameArchetype>);
const section = z.strictObject({
  ...head,
  unit: z.literal('section'),
  places: z.tuple(
    [
      z.enum(
        SECTION_PLACES,
        missing('places is empty; list where the section may stand: page, pane or overlay'),
      ),
    ],
    z.enum(SECTION_PLACES),
  ),
  pageWidth: z.enum(PAGE_WIDTH_TOKENS),
  layout: contentLayout,
} satisfies Shape<SectionArchetype>);
const module = z.strictObject({
  ...head,
  unit: z.literal('module'),
  layout: contentLayout,
} satisfies Shape<ModuleArchetype>);

/** One frame, section or module. What only a whole set can show (an unknown id, a slot nothing fits) is in unitProblems. */
export const UnitArchetypeSchema: z.ZodType<UnitArchetype> = z.discriminatedUnion('unit', [
  frame,
  section,
  module,
]);
