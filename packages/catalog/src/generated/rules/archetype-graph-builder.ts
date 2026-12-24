// Generated from @caustic-ui/ir — do not edit by hand.
// Compiles the frames, sections and modules into archetype-graph.json: one light node per archetype, the pairs their
// mixes name, and what can stand in every slot, read from what the slots take.
import type {
  ArchetypeDensity,
  ArchetypeFamily,
  MixBoundary,
  MixRelation,
  ScrollModel,
  SurfaceMode,
} from '../grammar/archetypes/_schema.ts';
import { placementProblems } from '../grammar/units/boxes.ts';
import {
  asksForArchetype,
  slotCandidates,
  slotsOf,
  type UnitLibrary,
} from '../grammar/units/rules.ts';
import type { AnyFill, SectionPlace, UnitArchetype, UnitLayout } from '../grammar/units/types.ts';

export type ArchetypeUnit = UnitArchetype['unit'];
export type ArchetypeEdgeKind = 'follows' | 'contains' | 'nested-in' | 'companion';
export type ArchetypeEdgeSource = 'curated' | 'family-rule';

export interface ArchetypeGraphNode {
  id: string;
  name: string;
  unit: ArchetypeUnit;
  family: ArchetypeFamily;
  secondaryFamilies: ArchetypeFamily[];
  /** Where a section may stand. Empty for a frame and a module. */
  places: SectionPlace[];
  density: ArchetypeDensity;
  surfaceMode: SurfaceMode;
  pageWidth?: string;
  scrollModel?: ScrollModel;
  slots: string[];
  typographyPairings: string[];
  keywords: string[];
  summary: string;
  bestFor: string;
  signature: string;
}

export interface ArchetypeGraphEdge {
  target: string;
  kind: ArchetypeEdgeKind;
  relation: MixRelation;
  boundary: MixBoundary;
  gap?: string | undefined;
  slot?: string | undefined;
  source: ArchetypeEdgeSource;
  note: string;
}

/** One archetype or component that can stand in a slot. */
export interface ArchetypeSlotFit {
  id: string;
  take: Exclude<AnyFill['take'], 'text'>;
  /** The slot asks for it by id, not by family or job. */
  named?: true;
  /** Boxes that clash when it stands here, one sentence each. */
  clashes?: string[];
}
export interface ArchetypeSlotEntry {
  /** What the slot takes, the best fit first: `text:title`, `component:pick-view`, `section:analytics@page`. */
  takes: string[];
  fits: ArchetypeSlotFit[];
}

export interface ArchetypeFamilyNode {
  family: ArchetypeFamily;
  /** The archetypes whose main family this is, by unit. */
  units: Record<ArchetypeUnit, string[]>;
  /** Archetypes that name it as a second family. */
  also: string[];
}

export interface ArchetypeDuplicateGroup {
  signature: string;
  ids: string[];
}

export interface ArchetypeGraph {
  version: string;
  generatedFrom: string;
  totalArchetypes: number;
  nodes: Record<string, ArchetypeGraphNode>;
  /** The pairs the mixes of the archetypes name, seen from both sides. */
  adj: {
    out: Record<string, ArchetypeGraphEdge[]>;
    in: Record<string, ArchetypeGraphEdge[]>;
  };
  /** What can stand where: archetype -> slot -> what the slot takes and everything that fits. */
  slots: Record<string, Record<string, ArchetypeSlotEntry>>;
  /** The other way round: archetype or component -> every `<archetype>.<slot>` it can stand in. */
  standsIn: Record<string, string[]>;
  /** Families with at least one archetype, the largest first. */
  families: ArchetypeFamilyNode[];
  duplicateSignatures: ArchetypeDuplicateGroup[];
}

const familiesOf = (a: UnitArchetype): ArchetypeFamily[] => [
  a.family,
  ...(a.secondaryFamilies ?? []),
];

/** A fill in one word: what is taken, its job, id or families, and the place of a section. */
export function fillLabel(fill: AnyFill): string {
  if (!asksForArchetype(fill)) return `${fill.take}:${fill.job}`;
  const what = fill.id ?? fill.families?.join('/') ?? 'any';
  return `${fill.take}:${what}${fill.take === 'section' ? `@${fill.place}` : ''}`;
}

/** The shape of a layout without its ids and words: two archetypes of a family that share it are one archetype. */
function shapeOf(node: UnitLayout<AnyFill>): string {
  if (node.kind === 'slot')
    return `${node.takes.map(fillLabel).join('+')}${node.count ? '*' : ''}${node.surface ? `:${node.surface}` : ''}`;
  return `${node.kind}${node.surface ? `:${node.surface}` : ''}(${node.children.map(shapeOf).join(',')})`;
}
const signatureOf = (a: UnitArchetype): string =>
  [a.unit, a.family, a.surfaceMode, shapeOf(a.layout)].join('|');

function toNode(a: UnitArchetype): ArchetypeGraphNode {
  const pageWidth = a.unit === 'module' ? undefined : a.pageWidth;
  return {
    id: a.id,
    name: a.name,
    unit: a.unit,
    family: a.family,
    secondaryFamilies: [...(a.secondaryFamilies ?? [])],
    places: a.unit === 'section' ? [...a.places] : [],
    density: a.density,
    surfaceMode: a.surfaceMode,
    ...(pageWidth ? { pageWidth } : {}),
    ...(a.unit === 'frame' ? { scrollModel: a.scrollModel } : {}),
    slots: slotsOf(a.layout).map(({ slot }) => slot.id),
    typographyPairings: [...a.typographyPairings],
    keywords: [...a.keywords],
    summary: a.summary,
    bestFor: a.bestFor,
    signature: signatureOf(a),
  };
}

function addEdge(list: ArchetypeGraphEdge[], edge: ArchetypeGraphEdge): void {
  const at = list.findIndex(
    (e) => e.target === edge.target && e.kind === edge.kind && e.slot === edge.slot,
  );
  if (at < 0) list.push(edge);
  else if (list[at]?.source === 'family-rule' && edge.source === 'curated') list[at] = edge;
}

function slotEntries(
  lib: UnitLibrary,
  host: UnitArchetype,
  byId: ReadonlyMap<string, UnitArchetype>,
): Record<string, ArchetypeSlotEntry> {
  return Object.fromEntries(
    slotsOf(host.layout).map(({ slot }) => {
      const fits = new Map<string, ArchetypeSlotFit>();
      for (const fill of slot.takes) {
        if (fill.take === 'text') continue;
        const { take } = fill;
        const named = asksForArchetype(fill) && fill.id !== undefined;
        for (const id of slotCandidates(lib, fill, host)) {
          if (fits.has(id)) continue;
          const child = asksForArchetype(fill) ? byId.get(id) : undefined;
          const clashes = child
            ? placementProblems([{ host, slot: slot.id }], child).map((c) => c.message)
            : [];
          fits.set(id, {
            id,
            take,
            ...(named ? { named: true } : {}),
            ...(clashes.length ? { clashes } : {}),
          });
        }
      }
      return [slot.id, { takes: slot.takes.map(fillLabel), fits: [...fits.values()] }];
    }),
  );
}

const size = (f: ArchetypeFamilyNode): number => Object.values(f.units).flat().length;

export function buildArchetypeGraph(
  lib: UnitLibrary,
  version: string,
  generatedFrom: string,
): ArchetypeGraph {
  const sorted = lib.archetypes.toSorted((a, b) => a.id.localeCompare(b.id));
  const byId = new Map(sorted.map((a) => [a.id, a]));
  const nodes = Object.fromEntries(sorted.map((a) => [a.id, toNode(a)]));
  const slots = Object.fromEntries(sorted.map((a) => [a.id, slotEntries(lib, a, byId)]));
  const takes = (host: string, slot: string | undefined, child: string): boolean =>
    slot === undefined || Boolean(slots[host]?.[slot]?.fits.some((f) => f.id === child));

  const out = new Map(sorted.map((a) => [a.id, new Array<ArchetypeGraphEdge>()]));
  const into = new Map(sorted.map((a) => [a.id, new Array<ArchetypeGraphEdge>()]));
  const connect = (
    from: string,
    to: string,
    kind: ArchetypeEdgeKind,
    back: ArchetypeEdgeKind,
    rest: Omit<ArchetypeGraphEdge, 'target' | 'kind'>,
  ): void => {
    addEdge(out.get(from) ?? [], { target: to, kind, ...rest });
    addEdge(into.get(to) ?? [], { target: from, kind: back, ...rest });
  };

  for (const a of sorted)
    for (const mix of a.mixes) {
      const named = mix.with === undefined ? undefined : byId.get(mix.with);
      const { withFamily } = mix;
      const targets = named
        ? [named]
        : withFamily === undefined
          ? []
          : sorted.filter((b) => b.id !== a.id && familiesOf(b).includes(withFamily));
      for (const b of targets) {
        const rest = {
          relation: mix.relation,
          boundary: mix.boundary,
          ...(mix.gap ? { gap: mix.gap } : {}),
          ...(mix.slot ? { slot: mix.slot } : {}),
          source: named ? ('curated' as const) : ('family-rule' as const),
          note: mix.note,
        };
        if (mix.relation === 'stack-band') connect(a.id, b.id, 'follows', 'follows', rest);
        else if (mix.relation === 'companion-pane') {
          connect(a.id, b.id, 'companion', 'companion', rest);
          connect(b.id, a.id, 'companion', 'companion', rest);
        } else {
          const [host, child] = mix.relation === 'contains' ? [a, b] : [b, a];
          if (takes(host.id, mix.slot, child.id))
            connect(host.id, child.id, 'contains', 'nested-in', rest);
        }
      }
    }
  for (const list of [...out.values(), ...into.values()])
    list.sort(
      (x, y) =>
        (x.source === y.source ? 0 : x.source === 'curated' ? -1 : 1) ||
        x.target.localeCompare(y.target) ||
        x.kind.localeCompare(y.kind),
    );

  const standsIn = new Map<string, string[]>();
  for (const [host, entries] of Object.entries(slots))
    for (const [slot, { fits }] of Object.entries(entries))
      for (const { id } of fits) standsIn.set(id, [...(standsIn.get(id) ?? []), `${host}.${slot}`]);

  const families = [...new Set(sorted.flatMap(familiesOf))]
    .map((family): ArchetypeFamilyNode => {
      const own = sorted.filter((a) => a.family === family);
      const ids = (unit: ArchetypeUnit) => own.filter((a) => a.unit === unit).map((a) => a.id);
      return {
        family,
        units: { frame: ids('frame'), section: ids('section'), module: ids('module') },
        also: sorted.filter((a) => a.secondaryFamilies?.includes(family)).map((a) => a.id),
      };
    })
    .toSorted((x, y) => {
      return size(y) - size(x) || x.family.localeCompare(y.family);
    });

  const bySignature = new Map<string, string[]>();
  for (const { id, signature } of Object.values(nodes))
    bySignature.set(signature, [...(bySignature.get(signature) ?? []), id]);

  return {
    version,
    generatedFrom,
    totalArchetypes: sorted.length,
    nodes,
    adj: { out: Object.fromEntries(out), in: Object.fromEntries(into) },
    slots,
    standsIn: Object.fromEntries([...standsIn].toSorted(([a], [b]) => a.localeCompare(b))),
    families,
    duplicateSignatures: [...bySignature]
      .filter(([, ids]) => ids.length > 1)
      .map(([signature, ids]) => ({ signature, ids })),
  };
}
