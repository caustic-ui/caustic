import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './app.tsx';
import { type Route } from './router.ts';
import { buildLlmsTxt, type LlmsPage } from './llms.ts';
import {
  NOT_FOUND_ROUTES,
  ROUTES,
  fillPath,
  loadRoute,
  locate,
  sourcesOf,
  type RouteEntry,
  type RouteParams,
} from './routes.tsx';
import { JSON_LD_ATTRIBUTE, PREVIEW_ATTRIBUTE, SITE_ORIGIN, metaForRoute, type PageMeta } from './seo.ts';
import { structuredData, type JsonLd } from './structured-data.ts';

export { JSON_LD_ATTRIBUTE, PREVIEW_ATTRIBUTE, SITE_ORIGIN };

/** Where the build is served: the absolute URL of the site root, with its trailing slash. */
export interface Site {
  readonly homeUrl: string;
}

export interface PrerenderResult {
  readonly html: string;
  readonly meta: PageMeta;
  /** The modules the page loads before it renders, as the build manifest names them. */
  readonly sources: readonly string[];
  /** The structured data of the page, one JSON-LD script each. */
  readonly jsonLd: readonly JsonLd[];
}

/** An old URL and the page it now leads to, both as paths under the base URL. */
export interface Redirect {
  readonly from: string;
  readonly to: string;
}

/** Every parameter set of an entry: one empty set for a fixed path, the page's own list for a path with parameters. */
async function paramSets(entry: RouteEntry): Promise<readonly RouteParams[]> {
  if (!entry.path.includes(':')) return [{}];
  const page = await loadRoute(entry);
  return page.staticParams?.() ?? [];
}

export async function getAllPrerenderRoutes(): Promise<Route[]> {
  const routes: Route[] = [];
  for (const entry of ROUTES) {
    if (!entry.prerender) continue;
    for (const params of await paramSets(entry)) routes.push(entry.route(params));
  }
  return routes;
}

/** The old URLs of every prerendered page, for the redirect stubs in the static output. */
export async function getRedirects(): Promise<Redirect[]> {
  const redirects: Redirect[] = [];
  for (const entry of ROUTES) {
    if (!entry.prerender || !entry.aliases) continue;
    for (const params of await paramSets(entry)) {
      for (const alias of entry.aliases) {
        redirects.push({ from: fillPath(alias, params), to: fillPath(entry.path, params) });
      }
    }
  }
  return redirects;
}

/** The two not-found pages: the site's, written to 404.html, and the docs', written to docs/404.html. */
export function getNotFoundRoutes(): Route[] {
  return [...NOT_FOUND_ROUTES];
}

/**
 * The pages that are not prerendered (the experiments). Each gets a static
 * shell with its own head and an empty root, so its address answers with a
 * page the client fills in, instead of falling through to 404.html.
 */
export function getShellRoutes(): Route[] {
  return ROUTES.filter((entry) => !entry.prerender && !entry.path.includes(':')).map((entry) => entry.route({}));
}

/** The head of a page that is not rendered here. */
export function describeRoute(route: Route): Omit<PrerenderResult, 'html'> {
  return { meta: metaForRoute(route), sources: sourcesOf(locate(route).entry), jsonLd: [] };
}

/** The markdown endpoints the prerendered pages name as their twins, as paths under the base URL. */
export async function getMarkdownPaths(): Promise<string[]> {
  const paths = new Set<string>();
  for (const entry of ROUTES) {
    if (!entry.prerender || entry.markdown === undefined) continue;
    for (const params of await paramSets(entry)) paths.add(fillPath(entry.markdown, params));
  }
  return [...paths];
}

/** The text of llms.txt. `markdown` lists the markdown endpoints that exist in the output. */
export async function renderLlmsTxt(site: Site, markdown: readonly string[]): Promise<string> {
  const pages: LlmsPage[] = [];
  for (const route of await getAllPrerenderRoutes()) {
    const { entry } = locate(route);
    if (entry.layout !== 'tool') await loadRoute(entry);
    const meta = metaForRoute(route);
    if (!meta.noindex) pages.push({ entry, meta });
  }
  return buildLlmsTxt(site.homeUrl, pages, markdown);
}

export async function renderRoute(route: Route, site: Site): Promise<PrerenderResult> {
  const { entry } = locate(route);
  // A tool page mounts on the client only: its module is not loaded here, and the app renders its static shell.
  if (entry.layout !== 'tool') await loadRoute(entry);
  const html = renderToString(
    <StrictMode>
      <App initialRoute={route} />
    </StrictMode>,
  );
  const meta = metaForRoute(route);
  return { html, meta, sources: sourcesOf(entry), jsonLd: await structuredData(route, meta, site.homeUrl) };
}
