// The snapshot as a tree, with the questions every audit rule asks: children, ancestors, what is a control, how an element
// is named.
import type { Box, Rgba, SnapNode, Snapshot } from './snapshot.ts';

export type Entry = SnapNode & { readonly index: number };

/** Roles a person operates. A focus ring on one of these is a ring on a control, whatever its size. */
const CONTROL_ROLES = new Set([
  'application',
  'button',
  'checkbox',
  'combobox',
  'grid',
  'gridcell',
  'link',
  'listbox',
  'menu',
  'menubar',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'option',
  'radio',
  'radiogroup',
  'row',
  'scrollbar',
  'searchbox',
  'separator',
  'slider',
  'spinbutton',
  'switch',
  'tab',
  'tablist',
  'textbox',
  'tree',
  'treegrid',
  'treeitem',
]);
const CONTROL_TAGS = new Set(['a', 'button', 'input', 'select', 'textarea', 'summary']);
const MEDIA_TAGS = new Set([
  'img',
  'picture',
  'video',
  'audio',
  'canvas',
  'svg',
  'iframe',
  'object',
]);

export const isControl = (n: SnapNode): boolean =>
  CONTROL_TAGS.has(n.tag) || CONTROL_ROLES.has(n.role) || (n.focusable && n.cursor === 'pointer');
export const isMedia = (n: SnapNode): boolean => MEDIA_TAGS.has(n.tag);
const TABLE_ROLES = new Set([
  'table',
  'grid',
  'treegrid',
  'row',
  'rowgroup',
  'cell',
  'gridcell',
  'columnheader',
  'rowheader',
]);
/** A table or a part of one, by element, role or display. */
export const isTablePart = (n: SnapNode): boolean =>
  /^(?:table|thead|tbody|tfoot|tr|td|th|caption|colgroup|col)$/.test(n.tag) ||
  TABLE_ROLES.has(n.role) ||
  n.display.startsWith('table');

export const right = (b: Box): number => b.x + b.w;
export const bottom = (b: Box): number => b.y + b.h;
export const area = (b: Box): number => b.w * b.h;
/** Length two ranges share. */
export const overlap = (a0: number, a1: number, b0: number, b1: number): number =>
  Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
export const px = (n: number): string => `${Math.round(n * 10) / 10}px`;

/** A colour painted over an opaque background. */
export const over = (top: Rgba, under: Rgba): Rgba => {
  const a = top[3];
  return [
    top[0] * a + under[0] * (1 - a),
    top[1] * a + under[1] * (1 - a),
    top[2] * a + under[2] * (1 - a),
    1,
  ];
};

/** Ids a library generates at run time; they change between runs and find nothing later. */
const GENERATED_ID = /^(?::|_r_|«|radix-|react-aria|headlessui)|:r|\d{4,}/;
const quote = (s: string): string => s.replace(/["\\]/g, '\\$&');

export class PageModel {
  readonly nodes: readonly Entry[];
  readonly viewport: Snapshot['viewport'];
  readonly scrolled: boolean;
  private readonly kids: number[][];
  private readonly counts = new Map<string, number>();

  constructor(snapshot: Snapshot) {
    this.nodes = snapshot.nodes.map((n, index) => ({ ...n, index }));
    this.viewport = snapshot.viewport;
    this.scrolled = snapshot.scrolled;
    this.kids = snapshot.nodes.map(() => []);
    for (const n of this.nodes) {
      this.kids[n.parent]?.push(n.index);
      for (const a of this.anchors(n)) this.counts.set(a, (this.counts.get(a) ?? 0) + 1);
    }
  }

  at(index: number): Entry | undefined {
    return this.nodes[index];
  }

  children(n: Entry): Entry[] {
    return (this.kids[n.index] ?? []).flatMap((i) => this.nodes[i] ?? []);
  }

  *ancestors(n: Entry): Generator<Entry> {
    for (let p = this.nodes[n.parent]; p; p = this.nodes[p.parent]) yield p;
  }

  *descendants(n: Entry): Generator<Entry> {
    for (const child of this.children(n)) {
      yield child;
      yield* this.descendants(child);
    }
  }

  /** The opaque colour behind an element (its own fill left out unless `own`). White when nothing is painted. */
  backdrop(n: Entry, own = false): Rgba {
    const fills: Rgba[] = [];
    for (const a of own ? [n, ...this.ancestors(n)] : this.ancestors(n)) {
      if (!a.fill) continue;
      fills.push(a.fill);
      if (a.fill[3] >= 0.999) break;
    }
    return fills.reduceRight<Rgba>((under, top) => over(top, under), [255, 255, 255, 1]);
  }

  private anchors(n: SnapNode): string[] {
    const out: string[] = [];
    if (n.id && !GENERATED_ID.test(n.id))
      out.push(/^[A-Za-z][\w-]*$/.test(n.id) ? `#${n.id}` : `[id="${quote(n.id)}"]`);
    if (n.testId) out.push(`[data-testid="${quote(n.testId)}"]`);
    if (n.slot) out.push(`${n.tag}[data-slot="${quote(n.slot)}"]`);
    if (/^(?:body|main|nav|aside|header|footer)$/.test(n.tag)) out.push(n.tag);
    return out;
  }

  /** A selector for one element: the nearest ancestor with a name of its own, then the steps down from it. */
  selector(n: Entry): string {
    const steps: string[] = [];
    for (const at of [n, ...this.ancestors(n)]) {
      const anchor = this.anchors(at).find((a) => this.counts.get(a) === 1);
      if (anchor !== undefined) return [anchor, ...steps].join(' > ');
      const slot = at.slot ? `[data-slot="${quote(at.slot)}"]` : '';
      steps.unshift(
        at.nth > 0 && at.parent >= 0 ? `${at.tag}${slot}:nth-child(${at.nth})` : at.tag,
      );
    }
    return steps.join(' > ');
  }

  /** The element in words: `nav-list-item "Billing"`, or its tag and first classes when it has no slot. */
  describe(n: Entry): string {
    const classes = n.cls.split(/\s+/).filter(Boolean).slice(0, 3).join('.');
    const name =
      n.slot || (n.role ? `${n.tag}[role=${n.role}]` : classes ? `${n.tag}.${classes}` : n.tag);
    return n.label ? `${name} "${n.label}"` : name;
  }
}

/** Whether a painted line can be told from what is on both sides of it. */
export function lineShows(model: PageModel, n: Entry, colour: Rgba): boolean {
  const differs = (under: Rgba): boolean => {
    const line = over(colour, under);
    return Math.max(...[0, 1, 2].map((i) => Math.abs((line[i] ?? 0) - (under[i] ?? 0)))) >= 6;
  };
  return differs(model.backdrop(n)) && differs(model.backdrop(n, true));
}

/** Whether a line runs around the whole box: four painted borders, or a ring shadow. */
export function outlined(model: PageModel, n: Entry): boolean {
  if (n.ring && lineShows(model, n, n.ring.color)) return true;
  return !n.dashed && n.borderColor.every((c) => c !== null && lineShows(model, n, c));
}
