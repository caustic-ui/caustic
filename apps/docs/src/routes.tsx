import { type ComponentType, type ReactNode } from 'react';

/*
 * The route table: one entry per page of the site. The router (parsing, hrefs,
 * redirects from old URLs), the site navigation, the prerender list, the
 * sitemap and the per-page title and meta tags all read it.
 *
 * Every page is loaded with a dynamic import, so a page's bundle holds only
 * what that page needs. A loaded page is cached; the server and the client
 * both resolve the page before the first render, so nothing suspends.
 */

export type Route =
  | { page: 'landing' }
  | { page: 'pricing' }
  | { page: 'customize' }
  | { page: 'home' }
  | { page: 'showcase' }
  | { page: 'icons' }
  | { page: 'install' }
  | { page: 'principles' }
  | { page: 'design-language' }
  | { page: 'changelog' }
  | { page: 'agents' }
  | { page: 'foundation'; slug: string }
  | { page: 'component'; id: string }
  | { page: 'lab'; view: 'v4' | 'v5' | 'v6' }
  /** No page has this address. `scope` picks the chrome: the docs shell under /docs/, the site's everywhere else. */
  | { page: 'not-found'; scope: 'site' | 'docs' };

/** `site` is a full page with its own chrome, `docs` renders inside the docs shell, `tool` is a full-viewport app mounted on the client only. */
export type Layout = 'site' | 'docs' | 'tool';

export type RouteParams = Readonly<Record<string, string>>;

export type SchemaType = 'WebSite' | 'WebPage' | 'TechArticle' | 'SoftwareSourceCode';

/** The items of the site navigation, in the order they are shown. */
export type SiteNavId = 'product' | 'theme' | 'docs' | 'pricing';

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

export interface RouteEntry {
  readonly id: string;
  /** Path pattern under the base URL: '' is the root, ':name' is a parameter. */
  readonly path: string;
  /** Old path patterns that redirect to `path`. */
  readonly aliases?: readonly string[];
  readonly layout: Layout;
  readonly title: string;
  readonly description: string;
  /** Written to the static output and listed in the sitemap. */
  readonly prerender: boolean;
  /** An experiment: kept out of search results. */
  readonly noindex?: boolean;
  readonly nav?: { readonly id: SiteNavId; readonly label: string };
  readonly schema: SchemaType;
  /** The markdown twin of the page, as a path pattern. */
  readonly markdown?: string;
  /** The module `load` imports, as the build manifest names it. The prerender links its CSS and preloads its chunks. */
  readonly source: string;
  readonly route: (params: RouteParams) => Route;
  readonly load: () => Promise<LoadedPage>;
}

export type LayoutComponent = ComponentType<{ route: Route; children: ReactNode }>;

const LAYOUTS: Record<Layout, { readonly source: string; readonly load: () => Promise<LayoutComponent> } | null> = {
  site: null,
  tool: null,
  docs: { source: 'src/shell.tsx', load: () => import('./shell.tsx').then((m) => m.DocsLayout) },
};

const SITE_TITLE = 'Caustic — UI that stays disciplined even when AI writes the code';
const SITE_DESCRIPTION =
  'Monochrome hierarchy, an agent design grammar, and static governance built for agents and humans — with React 19 UI components and 330 MIT icons.';

const FOUNDATION_DESCRIPTIONS: Readonly<Record<string, string>> = {
  color: 'Monochrome neutral ladders and nine hues in light and dark themes.',
  semantic: 'Role-named color tokens across light and dark themes.',
  contrast: 'Automated WCAG AA/AAA contrast checks enforced at token build time.',
  typography: 'Type scale, font families, weight limits, ink tiers, and line-length measures.',
  space: 'Spacing steps, surface padding, boundary rules, and page width tokens.',
  radius: 'Squircle corner radii for controls, nested cards, and application shells.',
  sizes: 'Control heights, list row heights, icon boxes, and shell chrome dimensions.',
  elevation: 'Hairlines for resting surfaces and three elevation shadows for floating layers.',
  surfaces: 'Four opaque monochrome depths from sunken canvas to raised cards.',
  motion: 'Durations, easing curves, and calibrated springs with reduced-motion support.',
  icons: 'Animated agent status orbs, drawn check marks, and plugin kind glyphs.',
};

const LANDING: RouteEntry = {
  id: 'landing',
  path: '',
  aliases: ['landing-lab/v7'],
  layout: 'site',
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  prerender: true,
  nav: { id: 'product', label: 'Product' },
  schema: 'WebSite',
  markdown: 'grammar.md',
  source: 'src/pages/landing-lab/v7/landing.tsx',
  route: () => ({ page: 'landing' }),
  load: () => import('./pages/landing-lab/v7/landing.tsx').then((m) => ({ Page: m.LandingV7 })),
};

export const NOT_FOUND_TITLE = 'Page not found | Caustic';
/** The meta description of the not-found pages, and the one sentence they show. */
export const NOT_FOUND_DESCRIPTION = 'This address does not lead to a page of the Caustic site.';

/** The meta of a path whose parameters name nothing: the page shows the not-found message. */
const MISSING_META = { title: NOT_FOUND_TITLE, description: NOT_FOUND_DESCRIPTION, missing: true } as const;

/*
 * The two not-found pages. They are not in ROUTES, so no address matches them:
 * they stand in when nothing else matched. Their paths name the files the
 * prerender writes (404.html and docs/404.html).
 */
const NOT_FOUND: RouteEntry = {
  id: 'not-found',
  path: '404',
  layout: 'site',
  title: NOT_FOUND_TITLE,
  description: NOT_FOUND_DESCRIPTION,
  prerender: false,
  noindex: true,
  schema: 'WebPage',
  source: 'src/pages/landing-lab/v7/not-found.tsx',
  route: () => ({ page: 'not-found', scope: 'site' }),
  load: () => import('./pages/landing-lab/v7/not-found.tsx').then((m) => ({ Page: m.NotFoundV7 })),
};

const DOCS_NOT_FOUND: RouteEntry = {
  id: 'docs-not-found',
  path: 'docs/404',
  layout: 'docs',
  title: NOT_FOUND_TITLE,
  description: NOT_FOUND_DESCRIPTION,
  prerender: false,
  noindex: true,
  schema: 'WebPage',
  source: 'src/pages/not-found.tsx',
  route: () => ({ page: 'not-found', scope: 'docs' }),
  load: () => import('./pages/not-found.tsx').then((m) => ({ Page: m.DocsNotFoundPage })),
};

/** The not-found pages, for the prerender. */
export const NOT_FOUND_ROUTES: readonly Route[] = [NOT_FOUND.route({}), DOCS_NOT_FOUND.route({})];

const DOCS_HOME: RouteEntry = {
  id: 'home',
  path: 'docs',
  layout: 'docs',
  title: 'Docs | Caustic',
  description: 'Components, foundation tokens, the agent grammar and the CLI of the Caustic React UI system.',
  prerender: true,
  nav: { id: 'docs', label: 'Docs' },
  schema: 'TechArticle',
  markdown: 'grammar.md',
  source: 'src/pages/home.tsx',
  route: () => ({ page: 'home' }),
  load: () => import('./pages/home.tsx').then((m) => ({ Page: m.Home })),
};

export const ROUTES: readonly RouteEntry[] = [
  // ── Site ───────────────────────────────────────────────────────────────────
  LANDING,
  {
    id: 'customize',
    path: 'customize',
    aliases: ['landing-lab/customize', 'landing-lab/theme'],
    layout: 'tool',
    title: 'Customize | Caustic',
    description: 'Set tone, type and corners, preview them on working screens in light and dark, and export the theme.',
    prerender: true,
    nav: { id: 'theme', label: 'Customize' },
    schema: 'WebPage',
    source: 'src/pages/landing-lab/v7/theme.tsx',
    route: () => ({ page: 'customize' }),
    load: () => import('./pages/landing-lab/v7/theme.tsx').then((m) => ({ Page: m.ThemePage })),
  },
  DOCS_HOME,
  {
    id: 'pricing',
    path: 'pricing',
    aliases: ['landing-lab/pricing'],
    layout: 'site',
    title: 'Pricing | Caustic',
    description:
      'Core is free and MIT licensed. Individual and Studio & Team open with the founding waitlist. Bespoke is open now.',
    prerender: true,
    nav: { id: 'pricing', label: 'Pricing' },
    schema: 'WebPage',
    source: 'src/pages/landing-lab/v7/pricing-page.tsx',
    route: () => ({ page: 'pricing' }),
    load: () => import('./pages/landing-lab/v7/pricing-page.tsx').then((m) => ({ Page: m.PricingPageV7 })),
  },

  // ── Docs ───────────────────────────────────────────────────────────────────
  {
    id: 'install',
    path: 'docs/install',
    aliases: ['install'],
    layout: 'docs',
    title: 'Install | Caustic',
    description: 'Install @caustic-ui/react, tokens, icons, and the CLI registry.',
    prerender: true,
    schema: 'TechArticle',
    markdown: 'guide.md',
    source: 'src/pages/docs.tsx',
    route: () => ({ page: 'install' }),
    load: async () => {
      const [page, data] = await Promise.all([import('./pages/docs.tsx'), import('./data.ts')]);
      return {
        Page: page.InstallPage,
        meta: () => ({
          description: `Install @caustic-ui/react, tokens, icons, and the CLI registry (${data.componentIds.length} public components).`,
        }),
      };
    },
  },
  {
    id: 'principles',
    path: 'docs/principles',
    aliases: ['principles'],
    layout: 'docs',
    title: 'Principles | Caustic',
    description:
      'Component selection, composition grammar, accessibility contracts, and critique rules for agents and engineers.',
    prerender: true,
    schema: 'TechArticle',
    markdown: 'principles.md',
    source: 'src/pages/docs.tsx',
    route: () => ({ page: 'principles' }),
    load: () => import('./pages/docs.tsx').then((m) => ({ Page: m.PrinciplesPage })),
  },
  {
    id: 'design-language',
    path: 'docs/design-language',
    aliases: ['design-language'],
    layout: 'docs',
    title: 'Design language | Caustic',
    description:
      'Canonical Caustic design language specification, Design Grammar v2 rules, and semantic token architecture.',
    prerender: true,
    schema: 'TechArticle',
    markdown: 'design-language.md',
    source: 'src/pages/docs.tsx',
    route: () => ({ page: 'design-language' }),
    load: () => import('./pages/docs.tsx').then((m) => ({ Page: m.DesignLanguagePage })),
  },
  {
    id: 'changelog',
    path: 'docs/changelog',
    aliases: ['changelog'],
    layout: 'docs',
    title: 'Changelog | Caustic',
    description: 'Release history for @caustic-ui/react, tokens, icons, catalog, and CLI.',
    prerender: true,
    schema: 'TechArticle',
    source: 'src/pages/docs.tsx',
    route: () => ({ page: 'changelog' }),
    load: () => import('./pages/docs.tsx').then((m) => ({ Page: m.ChangelogPage })),
  },
  {
    id: 'agents',
    path: 'docs/agents',
    aliases: ['agents'],
    layout: 'docs',
    title: 'For agents | Caustic',
    description:
      'Agent design grammar, CLI discovery, MCP server, static check rules, and machine-readable markdown specs.',
    prerender: true,
    schema: 'TechArticle',
    markdown: 'grammar.md',
    source: 'src/pages/agents.tsx',
    route: () => ({ page: 'agents' }),
    load: () => import('./pages/agents.tsx').then((m) => ({ Page: m.AgentsPage })),
  },
  {
    id: 'showcase',
    path: 'docs/showcase',
    aliases: ['showcase'],
    layout: 'docs',
    title: 'Showcase | Caustic',
    description: 'Interactive SaaS workspace screens composed from Caustic primitives and tokens.',
    prerender: true,
    schema: 'TechArticle',
    markdown: 'grammar.md',
    source: 'src/pages/showcase.tsx',
    route: () => ({ page: 'showcase' }),
    load: () => import('./pages/showcase.tsx').then((m) => ({ Page: m.ShowcasePage })),
  },
  {
    id: 'icons',
    path: 'docs/icons',
    aliases: ['icons'],
    layout: 'docs',
    title: 'Icons | Caustic',
    description: '330 MIT-licensed icons across outline and solid variants in @caustic-ui/icons.',
    prerender: true,
    schema: 'SoftwareSourceCode',
    markdown: 'grammar.md',
    source: 'src/pages/icons.tsx',
    route: () => ({ page: 'icons' }),
    load: () => import('./pages/icons.tsx').then((m) => ({ Page: m.IconsHubPage })),
  },
  {
    id: 'foundation',
    path: 'docs/foundation/:slug',
    aliases: ['foundation/:slug'],
    layout: 'docs',
    title: 'Foundation | Caustic',
    description: 'The tokens every Caustic component is built from.',
    prerender: true,
    schema: 'TechArticle',
    markdown: 'foundation/:slug.md',
    source: 'src/pages/foundation.tsx',
    route: (params) => ({ page: 'foundation', slug: params.slug ?? '' }),
    load: async () => {
      const [page, data, missing] = await Promise.all([
        import('./pages/foundation.tsx'),
        import('./data.ts'),
        import('./pages/not-found.tsx'),
      ]);
      const find = (slug: string) => data.foundationPages.find((p) => p.slug === slug);
      return {
        Page: ({ params }) =>
          find(params.slug ?? '') ? <page.FoundationPage slug={params.slug ?? ''} /> : <missing.DocsNotFoundPage />,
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
  },
  {
    id: 'component',
    path: 'docs/c/:id',
    aliases: ['c/:id'],
    layout: 'docs',
    title: 'Component | Caustic',
    description: 'Props, slots, examples and guidance for one Caustic component.',
    prerender: true,
    schema: 'SoftwareSourceCode',
    source: 'src/pages/component.tsx',
    route: (params) => ({ page: 'component', id: params.id ?? '' }),
    load: async () => {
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
          // A component outside the public set has a page but is not listed, so it stays out of search results.
          return {
            title: `${found.name} | Caustic`,
            description: found.intent,
            ...(data.isPublicComponent(found.id) ? {} : { noindex: true }),
          };
        },
        staticParams: () => data.componentIds.map((id) => ({ id })),
      };
    },
  },

  // ── Experiments: not in the navigation, not prerendered, not indexed ───────
  {
    id: 'lab-v4',
    path: 'landing-lab',
    layout: 'site',
    title: 'Landing lab v4 | Caustic',
    description: SITE_DESCRIPTION,
    prerender: false,
    noindex: true,
    schema: 'WebSite',
    source: 'src/pages/landing-lab/v4/landing.tsx',
    route: () => ({ page: 'lab', view: 'v4' }),
    load: () => import('./pages/landing-lab/v4/landing.tsx').then((m) => ({ Page: m.LandingV4 })),
  },
  {
    id: 'lab-v5',
    path: 'landing-lab/v5',
    layout: 'site',
    title: 'Landing lab v5 | Caustic',
    description: SITE_DESCRIPTION,
    prerender: false,
    noindex: true,
    schema: 'WebSite',
    source: 'src/pages/landing-lab/v5/landing.tsx',
    route: () => ({ page: 'lab', view: 'v5' }),
    load: () => import('./pages/landing-lab/v5/landing.tsx').then((m) => ({ Page: m.LandingV5 })),
  },
  {
    id: 'lab-v6',
    path: 'landing-lab/v6',
    layout: 'site',
    title: 'Landing lab v6 | Caustic',
    description: SITE_DESCRIPTION,
    prerender: false,
    noindex: true,
    schema: 'WebSite',
    source: 'src/pages/landing-lab/v6/landing.tsx',
    route: () => ({ page: 'lab', view: 'v6' }),
    load: () => import('./pages/landing-lab/v6/landing.tsx').then((m) => ({ Page: m.LandingV6 })),
  },
];

/** Every entry a route can name: the table and the two not-found pages. */
const ENTRIES: readonly RouteEntry[] = [...ROUTES, NOT_FOUND, DOCS_NOT_FOUND];

// ───────────────────────── Matching

function matchPattern(pattern: string, segments: readonly string[]): RouteParams | null {
  const parts = pattern.split('/').filter(Boolean);
  if (parts.length !== segments.length) return null;
  const params: Record<string, string> = {};
  for (const [index, part] of parts.entries()) {
    const segment = segments[index];
    if (segment === undefined) return null;
    if (part.startsWith(':')) params[part.slice(1)] = segment;
    else if (part !== segment) return null;
  }
  return params;
}

/** A path pattern with its parameters filled in. */
export function fillPath(pattern: string, params: RouteParams): string {
  return pattern.replace(/:(\w+)/g, (_, name: string) => params[name] ?? '');
}

export interface RouteMatch {
  readonly entry: RouteEntry;
  readonly params: RouteParams;
  readonly route: Route;
  /** The path is an old one: the address should be replaced with the entry's own path. */
  readonly legacy: boolean;
  /** False when nothing matched and a not-found page stands in. */
  readonly found: boolean;
}

/** The entry for the path segments under the base URL. Current paths win over old ones. */
export function matchSegments(segments: readonly string[]): RouteMatch {
  for (const entry of ROUTES) {
    const params = matchPattern(entry.path, segments);
    if (params) return { entry, params, route: entry.route(params), legacy: false, found: true };
  }
  for (const entry of ROUTES) {
    for (const alias of entry.aliases ?? []) {
      const params = matchPattern(alias, segments);
      if (params) return { entry, params, route: entry.route(params), legacy: true, found: true };
    }
  }
  const missing = segments[0] === 'docs' ? DOCS_NOT_FOUND : NOT_FOUND;
  return { entry: missing, params: {}, route: missing.route({}), legacy: false, found: false };
}

/** The docs home, where an old hash route with no page leads. */
export const DOCS_HOME_ROUTE: Route = DOCS_HOME.route({});

/** The name of the site, and of the root of every breadcrumb trail. */
export const SITE_NAME = 'Caustic';

function keyOf(route: Route): { readonly id: string; readonly params: RouteParams } {
  switch (route.page) {
    case 'foundation':
      return { id: 'foundation', params: { slug: route.slug } };
    case 'component':
      return { id: 'component', params: { id: route.id } };
    case 'lab':
      return { id: `lab-${route.view}`, params: {} };
    case 'not-found':
      return { id: route.scope === 'docs' ? DOCS_NOT_FOUND.id : NOT_FOUND.id, params: {} };
    default:
      return { id: route.page, params: {} };
  }
}

/** The table entry of a route, with the route's parameters. */
export function locate(route: Route): { readonly entry: RouteEntry; readonly params: RouteParams } {
  const { id, params } = keyOf(route);
  return { entry: ENTRIES.find((entry) => entry.id === id) ?? LANDING, params };
}

// ───────────────────────── Loading

export interface LoadedRoute extends LoadedPage {
  readonly Layout: LayoutComponent | null;
}

const loaded = new Map<string, LoadedRoute>();

/** The page of an entry when it has been loaded, without loading it. */
export function loadedRoute(entry: RouteEntry): LoadedRoute | undefined {
  return loaded.get(entry.id);
}

/** Load the page of an entry and the layout it renders in. */
export async function loadRoute(entry: RouteEntry): Promise<LoadedRoute> {
  const ready = loaded.get(entry.id);
  if (ready) return ready;
  const layout = LAYOUTS[entry.layout];
  const [page, Layout] = await Promise.all([entry.load(), layout ? layout.load() : null]);
  const result: LoadedRoute = { ...page, Layout };
  loaded.set(entry.id, result);
  return result;
}

/** The modules a page needs before it can render, as the build manifest names them. */
export function sourcesOf(entry: RouteEntry): readonly string[] {
  const layout = LAYOUTS[entry.layout];
  return layout ? [layout.source, entry.source] : [entry.source];
}
