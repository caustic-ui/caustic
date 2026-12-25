// Which component to try first for a job, and which one builds a group of a layout. Archetypes never name a component, so
// this file and the `jobs` of the entries are the only two places that connect the two.
import type {
  AnyFill,
  ComponentJob,
  UnitArchetype,
  UnitLayout,
  UnitSlot,
} from '../generated/grammar/units/types.ts';
import { slotsOf } from '../generated/grammar/units/rules.ts';
import { tokenizeWords } from '../generated/rules/archetype-routing.ts';

export interface JobChoice {
  id: string;
  /** When it is the right one, as the end of "take it when it is ...". */
  when: string;
  /** One of it holds several of the thing: a row of actions, a column of places, a run with its calls. */
  several?: true;
}

/**
 * The components of every job, in the order to try them for a place that holds one thing: the plain one first, then the
 * ones for a special case, then the ones that hold several, then studio components. A job with no component is empty.
 */
export const JOB_CHOICES: Readonly<Record<ComponentJob, readonly JobChoice[]>> = {
  'main-action': [{ id: 'button', when: 'the one solid action of its place' }],
  'quiet-action': [
    { id: 'button', when: 'a short label says what happens' },
    { id: 'icon-button', when: 'the icon alone is clear, in a toolbar or a row' },
    { id: 'text-link', when: 'the action sits inside a sentence' },
    { id: 'list-row-button', when: 'a whole row is the action' },
    { id: 'button-group', when: 'related actions share one track', several: true },
    { id: 'floating-bar', when: 'the actions float over a canvas', several: true },
  ],
  'more-actions': [{ id: 'menu', when: 'the rest of the actions wait behind one button' }],
  'pick-view': [
    { id: 'segmented-control', when: 'two to five short views of the same content' },
    { id: 'tabs', when: 'each view swaps a whole panel' },
  ],
  'pick-one': [
    { id: 'select', when: 'about seven short options in a field' },
    { id: 'combobox', when: 'a long list that people type to search' },
    { id: 'radio-group', when: 'a few plain options that stay in view' },
    { id: 'choice-group', when: 'each option needs a sentence or a price' },
    { id: 'choice-tiles', when: 'a few short options as equal tiles' },
    { id: 'segmented-control', when: 'two to five short modes' },
    { id: 'toggle-group', when: 'options shown as icons, such as alignment' },
    { id: 'menu', when: 'the entries are commands, not a value to keep' },
  ],
  'pick-many': [
    { id: 'checkbox', when: 'plain options in a form that is saved' },
    { id: 'choice-group', when: 'each option needs a sentence or a price' },
    { id: 'choice-tiles', when: 'a few short options as equal tiles' },
    { id: 'chip', when: 'short quick options in a row' },
    { id: 'toggle-group', when: 'options shown as icons, such as text formatting' },
  ],
  'switch-on-off': [
    { id: 'switch', when: 'the change applies at once' },
    { id: 'checkbox', when: 'the change waits for the form to be saved' },
  ],
  'enter-text': [
    { id: 'input', when: 'one line of text' },
    { id: 'tag-input', when: 'a list of short values, such as email addresses' },
  ],
  'enter-long-text': [{ id: 'textarea', when: 'several lines of text' }],
  'enter-code': [{ id: 'otp-input', when: 'a code that was sent to the person' }],
  'enter-number': [
    { id: 'number-field', when: 'an exact value that is typed' },
    { id: 'number-stepper', when: 'a small quantity' },
    { id: 'slider', when: 'a range, where the position says enough' },
  ],
  'pick-date': [
    { id: 'date-picker', when: 'a date in a field that opens a calendar' },
    { id: 'calendar', when: 'the month stays open on the page' },
  ],
  'add-file': [{ id: 'file-upload', when: 'files are dropped or chosen' }],
  search: [
    { id: 'input', when: 'it narrows what is on this screen' },
    { id: 'command-palette', when: 'it finds anything in the whole product' },
  ],
  filter: [
    { id: 'chip', when: 'a filter that is on or off, or can be removed' },
    { id: 'select', when: 'one value from a short list' },
    { id: 'segmented-control', when: 'two to five values that stay in view' },
    { id: 'combobox', when: 'one value from a long list' },
    { id: 'date-picker', when: 'a period of time' },
  ],
  'write-prompt': [{ id: 'composer', when: 'a message to an agent or a person' }],
  'go-to-place': [
    { id: 'nav-list', when: 'a column of places in named groups', several: true },
    { id: 'tree', when: 'places that open into more places', several: true },
    { id: 'text-link', when: 'one place, named inside text' },
    { id: 'list-row-button', when: 'one place on a row of its own' },
    { id: 'app-tile', when: 'one app or plugin with its mark' },
  ],
  'go-to-page': [
    { id: 'pagination', when: 'a long result with page numbers' },
    { id: 'page-indicator', when: 'a few items shown one at a time' },
  ],
  'show-path': [{ id: 'breadcrumb', when: 'the way back up from this place' }],
  'show-steps': [
    { id: 'stepper', when: 'a known number of steps' },
    { id: 'activity-tree', when: 'the live steps of an agent', several: true },
  ],
  'show-status': [{ id: 'badge', when: 'a state or a mark in one or two words' }],
  'show-person': [{ id: 'avatar', when: 'a person, a team or an account' }],
  'show-progress': [
    { id: 'progress', when: 'a known amount, or a share of a limit' },
    { id: 'loading-indicator', when: 'the amount is not known' },
    { id: 'shimmer-text', when: 'the live verb beside running work' },
  ],
  'show-notice': [
    { id: 'alert', when: 'it stays until the situation changes' },
    { id: 'toast', when: 'it confirms an action and leaves by itself' },
    { id: 'system-row', when: 'a quiet line inside a conversation' },
  ],
  'show-nothing-yet': [{ id: 'empty-state', when: 'it says what to do first' }],
  'list-records': [
    { id: 'list', when: 'rows without columns' },
    { id: 'table', when: 'several facts per record to compare or sort' },
    { id: 'tree', when: 'records that hold other records' },
  ],
  'compare-records': [{ id: 'table', when: 'several facts per record to compare or sort' }],
  'list-facts': [
    { id: 'list-description', when: 'the facts of one thing, a name and a value each' },
  ],
  'list-events': [
    { id: 'timeline', when: 'one line of events' },
    { id: 'branch-graph', when: 'branches that run side by side' },
  ],
  'show-message': [{ id: 'message', when: 'one message of a conversation' }],
  'show-tool-run': [
    { id: 'tool-call', when: 'one call on a line of its own' },
    { id: 'activity-tree', when: 'many calls under the steps that made them', several: true },
  ],
  'show-thinking': [{ id: 'thinking', when: 'the reasoning of an agent, folded' }],
  'ask-approval': [{ id: 'agent-request', when: 'the agent waits for a yes or a no' }],
  'show-diff': [
    { id: 'code-diff', when: 'changed lines of code' },
    { id: 'change-detail', when: 'what changed in a design revision' },
    { id: 'token-diff', when: 'old and new values of tokens' },
  ],
  'show-code-output': [
    { id: 'copy-line', when: 'a command or code to copy' },
    { id: 'terminal', when: 'a live terminal' },
  ],
  'show-picture': [{ id: 'aspect-frame', when: 'a picture that keeps its proportions' }],
  'show-chart': [],
  'move-cards': [],
  'edit-document': [],
  'show-map': [],
};

/** What to do for a job that no component can do yet. */
export const JOB_WITHOUT_COMPONENT: Readonly<Partial<Record<ComponentJob, string>>> = {
  'show-chart': 'draw the chart yourself, with the category-* colours for its series',
  'move-cards': 'build the columns yourself, with drag and keyboard moves',
  'edit-document': 'bring an editor and style it with the tokens',
  'show-map': 'bring a map and style its controls with the tokens',
};

/**
 * The words of a request for the content a job shows. A place that takes several of these jobs, such as the evidence of a
 * request for approval, tries first the one whose content the request speaks of. A phrase counts when all its words are there.
 */
const JOB_CONTENT: Readonly<Partial<Record<ComponentJob, readonly string[]>>> = {
  'list-facts': ['amount', 'payment', 'transfer', 'refund', 'price', 'dose', 'limit'],
  'list-records': ['file', 'folder', 'record', 'row', 'member', 'environment', 'message', 'item'],
  'compare-records': [
    'file',
    'folder',
    'record',
    'row',
    'member',
    'environment',
    'message',
    'item',
  ],
  'show-code-output': ['command', 'script', 'shell', 'terminal', 'query', 'sql', 'code', 'snippet'],
  'show-diff': ['diff', 'patch', 'commit', 'merge', 'code change', 'code edit', 'pull request'],
};

/**
 * What a place takes, in the order to try it for a request. `said`: the stems of the request, in its order, with the word as
 * written. Only jobs with content of their own change places, and only with each other: a text or a picture that comes first
 * stays first. The longest phrase wins, then what the request says first, then the order of the place. `says`: the words
 * that moved a job forward.
 */
export function fillsForRequest(
  takes: readonly AnyFill[],
  said: ReadonlyMap<string, string>,
): { fill: AnyFill; says?: string }[] {
  const order = [...said.keys()];
  const seen = takes.map((fill, at) => {
    const phrases = fill.take === 'component' ? JOB_CONTENT[fill.job] : undefined;
    const [best] = (phrases ?? [])
      .map(tokenizeWords)
      .filter((stems) => stems.every((w) => said.has(w)))
      .map((stems) => ({ stems, first: Math.min(...stems.map((w) => order.indexOf(w))) }))
      .toSorted((a, b) => b.stems.length - a.stems.length || a.first - b.first);
    return { fill, at, best, moves: phrases !== undefined };
  });
  const moving = seen
    .filter((s) => s.moves)
    .toSorted(
      (a, b) =>
        (b.best?.stems.length ?? 0) - (a.best?.stems.length ?? 0) ||
        (a.best?.first ?? 0) - (b.best?.first ?? 0) ||
        a.at - b.at,
    );
  return seen
    .map((s) => (s.moves ? (moving.shift() ?? s) : s))
    .map(({ fill, best, at }, i) => {
      const says = i < at ? best?.stems.flatMap((w) => said.get(w) ?? []).join(' ') : undefined;
      return says ? { fill, says } : { fill };
    });
}

/** Jobs whose place holds the whole set, unless the place repeats: one place for navigation is all the links, not one. */
const WHOLE_SET: ReadonlySet<ComponentJob> = new Set<ComponentJob>(['go-to-place']);

/**
 * The components for a job at a place, the first choice first. A component that holds several things comes last at a place
 * for one thing. Where the place repeats it moves up to second: the layout already spaces the repeats, so one component
 * each stays first. A component with the job that JOB_CHOICES does not know (from a newer catalog) stands at the end.
 */
export function componentChoices(
  job: ComponentJob,
  known: readonly string[],
  { repeats }: { repeats: boolean },
): { id: string; when?: string }[] {
  const listed = JOB_CHOICES[job].filter((c) => known.includes(c.id));
  const each = listed.filter((c) => !c.several);
  const several = listed.filter((c) => c.several);
  const ordered = WHOLE_SET.has(job)
    ? repeats
      ? [...each, ...several]
      : [...several, ...each]
    : repeats
      ? [...each.slice(0, 1), ...several, ...each.slice(1)]
      : [...each, ...several];
  return [
    ...ordered.map(({ id, when }) => ({ id, when })),
    ...known.filter((id) => !listed.some((c) => c.id === id)).map((id) => ({ id })),
  ];
}

/**
 * Two to four of the same module in one row, held against each other part by part: the options of a comparison. A gallery,
 * a row of figures or a grid with something else in it is not one, and neither is a place that may hold five.
 */
const comparesPeers = (a: UnitArchetype, children: readonly UnitLayout<AnyFill>[]): boolean => {
  const [peers, ...others] = children;
  if (a.family !== 'comparison' || others.length > 0 || peers?.kind !== 'slot') return false;
  const { count, takes }: UnitSlot<AnyFill> = peers;
  return (
    takes.every((f) => f.take === 'module') &&
    count !== undefined &&
    count.min >= 2 &&
    count.max !== undefined &&
    count.max <= 4
  );
};

const takesTitle = (node: UnitLayout<AnyFill>): boolean =>
  node.kind === 'slot' && node.takes.some((f) => f.take === 'text' && f.job === 'title');

/** A stack of text alone that starts with a title: the heading of what it stands in. */
const isHeading = (node: UnitLayout<AnyFill>): boolean =>
  node.kind === 'stack' &&
  node.children.every((c) => c.kind === 'slot' && c.takes.every((f) => f.take === 'text')) &&
  node.children.some(takesTitle);

/** A public page: a frame that scrolls as one document. */
export const isPublicPage = (a: UnitArchetype): boolean =>
  a.unit === 'frame' && a.scrollModel === 'document';

/**
 * A band of a public page: its header, its body or its footer. It holds what stands in it away from the edges of the window.
 * The inset roles page and bar are one size in every window, so in a narrow one the page would keep the space of a wide one.
 */
const isPageBand = (a: UnitArchetype, node: UnitLayout<AnyFill>): boolean =>
  isPublicPage(a) && node.kind !== 'slot' && (node.pad === 'page' || node.pad === 'bar');

/** The place of a public page whose section the reader sees first. */
const openingOf = (page: UnitArchetype): string | undefined =>
  slotsOf(page.layout).find(({ slot }) => slot.takes.some((f) => f.take === 'section'))?.slot.id;

/** The group that holds the first title of a public page: the first title in the section that opens it. */
export const holdsPageTitle = (
  page: UnitArchetype,
  place: string,
  section: UnitArchetype,
  node: UnitLayout<AnyFill>,
): boolean =>
  isPublicPage(page) &&
  place === openingOf(page) &&
  node.kind !== 'slot' &&
  node.children.some(
    (c) =>
      c.kind === 'slot' &&
      c.id === slotsOf(section.layout).find(({ slot }) => takesTitle(slot))?.slot.id,
  );

const PAGE_TITLE_HOW =
  'the first title of the page, and the only one of its size: text-display-lg font-normal text-balance, which gets smaller by itself in a narrow window. Up to three lines; what does not fit goes into the text that follows';

/**
 * How the heading of a section looks on a public page, where it is larger than in a product. The first title of the page is
 * the largest one, wherever it stands in its section (`first`). Undefined for any other box, and for a later heading beside
 * something else: the archetype says itself how large that one is.
 */
export const publicPageHeading = (
  node: UnitLayout<AnyFill>,
  { beside, first = false }: { beside: boolean; first?: boolean },
): { gap?: 'display-desc' | 'display-desc-sm'; how: string } | undefined => {
  if (first)
    return isHeading(node)
      ? { gap: 'display-desc', how: `${PAGE_TITLE_HOW}, in text-prose` }
      : { how: PAGE_TITLE_HOW };
  return isHeading(node) && !beside
    ? {
        gap: 'display-desc-sm',
        how: 'on a public page the title is text-display font-normal text-balance and the line below it text-prose',
      }
    : undefined;
};

/** How to set a layout component that its id alone does not say. */
export const LAYOUT_COMPONENT_HOW: Readonly<Record<string, string>> = {
  switcher:
    'alignParts and threshold="lg": one row, one column when narrow; the items are its direct children, and every item has the same 2 to 6 parts as direct children, in the same order; gap="sm" when they share a tray',
};

/** How to set the component of a band of a public page. */
const PAGE_BAND_HOW =
  'width="full" with these classes: it has the side space of every page, less in a narrow window; what it holds is centred at its own width (mx-auto w-full max-w-page-*) and adds no side space';

/** How to set a layout component of an archetype, where its id alone does not say. */
export const layoutComponentHow = (a: UnitArchetype, id: string): string | undefined =>
  id === 'page-container' && isPublicPage(a) ? PAGE_BAND_HOW : LAYOUT_COMPONENT_HOW[id];

/** An archetype on a page of its own gets its width and its side space there; in a frame the frame gives them. */
export const standsInPageContainer = (a: UnitArchetype): boolean =>
  a.unit !== 'module' && a.pageWidth !== undefined && a.pageWidth !== 'full';

/**
 * The layout component that builds a group or a scrolling place, or undefined when plain flex or grid does it. `outer`:
 * the outermost box of the archetype. `inside`: the layout component around it, which may already do its part. `onPage`: the
 * archetype stands on a public page.
 */
export function layoutComponent(
  a: UnitArchetype,
  node: UnitLayout<AnyFill>,
  {
    outer,
    inside,
    onPage = false,
  }: { outer: boolean; inside?: string | undefined; onPage?: boolean },
): string | undefined {
  // The shell brings its bar, its panes and their scrolling.
  if (inside === 'app-shell') return undefined;
  if (isPageBand(a, node)) return 'page-container';
  if (outer && a.unit === 'frame' && node.kind !== 'split') {
    if (a.scrollModel === 'viewport-stage') return 'cover';
    // A frame that scrolls as a document is a page: its sections bring their own width.
    return a.scrollModel === 'independent-panes' ? 'app-shell' : undefined;
  }
  // It holds two regions; three panes are a grid of their own.
  if (node.kind === 'split') return node.children.length === 2 ? 'split-layout' : undefined;
  if (node.kind === 'grid') {
    if (node.flow === 'masonry') return 'masonry-grid';
    if (node.flow === 'bento' || node.border === 'concentric-tray') return 'bento-grid';
    return comparesPeers(a, node.children) ? 'switcher' : 'auto-grid';
  }
  if (node.ownScroll) return 'scroll-area';
  // Its largest title is text-title-lg, which is too small for a public page.
  return a.unit === 'section' && isHeading(node) && !onPage ? 'section-header' : undefined;
}

/** What is around the parts of a group: the shell does the work of everything in it, any other component only its own. */
export const layoutAround = (
  use: string | undefined,
  around: string | undefined,
): string | undefined => (use === 'app-shell' || around === 'app-shell' ? 'app-shell' : undefined);

/** Every layout component of an archetype that stands on its own, from the outermost box in, no repeats. */
export function layoutComponents(a: UnitArchetype): string[] {
  const walk = (
    node: UnitLayout<AnyFill>,
    outer: boolean,
    around: string | undefined,
  ): string[] => {
    const use = layoutComponent(a, node, { outer, inside: around });
    const inner = node.kind === 'slot' ? [] : node.children;
    return [
      ...(use ? [use] : []),
      ...inner.flatMap((c) => walk(c, false, layoutAround(use, around))),
    ];
  };
  const page = standsInPageContainer(a) ? ['page-container'] : [];
  return [...new Set([...page, ...walk(a.layout, true, undefined)])];
}
