// audit-region-focus: presses Tab through the page and looks at where the focus ring is drawn. Tab is the only key used;
// nothing is clicked, typed or submitted.
import type { Page } from 'playwright';
import { area, isControl, overlap, right, bottom, type Entry, type PageModel } from './model.ts';
import type { RawAuditFinding } from './types.ts';
import { inPage } from './page.ts';

/** Enough to pass the header, the sidebar and the main content; a longer page repeats the same kinds of control. */
export const MAX_TABS = 120;
const MAX_SHARE = 0.25;
/** A smaller container is a row or a card, which may act on Enter itself; nothing on the page says whether it does. */
const MIN_REGION = 0.05;

/** The lines around one element that can be a focus ring. */
type Look = { readonly index: number; readonly line: string; readonly drawn: boolean };
type Step = {
  /** Snapshot index of the focused element; -1 for the page itself, -2 for an element the snapshot does not have. */
  readonly focused: number;
  readonly looks: readonly Look[];
  /** The chain of the step before, read again now that it has lost focus. */
  readonly previous: readonly Look[];
};

/** Runs in the page after each Tab. It must not use anything from outside its own body. */
function readFocus(): Step {
  const store: unknown = Reflect.get(window, '__causticAudit');
  const elements: Element[] = [];
  if (typeof store === 'object' && store !== null) {
    const list: unknown = Reflect.get(store, 'elements');
    if (Array.isArray(list)) for (const el of list) if (el instanceof Element) elements.push(el);
  }
  const look = (el: Element): Look => {
    const s = getComputedStyle(el);
    const width = Number.parseFloat(s.outlineWidth) || 0;
    const outline =
      s.outlineStyle !== 'none' &&
      width > 0 &&
      !/^(?:transparent|rgba\(0, 0, 0, 0\))$/.test(s.outlineColor);
    return {
      index: elements.indexOf(el),
      line: `${outline ? `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}` : ''}|${s.boxShadow}`,
      drawn: outline || s.boxShadow !== 'none',
    };
  };
  const chain = (el: Element | undefined): Look[] => {
    const out: Look[] = [];
    for (
      let at: Element | null | undefined = el;
      at && at !== document.documentElement;
      at = at.parentElement
    )
      out.push(look(at));
    return out;
  };
  const active = document.activeElement;
  const before =
    typeof store === 'object' && store !== null ? Number(Reflect.get(store, 'previous')) : -1;
  const isPage = !active || active === document.body || active === document.documentElement;
  const at = isPage ? -1 : elements.indexOf(active);
  const previous = before >= 0 ? chain(elements[before]) : [];
  if (typeof store === 'object' && store !== null) Reflect.set(store, 'previous', at);
  return {
    focused: isPage ? -1 : at < 0 ? -2 : at,
    looks: isPage || at < 0 ? [] : chain(active),
    previous,
  };
}

/**
 * Runs in the page before a Tab. An editor may take Tab as a character, so the focus leaves it first; the next Tab goes on
 * from where it was. What has focus inside a frame cannot be seen, so a frame is left too.
 */
function leaveEditor(): void {
  let at = document.activeElement;
  while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement;
  if (
    at instanceof HTMLElement &&
    (at.isContentEditable || at.matches('textarea, iframe, [role="textbox"]'))
  )
    at.blur();
}

/** The share of the screen a box can cover: at most its whole width and height. */
const share = (n: Entry, viewport: PageModel['viewport']): number =>
  (Math.min(n.box.w, viewport.w) * Math.min(n.box.h, viewport.h)) / (viewport.w * viewport.h);

/** Whether a ring around `box` is the box of the focused control itself (a field and its frame). */
const isOwnBox = (control: Entry, box: Entry): boolean =>
  overlap(control.box.x, right(control.box), box.box.x, right(box.box)) *
    overlap(control.box.y, bottom(control.box), box.box.y, bottom(box.box)) >=
  area(box.box) / 2;

function judge(model: PageModel, focused: Entry, ring: Entry): RawAuditFinding | undefined {
  const inside = [...model.descendants(ring)].filter((d) => d.focusable).length;
  const covers = share(ring, model.viewport);
  const percent = Math.round(covers * 100);
  const measured = {
    share: `${percent}%`,
    controlsInside: inside,
    width: ring.box.w,
    height: ring.box.h,
  };
  if (ring === focused) {
    if (isControl(ring) || ring.tag === 'iframe' || ring.tag === 'video' || ring.tag === 'audio')
      return undefined;
    // A scroll area with nothing to operate needs focus to be scrolled by keyboard.
    if (inside === 0 && (ring.scrolls || covers <= MAX_SHARE)) return undefined;
    if (covers < MIN_REGION) return undefined;
    return {
      rule: 'audit-region-focus',
      node: ring.index,
      message: inside
        ? `Tab stops on this container and draws a ring around it (${percent}% of the screen), although it holds ${inside} control${inside === 1 ? '' : 's'} of its own.`
        : `Tab stops on this region and draws a ring around ${percent}% of the screen, and there is nothing in it to operate.`,
      fix: 'Remove tabIndex={0} from it, so Tab goes to the controls.',
      measured,
    };
  }
  if (covers <= MAX_SHARE || isControl(ring) || isOwnBox(focused, ring)) return undefined;
  return {
    rule: 'audit-region-focus',
    node: ring.index,
    message: `When ${model.describe(focused)} has focus, the ring is drawn around this region (${percent}% of the screen).`,
    fix: 'Draw the ring on the control, or on the frame of the field, not on the region (check focus-within styles).',
    measured,
  };
}

/** `inUse`: a person works in this page, so a Tab must not type into it. */
export async function regionFocus(
  page: Page,
  model: PageModel,
  inUse: boolean,
): Promise<RawAuditFinding[]> {
  const found = new Map<number, RawAuditFinding>();
  const seen = new Set<number>();
  let last: Step | undefined;
  // One Tab at a time: each step depends on where the last one ended.
  const step = async (left: number): Promise<void> => {
    if (inUse) await inPage(page, leaveEditor);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(30);
    const now = await inPage(page, readFocus);
    const before = last;
    const focused = before ? model.at(before.focused) : undefined;
    if (before && focused) {
      for (const [i, look] of before.looks.entries()) {
        const after = now.previous[i];
        const ring = model.at(look.index);
        // Only a line that goes away with the focus is a focus ring.
        if (!ring || !look.drawn || !after || after.line === look.line) continue;
        const finding = judge(model, focused, ring);
        if (finding && !found.has(finding.node)) found.set(finding.node, finding);
      }
    }
    last = now;
    const again = now.focused >= 0 && seen.has(now.focused);
    if (now.focused >= 0) seen.add(now.focused);
    if (left <= 1 || again || (now.focused === -1 && seen.size > 0)) return;
    await step(left - 1);
  };
  await step(MAX_TABS);
  return [...found.values()];
}
