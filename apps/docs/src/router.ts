import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useState,
  type JSX,
  type ReactNode,
} from 'react';
import {
  BASE_URL,
  DOCS_HOME_ROUTE,
  SITE_NAV,
  assetHref,
  hrefFor,
  matchSegments,
  normalizeBase,
  pathFor,
  type Route,
  type SiteNavItem,
} from './route-paths.ts';

export {
  BASE_URL,
  SITE_NAV,
  assetHref,
  hrefFor,
  normalizeBase,
  pathFor,
  type Route,
  type SiteNavItem,
};

const STATIC_EXT_RE = /\.(md|txt|json|xml|png|svg|ico|zip|css|js|mjs)$/i;
const NAV_EVENT = 'caustic:navigate';

function segmentsOf(pathname: string, base: string): string[] {
  const normBase = normalizeBase(base);
  const trimmedBase = normBase.length > 1 ? normBase.slice(0, -1) : '';
  const stripped =
    trimmedBase && (pathname === trimmedBase || pathname.startsWith(`${trimmedBase}/`))
      ? pathname.slice(trimmedBase.length)
      : pathname;
  return stripped.split('/').filter(Boolean);
}

interface Located {
  readonly route: Route;
  /** The address to put in place of the current one, when it is an old URL. */
  readonly redirect: string | null;
}

/** The route of the current address. Old hash routes (#/...) and old paths map to the current URLs. */
function locateWindow(): Located {
  const { pathname, search, hash } = window.location;
  if (hash.startsWith('#/')) {
    const match = matchSegments(hash.slice(2).split('/').filter(Boolean));
    const route = match.found && match.entry.path !== '' ? match.route : DOCS_HOME_ROUTE;
    return { route, redirect: `${pathFor(route)}${search}` };
  }
  const match = matchSegments(segmentsOf(pathname, BASE_URL));
  return {
    route: match.route,
    redirect: match.legacy ? `${pathFor(match.route)}${search}${hash}` : null,
  };
}

/** The current route. The address of an old URL is replaced with the new one, without a history entry. */
export function currentRoute(): Route {
  const { route, redirect } = locateWindow();
  if (redirect !== null) window.history.replaceState(null, '', redirect);
  return route;
}

function scrollToHash(hash: string): void {
  const id = decodeURIComponent(hash.slice(1));
  if (!id) return;
  const tryScroll = (attemptsLeft: number): void => {
    const node = document.getElementById(id);
    if (node) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      node.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    if (attemptsLeft > 0) window.requestAnimationFrame(() => tryScroll(attemptsLeft - 1));
  };
  window.requestAnimationFrame(() => tryScroll(12));
}

export function navigate(to: string): void {
  if (typeof window === 'undefined') return;
  const current = window.location.pathname + window.location.search + window.location.hash;
  const target = new URL(to, window.location.origin);
  if (current === to) {
    if (target.hash) scrollToHash(target.hash);
    return;
  }
  window.history.pushState(null, '', to);
  window.dispatchEvent(new Event(NAV_EVENT));
  if (target.hash) scrollToHash(target.hash);
  else window.scrollTo(0, 0);
}

const RouterContext = createContext<Route>({ page: 'landing' });

export function RouterProvider({
  initialRoute,
  children,
}: {
  initialRoute?: Route | undefined;
  children: ReactNode;
}): JSX.Element {
  const [route, setRoute] = useState<Route>(() => {
    if (initialRoute) return initialRoute;
    if (typeof window !== 'undefined') return currentRoute();
    return { page: 'landing' };
  });

  useEffect(() => {
    const sync = () => setRoute(currentRoute());
    const onHash = () => {
      sync();
      if (window.location.hash && !window.location.hash.startsWith('#/')) {
        scrollToHash(window.location.hash);
      } else {
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener('popstate', sync);
    window.addEventListener(NAV_EVENT, sync);
    window.addEventListener('hashchange', onHash);

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a');
      if (!anchor) return;
      if (anchor.hasAttribute('download')) return;
      const targetAttr = anchor.getAttribute('target');
      if (targetAttr && targetAttr !== '_self') return;
      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#')) return;
      const url = new URL(anchor.href, window.location.origin);
      if (url.origin !== window.location.origin) return;
      if (!url.pathname.startsWith(BASE_URL)) return;
      if (STATIC_EXT_RE.test(url.pathname)) return;
      if (url.pathname === window.location.pathname && url.hash) return;
      event.preventDefault();
      navigate(url.pathname + url.search + url.hash);
    };

    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(NAV_EVENT, sync);
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return createElement(RouterContext.Provider, { value: route }, children);
}

export function useRoute(): Route {
  return useContext(RouterContext);
}
