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
import {
  JSON_LD_ATTRIBUTE,
  PREVIEW_ATTRIBUTE,
  SITE_ORIGIN,
  metaForRoute,
  type PageMeta,
} from './seo.ts';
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

/** Every prerendered entry with its parameter sets, loaded in parallel. */
async function prerenderedEntries(): Promise<
  readonly { readonly entry: RouteEntry; readonly sets: readonly RouteParams[] }[]
> {
  const entries = ROUTES.filter((entry) => entry.prerender);
  const sets = await Promise.all(entries.map((entry) => paramSets(entry)));
  return entries.map((entry, index) => ({ entry, sets: sets[index] ?? [] }));
}

export async function getAllPrerenderRoutes(): Promise<Route[]> {
  return (await prerenderedEntries()).flatMap(({ entry, sets }) =>
    sets.map((params) => entry.route(params)),
  );
}

/** The old URLs of every prerendered page, for the redirect stubs in the static output. */
export async function getRedirects(): Promise<Redirect[]> {
  return (await prerenderedEntries()).flatMap(({ entry, sets }) =>
    sets.flatMap((params) =>
      (entry.aliases ?? []).map((alias) => ({
        from: fillPath(alias, params),
        to: fillPath(entry.path, params),
      })),
    ),
  );
}

/** The two not-found pages: the site's, written to 404.html, and the docs', written to docs/404.html. */
export function getNotFoundRoutes(): Route[] {
  return [...NOT_FOUND_ROUTES];
}

/** The markdown endpoints the prerendered pages name as their twins, as paths under the base URL. */
export async function getMarkdownPaths(): Promise<string[]> {
  const paths = new Set<string>();
  for (const { entry, sets } of await prerenderedEntries()) {
    const pattern = entry.markdown;
    if (pattern === undefined) continue;
    for (const params of sets) paths.add(fillPath(pattern, params));
  }
  return [...paths];
}

/** The text of llms.txt. `markdown` lists the markdown endpoints that exist in the output. */
export async function renderLlmsTxt(site: Site, markdown: readonly string[]): Promise<string> {
  const routes = await getAllPrerenderRoutes();
  const located = routes.map((route) => ({ route, entry: locate(route).entry }));
  await Promise.all(
    located.filter(({ entry }) => entry.layout !== 'tool').map(({ entry }) => loadRoute(entry)),
  );
  const pages: LlmsPage[] = [];
  for (const { route, entry } of located) {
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
  return {
    html,
    meta,
    sources: sourcesOf(entry),
    jsonLd: await structuredData(route, meta, site.homeUrl),
  };
}
