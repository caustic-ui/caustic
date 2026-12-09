import {
  DOCS_HOME_ROUTE,
  ROUTES,
  SITE_NAME,
  fillPath,
  locate,
  type Route,
  type RouteEntry,
} from './routes.tsx';
import { type PageMeta } from './seo.ts';

/*
 * The structured data (JSON-LD) of a page, written into its static HTML by the
 * prerender. Everything comes from what the page itself shows: the route table
 * for names, descriptions and URLs, the editions for the offers and the list
 * of questions for the FAQ.
 *
 *   /            Organization, WebSite, FAQPage
 *   /pricing     WebPage, SoftwareApplication with one Offer per priced edition
 *   /customize   WebPage
 *   /docs/...    TechArticle or SoftwareSourceCode, and a BreadcrumbList
 *   not found    nothing
 */

export type JsonLd = Readonly<Record<string, unknown>>;

const CONTEXT = 'https://schema.org';

/** An edition's price as schema.org writes it, when it is one fixed amount in dollars ("$149" gives "149"). */
function fixedPrice(price: string): string | undefined {
  const amount = /^\$(\d[\d,]*)$/.exec(price)?.[1];
  return amount?.replaceAll(',', '');
}

const titleOf = (title: string): string => title.replace(/ \| Caustic$/, '');

function urlOf(entry: RouteEntry, homeUrl: string): string {
  return `${homeUrl}${fillPath(entry.path, {})}`;
}

const organizationId = (homeUrl: string): string => `${homeUrl}#organization`;
const websiteId = (homeUrl: string): string => `${homeUrl}#website`;

/** What every page but the root says about itself: its type from the route table, its name and where it belongs. */
function pageNode(meta: PageMeta, homeUrl: string): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': meta.schemaType,
    name: meta.title,
    description: meta.description,
    url: `${homeUrl}${meta.canonicalPath}`,
    isPartOf: { '@type': 'WebSite', '@id': websiteId(homeUrl), name: SITE_NAME, url: homeUrl },
    ...(meta.markdownPath === undefined ? {} : { mainEntityOfPage: `${homeUrl}${meta.markdownPath}` }),
  };
}

async function landingNodes(entry: RouteEntry, homeUrl: string): Promise<readonly JsonLd[]> {
  const [links, faq] = await Promise.all([
    import('./pages/landing-lab/v4/sections.tsx'),
    import('./pages/landing-lab/v6/sections.tsx'),
  ]);
  return [
    {
      '@context': CONTEXT,
      '@type': 'Organization',
      '@id': organizationId(homeUrl),
      name: SITE_NAME,
      url: homeUrl,
      logo: `${homeUrl}favicon.svg`,
      sameAs: [links.GITHUB_URL, links.NPM_URL],
    },
    {
      '@context': CONTEXT,
      '@type': 'WebSite',
      '@id': websiteId(homeUrl),
      name: SITE_NAME,
      description: entry.description,
      url: homeUrl,
      publisher: { '@id': organizationId(homeUrl) },
    },
    // The landing page shows these questions and answers (BuyerFaq).
    {
      '@context': CONTEXT,
      '@type': 'FAQPage',
      mainEntity: faq.FAQ.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ];
}

async function pricingNodes(meta: PageMeta, homeUrl: string): Promise<readonly JsonLd[]> {
  const [pricing, links] = await Promise.all([
    import('./pages/landing-lab/v7/pricing.tsx'),
    import('./pages/landing-lab/v4/sections.tsx'),
  ]);
  const landing = locate({ page: 'landing' }).entry;
  const pageUrl = `${homeUrl}${meta.canonicalPath}`;
  // An edition with one fixed price is an offer. Bespoke is priced per package from a floor, so it is not listed.
  const offers = pricing.EDITIONS_V7.flatMap((edition) => {
    const price = fixedPrice(edition.price);
    if (price === undefined) return [];
    return [
      {
        '@type': 'Offer',
        name: edition.name,
        description: edition.summary,
        price,
        priceCurrency: 'USD',
        // An edition that is not on sale yet can be reserved on the waitlist.
        availability: `${CONTEXT}/${edition.open ? 'InStock' : 'PreOrder'}`,
        url: pageUrl,
      },
    ];
  });
  return [
    pageNode(meta, homeUrl),
    {
      '@context': CONTEXT,
      '@type': 'SoftwareApplication',
      name: SITE_NAME,
      description: landing.description,
      url: homeUrl,
      applicationCategory: 'DeveloperApplication',
      sameAs: [links.GITHUB_URL, links.NPM_URL],
      publisher: { '@id': organizationId(homeUrl) },
      offers,
    },
  ];
}

/** The trail of a docs page: the site, the docs home, then the page. */
function breadcrumbs(meta: PageMeta, homeUrl: string): JsonLd {
  const docsHome = locate(DOCS_HOME_ROUTE).entry;
  const trail = [
    { name: SITE_NAME, item: homeUrl },
    { name: docsHome.nav?.label ?? titleOf(docsHome.title), item: urlOf(docsHome, homeUrl) },
    ...(meta.canonicalPath === docsHome.path
      ? []
      : [{ name: titleOf(meta.title), item: `${homeUrl}${meta.canonicalPath}` }]),
  ];
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.item,
    })),
  };
}

/**
 * The JSON-LD nodes of a page. `homeUrl` is the absolute URL of the site root
 * with its trailing slash; the page's module is expected to be loaded, so that
 * `meta` carries the page's own title.
 */
export async function structuredData(route: Route, meta: PageMeta, homeUrl: string): Promise<readonly JsonLd[]> {
  if (meta.notFound) return [];
  const { entry } = locate(route);
  if (!ROUTES.includes(entry)) return [];
  if (entry.id === 'landing') return landingNodes(entry, homeUrl);
  if (entry.id === 'pricing') return pricingNodes(meta, homeUrl);
  if (entry.layout === 'docs') return [pageNode(meta, homeUrl), breadcrumbs(meta, homeUrl)];
  return [pageNode(meta, homeUrl)];
}
