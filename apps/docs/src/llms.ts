import { SITE_NAME, type RouteEntry } from './routes.tsx';
import { type PageMeta } from './seo.ts';

/*
 * llms.txt: the site described for a language model, as the llmstxt.org
 * convention lays it out: the name, a summary, then sections of links. It is
 * generated from the route table and the pages' own titles and descriptions
 * (which come from data.ts for the foundation and component pages), so a new
 * page or a renamed one shows up here without an edit.
 */

export interface LlmsPage {
  readonly entry: RouteEntry;
  readonly meta: PageMeta;
}

/** The section of each page, in the order the sections are written. Markdown is the list of markdown endpoints. */
const SECTIONS = [
  'Start',
  'Markdown',
  'Docs',
  'Foundations',
  'Archetypes',
  'Components',
  'Site',
] as const;
type Section = (typeof SECTIONS)[number];

/** Route ids with a section of their own. Any other docs page is listed under Docs, any other page under Site. */
const SECTION_OF: Readonly<Record<string, Section>> = {
  install: 'Start',
  agents: 'Start',
  foundation: 'Foundations',
  archetypes: 'Archetypes',
  archetype: 'Archetypes',
  component: 'Components',
};

const sectionOf = (entry: RouteEntry): Section =>
  SECTION_OF[entry.id] ?? (entry.layout === 'docs' ? 'Docs' : 'Site');

const titleOf = (title: string): string => title.replace(/ \| Caustic$/, '');

/** One line of a link list. A line break inside a description would end the item. */
function item(name: string, url: string, note: string): string {
  return `- [${name}](${url}): ${note.replace(/\s+/g, ' ').trim()}`;
}

/**
 * The text of llms.txt. `homeUrl` is the absolute URL of the site root with
 * its trailing slash, `pages` the prerendered pages that may be indexed, and
 * `markdown` the markdown endpoints that exist in the output.
 */
export function buildLlmsTxt(
  homeUrl: string,
  pages: readonly LlmsPage[],
  markdown: readonly string[],
): string {
  const root = pages.find((page) => page.entry.path === '');
  const lines: string[] = [`# ${SITE_NAME}`, ''];
  if (root) lines.push(`> ${root.entry.description}`, '');

  for (const section of SECTIONS) {
    const items =
      section === 'Markdown'
        ? markdown.map((path) => {
            const twins = pages
              .filter((page) => page.meta.markdownPath === path)
              .map((page) => page.entry.nav?.label ?? titleOf(page.meta.title));
            return item(
              path,
              `${homeUrl}${path}`,
              `Plain markdown, linked from ${twins.join(', ')}.`,
            );
          })
        : pages
            .filter((page) => sectionOf(page.entry) === section)
            .map((page) =>
              item(
                titleOf(page.meta.title),
                `${homeUrl}${page.meta.canonicalPath}`,
                page.meta.description,
              ),
            );
    if (items.length > 0) lines.push(`## ${section}`, '', ...items, '');
  }
  return lines.join('\n');
}
