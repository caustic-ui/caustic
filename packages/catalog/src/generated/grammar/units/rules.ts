// Generated from @caustic-ui/ir — do not edit by hand.
// What the types cannot say about a set of archetypes, and what can stand in each slot.
import { SPACE_ROLE_SCALE } from '../../foundation/token-scales.generated.ts';
import type { SpaceRoleOrNone } from '../grammar-values.ts';
import type {
  AnyFill,
  UnitArchetype,
  UnitBox,
  ComponentJob,
  JobsByComponent,
  UnitLayout,
  ModuleArchetype,
  ModuleFill,
  SectionArchetype,
  SectionFill,
  UnitSlot,
} from './types.ts';

export const MAX_UNIT_DEPTH = 4;

export interface UnitLibrary {
  archetypes: readonly UnitArchetype[];
  jobs: JobsByComponent;
}

const px = (role: SpaceRoleOrNone): number =>
  role === 'none' ? 0 : SPACE_ROLE_SCALE[role].default;
const isModule = (a: UnitArchetype): a is ModuleArchetype => a.unit === 'module';
const isSection = (a: UnitArchetype): a is SectionArchetype => a.unit === 'section';

const fits = (a: UnitArchetype, fill: ModuleFill | SectionFill): boolean =>
  fill.id !== undefined
    ? a.id === fill.id
    : !fill.families ||
      fill.families.includes(a.family) ||
      Boolean(a.secondaryFamilies?.some((f) => fill.families?.includes(f)));

/** Everything in the library that can stand in a slot, in the order the slot prefers. */
export function slotCandidates(lib: UnitLibrary, fill: AnyFill): string[] {
  if (fill.take === 'text') return [`text:${fill.job}`];
  if (fill.take === 'component') return componentsFor(lib.jobs, fill.job);
  if (fill.take === 'module')
    return lib.archetypes
      .filter(isModule)
      .filter((a) => fits(a, fill))
      .map((a) => a.id);
  return lib.archetypes
    .filter(isSection)
    .filter((a) => a.places.includes(fill.place) && fits(a, fill))
    .map((a) => a.id);
}

export function componentsFor(jobs: JobsByComponent, job: ComponentJob): string[] {
  return Object.entries(jobs)
    .filter(([, does]) => does.includes(job))
    .toSorted(([, a], [, b]) => a.indexOf(job) - b.indexOf(job))
    .map(([id]) => id);
}

export interface SeenSlot {
  slot: UnitSlot<AnyFill>;
  depth: number;
}
/** Every slot of a layout with its depth. */
export function slotsOf(layout: UnitLayout<AnyFill>, depth = 0): SeenSlot[] {
  return layout.kind === 'slot'
    ? [{ slot: layout, depth }]
    : layout.children.flatMap((c) => slotsOf(c, depth + 1));
}

const filled = (b: UnitBox): boolean =>
  b.surface === 'bg-surface' || b.surface === 'bg-surface-raised';

const holdsModule = (a: UnitArchetype): boolean =>
  slotsOf(a.layout).some(({ slot }) => slot.takes.some((f) => f.take === 'module'));

export function unitProblems(lib: UnitLibrary): string[] {
  const out: string[] = [];
  const byId = new Map(lib.archetypes.map((a) => [a.id, a]));
  if (byId.size !== lib.archetypes.length) out.push('two archetypes share an id');

  for (const a of lib.archetypes) {
    const at = (where: string, what: string): void => void out.push(`${a.id}.${where}: ${what}`);

    const walk = (
      node: UnitLayout<AnyFill>,
      depth: number,
      outerGap: number,
      inFill: boolean,
    ): void => {
      if (depth > MAX_UNIT_DEPTH)
        at('layout', `deeper than ${MAX_UNIT_DEPTH}; move the inner part to a module`);
      const nowFilled = inFill || filled(node);
      if (inFill && filled(node)) at(node.id ?? node.kind, 'a filled box inside a filled box');
      if (node.kind === 'slot') return;
      const gap = px(node.gap);
      if (node.kind === 'stack' && gap > outerGap)
        at(node.id ?? 'stack', `gap ${node.gap} is wider than the gap around it`);
      const next = node.kind === 'stack' ? gap : outerGap;
      for (const c of node.children) walk(c, depth + 1, next, nowFilled);
    };
    walk(a.layout, 0, Number.POSITIVE_INFINITY, false);

    const slots = slotsOf(a.layout);
    const ids = slots.map((s) => s.slot.id);
    if (new Set(ids).size !== ids.length) at('layout', 'two slots share an id');
    const focal = slots.filter((s) => s.slot.emphasis === 'focal');
    if (focal.length !== 1) at('layout', `${focal.length} focal slots; exactly one leads`);

    for (const { slot } of slots) {
      const c = slot.count;
      if (c && !(c.min <= c.typical && c.typical <= c.max))
        at(slot.id, 'count is not min <= typical <= max');
      for (const fill of slot.takes) {
        if ((fill.take === 'module' || fill.take === 'section') && fill.id !== undefined) {
          const target = byId.get(fill.id);
          if (!target) at(slot.id, `no archetype "${fill.id}"`);
          else if (target.unit !== fill.take)
            at(slot.id, `"${fill.id}" is a ${target.unit}, not a ${fill.take}`);
          else if (target.id === a.id) at(slot.id, 'an archetype cannot hold itself');
          else if (a.unit === 'module' && holdsModule(target))
            at(slot.id, 'a module inside a module inside a module');
        }
      }
      if (slot.takes.every((f) => slotCandidates(lib, f).length === 0))
        at(
          slot.id,
          `nothing can stand here (${slot.takes.map((f) => (f.take === 'component' ? f.job : f.take)).join(', ')})`,
        );
    }
  }
  return out;
}

export interface SlotPick {
  slot: string;
  count: string;
  first: string;
  also: string[];
  inside: SlotPick[];
}
/** What `plan` would print for one archetype: a pick for every slot, with the insides of the modules it uses. */
export function slotPicks(lib: UnitLibrary, a: UnitArchetype): SlotPick[] {
  return slotsOf(a.layout).map(({ slot }) => {
    const all = [...new Set(slot.takes.flatMap((f) => slotCandidates(lib, f)))];
    const first = all[0] ?? '(none)';
    const inner = lib.archetypes.find((x) => x.id === first);
    const c = slot.count;
    return {
      slot: slot.id,
      count: c
        ? `${c.min}-${c.max}, usually ${c.typical}${c.lead ? `, ${c.lead} leads` : ''}`
        : '1',
      first,
      also: all.slice(1, 4),
      inside: inner ? slotPicks(lib, inner) : [],
    };
  });
}
