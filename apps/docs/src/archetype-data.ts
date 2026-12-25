// What the archetype pages read: the archetypes of the docs catalog and, for every slot, what can stand in it. The fits and
// their clashes come from archetype-graph.json, and the order of the components from the same table `caustic plan` uses.
import graphJson from '../../../packages/catalog/generated/bundles/archetype-graph.json';
import type { ArchetypeGraph } from '../../../packages/catalog/src/generated/rules/archetype-graph-builder.ts';
import {
  JOB_WITHOUT_COMPONENT,
  LAYOUT_COMPONENT_HOW,
  componentChoices,
  layoutComponents,
} from '../../../packages/catalog/src/specs/component-choices.ts';
import type {
  AnyFill,
  ComponentJob,
  TextJob,
  UnitArchetype,
  UnitLayout,
  UnitSlot,
} from '../../../packages/catalog/src/generated/grammar/units/types.ts';
import { catalog, components } from './data.ts';

export type { ComponentJob, TextJob, UnitArchetype };
export type LayoutNode = UnitLayout<AnyFill>;
export type SlotNode = UnitSlot<AnyFill>;
export type GroupNode = Exclude<LayoutNode, SlotNode>;
export type ArchetypeUnit = UnitArchetype['unit'];
type Fit = ArchetypeGraph['slots'][string][string]['fits'][number];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
/** A light check of the fields read here; `pnpm catalog:check` guarantees the rest. */
const isGraph = (v: unknown): v is ArchetypeGraph =>
  isRecord(v) && isRecord(v.slots) && isRecord(v.standsIn) && isRecord(v.adj);

const raw: unknown = graphJson;
if (!isGraph(raw))
  throw new Error('archetype-graph.json does not match its shape. Rebuild it with pnpm catalog.');
const graph: ArchetypeGraph = raw;

export const archetypes: readonly UnitArchetype[] = catalog.archetypes;
const byId = new Map(archetypes.map((a) => [a.id, a]));
export const archetypeById = (id: string): UnitArchetype | undefined => byId.get(id);

export const ARCHETYPE_UNITS: readonly ArchetypeUnit[] = ['frame', 'section', 'module'];

export const slotsIn = (node: LayoutNode): SlotNode[] =>
  node.kind === 'slot' ? [node] : node.children.flatMap(slotsIn);

/** `main-action` in plain words. */
export const words = (id: string): string => id.replaceAll('-', ' ');

/** One thing that can stand in a slot. */
export type Pick =
  | { readonly kind: 'text'; readonly id: TextJob }
  | {
      readonly kind: 'component';
      readonly id: string;
      readonly name: string;
      readonly job: ComponentJob;
      readonly when?: string | undefined;
    }
  /** A job no component can do yet, and what to do instead. */
  | { readonly kind: 'none'; readonly id: ComponentJob; readonly instead: string }
  | { readonly kind: ArchetypeUnit; readonly id: string; readonly name: string };

const withJob = (job: ComponentJob): string[] =>
  Object.values(components)
    .filter((c) => c.jobs.includes(job))
    .map((c) => c.id);

/**
 * What can stand in a slot, the first pick first, as `caustic plan` orders it: the fills in their order, and what clashes
 * with the boxes around it after everything that fits as it is.
 */
export function picksOf(host: UnitArchetype, slot: SlotNode): Pick[] {
  const fits: readonly Fit[] = graph.slots[host.id]?.[slot.id]?.fits ?? [];
  const units = slot.takes.flatMap((fill): { pick: Pick; clash: boolean }[] => {
    if (fill.take === 'text') return [{ pick: { kind: fill.take, id: fill.job }, clash: false }];
    if (fill.take === 'component') {
      const { job } = fill;
      const choices = componentChoices(job, withJob(job), {
        repeats: (slot.count?.typical ?? 1) > 1,
      });
      if (choices.length === 0)
        return [
          {
            pick: {
              kind: 'none',
              id: job,
              instead: JOB_WITHOUT_COMPONENT[job] ?? 'build it yourself',
            },
            clash: false,
          },
        ];
      return choices.map(({ id, when }) => ({
        pick: { kind: fill.take, id, name: components[id]?.name ?? id, job, when },
        clash: false,
      }));
    }
    const takesIt = (a: UnitArchetype): boolean =>
      fill.id !== undefined
        ? a.id === fill.id
        : !fill.families ||
          [a.family, ...(a.secondaryFamilies ?? [])].some((f) => fill.families?.includes(f));
    return fits.flatMap((fit) => {
      const a = fit.take === fill.take ? byId.get(fit.id) : undefined;
      return a && takesIt(a)
        ? [{ pick: { kind: a.unit, id: a.id, name: a.name }, clash: fit.clashes !== undefined }]
        : [];
    });
  });
  const seen = new Set<string>();
  const unique = units.filter(({ pick }) => {
    const key = `${pick.kind}:${pick.id}`;
    return seen.has(key) ? false : seen.add(key);
  });
  return [...unique.filter((u) => !u.clash), ...unique.filter((u) => u.clash)].map((u) => u.pick);
}

/** The components that build the groups, as `caustic plan` names them, and how to set one where its name is not enough. */
export const groupsOf = (
  a: UnitArchetype,
): { id: string; name: string; how?: string | undefined }[] =>
  layoutComponents(a).flatMap((id) => {
    const component = components[id];
    return component ? [{ id, name: component.name, how: LAYOUT_COMPONENT_HOW[id] }] : [];
  });

/** Every slot this archetype can stand in, by the archetype that has it. */
export function placesOf(id: string): { host: UnitArchetype; slots: string[] }[] {
  const byHost = new Map<string, string[]>();
  for (const place of graph.standsIn[id] ?? []) {
    const [host = '', slot = ''] = place.split('.');
    byHost.set(host, [...(byHost.get(host) ?? []), slot]);
  }
  return [...byHost].flatMap(([hostId, slots]) => {
    const host = byId.get(hostId);
    return host ? [{ host, slots }] : [];
  });
}

/** `3, from 2 to 4`: how many stand here, in words. */
export function countWords(slot: SlotNode): string {
  const { count } = slot;
  if (!count) return slot.optional ? '1 or none' : '1';
  const { min, typical, max } = count;
  if (max === undefined) return `usually ${typical}, ${min} or more`;
  return min === max ? `${typical}` : `usually ${typical}, from ${min} to ${max}`;
}

export const LEAD_WORDS = {
  first: 'the first one leads',
  center: 'the middle one leads',
  chosen: 'the chosen one leads',
} as const;

export const EMPTY_WORDS = {
  hide: 'It is left out',
  message: 'A message says what belongs here',
  'keep-space': 'The space stays',
} as const;
