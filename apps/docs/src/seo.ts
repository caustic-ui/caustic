/// <reference types="vite/client" />
import { BASE_URL, fillPath, type Route, type SchemaType } from './route-paths.ts';
import { loadedRoute, locate } from './routes.tsx';

/**
 * The origin canonical and og URLs are built from. Set DOCS_ORIGIN at build
 * time (wired into VITE_DOCS_ORIGIN by vite.config.ts) to target a different
 * host; defaults to https://causticui.com.
 */
const metaEnv: Record<string, unknown> | undefined = import.meta.env;
const envOrigin = typeof metaEnv?.VITE_DOCS_ORIGIN === 'string' ? metaEnv.VITE_DOCS_ORIGIN : '';
export const SITE_ORIGIN: string = (envOrigin || 'https://causticui.com').replace(/\/+$/, '');

/** On each JSON-LD script the prerender writes: the canonical path of the page it describes. */
export const JSON_LD_ATTRIBUTE = 'data-caustic-ld';

/** On the html element of a preview build, where every page is noindex. */
export const PREVIEW_ATTRIBUTE = 'data-caustic-preview';

export interface PageMeta {
  readonly title: string;
  readonly description: string;
  /** The page's path under the base URL, without a leading slash. */
  readonly canonicalPath: string;
  readonly markdownPath?: string;
  readonly schemaType: SchemaType;
  readonly noindex: boolean;
  /** The address leads to no page: the not-found message is shown, with no canonical URL and no structured data. */
  readonly notFound: boolean;
}

/**
 * The title, description and canonical path of a route, from the route table.
 * A page with parameters adds its own title and description once it is loaded.
 */
export function metaForRoute(route: Route): PageMeta {
  const { entry, params } = locate(route);
  const own = loadedRoute(entry)?.meta?.(params);
  const notFound = route.page === 'not-found' || own?.missing === true;
  return {
    title: own?.title ?? entry.title,
    description: own?.description ?? entry.description,
    canonicalPath: fillPath(entry.path, params),
    ...(entry.markdown === undefined ? {} : { markdownPath: fillPath(entry.markdown, params) }),
    schemaType: entry.schema,
    noindex: entry.noindex === true || own?.noindex === true || notFound,
    notFound,
  };
}

/** The absolute URL of a page, for canonical and og:url. */
export function canonicalUrl(canonicalPath: string): string {
  return `${SITE_ORIGIN}${BASE_URL}${canonicalPath}`;
}

function setMeta(attribute: 'name' | 'property', key: string, content: string | null): void {
  const found = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (content === null) {
    found?.remove();
    return;
  }
  const node = found ?? document.createElement('meta');
  if (!found) {
    node.setAttribute(attribute, key);
    document.head.append(node);
  }
  node.setAttribute('content', content);
}

/** Write a page's meta to the document after a navigation. The prerender writes the same tags into the static HTML. */
export function applyHeadMeta(meta: PageMeta): void {
  const url = canonicalUrl(meta.canonicalPath);
  document.title = meta.title;
  setMeta('name', 'description', meta.description);
  setMeta('property', 'og:title', meta.title);
  setMeta('property', 'og:description', meta.description);
  setMeta('property', 'og:url', url);
  setMeta('name', 'twitter:title', meta.title);
  setMeta('name', 'twitter:description', meta.description);
  // A preview build marks every page noindex in its static HTML (DOCS_NOINDEX): that mark stays.
  const preview = document.documentElement.hasAttribute(PREVIEW_ATTRIBUTE);
  setMeta('name', 'robots', meta.noindex || preview ? 'noindex' : null);
  // The structured data in the static HTML describes the page it was written for, and no other.
  for (const script of document.head.querySelectorAll(`script[${JSON_LD_ATTRIBUTE}]`)) {
    if (meta.notFound || script.getAttribute(JSON_LD_ATTRIBUTE) !== meta.canonicalPath)
      script.remove();
  }
  // Keep the markdown alternate link in sync with the active route.
  const altFound = document.head.querySelector('link[rel="alternate"][type="text/markdown"]');
  if (!meta.markdownPath || meta.notFound) {
    altFound?.remove();
  } else {
    const altLink = altFound ?? document.createElement('link');
    if (!altFound) {
      altLink.setAttribute('rel', 'alternate');
      altLink.setAttribute('type', 'text/markdown');
      document.head.append(altLink);
    }
    altLink.setAttribute('href', canonicalUrl(meta.markdownPath));
  }
  const found = document.head.querySelector('link[rel="canonical"]');
  if (meta.notFound) {
    found?.remove();
    return;
  }
  const link = found ?? document.createElement('link');
  if (!found) {
    link.setAttribute('rel', 'canonical');
    document.head.append(link);
  }
  link.setAttribute('href', url);
}
