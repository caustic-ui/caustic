import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildLlmsTxt } from '../src/llms.ts';
import {
  DOCS_HOME_ROUTE,
  SITE_NAME,
  fillPath,
  locateMeta,
  matchSegments,
  normalizeBase,
  pathFor,
} from '../src/route-paths.ts';
import { SITE_ORIGIN, canonicalUrl, metaForRoute } from '../src/seo.ts';
import { SITE_META } from '../src/site-meta.ts';
import { structuredData } from '../src/structured-data.ts';
import {
  BESPOKE_EMAIL,
  EDITIONS,
  WAITLIST_EMAIL,
  buildBespokeMailto,
  buildWaitlistMailto,
} from '../src/pages/site/editions.ts';

void describe('route-paths', () => {
  void it('normalizes base URLs with leading and trailing slashes', () => {
    assert.equal(normalizeBase('/'), '/');
    assert.equal(normalizeBase('caustic'), '/caustic/');
    assert.equal(normalizeBase('/caustic/'), '/caustic/');
  });

  void it('matches current routes, legacy aliases, and scoped 404s', () => {
    const landing = matchSegments([]);
    assert.equal(landing.found, true);
    assert.equal(landing.legacy, false);
    assert.deepEqual(landing.route, { page: 'landing' });

    const legacyInstall = matchSegments(['install']);
    assert.equal(legacyInstall.found, true);
    assert.equal(legacyInstall.legacy, true);
    assert.deepEqual(legacyInstall.route, { page: 'install' });

    const component = matchSegments(['docs', 'c', 'button']);
    assert.equal(component.found, true);
    assert.deepEqual(component.route, { page: 'component', id: 'button' });

    const site404 = matchSegments(['nope']);
    assert.equal(site404.found, false);
    assert.deepEqual(site404.route, { page: 'not-found', scope: 'site' });

    const docs404 = matchSegments(['docs', 'nope']);
    assert.equal(docs404.found, false);
    assert.deepEqual(docs404.route, { page: 'not-found', scope: 'docs' });
  });

  void it('formats paths and fills parameters', () => {
    assert.equal(fillPath('docs/c/:id', { id: 'tree' }), 'docs/c/tree');
    assert.equal(pathFor({ page: 'pricing' }, '/caustic/'), '/caustic/pricing');
    assert.equal(pathFor(DOCS_HOME_ROUTE, '/'), '/docs');
    assert.equal(locateMeta({ page: 'icons' }).entry.markdown, 'foundation/icons.md');
  });
});

void describe('seo', () => {
  void it('defaults SITE_ORIGIN to https://causticui.com and builds canonical URLs', () => {
    assert.equal(SITE_ORIGIN, 'https://causticui.com');
    assert.equal(canonicalUrl('pricing'), `${SITE_ORIGIN}/pricing`);
  });

  void it('marks not-found routes as noindex and notFound', () => {
    const meta = metaForRoute({ page: 'not-found', scope: 'site' });
    assert.equal(meta.notFound, true);
    assert.equal(meta.noindex, true);
  });
});

void describe('structured-data', () => {
  const homeUrl = 'https://causticui.com/';

  void it('emits Organization with raster logo and FAQPage with live rule count on landing', async () => {
    const meta = metaForRoute({ page: 'landing' });
    const nodes = await structuredData({ page: 'landing' }, meta, homeUrl);
    const org = nodes.find((n) => n['@type'] === 'Organization');
    assert.ok(org);
    assert.equal(org.logo, `${homeUrl}og.png`);

    const faq = nodes.find((n) => n['@type'] === 'FAQPage');
    assert.ok(faq);
    const serialized = JSON.stringify(faq);
    assert.ok(serialized.includes(`${SITE_META.checkRuleCount}-rule`));
  });

  void it('omits PreOrder offers for waitlist-only editions on pricing', async () => {
    const meta = metaForRoute({ page: 'pricing' });
    const nodes = await structuredData({ page: 'pricing' }, meta, homeUrl);
    const app = nodes.find((n) => n['@type'] === 'SoftwareApplication');
    assert.ok(app);
    assert.ok(Array.isArray(app.offers));
    assert.equal(app.offers.length, 1);
    const first: unknown = app.offers[0];
    assert.ok(typeof first === 'object' && first !== null);
    assert.equal(Reflect.get(first, 'name'), 'Core');
    assert.equal(Reflect.get(first, 'availability'), 'https://schema.org/InStock');
  });

  void it('returns no structured data for not-found routes', async () => {
    const meta = metaForRoute({ page: 'not-found', scope: 'docs' });
    assert.deepEqual(await structuredData({ page: 'not-found', scope: 'docs' }, meta, homeUrl), []);
  });
});

void describe('llms.txt', () => {
  void it('renders site header, sections, and markdown links', () => {
    const landingMeta = metaForRoute({ page: 'landing' });
    const installMeta = metaForRoute({ page: 'install' });
    const txt = buildLlmsTxt(
      'https://causticui.com/',
      [
        { entry: locateMeta({ page: 'landing' }).entry, meta: landingMeta },
        { entry: locateMeta({ page: 'install' }).entry, meta: installMeta },
      ],
      ['guide.md'],
    );
    assert.ok(txt.startsWith(`# ${SITE_NAME}\n`));
    assert.ok(txt.includes('## Start'));
    assert.ok(txt.includes('## Markdown'));
    assert.ok(txt.includes('[guide.md](https://causticui.com/guide.md)'));
  });
});

void describe('editions', () => {
  void it('derives Core component count from SITE_META and builds honest mailto links', () => {
    const core = EDITIONS.find((e) => e.name === 'Core');
    assert.ok(core);
    assert.ok(core.lines.includes(`${SITE_META.publicComponentCount} components`));

    const waitlistHref = buildWaitlistMailto(['Agent workspaces']);
    assert.ok(waitlistHref.startsWith(`mailto:${WAITLIST_EMAIL}?`));
    assert.ok(waitlistHref.includes('Agent%20workspaces'));

    const bespokeHref = buildBespokeMailto('Brand foundation adaptation');
    assert.ok(bespokeHref.startsWith(`mailto:${BESPOKE_EMAIL}?`));
  });
});
