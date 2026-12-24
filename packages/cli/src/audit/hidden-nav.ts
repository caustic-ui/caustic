// audit-hidden-nav: at a desktop width the main navigation or the search is only behind a menu button.
import { isControl, type Entry, type PageModel } from './model.ts';
import type { RawAuditFinding } from './types.ts';

/** From this width on, the main navigation has room. */
const DESKTOP = 1024;
const MIN_LINKS = 3;

// The whole name has to say "menu" or "navigation": "More menu" and "Account menu" open something else.
const MENU_NAME =
  /^(?:(?:open|show|toggle|expand)\s+)?(?:the\s+)?(?:(?:main|site|primary|global|mobile|app)\s+)?(?:menu|navigation|nav|sidebar)(?:\s+menu)?$|^(?:전체\s*)?(?:메뉴|내비게이션|네비게이션|사이드바)(?:\s*(?:열기|보기|펼치기))?$/i;
const SEARCH_NAME = /^(?:search|find)\b|\bsearch$|검색|찾기/i;

const isNavRegion = (n: Entry): boolean =>
  /^(?:nav|aside|header)$/.test(n.tag) ||
  /^(?:navigation|menubar|tablist|tree|banner|complementary)$/.test(n.role) ||
  /^(?:nav-|navigation|sidebar|app-shell-(?:sidebar|rail|nav))/.test(n.slot);

const isSearch = (n: Entry): boolean =>
  n.role === 'search' ||
  n.role === 'searchbox' ||
  n.inputType === 'search' ||
  (isControl(n) && SEARCH_NAME.test(n.label));

export function hiddenNav(model: PageModel): RawAuditFinding[] {
  if (model.viewport.w < DESKTOP) return [];
  const button = model.nodes.find(
    (n) =>
      n.visible &&
      (n.tag === 'button' || n.role === 'button') &&
      n.expanded !== 'true' &&
      n.box.y < model.viewport.h / 2 &&
      MENU_NAME.test(n.label.trim()),
  );
  if (!button) return [];
  const destinations = (n: Entry, shown: boolean): Entry[] =>
    [...model.descendants(n)].filter(
      (d) => isControl(d) && d.index !== button.index && (shown ? d.visible : !d.visible),
    );
  const regions = model.nodes.filter(isNavRegion);
  const navShown = regions.some((r) => r.visible && destinations(r, true).length >= MIN_LINKS);
  const controlled = button.controls
    ? model.nodes.find((n) => n.id === button.controls)
    : undefined;
  const closed = [
    ...(controlled && !controlled.visible ? [controlled] : []),
    ...regions.filter((r) => !r.visible),
  ];
  const hiddenLinks = Math.max(0, ...closed.map((r) => destinations(r, false).length));
  const searchShown = model.nodes.some((n) => n.visible && isSearch(n));
  const searchHidden =
    !searchShown &&
    closed.some((r) => [...model.descendants(r)].some((d) => !d.visible && isSearch(d)));
  // Without navigation in the page, the button has to say that it opens something.
  const opens = hiddenLinks >= MIN_LINKS || button.expanded !== '' || button.popup !== '';
  const missing =
    !navShown && opens
      ? searchHidden
        ? 'navigation and the search are'
        : 'navigation is'
      : searchHidden
        ? 'search is'
        : '';
  if (!missing) return [];
  return [
    {
      rule: 'audit-hidden-nav',
      node: button.index,
      message: `At a width of ${model.viewport.w}px the main ${missing} only behind this button${hiddenLinks ? ` (${hiddenLinks} destinations are in the closed menu)` : ''}.`,
      fix: 'Show it at desktop widths and collapse it into the menu only on narrow screens.',
      measured: { viewport: model.viewport.w, hiddenDestinations: hiddenLinks },
    },
  ];
}
