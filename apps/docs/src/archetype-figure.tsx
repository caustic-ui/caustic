// Draws the layout of an archetype as a wireframe. The boxes, their surfaces, spacing roles, columns and counts are the ones
// of the layout, at a fraction of their size; what stands in a slot is drawn from its first pick, down to the last part.
import type { CSSProperties, JSX, ReactNode } from 'react';
import tokens from '@caustic-ui/tokens/tokens';
import {
  ArrowUp,
  Calendar,
  ChevronDown,
  ChevronRight,
  Ellipsis,
  Image,
  Plus,
  Search,
  Sparkles,
  Upload,
  Wrench,
} from '@caustic-ui/icons';
import {
  archetypeById,
  picksOf,
  slotsIn,
  type ComponentJob,
  type GroupNode,
  type LayoutNode,
  type Pick,
  type SlotNode,
  type TextJob,
  type UnitArchetype,
} from './archetype-data.ts';

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Where a part is drawn. */
interface Scene {
  /** The archetypes around it, the outermost first. */
  readonly path: readonly UnitArchetype[];
  /** Print the names of the slots. Only the archetype itself has them, not what stands in it. */
  readonly named: boolean;
  /** Which one of a repeated slot this is, and whether that one leads. */
  readonly item: number;
  readonly quiet: boolean;
  /** A conversation alternates: a person says something, then the answer comes. */
  readonly speaker?: 'person' | 'answer' | undefined;
  readonly parent: GroupNode['kind'];
}

// ---- parts drawn with ink ----

const INK = {
  strong: 'bg-text',
  mid: 'bg-text-tertiary',
  soft: 'bg-border-strong',
  inverse: 'bg-text-inverse',
} as const;

function Bar({
  w,
  h = 6,
  ink = 'soft',
}: {
  w: number | string;
  h?: number;
  ink?: keyof typeof INK;
}): JSX.Element {
  return (
    <span
      className={`block max-w-full shrink rounded-full ${INK[ink]}`}
      style={{ width: w, height: h }}
    />
  );
}

const Lines = ({ widths, ink }: { widths: readonly string[]; ink?: keyof typeof INK }) => (
  <span className="grid w-full gap-8">
    {widths.map((w, i) => (
      <Bar key={`${w}-${String(i)}`} w={w} ink={ink ?? 'soft'} />
    ))}
  </span>
);

const FIELD =
  'flex h-24 min-w-0 items-center gap-8 rounded-sm bg-bg px-8 text-text-tertiary shadow-edge-strong';
const ICON = 'size-12 shrink-0 text-text-tertiary';

const TEXT: Readonly<Record<TextJob, () => JSX.Element>> = {
  title: () => <Bar w={136} h={8} ink="strong" />,
  label: () => <Bar w={76} h={7} ink="mid" />,
  description: () => <Bar w={196} />,
  eyebrow: () => <Bar w={64} ink="mid" />,
  body: () => <Lines widths={['100%', '94%', '62%']} />,
  figure: () => (
    <span className="font-ui text-title-lg leading-none font-normal tabular-nums text-text">
      00
    </span>
  ),
  caption: () => <Bar w={60} />,
  note: () => <Bar w={132} />,
};

const pill = (solid: boolean, w = 36) => (
  <span
    className={`inline-flex h-24 w-fit max-w-full min-w-0 items-center justify-center rounded-full px-12 ${solid ? 'bg-text' : 'shadow-edge-strong'}`}
  >
    <Bar w={w} ink={solid ? 'inverse' : 'mid'} h={5} />
  </span>
);
const rows = (n: number, one: (i: number) => ReactNode, gap = 'gap-12') => (
  <span className={`grid w-full ${gap}`}>
    {Array.from({ length: n }, (_, i) => (
      <span key={i} className="min-w-0">
        {one(i)}
      </span>
    ))}
  </span>
);
const WIDTHS = ['62%', '78%', '48%', '70%', '56%', '66%'] as const;
const widthAt = (i: number): string => WIDTHS[i % WIDTHS.length] ?? '60%';

const TABLE_COLUMNS = 'grid grid-cols-[1.4fr_1fr_1fr_0.6fr] items-center gap-12 px-12 py-8';

const code = (lines: readonly { w: string; tone?: string; ink?: keyof typeof INK }[]) => (
  <span className="grid w-full overflow-hidden rounded-sm bg-bg-sunken py-8 shadow-edge">
    {lines.map(({ w, tone = '', ink = 'soft' }, i) => (
      <span key={`${w}-${String(i)}`} className={`flex items-center gap-8 px-12 py-4 ${tone}`}>
        <Bar w={8} h={4} />
        <Bar w={w} h={5} ink={ink} />
      </span>
    ))}
  </span>
);

const message = (scene: Scene) =>
  scene.speaker === 'person' ? (
    <span className="ml-auto grid w-[54%] gap-8 rounded-md bg-surface-muted px-12 py-8">
      <Bar w="100%" ink="mid" h={5} />
      <Bar w="58%" ink="mid" h={5} />
    </span>
  ) : (
    <Lines widths={['100%', '92%', '97%', '54%']} />
  );

/** One drawing per job, whatever component does it. `alone`: the place holds one thing, so a list is the whole list. */
const JOBS: Readonly<Record<ComponentJob, (scene: Scene, alone: boolean) => JSX.Element>> = {
  'main-action': (s) => pill(!s.quiet, 40),
  'quiet-action': () => pill(false, 32),
  'more-actions': () => <Ellipsis className="size-16 shrink-0 text-text-tertiary" />,
  'pick-view': () => (
    <span className="inline-flex h-24 w-fit items-center gap-2 rounded-sm bg-surface-muted p-2">
      <span className="flex h-full items-center rounded-xs bg-surface px-12 shadow-edge">
        <Bar w={30} h={5} ink="strong" />
      </span>
      <span className="flex h-full items-center px-12">
        <Bar w={30} h={5} ink="mid" />
      </span>
    </span>
  ),
  'pick-one': () => (
    <span className={`${FIELD} w-120 max-w-full justify-between`}>
      <Bar w={52} ink="mid" h={5} />
      <ChevronDown className={ICON} />
    </span>
  ),
  'pick-many': () => (
    <span className="flex items-center gap-8">
      <span className="size-12 rounded-xs shadow-edge-strong" />
      <Bar w={64} />
    </span>
  ),
  'switch-on-off': () => (
    <span className="flex h-16 w-28 shrink-0 items-center justify-end rounded-full bg-text p-2">
      <span className="size-12 rounded-full bg-text-inverse" />
    </span>
  ),
  'enter-text': () => (
    <span className="grid w-full gap-8">
      <Bar w={56} ink="mid" />
      <span className={`${FIELD} w-full`}>
        <Bar w="42%" h={5} />
      </span>
    </span>
  ),
  'enter-long-text': () => (
    <span className="block h-64 w-full rounded-sm bg-bg p-12 shadow-edge-strong">
      <Lines widths={['80%', '46%']} />
    </span>
  ),
  'enter-code': () => (
    <span className="flex gap-8">
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className="h-28 w-24 rounded-sm bg-bg shadow-edge-strong" />
      ))}
    </span>
  ),
  'enter-number': () => (
    <span className={`${FIELD} w-80 justify-between text-caption tabular-nums`}>
      00
      <ChevronDown className={ICON} />
    </span>
  ),
  'pick-date': () => (
    <span className={`${FIELD} w-120 max-w-full`}>
      <Calendar className={ICON} />
      <Bar w={52} ink="mid" h={5} />
    </span>
  ),
  'add-file': () => (
    <span className="grid w-full place-items-center gap-8 rounded-md border border-dashed border-border-strong p-16">
      <Upload className="size-16 text-text-tertiary" />
      <Bar w={96} />
    </span>
  ),
  search: () => (
    <span className={`${FIELD} w-200 max-w-full`}>
      <Search className={ICON} />
      <Bar w={72} h={5} />
    </span>
  ),
  filter: () => (
    <span className="inline-flex h-24 w-fit items-center gap-8 rounded-full px-12 shadow-edge-strong">
      <Bar w={34} h={5} ink="mid" />
      <ChevronDown className={ICON} />
    </span>
  ),
  'write-prompt': () => (
    <span className="grid w-full gap-20">
      <Bar w="46%" />
      <span className="flex items-center justify-between">
        <Plus className="size-16 text-text-tertiary" />
        <span className="grid size-24 place-items-center rounded-full bg-text">
          <ArrowUp className="size-14 text-text-inverse" />
        </span>
      </span>
    </span>
  ),
  'go-to-place': (_, alone) =>
    alone ? (
      rows(
        7,
        (i) => (
          <span
            className={`flex h-24 items-center gap-8 rounded-sm px-8 ${i === 1 ? 'bg-fill-selected' : ''}`}
          >
            <span
              className={`size-10 shrink-0 rounded-xs ${i === 1 ? 'bg-text' : 'bg-border-strong'}`}
            />
            <Bar w={widthAt(i)} ink={i === 1 ? 'strong' : 'mid'} h={5} />
          </span>
        ),
        'gap-2',
      )
    ) : (
      <Bar w={48} ink="mid" />
    ),
  'go-to-page': () => (
    <span className="flex items-center gap-4">
      {Array.from({ length: 4 }, (_, i) => (
        <span
          key={i}
          className={`size-20 rounded-sm ${i === 0 ? 'bg-fill-selected' : 'shadow-edge'}`}
        />
      ))}
    </span>
  ),
  'show-path': () => (
    <span className="flex items-center gap-8">
      <Bar w={44} ink="mid" />
      <ChevronRight className={ICON} />
      <Bar w={60} ink="strong" />
    </span>
  ),
  'show-steps': () => (
    <span className="flex w-full items-center gap-8">
      {Array.from({ length: 3 }, (_, i) => (
        <Bar key={i} w="33%" h={4} ink={i === 0 ? 'strong' : 'soft'} />
      ))}
    </span>
  ),
  'show-status': () => (
    <span className="inline-flex h-16 w-fit items-center gap-4 rounded-full bg-surface-muted px-8">
      <span className="size-6 rounded-full bg-text-tertiary" />
      <Bar w={24} h={4} ink="mid" />
    </span>
  ),
  'show-person': () => <span className="block size-24 shrink-0 rounded-full bg-border-strong" />,
  'show-progress': () => (
    <span className="block h-6 w-full overflow-hidden rounded-full bg-border-strong">
      <span className="block h-full w-[64%] rounded-full bg-text-tertiary" />
    </span>
  ),
  'show-notice': () => (
    <span className="flex w-full items-center gap-8 rounded-md bg-surface-muted p-12">
      <span className="size-12 rounded-full bg-text-tertiary" />
      <Bar w="60%" />
    </span>
  ),
  'show-nothing-yet': () => (
    <span className="grid w-full place-items-center gap-12 p-24">
      <Bar w={120} ink="mid" h={8} />
      <Bar w={180} />
    </span>
  ),
  'list-records': () =>
    rows(5, (i) => (
      <span className="flex items-center gap-12">
        <span className="size-20 shrink-0 rounded-full bg-border-strong" />
        <Bar w={widthAt(i)} ink="mid" />
      </span>
    )),
  'compare-records': () => (
    <span className="block w-full">
      <span className={`${TABLE_COLUMNS} border-b border-border`}>
        {['h1', 'h2', 'h3', 'h4'].map((k) => (
          <Bar key={k} w="44%" h={5} ink="mid" />
        ))}
      </span>
      {Array.from({ length: 6 }, (_, i) => (
        <span
          key={i}
          className={`${TABLE_COLUMNS} ${i > 0 ? 'border-t border-border-subtle' : ''}`}
        >
          <Bar w={widthAt(i)} ink="mid" />
          <span className="h-14 w-40 rounded-full bg-surface-muted" />
          <Bar w={widthAt(i + 2)} />
          <Bar w="72%" />
        </span>
      ))}
    </span>
  ),
  'list-facts': () =>
    rows(4, (i) => (
      <span className="flex items-center justify-between gap-12">
        <Bar w={widthAt(i + 1).replace('%', 'px')} />
        <Bar w={26} ink="mid" />
      </span>
    )),
  'list-events': () =>
    rows(4, (i) => (
      <span className="flex items-center gap-12">
        <span className="size-8 shrink-0 rounded-full bg-text-tertiary" />
        <Bar w={widthAt(i)} />
      </span>
    )),
  'show-message': message,
  'show-tool-run': () => (
    <span className="flex items-center gap-8">
      <Wrench className={ICON} />
      <Bar w={120} ink="mid" h={5} />
      <Bar w={36} h={5} />
    </span>
  ),
  'show-thinking': () => (
    <span className="flex items-center gap-8">
      <Sparkles className={ICON} />
      <Bar w={84} h={5} />
      <ChevronRight className={ICON} />
    </span>
  ),
  'ask-approval': () => (
    <span className="grid w-full gap-16 rounded-md bg-surface p-16 shadow-edge-strong">
      <Bar w="64%" ink="mid" h={7} />
      <span className="flex justify-end gap-8">
        {pill(false, 30)}
        {pill(true, 34)}
      </span>
    </span>
  ),
  'show-diff': () =>
    code([
      { w: '58%' },
      { w: '46%', tone: 'bg-danger-wash', ink: 'mid' },
      { w: '66%', tone: 'bg-success-wash', ink: 'mid' },
      { w: '52%', tone: 'bg-success-wash', ink: 'mid' },
      { w: '40%' },
    ]),
  'show-code-output': () => code([{ w: '52%', ink: 'mid' }, { w: '70%' }, { w: '34%' }]),
  'show-picture': (_, alone) => (
    <span
      className={`grid place-items-center rounded-sm bg-surface-muted ${alone ? 'aspect-video w-full' : 'h-24 w-32'}`}
    >
      <Image className={alone ? 'size-24 text-text-tertiary' : 'size-14 text-text-tertiary'} />
    </span>
  ),
  'show-chart': () => (
    <svg viewBox="0 0 240 88" preserveAspectRatio="none" className="block h-88 w-full">
      <path d="M0 87.5H240M0 58.5H240M0 29.5H240" className="stroke-border" fill="none" />
      <path
        d="M0 70 30 58 60 64 90 40 120 46 150 28 180 34 210 14 240 20V88H0Z"
        className="fill-fill-selected"
      />
      <path
        d="M0 70 30 58 60 64 90 40 120 46 150 28 180 34 210 14 240 20"
        fill="none"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        className="stroke-text"
      />
    </svg>
  ),
  'move-cards': () => <Lines widths={['100%', '100%', '100%']} />,
  'edit-document': () => <Lines widths={['100%', '92%', '96%', '40%']} />,
  'show-map': () => <span className="block h-88 w-full rounded-md bg-surface-muted" />,
};

// ---- boxes ----

/** The size of a space role in the figure. Bars and cells have one size along each axis. */
const space = (role: string, axis: 'x' | 'y' = 'x'): string => {
  if (role === 'none') return '0px';
  const both = tokens.spaceRoleScale[role]?.y !== undefined;
  return `calc(var(--cs-space-${role}${both ? `-${axis}` : ''}) * var(--fig))`;
};
/** Column tracks at the scale of the figure: every length shrinks, the shares stay. */
const scaled = (tracks: string): string =>
  tracks.replace(/var\(--[a-z-]+\)|\d+(?:\.\d+)?(?:rem|px)/g, (l) => `calc(${l} * var(--fig))`);

const SURFACE = {
  'bg-bg': '',
  'bg-bg-sunken': 'bg-bg-sunken',
  'bg-surface': 'bg-surface',
  'bg-surface-raised': 'bg-surface-raised',
} as const;
const RADIUS: Readonly<Record<string, string>> = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
};
const ALIGN = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
} as const;
const SPREAD = {
  start: '',
  between: 'justify-between',
  center: 'justify-center',
  end: 'justify-end',
} as const;

const isPane = (node: LayoutNode): boolean => node.border === 'hairline';

/** What the box itself looks like: surface, inset, corner and line. */
function look(node: LayoutNode, outerGap: string): { className: string; style: Vars } {
  const filled = node.surface !== undefined && node.rung !== 'ghost' && SURFACE[node.surface];
  const pad = node.pad ?? 'none';
  const above = node.border === 'divider-top';
  const own = pad === 'none' ? undefined : { x: space(pad), y: space(pad, 'y') };
  return {
    className: [
      filled ? `${filled} shadow-edge` : '',
      node.radius ? (RADIUS[node.radius] ?? '') : '',
      above ? 'border-t border-border' : '',
      node.border === 'divider-bottom' ? 'border-b border-border' : '',
      node.grow ? 'flex-1' : '',
      node.ownScroll ? 'overflow-hidden' : '',
      // The prose measure is a reading column, which stands in the middle of its place.
      node.measure === 'measure-prose' ? 'mx-auto w-full' : '',
      node.kind !== 'slot' && node.align === 'center' && node.measure ? 'mx-auto' : '',
    ].join(' '),
    style: {
      ...(own && { paddingInline: own.x, paddingBlock: own.y }),
      ...(above && !own && { paddingTop: outerGap }),
      ...(node.measure && node.measure !== 'none' && { maxWidth: `var(--cs-${node.measure})` }),
    },
  };
}

// ---- slots ----

const MOST = { named: 5, inside: 4 } as const;
const leadIndex = (slot: SlotNode, n: number): number | undefined => {
  const lead = slot.count?.lead;
  if (lead === undefined) return undefined;
  return lead === 'first' ? 0 : lead === 'center' ? Math.floor((n - 1) / 2) : Math.min(1, n - 1);
};

/** `×3, 2–4`, as the caption of a slot that repeats. */
export const countMark = ({ count }: SlotNode): string => {
  if (!count) return '';
  const { min, typical, max } = count;
  return `×${typical}, ${max === undefined ? `${min}+` : `${min}–${max}`}`;
};

function Caption({ slot, first, leads }: { slot: SlotNode; first: boolean; leads: boolean }) {
  const focal = slot.emphasis === 'focal';
  return (
    <span className="flex h-16 max-w-full min-w-0 shrink-0 items-center gap-8 font-ui text-caption whitespace-nowrap">
      {first ? (
        <span
          className={`truncate ${focal ? 'rounded-xs bg-text px-4 text-text-inverse' : 'text-text-secondary'}`}
        >
          {slot.id}
        </span>
      ) : null}
      {first && slot.count ? (
        <span className="shrink-0 tabular-nums text-text-tertiary">{countMark(slot)}</span>
      ) : null}
      {leads ? <span className="shrink-0 text-text">leads</span> : null}
    </span>
  );
}

/** Whether an archetype holds a message, so that several of them are a conversation. */
const speaks = (a: UnitArchetype | undefined): boolean =>
  a !== undefined && JSON.stringify(a.layout).includes('"show-message"');

function Part({ pick, slot, scene }: { pick: Pick; slot: SlotNode; scene: Scene }) {
  if (pick.kind === 'text') {
    // Text that repeats in text rows is a list of short lines with a mark each, not paragraphs.
    if (pick.id !== 'body' || slot.count?.gap !== 'text-rows') return TEXT[pick.id]();
    return (
      <span className="flex w-full items-center gap-8">
        <Bar w={6} ink="mid" />
        <Bar w={widthAt(scene.item)} />
      </span>
    );
  }
  if (pick.kind === 'component' || pick.kind === 'none') {
    const job = pick.kind === 'none' ? pick.id : pick.job;
    const alone =
      job === 'show-picture'
        ? slot.emphasis === 'focal' || slot.emphasis === 'primary'
        : slot.count === undefined && scene.parent !== 'row';
    return JOBS[job](scene, alone);
  }
  const a = archetypeById(pick.id);
  if (!a) return null;
  return (
    <Node
      host={a}
      node={a.layout}
      gap="0px"
      scene={{ ...scene, named: false, path: [...scene.path, a], parent: 'stack' }}
      root
    />
  );
}

function SlotView({ host, slot, gap, scene }: NodeProps & { slot: SlotNode }): JSX.Element | null {
  if (scene.speaker === 'person' && slot.optional) return null;
  const { named } = scene;
  const usual = slot.count ? Math.max(1, slot.count.typical) : 1;
  const n = Math.min(usual, named ? MOST.named : MOST.inside);
  const all = picksOf(host, slot).filter((p) => !scene.path.some((a) => a.id === p.id));
  const [first] = all;
  if (!first) return null;
  // Several sections in a row are different ones, and none that stands elsewhere; items of a list are the same thing again.
  const elsewhere = new Set(
    slotsIn(host.layout).flatMap((s) => (s.id === slot.id ? [] : (picksOf(host, s)[0]?.id ?? []))),
  );
  const others = all.filter((p) => p.kind === 'section' && !elsewhere.has(p.id));
  const kinds = first.kind === 'section' && n > 1 && others.length > 0 ? others : [first];
  const chat = n > 1 && speaks(archetypeById(first.id));
  const leading = leadIndex(slot, n);
  // In a stack and in a row the repeats form one run with one name; in a grid each has its own cell.
  const down = scene.parent === 'stack';
  const run = n > 1 && scene.parent !== 'grid';
  const between = slot.count?.gap ? space(slot.count.gap) : gap;
  const box = look(slot, gap);
  const ruled = slot.border === 'divider-top' && n > 1;

  const items = Array.from({ length: n }, (_, i) => {
    const pick = kinds[i % kinds.length] ?? first;
    const chosen = slot.count?.lead === 'chosen' && i === leading;
    const caption = named && !run;
    return (
      <div
        key={i}
        className={[
          'relative flex min-w-0 flex-col',
          box.className,
          ruled && i === 0 ? 'border-t-0' : '',
          chosen ? 'rounded-sm bg-fill-selected' : '',
          slot.span === 2 ? '@min-[36rem]/fig:col-span-2' : '',
          scene.parent === 'grid' ? 'h-full' : '',
          isPane(slot) && host.unit === 'frame' ? 'h-full' : '',
        ].join(' ')}
        style={{
          ...box.style,
          ...(ruled && i === 0 && !slot.pad && { paddingTop: 0 }),
          ...(slot.atEnd && { marginTop: 'auto' }),
        }}
      >
        {caption ? <Outline slot={slot} /> : null}
        {caption ? (
          <span className="mb-8 flex min-w-0">
            <Caption slot={slot} first={i === (leading ?? 0)} leads={i === leading} />
          </span>
        ) : null}
        <Part
          pick={pick}
          slot={slot}
          scene={{
            ...scene,
            item: i,
            quiet: scene.quiet || (leading !== undefined && i !== leading),
            speaker: chat ? (i % 2 === 0 ? 'person' : 'answer') : scene.speaker,
          }}
        />
      </div>
    );
  });
  if (!run) return <>{items}</>;
  return (
    <div className={`relative grid min-w-0 content-start gap-8 ${slot.grow ? 'flex-1' : ''}`}>
      {named ? (
        <>
          <Outline slot={slot} />
          <Caption slot={slot} first leads={false} />
        </>
      ) : null}
      <div
        className={`flex min-w-0 ${down ? 'flex-col' : 'flex-wrap items-center'}`}
        style={{ gap: between }}
      >
        {items}
      </div>
    </div>
  );
}

function Outline({ slot }: { slot: SlotNode }): JSX.Element {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute rounded-sm border ${isPane(slot) ? 'inset-2' : '-inset-6'} ${slot.optional ? 'border-dashed' : ''} ${slot.emphasis === 'focal' ? 'border-text-tertiary' : 'border-border-strong'}`}
    />
  );
}

// ---- groups ----

interface NodeProps {
  readonly host: UnitArchetype;
  readonly gap: string;
  readonly scene: Scene;
}

const holdsFocal = (node: LayoutNode): boolean =>
  node.kind === 'slot' ? node.emphasis === 'focal' : node.children.some(holdsFocal);

/** The space on each side of the line of a box without an inset of its own, whatever the gap of its stack. */
const ruleSpace = (named: boolean): string => `max(${space('divider')}, ${named ? '16px' : '7px'})`;
const needsRuleSpace = (node: GroupNode, child: LayoutNode): boolean =>
  node.kind === 'stack' &&
  node.gap !== 'divider' &&
  child.border === 'divider-top' &&
  child.pad === undefined;

/** Ink bars have no line height and captions need room, so parts that stand apart never touch. */
function gapOf(node: GroupNode, named: boolean): string {
  const loose = node.kind === 'stack' && node.children.every((c) => c.kind === 'slot');
  if (node.gap === 'none') return loose ? (named ? '16px' : '7px') : '0px';
  return `max(${space(node.gap)}, ${named ? '16px' : '7px'})`;
}

function tracksOf(node: GroupNode): string | undefined {
  if (node.kind === 'split') return scaled(node.tracks);
  if (node.kind !== 'grid') return undefined;
  return 'count' in node.columns
    ? `repeat(${node.columns.count}, minmax(0, 1fr))`
    : `repeat(auto-fit, minmax(min(100%, ${scaled(node.columns.minWidth)}), 1fr))`;
}

function Node({
  host,
  node,
  gap,
  scene,
  root = false,
}: NodeProps & { node: LayoutNode; root?: boolean }): JSX.Element | null {
  if (node.kind === 'slot') return <SlotView host={host} slot={node} gap={gap} scene={scene} />;
  const box = look(node, gap);
  const inner = gapOf(node, scene.named);
  const tracks = tracksOf(node);
  const fixed = tracks !== undefined && (node.kind === 'split' || 'count' in columnsOf(node));
  const focalOnly = node.kind === 'split' && node.whenNarrow === 'keep-focal';
  // One task on a stage sits a little above the middle: two parts of the free height above it, three below.
  const stage = root && host.unit === 'frame' && host.scrollModel === 'viewport-stage';
  const layout = {
    stack: `flex flex-col ${ALIGN[node.align ?? 'stretch']}`,
    row: `flex ${ALIGN[node.align ?? 'start']} ${node.kind === 'row' ? `${SPREAD[node.spread ?? 'start']} ${node.wrap ? 'flex-wrap' : ''}` : ''}`,
    split: `grid ${ALIGN[node.align ?? 'stretch']}`,
    grid: `grid ${ALIGN[node.align ?? 'stretch']}`,
  }[node.kind];
  return (
    <div
      className={[
        'relative min-w-0',
        layout,
        fixed ? 'grid-cols-1 @min-[36rem]/fig:grid-cols-[var(--tracks)]' : '',
        tracks && !fixed ? 'grid-cols-[var(--tracks)]' : '',
        box.className,
        root ? 'w-full flex-1' : '',
        root && scene.path.length === 1 ? 'mx-auto' : '',
        stage ? 'before:flex-[2] after:flex-[3]' : '',
        node.kind === 'split' && host.unit === 'frame' ? 'min-h-0 flex-1' : '',
      ].join(' ')}
      style={{ ...box.style, gap: inner, ...(tracks && { '--tracks': tracks }) }}
    >
      {node.children.map((child, i) => {
        const key = child.id ?? `${child.kind}-${String(i)}`;
        const ruled = needsRuleSpace(node, child);
        const part = (
          <Node
            key={key}
            host={host}
            node={child}
            gap={ruled ? ruleSpace(scene.named) : inner}
            scene={{ ...scene, parent: node.kind }}
          />
        );
        if (ruled)
          return (
            <div
              key={key}
              className={`flex min-w-0 flex-col ${child.kind === 'slot' && child.atEnd ? 'mt-auto' : ''}`}
              style={{ paddingTop: `calc(${ruleSpace(scene.named)} - ${inner})` }}
            >
              {part}
            </div>
          );
        if (node.kind !== 'split') return part;
        // A pane draws its line on the edge it shares with the part that leads.
        const leads = holdsFocal(child);
        const line = isPane(child)
          ? i === 0
            ? '@min-[36rem]/fig:border-r'
            : '@min-[36rem]/fig:border-l'
          : '';
        return (
          <div
            key={key}
            className={`grid min-h-0 min-w-0 border-border ${line} ${focalOnly && !leads ? '@max-[36rem]/fig:hidden' : ''}`}
          >
            {part}
          </div>
        );
      })}
    </div>
  );
}

const columnsOf = (node: GroupNode): object => (node.kind === 'grid' ? node.columns : {});

// ---- the figure ----

const SCALE = { frame: 0.72, section: 0.8, module: 1 } as const;
/** Frames that fill the window have its height; the others are as long as what they hold. */
const fillsWindow = (a: UnitArchetype): boolean =>
  a.unit === 'frame' &&
  (a.scrollModel === 'independent-panes' || a.scrollModel === 'viewport-stage');

function widthOf(a: UnitArchetype): string {
  if (a.unit === 'module') return '30rem';
  if (a.pageWidth === undefined || a.pageWidth === 'full') return '100%';
  return `calc(var(--cs-${a.pageWidth}) * var(--fig))`;
}

export function ArchetypeFigure({
  archetype: a,
  named = true,
}: {
  archetype: UnitArchetype;
  /** Print the slot names on the drawing. */
  named?: boolean;
}): JSX.Element {
  const style: Vars = { '--fig': SCALE[a.unit] };
  const page = (
    <div className="mx-auto flex w-full min-w-0 flex-1 flex-col" style={{ maxWidth: widthOf(a) }}>
      <Node
        host={a}
        node={a.layout}
        gap="0px"
        root
        scene={{ path: [a], named, item: 0, quiet: false, parent: 'stack' }}
      />
    </div>
  );
  return (
    <div
      role="img"
      aria-label={`Drawing of ${a.name}. ${a.summary}`}
      className="@container/fig min-w-0"
      style={style}
    >
      {a.unit === 'frame' ? (
        <div
          aria-hidden
          className={`flex flex-col overflow-hidden rounded-lg bg-bg shadow-edge-strong ${a.pageWidth ? 'p-24' : ''}`}
          style={fillsWindow(a) ? { height: '35rem' } : undefined}
        >
          {page}
        </div>
      ) : (
        <div aria-hidden className="flex p-8">
          {page}
        </div>
      )}
    </div>
  );
}

/** The same drawing without names, as a small picture: the layout of a wide window, scaled to the width it is given. */
export function ArchetypeThumbnail({ archetype: a }: { archetype: UnitArchetype }): JSX.Element {
  // A frame is drawn 35rem high, which is its width over 1.6.
  const wide = { frame: 896, section: 960, module: 520 }[a.unit];
  return (
    <span aria-hidden className="@container/thumb relative block aspect-[16/10] overflow-hidden">
      <span
        className={`absolute top-0 left-0 flex origin-top-left flex-col ${a.unit === 'frame' ? '' : 'p-32'} ${a.unit === 'module' ? 'justify-center' : ''}`}
        style={{ width: wide, height: wide * 0.625, scale: `tan(atan2(100cqw, ${wide}px))` }}
      >
        <ArchetypeFigure archetype={a} named={false} />
      </span>
    </span>
  );
}
