import { components, componentIds, foundationPages } from './data.ts';
import { type Route } from './router.ts';

export interface PageMeta {
  readonly title: string;
  readonly description: string;
  readonly canonicalPath: string;
  readonly markdownPath?: string;
  readonly schemaType: 'WebSite' | 'TechArticle' | 'SoftwareSourceCode';
}

const SITE_TITLE = 'Caustic — UI that stays disciplined even when AI writes the code';
const DEFAULT_DESCRIPTION =
  'Monochrome hierarchy, an agent design grammar, and static governance built for agents and humans — with React 19 UI components and 330 MIT icons.';

const FOUNDATION_DESCRIPTIONS: Record<string, string> = {
  color: 'Monochrome neutral ladders and nine OKLCH hues in Light and Dark themes.',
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

export function metaForRoute(route: Route): PageMeta {
  switch (route.page) {
    case 'home':
      return {
        title: SITE_TITLE,
        description: DEFAULT_DESCRIPTION,
        canonicalPath: '',
        markdownPath: 'grammar.md',
        schemaType: 'WebSite',
      };
    case 'showcase':
      return {
        title: 'Showcase - Caustic docs',
        description:
          'Interactive SaaS workspace screens composed from Caustic primitives and tokens.',
        canonicalPath: 'showcase',
        markdownPath: 'grammar.md',
        schemaType: 'TechArticle',
      };
    case 'icons':
      return {
        title: 'Icons - Caustic docs',
        description:
          '330 MIT-licensed icons across outline and solid variants in @caustic-ui/icons.',
        canonicalPath: 'icons',
        markdownPath: 'grammar.md',
        schemaType: 'SoftwareSourceCode',
      };
    case 'install':
      return {
        title: 'Install - Caustic docs',
        description: `Install @caustic-ui/react, tokens, icons, and the CLI registry (${componentIds.length} public components).`,
        canonicalPath: 'install',
        markdownPath: 'guide.md',
        schemaType: 'TechArticle',
      };
    case 'agents':
      return {
        title: 'For agents - Caustic docs',
        description:
          'Agent design grammar, CLI discovery, MCP server, static check rules, and machine-readable markdown specs.',
        canonicalPath: 'agents',
        markdownPath: 'grammar.md',
        schemaType: 'TechArticle',
      };
    case 'design-language':
      return {
        title: 'Design language - Caustic docs',
        description:
          'Canonical Caustic design language specification, Design Grammar v2 rules, and semantic token architecture.',
        canonicalPath: 'design-language',
        markdownPath: 'design-language.md',
        schemaType: 'TechArticle',
      };
    case 'principles':
      return {
        title: 'Principles - Caustic docs',
        description:
          'Component selection, composition grammar, accessibility contracts, and critique rules for agents and engineers.',
        canonicalPath: 'principles',
        markdownPath: 'principles.md',
        schemaType: 'TechArticle',
      };
    case 'changelog':
      return {
        title: 'Changelog - Caustic docs',
        description: 'Release history for @caustic-ui/react, tokens, icons, catalog, and CLI.',
        canonicalPath: 'changelog',
        schemaType: 'TechArticle',
      };
    case 'foundation': {
      const page = foundationPages.find((p) => p.slug === route.slug);
      const title = page ? `${page.title} - Caustic docs` : `${route.slug} - Caustic docs`;
      return {
        title,
        description: FOUNDATION_DESCRIPTIONS[route.slug] ?? DEFAULT_DESCRIPTION,
        canonicalPath: `foundation/${route.slug}`,
        markdownPath: `foundation/${route.slug}.md`,
        schemaType: 'TechArticle',
      };
    }
    case 'component': {
      const entry = components[route.id];
      return {
        title: `${entry?.name ?? route.id} - Caustic docs`,
        description: entry?.intent ?? DEFAULT_DESCRIPTION,
        canonicalPath: `c/${route.id}`,
        schemaType: 'SoftwareSourceCode',
      };
    }
    default:
      return {
        title: SITE_TITLE,
        description: DEFAULT_DESCRIPTION,
        canonicalPath: '',
        markdownPath: 'grammar.md',
        schemaType: 'WebSite',
      };
  }
}
