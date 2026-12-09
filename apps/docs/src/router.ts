/// <reference types="vite/client" />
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
  DOCS_HOME_ROUTE,
  ROUTES,
  fillPath,
  locate,
  matchSegments,
  type Route,
  type SiteNavId,
} from './routes.tsx';

export type { Route };

export function normalizeBase(base: string): string {
  const withLead = base.startsWith('/') ? base : `/${base}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

export const BASE_URL: string = normalizeBase(import.meta.env.BASE_URL || '/');

const STATIC_EXT_RE = /\.(md|txt|json|xml|png|svg|ico|zip|css|js|mjs)$/i;
const NAV_EVENT = 'caustic:navigate';

function segmentsOf(pathname: string, base: string): string[] {
  const normBase = normalizeBase(base);
  const trimmedBase = normBase.length > 1 ? normBase.slice(0, -1) : '';
  const stripped =
    trimmedBase && pathname.startsWith(trimmedBase) ? pathname.slice(trimmedBase.length) : pathname;
  return stripped.split('/').filter(Boolean);
}

/** The route of a pathname. An old path gives the route it now redirects to. */
export function parsePath(pathname: string, base: string = BASE_URL): Route {
  return matchSegments(segmentsOf(pathname, base)).route;
}

export function pathFor(route: Route, base: string = BASE_URL): string {
  const { entry, params } = locate(route);
  return `${normalizeBase(base)}${fillPath(entry.path, params)}`;
}

export function assetHref(relPath: string, base: string = BASE_URL): string {
  const normBase = normalizeBase(base);
  return `${normBase}${relPath.replace(/^\/+/, '')}`;
}

export const hrefFor: {
  /** The landing page, the root of the site. */
  readonly site: string;
  readonly pricing: string;
  readonly customize: string;
  /** The docs home. */
  readonly home: string;
  readonly showcase: string;
  readonly icons: string;
  readonly agents: string;
  readonly install: string;
  readonly principles: string;
  readonly designLanguage: string;
  readonly changelog: string;
  /** The v4 landing experiment. */
  readonly labV4: string;
  readonly foundation: (slug: string) => string;
  readonly component: (id: string) => string;
} = {
  site: pathFor({ page: 'landing' }),
  pricing: pathFor({ page: 'pricing' }),
  customize: pathFor({ page: 'customize' }),
  home: pathFor({ page: 'home' }),
  showcase: pathFor({ page: 'showcase' }),
  icons: pathFor({ page: 'icons' }),
  agents: pathFor({ page: 'agents' }),
  install: pathFor({ page: 'install' }),
  principles: pathFor({ page: 'principles' }),
  designLanguage: pathFor({ page: 'design-language' }),
  changelog: pathFor({ page: 'changelog' }),
  labV4: pathFor({ page: 'lab', view: 'v4' }),
  foundation: (slug: string) => pathFor({ page: 'foundation', slug }),
  component: (id: string) => pathFor({ page: 'component', id }),
};

export interface SiteNavItem {
  readonly id: SiteNavId;
  readonly label: string;
  readonly href: string;
}

/** The site navigation, from the route table: the landing nav, the docs header and the Customize tool all show it. */
export const SITE_NAV: readonly SiteNavItem[] = ROUTES.flatMap((entry) =>
  entry.nav ? [{ id: entry.nav.id, label: entry.nav.label, href: `${BASE_URL}${entry.path}` }] : [],
);

interface Located {
  readonly route: Route;
  /** The address to put in place of the current one, when it is an old URL. */
  readonly redirect: string | null;
}

/** The route of the current address. Old hash routes (#/...) and old paths map to the current URLs. */
function locateWindow(): Located {
  const { pathname, search, hash } = window.location;
  if (hash.startsWith('#/')) {
    // Hash routes come from the time the docs were the whole site, so an empty or unknown one is the docs home.
    const match = matchSegments(hash.slice(2).split('/').filter(Boolean));
    const route = match.found && match.entry.path !== '' ? match.route : DOCS_HOME_ROUTE;
    return { route, redirect: `${pathFor(route)}${search}` };
  }
  const match = matchSegments(segmentsOf(pathname, BASE_URL));
  return { route: match.route, redirect: match.legacy ? `${pathFor(match.route)}${search}${hash}` : null };
}

/** The current route. The address of an old URL is replaced with the new one, without a history entry. */
export function currentRoute(): Route {
  const { route, redirect } = locateWindow();
  if (redirect !== null) window.history.replaceState(null, '', redirect);
  return route;
}

export function navigate(to: string): void {
  if (typeof window === 'undefined') return;
  const current = window.location.pathname + window.location.search + window.location.hash;
  if (current === to) return;
  window.history.pushState(null, '', to);
  window.dispatchEvent(new Event(NAV_EVENT));
  window.scrollTo(0, 0);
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
      window.scrollTo(0, 0);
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
