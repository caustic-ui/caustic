import { type ComponentType, type ReactNode } from 'react';
import {
  DOCS_HOME_ROUTE,
  DOCS_NOT_FOUND_META,
  LANDING_META,
  NOT_FOUND_DESCRIPTION,
  NOT_FOUND_META,
  NOT_FOUND_ROUTES,
  NOT_FOUND_TITLE,
  ROUTE_METAS,
  SITE_NAME,
  fillPath,
  keyOfRoute,
  type Layout,
  type Route,
  type RouteMetaEntry,
  type RouteParams,
} from './route-paths.ts';

export {
  DOCS_HOME_ROUTE,
  NOT_FOUND_DESCRIPTION,
  NOT_FOUND_ROUTES,
  NOT_FOUND_TITLE,
  SITE_NAME,
  fillPath,
  type Layout,
  type Route,
  type RouteParams,
};

export interface LoadedPage {
  readonly Page: ComponentType<{ params: RouteParams }>;
  /** Title and description from the page's own data, for a path with parameters. */
  readonly meta?: (params: RouteParams) => {
    readonly title?: string;
    readonly description?: string;
    readonly noindex?: boolean;
    /** The parameters name nothing, so the page shows the not-found message. */
    readonly missing?: boolean;
  };
  /** Every parameter set to prerender, for a path with parameters. */
  readonly staticParams?: () => readonly RouteParams[];
}

export interface RouteEntry extends RouteMetaEntry {
  readonly load: () => Promise<LoadedPage>;
}

export type LayoutComponent = ComponentType<{ route: Route; children: ReactNode }>;

const LAYOUTS: Record<
  Layout,
  { readonly source: string; readonly load: () => Promise<LayoutComponent> } | null
> = {
  site: null,
  tool: null,
  docs: { source: 'src/shell.tsx', load: () => import('./shell.tsx').then((m) => m.DocsLayout) },
};

const FOUNDATION_DESCRIPTIONS: Readonly<Record<string, string>> = {
  color: 'Monochrome neutral ladders and nine hues in light and dark themes.',
  semantic: 'Role-named color tokens across light and dark themes.',
  contrast: 'Automated WCAG AA/AAA contrast checks enforced at token build time.',
  typography: 'Type scale, font families, weight limits, ink tiers, and line-length measures.',
  space: 'Spacing steps, surface padding, boundary rules, and page width tokens.',
  radius: 'Continuous corner radii for controls, nested cards, and application shells.',
  sizes: 'Control heights, list row heights, icon boxes, and shell chrome dimensions.',
  elevation: 'Hairlines for resting surfaces and three elevation shadows for floating layers.',
  surfaces: 'Four opaque monochrome depths from sunken canvas to raised cards.',
  motion: 'Durations, easing curves, and calibrated springs with reduced-motion support.',
  icons: 'Animated agent status orbs, drawn check marks, and plugin kind glyphs.',
};

/** The meta of a path whose parameters name nothing: the page shows the not-found message. */
const MISSING_META = {
  title: NOT_FOUND_TITLE,
  description: NOT_FOUND_DESCRIPTION,
  missing: true,
} as const;

const LOADERS: Readonly<Record<string, () => Promise<LoadedPage>>> = {
  landing: () => import('./pages/site/landing.tsx').then((m) => ({ Page: m.Landing })),
  customize: () => import('./pages/site/theme.tsx').then((m) => ({ Page: m.ThemePage })),
  home: () => import('./pages/home.tsx').then((m) => ({ Page: m.Home })),
  pricing: () => import('./pages/site/pricing-page.tsx').then((m) => ({ Page: m.PricingPage })),
  install: () => import('./pages/docs.tsx').then((m) => ({ Page: m.InstallPage })),
  principles: () => import('./pages/docs.tsx').then((m) => ({ Page: m.PrinciplesPage })),
  'design-language': () => import('./pages/docs.tsx').then((m) => ({ Page: m.DesignLanguagePage })),
  changelog: () => import('./pages/docs.tsx').then((m) => ({ Page: m.ChangelogPage })),
  agents: () => import('./pages/agents.tsx').then((m) => ({ Page: m.AgentsPage })),
  showcase: () => import('./pages/showcase.tsx').then((m) => ({ Page: m.ShowcasePage })),
  icons: () => import('./pages/icons.tsx').then((m) => ({ Page: m.IconsHubPage })),
  foundation: async () => {
    const [FoundationPage, data, DocsNotFoundPage] = await Promise.all([
      import('./pages/foundation.tsx').then((m) => m.FoundationPage),
      import('./data.ts'),
      import('./pages/not-found.tsx').then((m) => m.DocsNotFoundPage),
    ]);
    const find = (slug: string) => data.foundationPages.find((p) => p.slug === slug);
    return {
      Page: ({ params }) =>
        find(params.slug ?? '') ? (
          <FoundationPage slug={params.slug ?? ''} />
        ) : (
          <DocsNotFoundPage />
        ),
      meta: (params) => {
        const slug = params.slug ?? '';
        const found = find(slug);
        if (!found) return MISSING_META;
        const description = FOUNDATION_DESCRIPTIONS[slug];
        return {
          title: `${found.title} | Caustic`,
          ...(description === undefined ? {} : { description }),
        };
      },
      staticParams: () => data.foundationPages.map((p) => ({ slug: p.slug })),
    };
  },
  component: async () => {
    const [page, data, missing] = await Promise.all([
      import('./pages/component.tsx'),
      import('./data.ts'),
      import('./pages/not-found.tsx'),
    ]);
    return {
      Page: ({ params }) =>
        data.components[params.id ?? ''] ? (
          <page.ComponentPage key={params.id ?? ''} id={params.id ?? ''} />
        ) : (
          <missing.DocsNotFoundPage />
        ),
      meta: (params) => {
        const found = data.components[params.id ?? ''];
        if (!found) return MISSING_META;
        return {
          title: `${found.name} | Caustic`,
          description: found.intent,
          ...(data.isPublicComponent(found.id) ? {} : { noindex: true }),
        };
      },
      staticParams: () => data.componentIds.map((id) => ({ id })),
    };
  },
  archetypes: () => import('./pages/archetypes.tsx').then((m) => ({ Page: m.ArchetypesPage })),
  archetype: async () => {
    const [ArchetypePage, data, DocsNotFoundPage] = await Promise.all([
      import('./pages/archetypes.tsx').then((m) => m.ArchetypePage),
      import('./archetype-data.ts'),
      import('./pages/not-found.tsx').then((m) => m.DocsNotFoundPage),
    ]);
    return {
      Page: ({ params }) =>
        data.archetypeById(params.id ?? '') ? (
          <ArchetypePage key={params.id ?? ''} id={params.id ?? ''} />
        ) : (
          <DocsNotFoundPage />
        ),
      meta: (params) => {
        const found = data.archetypeById(params.id ?? '');
        return found
          ? { title: `${found.name} | Caustic`, description: found.summary }
          : MISSING_META;
      },
      staticParams: () => data.archetypes.map((a) => ({ id: a.id })),
    };
  },
  'not-found': () => import('./pages/site/not-found.tsx').then((m) => ({ Page: m.NotFound })),
  'docs-not-found': () =>
    import('./pages/not-found.tsx').then((m) => ({ Page: m.DocsNotFoundPage })),
};

function withLoader(meta: RouteMetaEntry): RouteEntry {
  const load = LOADERS[meta.id];
  if (!load) throw new Error(`Missing route loader for ${meta.id}`);
  return { ...meta, load };
}

export const ROUTES: readonly RouteEntry[] = ROUTE_METAS.map(withLoader);
const LANDING: RouteEntry = withLoader(LANDING_META);
const NOT_FOUND: RouteEntry = withLoader(NOT_FOUND_META);
const DOCS_NOT_FOUND: RouteEntry = withLoader(DOCS_NOT_FOUND_META);
const ENTRIES: readonly RouteEntry[] = [...ROUTES, NOT_FOUND, DOCS_NOT_FOUND];

export function locate(route: Route): { readonly entry: RouteEntry; readonly params: RouteParams } {
  const { id, params } = keyOfRoute(route);
  return { entry: ENTRIES.find((entry) => entry.id === id) ?? LANDING, params };
}

export interface LoadedRoute extends LoadedPage {
  readonly Layout: LayoutComponent | null;
}

const loaded = new Map<string, LoadedRoute>();

export function loadedRoute(entry: RouteEntry): LoadedRoute | undefined {
  return loaded.get(entry.id);
}

export async function loadRoute(entry: RouteEntry): Promise<LoadedRoute> {
  const ready = loaded.get(entry.id);
  if (ready) return ready;
  const layout = LAYOUTS[entry.layout];
  const [page, Layout] = await Promise.all([entry.load(), layout ? layout.load() : null]);
  const result: LoadedRoute = { ...page, Layout };
  loaded.set(entry.id, result);
  return result;
}

export function sourcesOf(entry: RouteEntry): readonly string[] {
  const layout = LAYOUTS[entry.layout];
  return layout ? [layout.source, entry.source] : [entry.source];
}
