// `caustic plan "<requirement>"`: a frame when the request needs one, the sections that go in it, and for every slot what to
// put there and why. Deterministic: it matches the words of the request with the text of the archetypes; no network.
import {
  bestSlot,
  composeArchetypes,
  scoreArchetypes,
  tokenizeWords,
  type ArchetypeGraph,
  type ComposeTransition,
  type PlacementStep,
  type UnitArchetype,
} from '@caustic-ui/catalog';
import { UsageError } from './args.ts';
import {
  blueprintLines,
  blueprintOf,
  componentsIn,
  transitionLine,
  type ArchetypeSet,
  type Blueprint,
} from './blueprint.ts';
import { requestWords, type RequestWords } from './match.ts';
import { CORE_ARCHETYPE_ORIGIN, originLabel } from './origin.ts';
import { run } from './run.ts';

/** An archetype the request asks for. */
export type PlannedArchetype = {
  id: string;
  name: string;
  unit: UnitArchetype['unit'];
  summary: string;
  score: number;
  /** `core`, or the name of the pack the archetype comes from. */
  origin: string;
  /** Where it stands: `<archetype>.<slot>`. */
  in?: string;
};

/** An archetype that shares words with a request it does not cover. */
export type NearArchetype = {
  id: string;
  name: string;
  unit: UnitArchetype['unit'];
  summary: string;
  origin: string;
  /** The words of the request it mentions, and the ones it does not. */
  mentions: string[];
  lacks: string[];
};

export type Plan = {
  requirement: string;
  /** What the request asks for, the best match first. Empty when nothing covers it; `near` then has up to three. */
  archetypes: PlannedArchetype[];
  near: NearArchetype[];
  /** The frame, then the sections in reading order, or one module; each with a pick for every slot. */
  layout: Blueprint[];
  /** How sections that follow each other part. */
  transitions: ComposeTransition[];
  /** The components in the first picks. */
  components: string[];
  notes: string[];
  install: { npm: string; add: string };
  next: string[];
};

const MAX_ROOTS = 4;
const MAX_NEAR = 3;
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

/** Words for one item of a screen, and words for a whole screen or a part of it with its own purpose. */
const ITEM_WORDS = /\b(one|single|row|card|tile|item|entry|header|reply|figure)\b/i;
const WHOLE_WORDS =
  /\b(app|page|pages|screen|screens|section|sections|site|dashboard|window|view|list|grid|index|flow|inbox)\b/i;

/** The request says itself that it is about a part: "a pricing section", with no page or app around it. */
const saysSection = (request: string): boolean =>
  /\bsections?\b/i.test(request) &&
  !/\b(app|shell|page|pages|site|website|screen|window|workspace)\b/i.test(request);

type Scored = { a: UnitArchetype; score: number };

/** Orders sections by the `follows` pairs of the graph; the better match first where the graph says nothing. */
function orderByFollows(items: readonly Scored[], graph: ArchetypeGraph): Scored[] {
  const follows = (x: Scored, y: Scored) =>
    (graph.adj.out[x.a.id] ?? []).some((e) => e.target === y.a.id && e.kind === 'follows');
  const rest = [...items].toSorted((x, y) => y.score - x.score);
  const ordered: Scored[] = [];
  while (rest.length > 0) {
    // One that nothing left has to come before; a pair that follows both ways keeps the order of the scores.
    const at = rest.findIndex((x) => rest.every((y) => x === y || !follows(y, x) || follows(x, y)));
    ordered.push(...rest.splice(Math.max(at, 0), 1));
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
  stems: ReadonlySet<string>,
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
  for (const next of roots) {
    if (picked.length >= MAX_ROOTS) break;
    if (picked.includes(next) || next.score < least || !framed(next.a)) continue;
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

function nearOf(
  set: ArchetypeSet,
  scored: readonly Scored[],
  words: RequestWords,
): NearArchetype[] {
  return scored
    .map(({ a }) => {
      const mentions = words.mentionedBy(a.id);
      return {
        id: a.id,
        name: a.name,
        unit: a.unit,
        summary: a.summary,
        origin: set.origin[a.id] ?? CORE_ARCHETYPE_ORIGIN,
        mentions,
        lacks: words.all.filter((w) => !mentions.includes(w)),
      };
    })
    .filter((a) => a.mentions.length > 0)
    .slice(0, MAX_NEAR);
}

export function planFor(
  set: ArchetypeSet,
  requirement: string,
  opts: { mode?: 'cli' | 'mcp' } = {},
): Plan {
  const text = requirement.trim();
  if (!text)
    throw new UsageError(
      `plan needs a requirement in words: ${run('plan "a settings screen with sections and a save bar"')}`,
    );
  const { catalog, graph, lib } = set;
  const isMcp = opts.mode === 'mcp';
  const words = requestWords(lib.archetypes, text);
  const stems = new Set(tokenizeWords(text));
  const scored: Scored[] = scoreArchetypes(lib.archetypes, text)
    .filter((s) => s.score > 0)
    .map(({ archetype, score }) => ({ a: archetype, score }));
  // A frame is only asked for by words that say what it is: its keywords also name what people put in it.
  const part = saysSection(text);
  const byItself = ({ a }: Scored) =>
    a.unit !== 'frame' || (!part && words.describedBy(a.id).length > 0);
  let { roots, modules } = pick(set, scored.filter(byItself), text, stems);
  const best = Math.max(0, ...[...roots, ...modules].map((s) => s.score));
  let near: NearArchetype[] = [];
  if (
    !words.answeredBy(
      [...roots, ...modules].map((s) => s.a.id),
      best,
    )
  ) {
    roots = [];
    modules = [];
    near = nearOf(set, scored, words);
  }

  const frame = roots.find((s) => s.a.unit === 'frame');
  const sections = orderByFollows(
    roots.filter((s) => s !== frame),
    graph,
  );
  // A section no slot of the frame takes is a page of its own, next to the frame.
  const inFrame = sections.filter((s) => frame && bestSlot(graph, frame.a.id, s.a.id));
  const alone = sections.filter((s) => !inFrame.includes(s));
  const slots: Record<string, string[]> = {};
  const place = (host: string, id: string) => {
    const slot = bestSlot(graph, host, id);
    if (slot) (slots[`${host}.${slot}`] ??= []).push(id);
  };
  if (frame) for (const s of inFrame) place(frame.a.id, s.a.id);
  for (const m of roots.length ? modules : []) {
    const host = [...roots].find((r) => bestSlot(graph, r.a.id, m.a.id));
    if (host) place(host.a.id, m.a.id);
  }
  const composed = composeArchetypes(lib, graph, {
    ...(frame ? { root: frame.a.id } : {}),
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
  const hint = { stems, score: new Map(scored.map((s) => [s.a.id, s.score])) };
  const shown = roots.length ? [...(frame ? [frame] : []), ...inFrame, ...alone] : modules;
  const layout = shown.map((s) =>
    blueprintOf(set, s.a, pathOf(s.a.id), { placed, hint, expand: true }),
  );
  const components = componentsIn(layout);

  const ids = shown.map((s) => s.a.id);
  const slotArgs = Object.entries(slots);
  const composeNext = !ids.length
    ? undefined
    : isMcp
      ? `compose_archetypes(${JSON.stringify(frame ? { root: frame.a.id, slots } : { ids, ...(slotArgs.length ? { slots } : {}) })})`
      : run(
          `compose ${[
            ...(frame ? [`--root ${frame.a.id}`] : ids.slice(0, roots.length || 1)),
            ...slotArgs.map(([slot, inIt]) => `--slot ${slot}=${inIt.join(',')}`),
          ].join(' ')}`,
        );
  const firstComponents = components.slice(0, 6);
  const next = isMcp
    ? [
        ...(composeNext ? [composeNext] : []),
        ...(ids[0] ? [`component_info({ id: "${ids[0]}" })`] : []),
        ...(firstComponents[0]
          ? [`component_info({ id: "${firstComponents[0]}", depth: "api" })`]
          : [`find_components(${JSON.stringify({ need: text })})`]),
        'check({ files: [...] })',
      ]
    : [
        ...(composeNext ? [composeNext] : []),
        ...(ids.length ? [run(`show ${ids.join(' ')}`)] : []),
        firstComponents.length
          ? run(`show ${firstComponents.join(' ')} --depth api`)
          : run(`find "${text.replaceAll('"', "'")}"`),
        run('check <files>'),
      ];

  const all = [...roots, ...modules].toSorted((x, y) => y.score - x.score);
  return {
    requirement: text,
    archetypes: all.flatMap(({ a, score }): PlannedArchetype[] => {
      const at = pathOf(a.id)[0];
      return [
        {
          id: a.id,
          name: a.name,
          unit: a.unit,
          summary: a.summary,
          score,
          origin: set.origin[a.id] ?? CORE_ARCHETYPE_ORIGIN,
          ...(at ? { in: `${at.host.id}.${at.slot}` } : {}),
        },
      ];
    }),
    near,
    layout,
    transitions: [
      ...composed.slots.flatMap((p) => p.transitions),
      ...composeArchetypes(lib, graph, { sequence: frame ? [] : ids.slice(0, roots.length) })
        .transitions,
    ],
    components,
    notes: ids.length
      ? [
          ...(frame && alone.length
            ? [
                `${alone.map((s) => s.a.id).join(', ')} fits no slot of ${frame.a.id}: give it a page of its own.`,
              ]
            : []),
          ...(!roots.length && modules.length > 1
            ? ['Both modules match equally well: pick one.']
            : []),
        ]
      : [
          words.all.length
            ? `No archetype covers this requirement: build it from components and the grammar.${near.length ? ' If a similar one is what you mean, compose it by id.' : ''}`
            : 'The requirement has no English words to match; the catalog text is English.',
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
  if (plan.layout.length)
    L.push(
      'A line with - is a slot: what to put there (why), or what else fits. What it is for. {its box}. [id] is the component that builds a group.',
    );
  const laidOut = new Set<string>();
  for (const b of plan.layout) L.push('', ...blueprintLines(b, laidOut));
  if (plan.transitions.length)
    L.push('', 'between:', ...plan.transitions.map((t) => `  ${transitionLine(t)}`));
  if (!plan.archetypes.length) {
    L.push('', 'archetypes: none covers this requirement');
    if (plan.near.length)
      L.push(
        '',
        'similar, but does not cover this requirement:',
        ...plan.near.map(
          (a) =>
            `  - ${a.unit} ${a.id} (mentions: ${a.mentions.join(', ')}; not: ${a.lacks.join(', ')}${originLabel('; ', a.origin)}): ${a.summary}`,
        ),
      );
  }
  if (plan.notes.length) L.push('', ...plan.notes.map((n) => `note: ${n}`));
  L.push(
    '',
    `install: ${plan.install.npm}${plan.install.add ? `, or copy the source: ${plan.install.add}` : ''}`,
    'next:',
    ...plan.next.map((n) => `  ${n}`),
  );
  return L;
}
