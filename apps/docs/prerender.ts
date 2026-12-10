import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

interface PageMeta {
  readonly title: string;
  readonly description: string;
  readonly canonicalPath: string;
  readonly markdownPath?: string;
  readonly schemaType: string;
  readonly noindex: boolean;
  /** The not-found page: no canonical URL. */
  readonly notFound: boolean;
}

/** A page's head, without its markup: what a client-only shell is written from. */
interface Described {
  readonly meta: PageMeta;
  /** The modules the page loads before it renders, as keys of the build manifest. */
  readonly sources: readonly string[];
  /** The structured data of the page, one JSON-LD script each. */
  readonly jsonLd: readonly Readonly<Record<string, unknown>>[];
}

interface Rendered extends Described {
  readonly html: string;
}

interface Site {
  readonly homeUrl: string;
}

interface Redirect {
  readonly from: string;
  readonly to: string;
}

interface ServerEntryModule {
  SITE_ORIGIN: string;
  JSON_LD_ATTRIBUTE: string;
  PREVIEW_ATTRIBUTE: string;
  getAllPrerenderRoutes: () => Promise<unknown[]>;
  getNotFoundRoutes: () => unknown[];
  getShellRoutes: () => unknown[];
  getRedirects: () => Promise<Redirect[]>;
  getMarkdownPaths: () => Promise<string[]>;
  describeRoute: (route: unknown) => Described;
  renderRoute: (route: unknown, site: Site) => Promise<Rendered>;
  renderLlmsTxt: (site: Site, markdown: readonly string[]) => Promise<string>;
}

/** One chunk of the client build, as Vite's manifest describes it. */
interface ManifestChunk {
  readonly file: string;
  readonly isEntry?: boolean;
  readonly imports?: readonly string[];
  readonly css?: readonly string[];
}

const here = import.meta.dirname;
const repo = resolve(here, '../..');
const distDir = resolve(repo, 'dist-docs');
const ssrDir = resolve(here, '.ssr');

const rawBase = process.env.DOCS_BASE ?? '/';
const withLead = rawBase.startsWith('/') ? rawBase : `/${rawBase}`;
const base = withLead.endsWith('/') ? withLead : `${withLead}/`;

/** A preview deployment: DOCS_NOINDEX=1 keeps every page out of search results. */
const noindexAll = process.env.DOCS_NOINDEX === '1';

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

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

const SERVER_ENTRY_STRINGS = ['SITE_ORIGIN', 'JSON_LD_ATTRIBUTE', 'PREVIEW_ATTRIBUTE'] as const;
const SERVER_ENTRY_FUNCTIONS = [
  'getAllPrerenderRoutes',
  'getNotFoundRoutes',
  'getShellRoutes',
  'getRedirects',
  'getMarkdownPaths',
  'describeRoute',
  'renderRoute',
  'renderLlmsTxt',
] as const;

function isServerEntryModule(v: unknown): v is ServerEntryModule {
  if (typeof v !== 'object' || v === null) return false;
  const fields = new Map<string, unknown>(Object.entries(v));
  return (
    SERVER_ENTRY_STRINGS.every((name) => typeof fields.get(name) === 'string') &&
    SERVER_ENTRY_FUNCTIONS.every((name) => typeof fields.get(name) === 'function')
  );
}

const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

function isManifestChunk(v: unknown): v is ManifestChunk {
  return (
    isRecord(v) &&
    typeof v.file === 'string' &&
    (v.isEntry === undefined || typeof v.isEntry === 'boolean') &&
    (v.imports === undefined || isStrings(v.imports)) &&
    (v.css === undefined || isStrings(v.css))
  );
}

/** The client build's manifest: which chunk and which CSS each lazily loaded module ends up in. */
function readManifest(path: string): Map<string, ManifestChunk> {
  const chunks = new Map<string, ManifestChunk>();
  if (!existsSync(path)) throw new Error(`Missing build manifest at ${path}`);
  const data: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isRecord(data)) throw new Error(`Build manifest at ${path} is not an object`);
  for (const [key, value] of Object.entries(data)) {
    if (isManifestChunk(value)) chunks.set(key, value);
  }
  return chunks;
}

/**
 * The tags that load a lazy page with its HTML: its stylesheets, so the
 * prerendered markup is styled before the script runs, and a preload of its
 * chunks. What the entry itself loads is already in the template.
 */
function assetTags(manifest: Map<string, ManifestChunk>, sources: readonly string[], base: string): string[] {
  const styles = new Set<string>();
  const scripts = new Set<string>();
  const seen = new Set<string>();
  const visit = (key: string): void => {
    if (seen.has(key)) return;
    seen.add(key);
    const chunk = manifest.get(key);
    if (!chunk || chunk.isEntry) return;
    for (const dep of chunk.imports ?? []) visit(dep);
    for (const css of chunk.css ?? []) styles.add(css);
    scripts.add(chunk.file);
  };
  for (const source of sources) {
    if (!manifest.has(source)) throw new Error(`Route module ${source} is not in the build manifest`);
    visit(source);
  }
  return [
    ...[...styles].map((file) => `<link rel="stylesheet" crossorigin href="${escapeHtml(`${base}${file}`)}" />`),
    ...[...scripts].map((file) => `<link rel="modulepreload" crossorigin href="${escapeHtml(`${base}${file}`)}" />`),
  ];
}

/** A static page at an old URL that sends the visitor to the new one. */
function redirectStub(targetPath: string, targetUrl: string): string {
  const path = escapeHtml(targetPath);
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<title>Caustic</title>',
    '<meta name="robots" content="noindex">',
    `<link rel="canonical" href="${escapeHtml(targetUrl)}">`,
    `<meta http-equiv="refresh" content="0; url=${path}">`,
    `<script>location.replace(${escapeJsonLd(JSON.stringify(targetPath))} + location.search + location.hash);</script>`,
    '</head>',
    '<body>',
    `<p>This page moved to <a href="${path}">${path}</a>.</p>`,
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

/** What applyPageMeta needs to know about the build besides the page. */
interface HeadContext {
  readonly origin: string;
  /** The attribute that marks a JSON-LD script with the path of its page, so the client can drop it after a navigation. */
  readonly jsonLdAttribute: string;
}

/**
 * A page of the static output: the built template with the page's head and,
 * for a rendered page, its markup. `html` is null for a shell, whose root
 * stays empty for the client to fill.
 */
function applyPageMeta(
  template: string,
  html: string | null,
  page: Described,
  context: HeadContext,
  assets: readonly string[],
): string {
  const { meta } = page;
  const homeUrl = `${context.origin}${base}`;
  const canonicalUrl = `${homeUrl}${meta.canonicalPath}`;
  const ogImageUrl = `${homeUrl}og.png`;
  const title = escapeHtml(meta.title);
  const desc = escapeHtml(meta.description);

  const seoTags = [
    ...(meta.notFound ? [] : [`<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`]),
    ...(meta.markdownPath && !meta.notFound
      ? [
          `<link rel="alternate" type="text/markdown" href="${escapeHtml(`${homeUrl}${meta.markdownPath}`)}" />`,
        ]
      : []),
    ...(meta.noindex || noindexAll ? ['<meta name="robots" content="noindex" />'] : []),
    ...page.jsonLd.map(
      (node) =>
        `<script type="application/ld+json" ${context.jsonLdAttribute}="${escapeHtml(meta.canonicalPath)}">${escapeJsonLd(JSON.stringify(node))}</script>`,
    ),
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
      `<meta property="og:url" content="${escapeHtml(meta.notFound ? homeUrl : canonicalUrl)}" />`,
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
    .replace('<!--caustic-seo-head-->', () => seoTags)
    // After the entry's own stylesheet, where the client would add them.
    .replace('</head>', () => `${assets.join('\n')}\n</head>`);

  if (html === null) return out;
  return out.replace(
    '<div id="root"></div>',
    () => `<div id="root" data-ssr-route="${escapeHtml(meta.canonicalPath)}">${html}</div>`,
  );
}

// ───────────────────────── Checks on the finished output

/** Every file under a directory, as paths relative to it with forward slashes. */
function listFiles(dir: string, under = ''): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(join(dir, under), { withFileTypes: true })) {
    const path = under ? `${under}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...listFiles(dir, path));
    else files.push(path);
  }
  return files;
}

const isFile = (path: string): boolean => existsSync(path) && statSync(path).isFile();

function decodeEntities(text: string): string {
  return text
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
}

/** The inline scripts of a document that a browser runs: not JSON-LD or any other data block. */
function inlineScripts(html: string): string[] {
  const scripts: string[] = [];
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attributes = match[1] ?? '';
    const type = /\btype="([^"]*)"/.exec(attributes)?.[1] ?? '';
    if (/\bsrc=/.test(attributes) || !['', 'module', 'text/javascript'].includes(type)) continue;
    scripts.push(match[2] ?? '');
  }
  return scripts;
}

/**
 * The Content-Security-Policy in _headers allows the template's inline script
 * by its hash. A change to that script changes the hash, and the policy would
 * then block the script once it is enforced, so the build stops here and says
 * which value to put in apps/docs/public/_headers.
 */
function checkCspHashes(template: string): string[] {
  const headersPath = join(distDir, '_headers');
  if (!existsSync(headersPath)) return [];
  const headers = readFileSync(headersPath, 'utf8');
  if (!headers.includes('Content-Security-Policy')) return [];
  return inlineScripts(template)
    .map((script) => `'sha256-${createHash('sha256').update(script, 'utf8').digest('base64')}'`)
    .filter((source) => !headers.includes(source))
    .map(
      (source) =>
        `apps/docs/public/_headers: script-src lacks ${source}, the hash of an inline script in apps/docs/index.html`,
    );
}

/**
 * Internal links that lead nowhere. Every HTML file of the output is read for
 * the `href` and `src` of its tags, and each internal target has to be a file
 * of the output: a file by that name, a directory with an index.html (a page
 * or a redirect stub), or the same path with .html.
 *
 * Checked: paths from the root, relative paths, and on <link> tags (canonical,
 * alternate) absolute URLs under this build's own origin and base.
 *
 * Not checked:
 *  - other schemes and hosts: http(s) on <a> and every other tag but <link>,
 *    //host, mailto:, tel:, data:, blob:, javascript:
 *  - hash-only links, and whether the #fragment of a checked link exists
 *  - the query string of a link
 *  - anything that is not a tag attribute in static HTML: text inside
 *    <script> and <style>, code samples (escaped, so they hold no tags), URLs
 *    in `content` (og:image), in `srcset`, in CSS and in JSON-LD
 *  - links the client adds after it starts: the Customize tool, which has no
 *    static markup, and anything behind an interaction
 *  - non-HTML files: the markdown endpoints, the registry JSON, llms.txt
 */
function checkLinks(origin: string): { readonly checked: number; readonly broken: string[] } {
  const files = listFiles(distDir);
  const home = `${origin}${base}`;
  const broken = new Map<string, string[]>();
  let checked = 0;

  const exists = (path: string): boolean => {
    const clean = path.replace(/\/+$/, '');
    if (clean === '') return isFile(join(distDir, 'index.html'));
    const target = join(distDir, ...clean.split('/'));
    return isFile(target) || isFile(join(target, 'index.html')) || isFile(`${target}.html`);
  };

  for (const file of files) {
    if (!file.endsWith('.html')) continue;
    const html = readFileSync(join(distDir, ...file.split('/')), 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, '');
    // The URL of the file as a browser sees it, for relative links: x/index.html is served as x/.
    const servedAt = `${base}${file.replace(/(^|\/)index\.html$/, '$1')}`;
    const fail = (target: string): void => {
      const pages = broken.get(target) ?? [];
      if (!pages.includes(file)) pages.push(file);
      broken.set(target, pages);
    };

    for (const tag of html.matchAll(/<([a-zA-Z][a-zA-Z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g)) {
      const name = (tag[1] ?? '').toLowerCase();
      for (const attribute of (tag[2] ?? '').matchAll(/\s(?:href|src)=(?:"([^"]*)"|'([^']*)')/g)) {
        const value = decodeEntities(attribute[1] ?? attribute[2] ?? '').trim();
        if (value === '' || value.startsWith('#') || value.startsWith('//')) continue;
        let path: string;
        if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) {
          // An absolute URL. The ones this script writes into <link> tags are the site's own.
          if (name !== 'link' || !/^https?:/i.test(value)) continue;
          if (value !== home.slice(0, -1) && !value.startsWith(home)) continue;
          path = value.slice(origin.length) || '/';
        } else if (value.startsWith('/')) {
          path = value;
        } else {
          path = posix.resolve(servedAt.endsWith('/') ? servedAt : posix.dirname(servedAt), value);
        }
        checked += 1;
        path = path.replace(/[?#].*$/, '');
        try {
          path = decodeURIComponent(path);
        } catch {
          // Not valid percent-encoding: checked as written.
        }
        if (`${path}/` === base) path = base;
        if (!path.startsWith(base)) {
          fail(`${value} (outside the base URL ${base})`);
          continue;
        }
        if (!exists(path.slice(base.length))) fail(value);
      }
    }
  }

  const lines = [...broken.entries()]
    .toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([target, pages]) => {
      const shown = pages.slice(0, 3).join(', ');
      return `${target}  <- ${shown}${pages.length > 3 ? ` and ${pages.length - 3} more` : ''}`;
    });
  return { checked, broken: lines };
}

/**
 * The landing and pricing pages write the component count by hand, so they
 * are checked against the count the install page derives from the public
 * component list. A new public component then fails the build until the
 * hand-written figures follow.
 */
function checkComponentCount(): string[] {
  const text = (file: string): string | undefined => {
    const path = join(distDir, file);
    return existsSync(path) ? decodeEntities(readFileSync(path, 'utf8').replace(/<[^>]*>/g, ' ')) : undefined;
  };
  const install = text('docs/install/index.html');
  const derived = install?.match(/\((\d+) public components\)/)?.[1];
  if (derived === undefined) return ['component count: the install page has no "(N public components)" line'];
  const problems: string[] = [];
  for (const file of ['index.html', 'pricing/index.html']) {
    const page = text(file);
    if (page === undefined) continue;
    for (const match of page.matchAll(/\b(\d+)\s+components\b/g)) {
      if (match[1] !== derived) {
        problems.push(`component count: ${file} says ${match[1]} components, the public list has ${derived}`);
      }
    }
  }
  return problems;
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

  const builtTemplate = readFileSync(templatePath, 'utf8');
  const manifestDir = join(distDir, '.vite');
  const manifest = readManifest(join(manifestDir, 'manifest.json'));
  // The manifest is build input for this script, not part of the site.
  rmSync(manifestDir, { recursive: true, force: true });

  const mod: unknown = await import(pathToFileURL(ssrEntryPath).href);
  if (!isServerEntryModule(mod)) {
    throw new Error('SSR entry-server module does not export expected functions');
  }
  // One origin for canonical and og URLs: SITE_ORIGIN in src/seo.ts, unless the build sets DOCS_ORIGIN.
  const origin = (process.env.DOCS_ORIGIN ?? mod.SITE_ORIGIN).replace(/\/+$/, '');
  const site: Site = { homeUrl: `${origin}${base}` };
  const context: HeadContext = { origin, jsonLdAttribute: mod.JSON_LD_ATTRIBUTE };
  // A preview build says so on the html element, so the client keeps the noindex mark after a navigation.
  const template = noindexAll ? builtTemplate.replace('<html ', `<html ${mod.PREVIEW_ATTRIBUTE} `) : builtTemplate;

  const writePage = (path: string, content: string): void => {
    if (!path) {
      writeFileSync(join(distDir, 'index.html'), content, 'utf8');
      return;
    }
    const dirIndex = join(distDir, path, 'index.html');
    mkdirSync(dirname(dirIndex), { recursive: true });
    writeFileSync(dirIndex, content, 'utf8');
    writeFileSync(join(distDir, `${path}.html`), content, 'utf8');
  };

  const routes = await mod.getAllPrerenderRoutes();
  const htmlUrls: string[] = [];
  const written = new Set<string>();

  for (const route of routes) {
    const page = await mod.renderRoute(route, site);
    const rendered = applyPageMeta(template, page.html, page, context, assetTags(manifest, page.sources, base));
    writePage(page.meta.canonicalPath, rendered);
    written.add(page.meta.canonicalPath);
    if (!page.meta.noindex) htmlUrls.push(`${origin}${base}${page.meta.canonicalPath}`);
  }

  // The not-found pages, one file each: 404.html for the site and docs/404.html for the docs. A static host
  // answers a path that has no file with 404.html (GitHub Pages: the one at the root; Cloudflare: the nearest
  // one up the tree). It is also the SPA fallback: the client router reads the address, and when it is a real
  // page with no file of its own (an old URL without a stub, an unlisted component), it renders that page in
  // place of the not-found markup.
  const notFoundFiles: string[] = [];
  for (const route of mod.getNotFoundRoutes()) {
    const page = await mod.renderRoute(route, site);
    const file = `${page.meta.canonicalPath}.html`;
    const rendered = applyPageMeta(template, page.html, page, context, assetTags(manifest, page.sources, base));
    mkdirSync(dirname(join(distDir, file)), { recursive: true });
    writeFileSync(join(distDir, file), rendered, 'utf8');
    notFoundFiles.push(file);
  }

  // The pages that are not prerendered (the experiments): a shell with the page's head and an empty root,
  // so the address answers with a page instead of the not-found fallback. The client renders it.
  const shells = mod.getShellRoutes().map((route) => mod.describeRoute(route));
  for (const page of shells) {
    if (written.has(page.meta.canonicalPath)) continue;
    writePage(page.meta.canonicalPath, applyPageMeta(template, null, page, context, assetTags(manifest, page.sources, base)));
    written.add(page.meta.canonicalPath);
  }

  // Old URLs: a stub per known path, which redirects without loading the app.
  const redirects = (await mod.getRedirects()).filter((redirect) => !written.has(redirect.from));
  for (const redirect of redirects) {
    writePage(redirect.from, redirectStub(`${base}${redirect.to}`, `${origin}${base}${redirect.to}`));
  }

  // The markdown endpoints the pages name as their twins (written by the markdown plugin of the client build).
  const markdownPaths = (await mod.getMarkdownPaths()).filter((path) => existsSync(join(distDir, path)));

  // Include key machine-readable endpoints alongside HTML routes in sitemap.xml
  const allSitemapUrls = [...htmlUrls, ...markdownPaths.map((path) => `${origin}${base}${path}`)];
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...allSitemapUrls.map((loc) => `  <url><loc>${escapeHtml(loc)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
  writeFileSync(join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  const robotsTxt = [
    'User-agent: *',
    // Content Signals (contentsignals.org): what the content may be used for once it is fetched.
    // A policy default: search indexing and AI answers that cite the page are allowed, model training is not.
    // The site owner may change it.
    '# Content-Signal is a policy default set in apps/docs/prerender.ts. The site owner may change it.',
    'Content-Signal: search=yes, ai-input=yes, ai-train=no',
    ...(noindexAll
      ? ['# A preview deployment (DOCS_NOINDEX=1): nothing is to be crawled.', 'Disallow: /']
      : ['Allow: /', `Disallow: ${base}landing-lab/`]),
    '',
    `Sitemap: ${origin}${base}sitemap.xml`,
    '',
  ].join('\n');
  writeFileSync(join(distDir, 'robots.txt'), robotsTxt, 'utf8');

  writeFileSync(join(distDir, 'llms.txt'), await mod.renderLlmsTxt(site, markdownPaths), 'utf8');

  process.stdout.write(
    `Prerendered ${routes.length} routes + ${redirects.length} redirect stubs + ${shells.length} shells + ${notFoundFiles.join(' + ')} + sitemap.xml (${allSitemapUrls.length} URLs) + robots.txt + llms.txt (base=${base}${noindexAll ? ', noindex' : ''})\n`,
  );

  // Last, the checks on what was written. A failure lists every finding and ends the build with exit code 1.
  const links = checkLinks(origin);
  const problems = [
    ...checkCspHashes(builtTemplate),
    ...checkComponentCount(),
    ...links.broken.map((line) => `broken link: ${line}`),
  ];
  if (problems.length > 0) {
    process.stderr.write(`\nThe built site failed ${problems.length} check(s):\n${problems.map((line) => `  ${line}`).join('\n')}\n\n`);
    throw new Error(`The built site failed ${problems.length} check(s), listed above`);
  }
  process.stdout.write(`Internal links: ${links.checked} href and src targets in the static HTML, each a file of the output\n`);
}

try {
  await main();
} finally {
  rmSync(ssrDir, { recursive: true, force: true });
}
