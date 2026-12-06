import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

interface PageMeta {
  readonly title: string;
  readonly description: string;
  readonly canonicalPath: string;
  readonly markdownPath?: string;
  readonly schemaType: 'WebSite' | 'TechArticle' | 'SoftwareSourceCode';
}

interface ServerEntryModule {
  getAllPrerenderRoutes: () => unknown[];
  renderRoute: (route: unknown) => { readonly html: string; readonly meta: PageMeta };
}

const here = import.meta.dirname;
const repo = resolve(here, '../..');
const distDir = resolve(repo, 'dist-docs');
const ssrDir = resolve(here, '.ssr');

const rawBase = process.env.DOCS_BASE ?? '/';
const withLead = rawBase.startsWith('/') ? rawBase : `/${rawBase}`;
const base = withLead.endsWith('/') ? withLead : `${withLead}/`;
const origin = (process.env.DOCS_ORIGIN ?? 'https://caustic-ui.github.io').replace(/\/+$/, '');

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function escapeJsonLd(json: string): string {
  return json.replaceAll('<', '\\u003c');
}

function isServerEntryModule(v: unknown): v is ServerEntryModule {
  if (typeof v !== 'object' || v === null) return false;
  return (
    'getAllPrerenderRoutes' in v &&
    typeof v.getAllPrerenderRoutes === 'function' &&
    'renderRoute' in v &&
    typeof v.renderRoute === 'function'
  );
}

function buildJsonLdString(meta: PageMeta, canonicalUrl: string, homeUrl: string): string {
  const payload: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': meta.schemaType,
    name: meta.title,
    description: meta.description,
    url: canonicalUrl,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Caustic Design System',
      url: homeUrl,
    },
  };
  if (meta.markdownPath) {
    payload['mainEntityOfPage'] = `${homeUrl}${meta.markdownPath}`;
  }
  return escapeJsonLd(JSON.stringify(payload));
}

function applyPageMeta(template: string, html: string, meta: PageMeta): string {
  const homeUrl = `${origin}${base}`;
  const canonicalUrl = `${homeUrl}${meta.canonicalPath}`;
  const ogImageUrl = `${homeUrl}og.png`;
  const title = escapeHtml(meta.title);
  const desc = escapeHtml(meta.description);

  const seoTags = [
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    ...(meta.markdownPath
      ? [
          `<link rel="alternate" type="text/markdown" href="${escapeHtml(`${homeUrl}${meta.markdownPath}`)}" />`,
        ]
      : []),
    `<script type="application/ld+json">${buildJsonLdString(meta, canonicalUrl, homeUrl)}</script>`,
  ].join('\n');

  const out = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${desc}" />`,
    )
    .replace(
      /<meta property="og:title" content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${title}" />`,
    )
    .replace(
      /<meta property="og:description" content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${desc}" />`,
    )
    .replace(
      /<meta property="og:url" content="[^"]*"\s*\/?>/,
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    )
    .replace(
      /<meta property="og:image" content="[^"]*"\s*\/?>/,
      `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`,
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${title}" />`,
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
      `<meta name="twitter:description" content="${desc}" />`,
    )
    .replace(
      /<meta name="twitter:image" content="[^"]*"\s*\/?>/,
      `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />`,
    )
    .replace('<!--caustic-seo-head-->', seoTags)
    .replace(
      '<div id="root"></div>',
      `<div id="root" data-ssr-route="${escapeHtml(meta.canonicalPath)}">${html}</div>`,
    );

  return out;
}

async function main(): Promise<void> {
  const ssrEntryPath = join(ssrDir, 'entry-server.js');
  if (!existsSync(ssrEntryPath)) {
    throw new Error(`Missing compiled SSR entry at ${ssrEntryPath}`);
  }
  const templatePath = join(distDir, 'index.html');
  if (!existsSync(templatePath)) {
    throw new Error(`Missing built index.html template at ${templatePath}`);
  }

  const template = readFileSync(templatePath, 'utf8');
  const mod: unknown = await import(pathToFileURL(ssrEntryPath).href);
  if (!isServerEntryModule(mod)) {
    throw new Error('SSR entry-server module does not export expected functions');
  }

  // Write SPA fallback 404.html from clean empty template before mutating index.html
  const spaFallback = template.replace('<!--caustic-seo-head-->', '');
  writeFileSync(join(distDir, '404.html'), spaFallback, 'utf8');

  const routes = mod.getAllPrerenderRoutes();
  const htmlUrls: string[] = [];

  for (const route of routes) {
    const { html, meta } = mod.renderRoute(route);
    const rendered = applyPageMeta(template, html, meta);
    if (meta.canonicalPath) {
      const dirIndex = join(distDir, meta.canonicalPath, 'index.html');
      const flatHtml = join(distDir, `${meta.canonicalPath}.html`);
      mkdirSync(dirname(dirIndex), { recursive: true });
      writeFileSync(dirIndex, rendered, 'utf8');
      writeFileSync(flatHtml, rendered, 'utf8');
    } else {
      writeFileSync(join(distDir, 'index.html'), rendered, 'utf8');
    }
    htmlUrls.push(`${origin}${base}${meta.canonicalPath}`);
  }

  // Include key machine-readable endpoints alongside HTML routes in sitemap.xml
  const extraMarkdownUrls = [
    'guide.md',
    'grammar.md',
    'design-language.md',
    'principles.md',
    ...[
      'color',
      'semantic',
      'contrast',
      'typography',
      'space',
      'radius',
      'sizes',
      'elevation',
      'surfaces',
      'motion',
      'icons',
    ].map((s) => `foundation/${s}.md`),
  ]
    .filter((f) => existsSync(join(distDir, f)))
    .map((f) => `${origin}${base}${f}`);

  const allSitemapUrls = [...htmlUrls, ...extraMarkdownUrls];
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...allSitemapUrls.map((loc) => `  <url><loc>${escapeHtml(loc)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
  writeFileSync(join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  const robotsTxt = `User-agent: *\nAllow: /\nSitemap: ${origin}${base}sitemap.xml\n`;
  writeFileSync(join(distDir, 'robots.txt'), robotsTxt, 'utf8');

  process.stdout.write(
    `Prerendered ${routes.length} routes + 404.html + sitemap.xml (${allSitemapUrls.length} URLs) + robots.txt (base=${base})\n`,
  );
}

try {
  await main();
} finally {
  rmSync(ssrDir, { recursive: true, force: true });
}
