// What `caustic audit` reads from a page: one record per element with its box, its painted lines and fills and the
// attributes the rules need. `collectSnapshot` runs inside the page and only reads; every rule works on the result.

import type { PageHelpers } from './page.ts';

export type Box = {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
};
export type Rgba = readonly [r: number, g: number, b: number, a: number];
/** Top, right, bottom, left. */
export type Sides = readonly [number, number, number, number];

/** A line a pseudo-element of a resize handle draws, in page coordinates. */
export type PseudoLine = {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
};

export type SnapNode = {
  readonly parent: number;
  /** 1-based position among the element children of the parent (`:nth-child`). */
  readonly nth: number;
  readonly tag: string;
  readonly id: string;
  readonly role: string;
  readonly slot: string;
  readonly testId: string;
  readonly cls: string;
  readonly style: string;
  /** aria-label, or the first words of the text. */
  readonly label: string;
  readonly box: Box;
  /** Takes up space in the layout, visible or not. */
  readonly rendered: boolean;
  readonly visible: boolean;
  readonly inFlow: boolean;
  readonly display: string;
  readonly position: string;
  readonly direction: string;
  readonly flexDirection: string;
  readonly justify: string;
  readonly alignItems: string;
  readonly textAlign: string;
  readonly cursor: string;
  readonly padding: Sides;
  readonly border: Sides;
  /** Painted border colour per side; null when the side draws nothing. */
  readonly borderColor: readonly [Rgba | null, Rgba | null, Rgba | null, Rgba | null];
  /** Any side is dashed or dotted: a guide, a drop area or a placeholder rather than the edge of a surface. */
  readonly dashed: boolean;
  /** A box-shadow without blur or offset that draws a line around the box. */
  readonly ring: { readonly width: number; readonly inset: boolean; readonly color: Rgba } | null;
  readonly fill: Rgba | null;
  readonly shadow: boolean;
  /** Lines of the element's own text; 0 when it has none. */
  readonly lines: number;
  readonly scrolls: boolean;
  /** Can be reached with Tab. */
  readonly focusable: boolean;
  readonly expanded: string;
  readonly controls: string;
  readonly popup: string;
  readonly hasValue: boolean;
  /** Carries a level, depth or position that explains an indent or a virtual list. */
  readonly level: boolean;
  readonly virtual: boolean;
  readonly inputType: string;
  readonly pseudoLines: readonly PseudoLine[];
};

export type Snapshot = {
  readonly nodes: readonly SnapNode[];
  readonly viewport: { readonly w: number; readonly h: number };
  /** The page is not at its start. */
  readonly scrolled: boolean;
};

const px = (v: string): number => Number.parseFloat(v) || 0;
const round = (n: number): number => Math.round(n * 100) / 100;

/** Splits a box-shadow at its top-level commas. */
const shadowsOf = (value: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of value) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
};

/** Lines of the text nodes directly inside an element. */
const linesOf = (el: Element): number => {
  const tops: number[] = [];
  for (const child of el.childNodes) {
    if (child.nodeType !== 3 || !(child.nodeValue ?? '').trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(child);
    for (const r of range.getClientRects()) {
      if (r.width <= 0) continue;
      const mid = r.top + r.height / 2;
      if (!tops.some((t) => Math.abs(t - mid) < r.height / 2)) tops.push(mid);
    }
  }
  return tops.length;
};

/** What `collectSnapshot` calls; sent to the page with it. */
export const SNAPSHOT_HELPERS: PageHelpers = { px, round, shadowsOf, linesOf };

/** Runs in the page. From outside its own body it uses only SNAPSHOT_HELPERS. */
export function collectSnapshot(): Snapshot {
  const SKIP = new Set([
    'SCRIPT',
    'STYLE',
    'TEMPLATE',
    'NOSCRIPT',
    'LINK',
    'META',
    'TITLE',
    'HEAD',
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const colours = new Map<string, Rgba>();
  const rgba = (css: string): Rgba => {
    const hit = colours.get(css);
    if (hit) return hit;
    let out: Rgba = [0, 0, 0, 0];
    if (ctx && css !== 'transparent') {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = '#000';
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      out = [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0, (d[3] ?? 0) / 255];
    }
    colours.set(css, out);
    return out;
  };
  const sx = window.scrollX;
  const sy = window.scrollY;

  const ringOf = (value: string): { ring: SnapNode['ring']; shadow: boolean } => {
    let ring: SnapNode['ring'] = null;
    let shadow = false;
    if (value === 'none') return { ring, shadow };
    for (const part of shadowsOf(value)) {
      const colour = /^(?:[a-z-]+\([^)]*\)|#[0-9a-f]+|[a-z]+)/i.exec(part)?.[0] ?? '';
      const c = rgba(colour);
      const lengths = [...part.slice(colour.length).matchAll(/(-?[\d.]+)px/g)].map((m) =>
        px(m[1] ?? ''),
      );
      const [x = 0, y = 0, blur = 0, spread = 0] = lengths;
      if (c[3] <= 0) continue;
      if (x === 0 && y === 0 && blur === 0 && spread > 0 && spread <= 2)
        ring ??= { width: spread, inset: part.includes('inset'), color: c };
      else if (blur > 0 && !part.includes('inset')) shadow = true;
    }
    return { ring, shadow };
  };

  const labelOf = (el: Element): string => {
    const aria = el.getAttribute('aria-label') ?? el.getAttribute('alt') ?? '';
    const by = el.getAttribute('aria-labelledby');
    const named = by ? (document.getElementById(by.split(/\s+/)[0] ?? '')?.textContent ?? '') : '';
    const placeholder = el.getAttribute('placeholder') ?? el.getAttribute('title') ?? '';
    // The words of the element, with a space between its parts.
    let words = '';
    if (!aria && !named) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (words.length < 60 && walker.nextNode())
        if (!SKIP.has(walker.currentNode.parentElement?.tagName ?? ''))
          words += ` ${walker.currentNode.nodeValue ?? ''}`;
    }
    const text = (aria || named || words.trim() || placeholder).replace(/\s+/g, ' ').trim();
    return text.length > 48 ? `${text.slice(0, 47)}…` : text;
  };

  const pseudoLinesOf = (el: Element, box: Box): PseudoLine[] => {
    const out: PseudoLine[] = [];
    for (const which of ['::before', '::after']) {
      const s = getComputedStyle(el, which);
      if (s.content === 'none' || s.content === 'normal' || s.position !== 'absolute') continue;
      const m = /^matrix\(([^)]*)\)$/.exec(s.transform)?.[1]?.split(',').map(px) ?? [];
      const w = px(s.width);
      const h = px(s.height);
      const painted =
        rgba(s.backgroundColor)[3] > 0 ||
        [s.borderLeftWidth, s.borderRightWidth, s.borderTopWidth, s.borderBottomWidth].some(
          (b) => px(b) > 0,
        );
      if (!painted || (w > 2 && h > 2)) continue;
      out.push({ x: box.x + px(s.left) + (m[4] ?? 0), y: box.y + px(s.top) + (m[5] ?? 0), w, h });
    }
    return out;
  };

  const elements: Element[] = [];
  const nodes: SnapNode[] = [];
  const visit = (el: Element, parent: number, nth: number, parentVisible: boolean): void => {
    if (SKIP.has(el.tagName)) return;
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();
    const box: Box = {
      x: round(r.left + sx),
      y: round(r.top + sy),
      w: round(r.width),
      h: round(r.height),
    };
    const contents = s.display === 'contents';
    const rendered = s.display !== 'none' && r.width > 0 && r.height > 0;
    const clipped = r.width <= 1 && r.height <= 1;
    const shown = parentVisible && s.display !== 'none' && Number(s.opacity) > 0.01;
    const visible = shown && s.visibility === 'visible' && rendered && !clipped;
    const borderWidths: Sides = [
      px(s.borderTopWidth),
      px(s.borderRightWidth),
      px(s.borderBottomWidth),
      px(s.borderLeftWidth),
    ];
    const side = (width: number, style: string, colour: string): Rgba | null => {
      if (width <= 0 || style === 'none' || style === 'hidden') return null;
      const c = rgba(colour);
      return c[3] > 0 ? c : null;
    };
    const { ring, shadow } = ringOf(s.boxShadow);
    const fill = rgba(s.backgroundColor);
    const tabindex = el.getAttribute('tabindex');
    const disabled = el.matches(':disabled') || el.closest('[inert]') !== null;
    const native = el.matches(
      'a[href], button, input:not([type="hidden"]), select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable=""], [contenteditable="true"]',
    );
    const scrollsY = /auto|scroll/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1;
    const scrollsX = /auto|scroll/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1;
    const attr = (name: string): string => el.getAttribute(name) ?? '';
    const resize = /^(?:col|row|ew|ns)-resize$/.test(s.cursor) || attr('role') === 'separator';
    const index = nodes.length;
    elements.push(el);
    nodes.push({
      parent,
      nth,
      tag,
      id: el.id,
      role: attr('role'),
      slot: attr('data-slot'),
      testId: attr('data-testid'),
      cls: attr('class'),
      style: attr('style'),
      label: labelOf(el),
      box,
      rendered,
      visible,
      inFlow:
        (s.position === 'static' || s.position === 'relative' || s.position === 'sticky') &&
        s.float === 'none',
      display: s.display,
      position: s.position,
      direction: s.direction,
      flexDirection: s.flexDirection,
      justify: s.justifyContent,
      alignItems: s.alignItems,
      textAlign: s.textAlign,
      cursor: s.cursor,
      padding: [px(s.paddingTop), px(s.paddingRight), px(s.paddingBottom), px(s.paddingLeft)],
      border: borderWidths,
      borderColor: [
        side(borderWidths[0], s.borderTopStyle, s.borderTopColor),
        side(borderWidths[1], s.borderRightStyle, s.borderRightColor),
        side(borderWidths[2], s.borderBottomStyle, s.borderBottomColor),
        side(borderWidths[3], s.borderLeftStyle, s.borderLeftColor),
      ],
      dashed: /dashed|dotted/.test(s.borderStyle),
      ring,
      fill: fill[3] > 0 ? fill : null,
      shadow,
      lines: visible && tag !== 'svg' ? linesOf(el) : 0,
      scrolls: scrollsX || scrollsY,
      focusable: visible && !disabled && (tabindex === null ? native : Number(tabindex) >= 0),
      expanded: attr('aria-expanded') || (attr('data-state') === 'open' ? 'true' : ''),
      controls: attr('aria-controls'),
      popup: attr('aria-haspopup'),
      hasValue: el.hasAttribute('aria-valuenow'),
      level: ['aria-level', 'data-depth', 'data-level', 'data-indent'].some((a) =>
        el.hasAttribute(a),
      ),
      virtual: ['aria-setsize', 'aria-posinset', 'aria-rowindex', 'data-index'].some((a) =>
        el.hasAttribute(a),
      ),
      inputType: tag === 'input' ? attr('type') || 'text' : '',
      pseudoLines: resize && visible ? pseudoLinesOf(el, box) : [],
    });
    // The inside of an icon has no boxes the rules care about.
    if (tag === 'svg') return;
    let n = 0;
    for (const child of el.children) {
      n++;
      visit(child, index, n, shown || contents);
    }
  };
  visit(document.documentElement, -1, 1, true);
  // The focus rule names elements by their place in this list.
  Object.defineProperty(window, '__causticAudit', {
    value: { elements, previous: -1 },
    configurable: true,
  });
  return {
    nodes,
    viewport: { w: window.innerWidth, h: window.innerHeight },
    scrolled: Math.abs(sx) >= 1 || Math.abs(sy) >= 1,
  };
}
