// `caustic plan "<requirement>"`: a frame when the request needs one, the sections that go in it, and for every slot what to
// put there and why. Deterministic: it matches the words of the request with the text of the archetypes; no network. When
// the words pick nothing it gives the list to choose from by meaning, and takes the choice back in `use`.
import {
  bestSlot,
  composeArchetypes,
  scoreArchetypes,
  slotsOf,
  tokenizeWords,
  type ArchetypeGraph,
  type ComposeDiagnostic,
  type ComposeTransition,
  type PlacementStep,
  type UnitArchetype,
} from '@caustic-ui/catalog';
import { closest, UsageError } from './args.ts';
import {
  archetypesIn,
  blueprintLines,
  blueprintOf,
  componentsIn,
  diagnosticLines,
  transitionLine,
  type ArchetypeSet,
  type Blueprint,
} from './blueprint.ts';
import { choiceLines, choicesOf, type Choices } from './choose.ts';
import { find } from './find.ts';
import {
  askedCounts,
  askedPage,
  mentionsPart,
  namesPart,
  requestWords,
  writtenStems,
  type AskedPart,
  type RequestWords,
} from './match.ts';
import { CORE_ARCHETYPE_ORIGIN } from './origin.ts';
import { run } from './run.ts';

/** An archetype the request asks for. */
export type PlannedArchetype = {
  id: string;
  name: string;
  unit: UnitArchetype['unit'];
  summary: string;
  bestFor: string;
  /** How well its words match. Not there when the archetype was chosen with `use`. */
  score?: number;
  /** `core`, or the name of the pack the archetype comes from. */
  origin: string;
  /** Where it stands: `<archetype>.<slot>`. */
  in?: string;
};

/** Another archetype for the same work as a pick, for the agent to choose by what each is best for. */
export type OtherArchetype = NearArchetype & { insteadOf: string };

/** An archetype that shares words with a request it does not cover. */
export type NearArchetype = Pick<UnitArchetype, 'id' | 'unit' | 'bestFor'>;

export type Plan = {
  requirement: string;
  /** What to do when the picks are not what the request means, or how to choose from `choices`. Not there with `use`. */
  choose?: string;
  /** What the request asks for: the best match first, or as given in `use`. Empty when its words pick nothing. */
  archetypes: PlannedArchetype[];
  /** Archetypes of the same unit and family as a pick that match almost as well: one may be made for the special case. */
  others?: OtherArchetype[];
  /** When its words pick nothing: every archetype by what it is best for, to choose from by meaning. */
  choices?: Choices;
  /** With `choices` that are too many to list: up to three that share words with the request. */
  near?: NearArchetype[];
  /** With `choices`: components that share words with the request, for a layout of your own. */
  parts?: { id: string; intent: string }[];
  /** The frame, then the sections in reading order, or one module; each with a pick for every slot. */
  layout: Blueprint[];
  /** How sections that follow each other part. */
  transitions: ComposeTransition[];
  /** What does not fit in a choice given with `use`, in the words of `compose`. */
  diagnostics: ComposeDiagnostic[];
  /** The components in the first picks. */
  components: string[];
  notes: string[];
  install: { npm: string; add: string };
  next: string[];
};

const MAX_ROOTS = 4;
const MAX_NEAR = 3;
const MAX_PARTS = 4;
/** A second archetype has to score this share of the best one, and this share when no mix connects the two. */
const SECOND_SHARE = 0.4;
const UNCONNECTED_SHARE = 0.65;
/**
 * And this much on its own, in units of ln(1 + archetypes) like the limits in match.ts: one rare word in a sentence of an
 * archetype gives 1.5, which is no reason to add it to a screen.
 */
const SECOND_UNITS = 2;
/** A module whose section scores under this share of it is asked for alone. */
const HOLDER_SHARE = 0.6;
/** Two matches this close are both possible answers. */
const CLOSE_SHARE = 0.85;

/** How many archetypes are named as another way to do the work of a pick. */
const MAX_OTHERS = 2;

/** Words for one item of a screen, and words for a whole screen or a part of it with its own purpose. */
const ITEM_WORDS = /\b(one|single|row|card|tile|item|entry|header|reply|figure)\b/i;
const WHOLE_WORDS =
  /\b(app|page|pages|screen|screens|section|sections|site|dashboard|window|view|list|grid|index|flow|inbox)\b/i;

/** The request says itself that it is about a part: "a pricing section", with no page or app around it. */
const saysSection = (request: string): boolean =>
  /\bsections?\b/i.test(request) &&
  !/\b(app|shell|page|pages|site|website|screen|window|workspace)\b/i.test(request);

type Scored = { a: UnitArchetype; score: number };

/**
 * Orders sections by the `follows` pairs of the graph. Where the graph says nothing, or both ways, they stand as the request
 * lists them, and the better match first among what it does not list.
 */
function orderByFollows(
  items: readonly Scored[],
  graph: ArchetypeGraph,
  asked: readonly AskedPart[],
): Scored[] {
  const at = new Map(items.map((s) => [s, asked.findIndex((part) => namesPart(s.a, part))]));
  const follows = (x: Scored, y: Scored) =>
    (graph.adj.out[x.a.id] ?? []).some((e) => e.target === y.a.id && e.kind === 'follows');
  const rest = [...items].toSorted(
    (x, y) => (at.get(x) ?? -1) - (at.get(y) ?? -1) || y.score - x.score,
  );
  const ordered: Scored[] = [];
  while (rest.length > 0) {
    // One that nothing left has to come before; a pair that follows both ways keeps the order of the scores.
    const next = rest.findIndex((x) =>
      rest.every((y) => x === y || !follows(y, x) || follows(x, y)),
    );
    ordered.push(...rest.splice(Math.max(next, 0), 1));
  }
  return ordered;
}

/** Whether a mix or a slot connects two archetypes. */
const connected = (graph: ArchetypeGraph, x: string, y: string): boolean =>
  [x, y].some((from) => (graph.adj.out[from] ?? []).some((e) => e.target === (from === x ? y : x)));

/** Whether a module can stand in an archetype, directly or inside another module. */
function holds(graph: ArchetypeGraph, host: string, module: string): boolean {
  const inside = Object.values(graph.slots[host] ?? {}).flatMap((s) =>
    s.fits.flatMap((f) => (f.take === 'module' ? [f.id] : [])),
  );
  return (
    inside.includes(module) ||
    inside.some((m) =>
      Object.values(graph.slots[m] ?? {}).some((s) =>
        s.fits.some((f) => f.take === 'module' && f.id === module),
      ),
    )
  );
}

/**
 * What the request asks for. A module alone when it is about one item; otherwise a frame if its own words are in the
 * request, the sections, and the modules that stand in them.
 */
function pick(
  set: ArchetypeSet,
  ranked: readonly Scored[],
  request: string,
  stems: ReadonlyMap<string, string>,
  words: RequestWords,
): { roots: Scored[]; modules: Scored[] } {
  const { graph } = set;
  const roots = ranked.filter((s) => s.a.unit !== 'module');
  const modules = ranked.filter((s) => s.a.unit === 'module');
  const [module] = modules;
  let [first] = roots;
  if (module) {
    const oneItem = ITEM_WORDS.test(request) && !WHOLE_WORDS.test(request);
    if (
      !first ||
      module.score > first.score ||
      (oneItem && module.score >= CLOSE_SHARE * first.score)
    ) {
      const holder = roots.find((r) => holds(graph, r.a.id, module.a.id));
      if (oneItem || !holder || holder.score < HOLDER_SHARE * module.score) {
        if (!WHOLE_WORDS.test(request) || !first)
          return {
            roots: [],
            modules: modules.filter((m) => m.score >= CLOSE_SHARE * module.score).slice(0, 2),
          };
      } else first = holder;
    }
  }
  if (!first) return { roots: [], modules: [] };

  const picked = [first];
  const least = Math.max(
    SECOND_UNITS * Math.log(1 + set.lib.archetypes.length),
    first.score * SECOND_SHARE,
  );
  // Next to a section that fits better, a frame needs one of its keywords in the request: its sentences share words such
  // as "product" and "open" with many requests.
  const framed = (a: UnitArchetype) =>
    a.unit !== 'frame' || a.keywords.flatMap(tokenizeWords).some((w) => stems.has(w));
  // Next to another section, a section needs a name for a part of the request that is still open: "these" and "say" in its
  // sentences are no reason to add a sign-in form to a request about deleting files.
  const covers = (a: UnitArchetype) => {
    const covered = new Set(
      picked.flatMap((p) => (p.a.unit === 'section' ? words.mentionedBy(p.a.id) : [])),
    );
    return a.unit === 'frame' || words.namedBy(a.id).some((w) => !covered.has(w));
  };
  for (const next of roots) {
    if (picked.length >= MAX_ROOTS) break;
    if (picked.includes(next) || next.score < least) continue;
    if (!framed(next.a) || !covers(next.a)) continue;
    if (next.a.unit === 'frame' && picked.some((p) => p.a.unit === 'frame')) continue;
    const joined = picked.some((p) => connected(graph, p.a.id, next.a.id));
    if (joined || (next.score >= first.score * UNCONNECTED_SHARE && picked.length < 3))
      picked.push(next);
  }
  const held = modules.filter(
    (m) => m.score >= least && picked.some((p) => holds(graph, p.a.id, m.a.id)),
  );
  return { roots: picked, modules: held.slice(0, 3) };
}

/**
 * The sections for the parts of a page that nothing on it names yet. A long request scores its best match high, so a section
 * asked for in one word stays under the limit of `pick`; here each part is a request of its own. `over`: what the parts ask
 * for beyond MAX_ROOTS.
 */
function sectionsForParts(
  { lib, graph }: ArchetypeSet,
  frame: UnitArchetype,
  picked: readonly Scored[],
  parts: readonly AskedPart[],
  scored: readonly Scored[],
): { added: Scored[]; over: string[] } {
  const slots = Object.values(graph.slots[frame.id] ?? {});
  // The modules the frame asks for by name stand on every such page: its closing, its links, its last line.
  const own = new Set(
    slots.flatMap((s) => s.fits.flatMap((f) => (f.take === 'module' && f.named ? [f.id] : []))),
  );
  const there = [
    ...picked.map((s) => s.a).filter((a) => a !== frame),
    ...lib.archetypes.filter((a) => own.has(a.id)),
  ];
  const sections = lib.archetypes.filter(
    (a) => a.unit === 'section' && bestSlot(graph, frame.id, a.id) !== undefined,
  );
  const room = MAX_ROOTS - picked.length;
  const found: Scored[] = [];
  for (const part of parts) {
    if (there.some((a) => namesPart(a, part))) continue;
    const named = new Set(sections.filter((a) => namesPart(a, part)));
    const best = scoreArchetypes(lib.archetypes, part.text).find((s) =>
      named.has(s.archetype),
    )?.archetype;
    if (!best) continue;
    there.push(best);
    found.push({ a: best, score: scored.find((s) => s.a === best)?.score ?? 0 });
  }
  return { added: found.slice(0, room), over: found.slice(room).map((s) => s.a.id) };
}

const nearOf = (scored: readonly Scored[], words: RequestWords): NearArchetype[] =>
  scored
    .filter(({ a }) => words.mentionedBy(a.id).length > 0)
    .slice(0, MAX_NEAR)
    .map(({ a }) => ({ id: a.id, unit: a.unit, bestFor: a.bestFor }));

/**
 * For each pick the best match among the others of its unit and family that the same word of the request names. The two do
 * the same work, one of them often for a special case, such as a step that cannot be undone, and words alone do not tell
 * which case it is.
 */
function othersOf(
  picked: readonly Scored[],
  scored: readonly Scored[],
  words: RequestWords,
): OtherArchetype[] {
  const taken = new Set(picked.map((p) => p.a.id));
  return picked
    .flatMap((p) => {
      const names = new Set(words.namedBy(p.a.id));
      const other = scored.find(
        (s) =>
          !taken.has(s.a.id) &&
          s.a.unit === p.a.unit &&
          s.a.family === p.a.family &&
          s.score >= SECOND_SHARE * p.score &&
          words.namedBy(s.a.id).some((w) => names.has(w)),
      );
      if (!other) return [];
      taken.add(other.a.id);
      const { id, unit, bestFor } = other.a;
      return [{ id, unit, bestFor, insteadOf: p.a.id }];
    })
    .slice(0, MAX_OTHERS);
}

/** The archetypes an agent chose, in the order given. */
function chosen(
  set: ArchetypeSet,
  use: readonly string[],
  scored: readonly Scored[],
): { roots: Scored[]; modules: Scored[] } {
  const ids = [...new Set(use.map((id) => id.trim()).filter(Boolean))];
  if (!ids.length) throw new UsageError('use needs at least one archetype id');
  const picked = ids.map((id): Scored => {
    const a = set.lib.archetypes.find((x) => x.id === id);
    if (a) return { a, score: scored.find((s) => s.a === a)?.score ?? 0 };
    if (set.catalog.components[id])
      throw new UsageError(
        `"${id}" is a component; use takes archetypes, and a component goes in a slot: ${run(`compose <archetype> --slot <slot>=${id}`)}`,
      );
    throw new UsageError(
      `unknown archetype "${id}"; choose from ${run('archetypes')}`,
      closest(
        id,
        set.lib.archetypes.map((x) => x.id),
      ),
    );
  });
  return {
    roots: picked.filter((s) => s.a.unit !== 'module'),
    modules: picked.filter((s) => s.a.unit === 'module'),
  };
}

/** Where a module goes among the archetypes around it: a slot that asks for it by id, then the first that takes it. */
function hostOf(graph: ArchetypeGraph, roots: readonly Scored[], module: string) {
  const places = roots.flatMap(({ a }) => {
    const slot = bestSlot(graph, a.id, module);
    const fit = slot && graph.slots[a.id]?.[slot]?.fits.find((f) => f.id === module);
    return fit ? [{ host: a.id, named: fit.named === true }] : [];
  });
  return (places.find((p) => p.named) ?? places[0])?.host;
}

/**
 * Puts the section a page is named after in the slot that leads it, such as the plans of a pricing page. What stood there
 * moves to the slot the section leaves, when that slot takes it.
 */
function openWith(
  graph: ArchetypeGraph,
  frame: UnitArchetype,
  id: string,
  slots: Record<string, string[]>,
): void {
  const lead = slotsOf(frame.layout).find(({ slot }) => slot.emphasis === 'focal')?.slot.id;
  const takes = (slot: string, what: string) =>
    graph.slots[frame.id]?.[slot]?.fits.some((f) => f.id === what && !f.clashes) === true;
  const from = Object.keys(slots).find((key) => slots[key]?.includes(id));
  if (!lead || !from || from === `${frame.id}.${lead}` || !takes(lead, id)) return;
  const before = slots[`${frame.id}.${lead}`] ?? [];
  const slot = from.slice(frame.id.length + 1);
  if (!before.every((other) => takes(slot, other))) return;
  const rest = [...before, ...(slots[from] ?? []).filter((other) => other !== id)];
  if (rest.length) slots[from] = rest;
  else delete slots[from];
  slots[`${frame.id}.${lead}`] = [id];
}

export function planFor(
  set: ArchetypeSet,
  requirement: string,
  opts: { mode?: 'cli' | 'mcp'; use?: readonly string[] | undefined } = {},
): Plan {
  const text = requirement.trim();
  if (!text)
    throw new UsageError(
      `plan needs a requirement in words: ${run('plan "a settings screen with sections and a save bar"')}`,
    );
  const { catalog, graph, lib } = set;
  const isMcp = opts.mode === 'mcp';
  const words = requestWords(lib.archetypes, text);
  const stems = writtenStems(text);
  const scored: Scored[] = scoreArchetypes(lib.archetypes, text)
    .filter((s) => s.score > 0)
    .map(({ archetype, score }) => ({ a: archetype, score }));
  // A frame is only asked for by words that say what it is: its keywords also name what people put in it.
  const sectionOnly = saysSection(text);
  const byItself = ({ a }: Scored) =>
    a.unit !== 'frame' || (!sectionOnly && words.describedBy(a.id).length > 0);
  let { roots, modules } = opts.use
    ? chosen(set, opts.use, scored)
    : pick(set, scored.filter(byItself), text, stems, words);
  const best = Math.max(0, ...[...roots, ...modules].map((s) => s.score));
  let choices: Choices | undefined;
  if (
    !opts.use &&
    !words.answeredBy(
      [...roots, ...modules].map((s) => s.a.id),
      best,
    )
  ) {
    roots = [];
    modules = [];
    choices = choicesOf(set);
  }

  const frame = roots.find((s) => s.a.unit === 'frame');
  const { kind, parts, aside } = askedPage(frame && !opts.use ? text : '');
  const asked = [...(kind ? [kind] : []), ...parts];
  // What a request lists stands on that page. A section the page cannot hold is not what it asks for, and neither is one
  // that only the words about a listed part name: a button to sign up is no form.
  if (frame && parts.length)
    roots = roots.filter((s) => {
      const names = words.namedBy(s.a.id).flatMap(tokenizeWords);
      const byAside = names.length > 0 && names.every((w) => aside.has(w));
      return s === frame || (!byAside && bestSlot(graph, frame.a.id, s.a.id) !== undefined);
    });
  const more = frame ? sectionsForParts(set, frame.a, roots, asked, scored) : undefined;
  if (more) roots = [...roots, ...more.added];
  const others = roots.filter((s) => s !== frame);
  const sections = opts.use ? others : orderByFollows(others, graph, asked);
  // A section no slot of the frame takes is a page of its own, next to the frame.
  const inFrame = sections.filter((s) => frame && bestSlot(graph, frame.a.id, s.a.id));
  const alone = sections.filter((s) => !inFrame.includes(s));
  const slots: Record<string, string[]> = {};
  const place = (host: string, id: string) => {
    const slot = bestSlot(graph, host, id);
    if (slot) (slots[`${host}.${slot}`] ??= []).push(id);
  };
  if (frame) for (const s of inFrame) place(frame.a.id, s.a.id);
  const main = kind && inFrame.find((s) => namesPart(s.a, kind))?.a.id;
  if (frame && main) openWith(graph, frame.a, main, slots);
  const loose = modules.filter((m) => {
    const host = hostOf(graph, roots, m.a.id);
    if (host) place(host, m.a.id);
    return !host;
  });
  // In a choice of its own, what fits nowhere goes to `compose` too, which says so.
  const inSequence = [...(frame && !opts.use ? [] : alone), ...(opts.use ? loose : [])];
  const composed = composeArchetypes(lib, graph, {
    ...(frame ? { root: frame.a.id } : {}),
    ids: inSequence.map((s) => s.a.id),
    slots,
  });
  const placed = new Map(
    composed.slots.map((p) => [`${p.host}.${p.slot}`, p.items.map((i) => i.id)]),
  );
  const pathOf = (id: string): PlacementStep[] => {
    const at = composed.slots.find((p) => p.items.some((i) => i.id === id));
    const host = at && lib.archetypes.find((a) => a.id === at.host);
    return at && host ? [{ host, slot: at.slot }] : [];
  };
  const hint = {
    stems,
    score: new Map(scored.map((s) => [s.a.id, s.score])),
    counts: askedCounts(text),
  };
  const shown = roots.length
    ? [...(frame ? [frame] : []), ...inFrame, ...alone, ...(opts.use ? loose : [])]
    : modules;
  const layout = shown.map((s) =>
    blueprintOf(set, s.a, pathOf(s.a.id), { placed, hint, expand: true }),
  );
  const components = componentsIn(layout);
  // A part no archetype of the answer mentions: the agent hears it from plan, not from a gap in the page.
  const standing = new Set([
    ...[...roots, ...modules].map((s) => s.a.id),
    ...layout.flatMap((b) => archetypesIn(b.layout)),
  ]);
  const answers = lib.archetypes.filter((a) => standing.has(a.id) || more?.over.includes(a.id));
  const isComponent = ({ stems: own }: AskedPart) =>
    Object.keys(catalog.components).some((id) => tokenizeWords(id).every((w) => own.includes(w)));
  const left = parts.filter(
    (part) => !answers.some((a) => mentionsPart(a, part)) && !isComponent(part),
  );

  const ids = shown.map((s) => s.a.id);
  const slotArgs = Object.entries(slots);
  // What stands in no slot is named; of two modules that match equally well, the first.
  const named = (roots.length ? inSequence : modules.slice(0, 1)).map((s) => s.a.id);
  const composeNext = !ids.length
    ? undefined
    : isMcp
      ? `compose_archetypes(${JSON.stringify({
          ...(frame ? { root: frame.a.id } : {}),
          ...(named.length ? { ids: named } : {}),
          ...(slotArgs.length ? { slots } : {}),
        })})`
      : run(
          `compose ${[
            ...(frame ? [`--root ${frame.a.id}`] : []),
            ...named,
            ...slotArgs.map(([slot, inIt]) => `--slot ${slot}=${inIt.join(',')}`),
          ].join(' ')}`,
        );
  const quotedText = text.replaceAll('"', "'");
  const useCall = isMcp
    ? `plan(${JSON.stringify({ requirement: text, use: ['<id>'] })})`
    : run(`plan "${quotedText}" --use <id,...>`);
  const listCall = isMcp ? 'list_archetypes({ brief: true })' : run('archetypes');
  const choose = choices
    ? [
        'Its words pick no archetype. Choose by meaning: this is what each one is best for, and the same work in another trade fits too.',
        ...(choices.folded && isMcp
          ? ['Open a family: list_archetypes({ unit, family, brief: true }).']
          : []),
        `Then: ${useCall}. If nothing there does this work, build it from the closest modules and components, and say in one line why nothing fits.`,
      ].join(' ')
    : `Picked by words, not by meaning. If what a pick is best for is not what you need, choose from the list (${listCall}) and run ${useCall}`;
  const nearParts = choices
    ? find(catalog, text, { limit: MAX_PARTS }).results.map(({ id, intent }) => ({ id, intent }))
    : [];
  const firstComponents = choices ? nearParts.map((p) => p.id) : components.slice(0, 6);
  const next = isMcp
    ? [
        ...(composeNext ? [composeNext] : []),
        ...(choices ? [useCall] : []),
        ...(ids[0] ? [`component_info({ id: "${ids[0]}" })`] : []),
        ...(firstComponents[0]
          ? [`component_info({ id: "${firstComponents[0]}", depth: "api" })`]
          : []),
        ...(components.length ? [] : ['find_components({ need: "<one part of it>" })']),
        'check({ files: [...] })',
      ]
    : [
        ...(composeNext ? [composeNext] : []),
        ...(choices ? [useCall] : []),
        ...(ids.length ? [run(`show ${ids.join(' ')}`)] : []),
        ...(firstComponents.length ? [run(`show ${firstComponents.join(' ')} --depth api`)] : []),
        ...(components.length ? [] : [run('find "<one part of it>"')]),
        run('check <files>'),
      ];

  const all = [...roots, ...modules];
  if (!opts.use) all.sort((x, y) => y.score - x.score);
  const instead = opts.use ? [] : othersOf(all, scored, words);
  return {
    requirement: text,
    ...(opts.use ? {} : { choose }),
    archetypes: all.flatMap(({ a, score }): PlannedArchetype[] => {
      const at = pathOf(a.id)[0];
      return [
        {
          id: a.id,
          name: a.name,
          unit: a.unit,
          summary: a.summary,
          bestFor: a.bestFor,
          ...(opts.use ? {} : { score }),
          origin: set.origin[a.id] ?? CORE_ARCHETYPE_ORIGIN,
          ...(at ? { in: `${at.host.id}.${at.slot}` } : {}),
        },
      ];
    }),
    ...(instead.length ? { others: instead } : {}),
    ...(choices ? { choices, parts: nearParts } : {}),
    ...(choices?.folded ? { near: nearOf(scored, words) } : {}),
    layout,
    transitions: [...composed.slots.flatMap((p) => p.transitions), ...composed.transitions],
    diagnostics: opts.use ? composed.diagnostics : [],
    components,
    notes: [
      ...(more?.over.length
        ? [
            `the request asks for more than is laid out here: ${more.over.join(', ')}. For the layout: ${isMcp ? `plan(${JSON.stringify({ requirement: text, use: [frame?.a.id, ...more.over] })})` : run(`plan "${quotedText}" --use ${[frame?.a.id, ...more.over].join(',')}`)}`,
          ]
        : []),
      ...(left.length && frame
        ? [
            `no section here is for ${left.map((p) => `"${p.text}"`).join(', ')}. Look for one by meaning in the list (${listCall}); if none fits, build it from modules and components as a section of its own, and say so.`,
          ]
        : []),
      ...(frame && alone.length && !opts.use
        ? [
            `${alone.map((s) => s.a.id).join(', ')} fits no slot of ${frame.a.id}: give it a page of its own.`,
          ]
        : []),
      ...(!roots.length && modules.length > 1 && !opts.use
        ? ['Both modules match equally well: pick one.']
        : []),
    ],
    install: {
      npm: `npm install @caustic-ui/react${catalog.version.includes('-') ? '@next' : ''}`,
      add: components.length ? run(`add ${components.join(' ')} --install`) : '',
    },
    next,
  };
}

export function planLines(plan: Plan): string[] {
  const L = [`plan for "${plan.requirement}"`];
  if (plan.choose)
    L.push(
      ...plan.archetypes.flatMap((a) => [
        `  ${a.unit} ${a.id} is best for: ${a.bestFor}`,
        ...(plan.others ?? [])
          .filter((o) => o.insteadOf === a.id)
          .map((o) => `    or, in its place, ${o.id}: ${o.bestFor}`),
      ]),
      plan.choose,
    );
  if (plan.choices) {
    L.push('', ...choiceLines(plan.choices));
    if (plan.near?.length)
      L.push(
        '',
        'these share words with the request, which does not make them right:',
        ...plan.near.map((a) => `  ${a.unit} ${a.id}: ${a.bestFor}`),
      );
  }
  if (plan.layout.length)
    L.push(
      '',
      'A line with - is a slot: what to put there (why), or what else fits. What it is for. {its box}. [id] is the component that builds a group.',
    );
  const laidOut = new Set<string>();
  for (const b of plan.layout) L.push('', ...blueprintLines(b, laidOut));
  if (plan.transitions.length)
    L.push('', 'between:', ...plan.transitions.map((t) => `  ${transitionLine(t)}`));
  if (plan.diagnostics.length) L.push('', ...diagnosticLines(plan.diagnostics));
  if (plan.notes.length) L.push('', ...plan.notes.map((n) => `note: ${n}`));
  L.push(
    '',
    ...(plan.parts?.length
      ? [`components that share words with it: ${plan.parts.map((p) => p.id).join(', ')}`]
      : []),
    `install: ${plan.install.npm}${plan.install.add ? `, or copy the source: ${plan.install.add}` : ''}`,
    'next:',
    ...plan.next.map((n) => `  ${n}`),
  );
  return L;
}
