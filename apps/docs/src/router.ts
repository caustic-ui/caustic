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

type DocPage = 'install' | 'principles' | 'design-language' | 'changelog';
const docPages: readonly DocPage[] = ['install', 'principles', 'design-language', 'changelog'];

export type Route =
  | { page: 'home' }
  | { page: 'showcase' }
  | { page: 'icons' }
  | { page: 'install' }
  | { page: 'principles' }
  | { page: 'design-language' }
  | { page: 'changelog' }
  | { page: 'agents' }
  | { page: 'foundation'; slug: string }
  | { page: 'component'; id: string };

export function normalizeBase(base: string): string {
  const withLead = base.startsWith('/') ? base : `/${base}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

export const BASE_URL: string = normalizeBase(import.meta.env.BASE_URL || '/');

const STATIC_EXT_RE = /\.(md|txt|json|xml|png|svg|ico|zip|css|js|mjs)$/i;
const NAV_EVENT = 'caustic:navigate';

function parseSegments(segments: readonly string[]): Route {
  const head = segments[0];
  const second = segments[1];
  if (head === 'showcase') return { page: 'showcase' };
  if (head === 'icons') return { page: 'icons' };
  if (head === 'agents') return { page: 'agents' };
  const doc = docPages.find((p) => p === head);
  if (doc) return { page: doc };
  if (head === 'foundation' && second) return { page: 'foundation', slug: second };
  if (head === 'c' && second) return { page: 'component', id: second };
  return { page: 'home' };
}

export function parsePath(pathname: string, base: string = BASE_URL): Route {
  const normBase = normalizeBase(base);
  const trimmedBase = normBase.length > 1 ? normBase.slice(0, -1) : '';
  const stripped =
    trimmedBase && pathname.startsWith(trimmedBase) ? pathname.slice(trimmedBase.length) : pathname;
  const segments = stripped.split('/').filter(Boolean);
  return parseSegments(segments);
}

function parseHashRoute(hash: string): Route | null {
  if (!hash.startsWith('#/')) return null;
  const segments = hash.slice(2).split('/').filter(Boolean);
  return parseSegments(segments);
}

export function pathFor(route: Route, base: string = BASE_URL): string {
  const normBase = normalizeBase(base);
  switch (route.page) {
    case 'home':
      return normBase;
    case 'foundation':
      return `${normBase}foundation/${route.slug}`;
    case 'component':
      return `${normBase}c/${route.id}`;
    default:
      return `${normBase}${route.page}`;
  }
}

export function assetHref(relPath: string, base: string = BASE_URL): string {
  const normBase = normalizeBase(base);
  return `${normBase}${relPath.replace(/^\/+/, '')}`;
}

export const hrefFor: {
  readonly home: string;
  readonly showcase: string;
  readonly icons: string;
  readonly agents: string;
  readonly install: string;
  readonly principles: string;
  readonly designLanguage: string;
  readonly changelog: string;
  readonly foundation: (slug: string) => string;
  readonly component: (id: string) => string;
} = {
  home: BASE_URL,
  showcase: `${BASE_URL}showcase`,
  icons: `${BASE_URL}icons`,
  agents: `${BASE_URL}agents`,
  install: `${BASE_URL}install`,
  principles: `${BASE_URL}principles`,
  designLanguage: `${BASE_URL}design-language`,
  changelog: `${BASE_URL}changelog`,
  foundation: (slug: string) => `${BASE_URL}foundation/${slug}`,
  component: (id: string) => `${BASE_URL}c/${id}`,
};

export function redirectLegacyHash(): void {
  if (typeof window === 'undefined') return;
  const parsed = parseHashRoute(window.location.hash);
  if (parsed) {
    window.history.replaceState(null, '', pathFor(parsed));
  }
}

export function navigate(to: string): void {
  if (typeof window === 'undefined') return;
  const current = window.location.pathname + window.location.search + window.location.hash;
  if (current === to) return;
  window.history.pushState(null, '', to);
  window.dispatchEvent(new Event(NAV_EVENT));
  window.scrollTo(0, 0);
}

const RouterContext = createContext<Route>({ page: 'home' });

export function RouterProvider({
  initialRoute,
  children,
}: {
  initialRoute?: Route | undefined;
  children: ReactNode;
}): JSX.Element {
  const [route, setRoute] = useState<Route>(() => {
    if (initialRoute) return initialRoute;
    if (typeof window !== 'undefined') {
      const legacy = parseHashRoute(window.location.hash);
      if (legacy) return legacy;
      return parsePath(window.location.pathname);
    }
    return { page: 'home' };
  });

  useEffect(() => {
    const sync = () => {
      const legacy = parseHashRoute(window.location.hash);
      if (legacy) {
        window.history.replaceState(null, '', pathFor(legacy));
        setRoute(legacy);
        return;
      }
      setRoute(parsePath(window.location.pathname));
    };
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
