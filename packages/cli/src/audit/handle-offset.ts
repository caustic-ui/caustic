// audit-handle-offset: a resize handle whose centre is not on the line it moves.
import { bottom, isTablePart, overlap, px, right, type Entry, type PageModel } from './model.ts';
import type { RawAuditFinding } from './types.ts';

const TOLERANCE = 1;
const MAX_THICKNESS = 24;
const MIN_LENGTH = 40;
const MIN_RATIO = 5;

/** One axis of a box: `at` across the handle, `along` its length. */
type Axis = { from: number; to: number; start: number; end: number };
type Orientation = 'vertical' | 'horizontal';

const axis = (b: Entry['box'], o: Orientation): Axis =>
  o === 'vertical'
    ? { from: b.x, to: right(b), start: b.y, end: bottom(b) }
    : { from: b.y, to: bottom(b), start: b.x, end: right(b) };

/** How the handle lies, or undefined when the element is not a resize handle. */
function orientation(n: Entry): Orientation | undefined {
  const cursor = /^(?:col|ew)-resize$/.test(n.cursor)
    ? 'vertical'
    : /^(?:row|ns)-resize$/.test(n.cursor)
      ? 'horizontal'
      : undefined;
  const separator = n.role === 'separator' && (n.focusable || n.hasValue);
  if (!cursor && !separator) return undefined;
  const o = cursor ?? (n.box.h >= n.box.w ? 'vertical' : 'horizontal');
  const thickness = o === 'vertical' ? n.box.w : n.box.h;
  const length = o === 'vertical' ? n.box.h : n.box.w;
  return thickness <= MAX_THICKNESS && length >= MIN_LENGTH && length >= thickness * MIN_RATIO
    ? o
    : undefined;
}

/** Centres of the visible lines that run along the handle inside its box. */
function lines(model: PageModel, handle: Entry, o: Orientation): number[] {
  const h = axis(handle.box, o);
  const found: number[] = [];
  const add = (from: number, to: number, start: number, end: number): void => {
    const centre = (from + to) / 2;
    const runs = overlap(start, end, h.start, h.end) >= (h.end - h.start) / 2;
    if (runs && centre >= h.from - 1 && centre <= h.to + 1) found.push(centre);
  };
  for (const line of handle.pseudoLines) {
    const a = axis(line, o);
    if (a.to - a.from <= 2) add(a.from, a.to, a.start, a.end);
  }
  const [before, after] = o === 'vertical' ? [3, 1] : [0, 2];
  for (const n of model.nodes) {
    // The border or focus ring of the handle itself is not the line it moves.
    if (!n.visible || n.index === handle.index) continue;
    const a = axis(n.box, o);
    if (a.to < h.from - 3 || a.from > h.to + 3) {
      continue;
    }
    if (a.to - a.from <= 2) {
      if (n.fill || n.borderColor.some((c) => c !== null)) add(a.from, a.to, a.start, a.end);
      continue;
    }
    if (n.borderColor[before]) add(a.from, a.from + (n.border[before] ?? 0), a.start, a.end);
    if (n.borderColor[after]) add(a.to - (n.border[after] ?? 0), a.to, a.start, a.end);
    if (n.ring) {
      const out = n.ring.inset ? 0 : n.ring.width;
      add(a.from - out, a.from - out + n.ring.width, a.start, a.end);
      add(a.to + out - n.ring.width, a.to + out, a.start, a.end);
    }
  }
  return found;
}

/** The edge two neighbouring panes share inside the handle, when no line is drawn there. */
function sharedEdges(model: PageModel, handle: Entry, o: Orientation): number[] {
  const h = axis(handle.box, o);
  const found: number[] = [];
  for (const at of [handle, ...model.ancestors(handle)]) {
    const parent = model.at(at.parent);
    if (!parent) break;
    const panes = model
      .children(parent)
      .filter((c) => c.visible && c.index !== handle.index)
      .map((c) => axis(c.box, o))
      .filter(
        (a) =>
          a.to - a.from > MAX_THICKNESS &&
          overlap(a.start, a.end, h.start, h.end) >= (h.end - h.start) / 2,
      );
    for (const a of panes)
      for (const b of panes)
        if (Math.abs(a.to - b.from) <= 1 && a.to >= h.from - 1 && a.to <= h.to + 1)
          found.push((a.to + b.from) / 2);
    if (found.length) break;
  }
  return found;
}

export function handleOffset(model: PageModel): RawAuditFinding[] {
  const out: RawAuditFinding[] = [];
  for (const n of model.nodes) {
    const o = n.visible ? orientation(n) : undefined;
    if (!o) continue;
    const up = [...model.ancestors(n)];
    if (up.some((a) => isTablePart(a) || orientation(a) !== undefined)) continue;
    const drawn = lines(model, n, o);
    const targets = drawn.length ? drawn : sharedEdges(model, n, o);
    const h = axis(n.box, o);
    const centre = (h.from + h.to) / 2;
    const nearest = targets.toSorted((a, b) => Math.abs(a - centre) - Math.abs(b - centre))[0];
    if (nearest === undefined || Math.abs(nearest - centre) <= TOLERANCE) continue;
    const by = centre - nearest;
    const side = o === 'vertical' ? (by > 0 ? 'right of' : 'left of') : by > 0 ? 'below' : 'above';
    const name = o === 'vertical' ? 'x' : 'y';
    out.push({
      rule: 'audit-handle-offset',
      node: n.index,
      message: `The centre of the ${px(h.to - h.from)} handle is at ${name} ${px(centre)}; the ${drawn.length ? 'line' : 'edge'} it moves is at ${px(nearest)}, so it sits ${px(Math.abs(by))} ${side} it.`,
      fix: `Move the handle ${px(Math.abs(by))} so its centre is on the ${drawn.length ? 'line' : 'edge'}: put it on the edge and pull it back by half of its thickness.`,
      measured: {
        centre,
        line: nearest,
        difference: Math.round(by * 100) / 100,
        thickness: h.to - h.from,
      },
    });
  }
  return out;
}
