/// <reference types="vite/client" />
import { SITE_META } from './site-meta.ts';

/*
 * Leaf route definitions: types, path patterns, matching, hrefs, and metadata.
 * Kept free of page/component imports so router.ts and pages/* never form a
 * dependency cycle with routes.tsx.
 */

export type Route =
  | { page: 'landing' }
  | { page: 'pricing' }
  | { page: 'customize' }
  | { page: 'home' }
  | { page: 'showcase' }
  | { page: 'icons' }
  | { page: 'archetypes' }
  | { page: 'archetype'; id: string }
  | { page: 'install' }
  | { page: 'principles' }
  | { page: 'design-language' }
  | { page: 'changelog' }
  | { page: 'agents' }
  | { page: 'foundation'; slug: string }
  | { page: 'component'; id: string }
  /** No page has this address. `scope` picks the chrome: the docs shell under /docs/, the site's everywhere else. */
  | { page: 'not-found'; scope: 'site' | 'docs' };

/** `site` is a full page with its own chrome, `docs` renders inside the docs shell, `tool` is a full-viewport app mounted on the client only. */
export type Layout = 'site' | 'docs' | 'tool';

export type RouteParams = Readonly<Record<string, string>>;

export type SchemaType = 'WebSite' | 'WebPage' | 'TechArticle' | 'SoftwareSourceCode';

/** The items of the site navigation, in the order they are shown. */
export type SiteNavId = 'product' | 'theme' | 'docs' | 'pricing';

export interface RouteMetaEntry {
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
  /** Kept out of search results. */
  readonly noindex?: boolean;
  readonly nav?: { readonly id: SiteNavId; readonly label: string };
  readonly schema: SchemaType;
  /** The markdown twin of the page, as a path pattern. */
  readonly markdown?: string;
  /** The module `load` imports, as the build manifest names it. */
  readonly source: string;
  readonly route: (params: RouteParams) => Route;
}

export const SITE_NAME = 'Caustic';

const SITE_TITLE = 'Caustic — UI that stays disciplined even when AI writes the code';
const SITE_DESCRIPTION = `Monochrome hierarchy, an agent design grammar, and static governance built for agents and humans — with React 19 UI components and ${SITE_META.iconCount} MIT icons.`;

export const NOT_FOUND_TITLE = 'Page not found | Caustic';
/** The meta description of the not-found pages, and the one sentence they show. */
export const NOT_FOUND_DESCRIPTION = 'This address does not lead to a page of the Caustic site.';

export const LANDING_META: RouteMetaEntry = {
  id: 'landing',
  path: '',
  layout: 'site',
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  prerender: true,
  nav: { id: 'product', label: 'Product' },
  schema: 'WebSite',
  markdown: 'grammar.md',
  source: 'src/pages/site/landing.tsx',
  route: () => ({ page: 'landing' }),
};

export const NOT_FOUND_META: RouteMetaEntry = {
  id: 'not-found',
  path: '404',
  layout: 'site',
  title: NOT_FOUND_TITLE,
  description: NOT_FOUND_DESCRIPTION,
  prerender: false,
  noindex: true,
  schema: 'WebPage',
  source: 'src/pages/site/not-found.tsx',
  route: () => ({ page: 'not-found', scope: 'site' }),
};

export const DOCS_NOT_FOUND_META: RouteMetaEntry = {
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
};

export const DOCS_HOME_META: RouteMetaEntry = {
  id: 'home',
  path: 'docs',
  layout: 'docs',
  title: 'Docs | Caustic',
  description:
    'Components, foundation tokens, the agent grammar and the CLI of the Caustic React UI system.',
  prerender: true,
  nav: { id: 'docs', label: 'Docs' },
  schema: 'TechArticle',
  markdown: 'grammar.md',
  source: 'src/pages/home.tsx',
  route: () => ({ page: 'home' }),
};

export const ROUTE_METAS: readonly RouteMetaEntry[] = [
  LANDING_META,
  {
    id: 'customize',
    path: 'customize',
    layout: 'tool',
    title: 'Customize | Caustic',
    description:
      'Set tone, type and corners, preview them on working screens in light and dark, and export the theme.',
    prerender: true,
    nav: { id: 'theme', label: 'Customize' },
    schema: 'WebPage',
    source: 'src/pages/site/theme.tsx',
    route: () => ({ page: 'customize' }),
  },
  DOCS_HOME_META,
  {
    id: 'pricing',
    path: 'pricing',
    layout: 'site',
    title: 'Pricing | Caustic',
    description:
      'Core is free and MIT licensed. Individual and Studio & Team open with the founding waitlist. Bespoke is open now.',
    prerender: true,
    nav: { id: 'pricing', label: 'Pricing' },
    schema: 'WebPage',
    source: 'src/pages/site/pricing-page.tsx',
    route: () => ({ page: 'pricing' }),
  },
  {
    id: 'install',
    path: 'docs/install',
    aliases: ['install'],
    layout: 'docs',
    title: 'Install | Caustic',
    description: `Install @caustic-ui/react, tokens, icons, and the CLI registry (${SITE_META.publicComponentCount} public components).`,
    prerender: true,
    schema: 'TechArticle',
    markdown: 'guide.md',
    source: 'src/pages/docs.tsx',
    route: () => ({ page: 'install' }),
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
  },
  {
    id: 'archetypes',
    path: 'docs/archetypes',
    layout: 'docs',
    title: 'Archetypes | Caustic',
    description: `${SITE_META.archetypeCount} layouts for whole screens, their sections and the items in them, each drawn and explained slot by slot.`,
    prerender: true,
    schema: 'TechArticle',
    markdown: 'grammar.md',
    source: 'src/pages/archetypes.tsx',
    route: () => ({ page: 'archetypes' }),
  },
  {
    id: 'archetype',
    path: 'docs/archetypes/:id',
    layout: 'docs',
    title: 'Archetype | Caustic',
    description: 'The layout, the slots and the method of one Caustic archetype.',
    prerender: true,
    schema: 'TechArticle',
    source: 'src/pages/archetypes.tsx',
    route: (params) => ({ page: 'archetype', id: params.id ?? '' }),
  },
  {
    id: 'icons',
    path: 'docs/icons',
    aliases: ['icons'],
    layout: 'docs',
    title: 'Icons | Caustic',
    description: `${SITE_META.iconCount} MIT-licensed icons across outline and solid variants in @caustic-ui/icons.`,
    prerender: true,
    schema: 'SoftwareSourceCode',
    markdown: 'foundation/icons.md',
    source: 'src/pages/icons.tsx',
    route: () => ({ page: 'icons' }),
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
  },
];

const ALL_METAS: readonly RouteMetaEntry[] = [...ROUTE_METAS, NOT_FOUND_META, DOCS_NOT_FOUND_META];

export const DOCS_HOME_ROUTE: Route = DOCS_HOME_META.route({});
export const NOT_FOUND_ROUTES: readonly Route[] = [
  NOT_FOUND_META.route({}),
  DOCS_NOT_FOUND_META.route({}),
];

export function normalizeBase(base: string): string {
  const withLead = base.startsWith('/') ? base : `/${base}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

const metaEnv: { readonly BASE_URL?: string } | undefined = import.meta.env;
export const BASE_URL: string = normalizeBase(metaEnv?.BASE_URL || '/');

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
  readonly entry: RouteMetaEntry;
  readonly params: RouteParams;
  readonly route: Route;
  readonly legacy: boolean;
  readonly found: boolean;
}

export function matchSegments(segments: readonly string[]): RouteMatch {
  for (const entry of ROUTE_METAS) {
    const params = matchPattern(entry.path, segments);
    if (params) return { entry, params, route: entry.route(params), legacy: false, found: true };
  }
  for (const entry of ROUTE_METAS) {
    for (const alias of entry.aliases ?? []) {
      const params = matchPattern(alias, segments);
      if (params) return { entry, params, route: entry.route(params), legacy: true, found: true };
    }
  }
  const missing = segments[0] === 'docs' ? DOCS_NOT_FOUND_META : NOT_FOUND_META;
  return { entry: missing, params: {}, route: missing.route({}), legacy: false, found: false };
}

export function keyOfRoute(route: Route): { readonly id: string; readonly params: RouteParams } {
  switch (route.page) {
    case 'foundation':
      return { id: 'foundation', params: { slug: route.slug } };
    case 'component':
      return { id: 'component', params: { id: route.id } };
    case 'archetype':
      return { id: 'archetype', params: { id: route.id } };
    case 'not-found':
      return {
        id: route.scope === 'docs' ? DOCS_NOT_FOUND_META.id : NOT_FOUND_META.id,
        params: {},
      };
    default:
      return { id: route.page, params: {} };
  }
}

export function locateMeta(route: Route): {
  readonly entry: RouteMetaEntry;
  readonly params: RouteParams;
} {
  const { id, params } = keyOfRoute(route);
  return { entry: ALL_METAS.find((entry) => entry.id === id) ?? LANDING_META, params };
}

export function pathFor(route: Route, base: string = BASE_URL): string {
  const { entry, params } = locateMeta(route);
  return `${normalizeBase(base)}${fillPath(entry.path, params)}`;
}

export function assetHref(relPath: string, base: string = BASE_URL): string {
  const normBase = normalizeBase(base);
  return `${normBase}${relPath.replace(/^\/+/, '')}`;
}

export const hrefFor: {
  readonly site: string;
  readonly pricing: string;
  readonly customize: string;
  readonly home: string;
  readonly showcase: string;
  readonly icons: string;
  readonly archetypes: string;
  readonly agents: string;
  readonly install: string;
  readonly principles: string;
  readonly designLanguage: string;
  readonly changelog: string;
  readonly foundation: (slug: string) => string;
  readonly component: (id: string) => string;
  readonly archetype: (id: string) => string;
} = {
  site: pathFor({ page: 'landing' }),
  pricing: pathFor({ page: 'pricing' }),
  customize: pathFor({ page: 'customize' }),
  home: pathFor({ page: 'home' }),
  showcase: pathFor({ page: 'showcase' }),
  icons: pathFor({ page: 'icons' }),
  archetypes: pathFor({ page: 'archetypes' }),
  agents: pathFor({ page: 'agents' }),
  install: pathFor({ page: 'install' }),
  principles: pathFor({ page: 'principles' }),
  designLanguage: pathFor({ page: 'design-language' }),
  changelog: pathFor({ page: 'changelog' }),
  foundation: (slug: string) => pathFor({ page: 'foundation', slug }),
  component: (id: string) => pathFor({ page: 'component', id }),
  archetype: (id: string) => pathFor({ page: 'archetype', id }),
};

export interface SiteNavItem {
  readonly id: SiteNavId;
  readonly label: string;
  readonly href: string;
}

export const SITE_NAV: readonly SiteNavItem[] = ROUTE_METAS.flatMap((entry) =>
  entry.nav ? [{ id: entry.nav.id, label: entry.nav.label, href: `${BASE_URL}${entry.path}` }] : [],
);
