// The archetypes to choose from by meaning, when the words of a request pick none: every one as `id: bestFor`, or how many
// each family has where the library is too large for one answer. `plan`, `archetypes` and `list_archetypes` give the same list.
import type { ArchetypeFamily, ArchetypeQueryOptions, ArchetypeUnit } from '@caustic-ui/catalog';
import { ARCHETYPE_UNITS } from './archetypes.ts';
import type { ArchetypeSet } from './blueprint.ts';
import { run } from './run.ts';

const UNIT_FOR = {
  frame: 'for a whole app or window',
  section: 'for one purpose of a screen',
  module: 'for one item, alone or inside a section',
} as const;

/** The characters of the list, so that an answer with it stays near 4,000. */
const MAX_CHARS = 3_700;

type ByUnit<T> = Partial<Record<ArchetypeUnit, T>>;

export type Choices = {
  total: number;
  /** `id: bestFor`, the archetypes of a family next to each other. */
  list: ByUnit<Record<string, string>>;
  /** Units with too many to list: how many each family has. */
  folded?: ByUnit<Partial<Record<ArchetypeFamily, number>>>;
  /** How many were left out of one family of one unit. */
  more?: number;
};

type ChoiceFilter = Pick<ArchetypeQueryOptions, 'unit' | 'family'>;

/** Whether a query only says which part of the list to open. */
export const opensChoices = ({
  unit: _unit,
  family: _family,
  ...rest
}: ArchetypeQueryOptions): boolean => Object.values(rest).every((v) => v === undefined);

const sum = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0);

export function choicesOf({ graph }: ArchetypeSet, { unit, family }: ChoiceFilter = {}): Choices {
  const nodes = Object.values(graph.nodes)
    .filter((n) => unit === undefined || n.unit === unit)
    .filter((n) => !family || n.family === family || n.secondaryFamilies.includes(family))
    .toSorted((a, b) => a.family.localeCompare(b.family) || a.id.localeCompare(b.id));
  const units = ARCHETYPE_UNITS.map((u) => {
    const own = nodes.filter((n) => n.unit === u);
    const families: Partial<Record<ArchetypeFamily, number>> = {};
    // An archetype counts in each of its families, because each of them opens it.
    for (const f of own.flatMap((n) => (family ? [family] : [n.family, ...n.secondaryFamilies])))
      families[f] = (families[f] ?? 0) + 1;
    return {
      unit: u,
      own,
      families,
      chars: sum(own.map((n) => n.id.length + n.bestFor.length + 5)),
      foldedChars: sum(Object.keys(families).map((f) => f.length + 6)),
    };
  }).filter((u) => u.own.length > 0);

  const list: Choices['list'] = {};
  const folded: NonNullable<Choices['folded']> = {};
  let left = MAX_CHARS;
  let more = 0;
  for (const [i, u] of units.entries()) {
    const later = sum(units.slice(i + 1).map((x) => x.foldedChars));
    // One family of one unit cannot be folded further, so what is over the limit is left out and counted.
    const cut = unit !== undefined && family !== undefined;
    if (u.chars + later > left && !cut) {
      folded[u.unit] = u.families;
      left -= u.foldedChars;
      continue;
    }
    const entries: Record<string, string> = {};
    for (const n of u.own) {
      left -= n.id.length + n.bestFor.length + 5;
      if (left < 0) more += 1;
      else entries[n.id] = n.bestFor;
    }
    list[u.unit] = entries;
  }
  return {
    total: nodes.length,
    list,
    ...(Object.keys(folded).length ? { folded } : {}),
    ...(more ? { more } : {}),
  };
}

export function choiceLines({ list, folded, more }: Choices): string[] {
  const open = (unit: ArchetypeUnit) => run(`archetypes --unit ${unit} --family <family>`);
  return [
    ...ARCHETYPE_UNITS.flatMap((unit) => {
      const listed = Object.entries(list[unit] ?? {});
      const families = Object.entries(folded?.[unit] ?? {});
      const title = `${unit}s, ${UNIT_FOR[unit]}`;
      return [
        ...(listed.length ? [`${title}:`, ...listed.map(([id, best]) => `  ${id}: ${best}`)] : []),
        ...(families.length
          ? [
              `${title}; open a family with ${open(unit)}:`,
              `  ${families.map(([f, n]) => `${f} ${n}`).join(', ')}`,
            ]
          : []),
      ];
    }),
    ...(more ? [`${more} more: add --q <word>`] : []),
  ];
}
