import type { ReactNode, JSX } from 'react';
import principlesSource from '../../../../docs/PRINCIPLES.md?raw';
import foundationSource from '../../../../docs/FOUNDATION.md?raw';
import readmeSource from '../../../../README.md?raw';
import changelogSource from '../../../../CHANGELOG.md?raw';
import registryIndex from '../../public/registry/index.json';
import { foundationPages } from '../data.ts';
import { Markdown, slugify, splitSections } from '../markdown.tsx';
import { hrefFor } from '../router.ts';
import { Mono, Page, PageHeader, Section, SpecActions, TocRail, type TocItem } from '../ui.tsx';

// Guide pages. Each one renders a markdown file from the repository root, so the text has one source.

/** The first `# ` heading and the first paragraph under it, split from the rest of a document. */
function splitIntro(source: string): { title: string; lead: string; rest: string } {
  const lines = source.split('\n');
  const title = (lines[0] ?? '').replace(/^# /, '');
  const rest = lines.slice(1).join('\n').replace(/^\s+/, '');
  const end = rest.search(/\n\s*\n/);
  return {
    title,
    lead: end === -1 ? rest : rest.slice(0, end),
    rest: end === -1 ? '' : rest.slice(end).replace(/^\s+/, ''),
  };
}

const stripInline = (text: string) => text.replace(/`/g, '').replace(/\*\*/g, '');

function toTocItems(titles: readonly string[]): TocItem[] {
  return titles.map((t) => ({ id: slugify(t), title: stripInline(t) }));
}

function MarkdownPage({
  source,
  title,
  eyebrow,
  actions,
  extraToc,
  children,
}: {
  source: string;
  title: string;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  extraToc?: readonly TocItem[];
  children?: ReactNode;
}) {
  const doc = splitIntro(source);
  const titles = splitSections(doc.rest)
    .map((s) => s.title)
    .filter(Boolean);
  const tocItems: TocItem[] = [...(extraToc ?? []), ...toTocItems(titles)];
  return (
    <Page aside={tocItems.length > 1 ? <TocRail items={tocItems} /> : undefined}>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        lead={<Markdown source={doc.lead} inline />}
        actions={actions}
      />
      {children}
      <Markdown source={doc.rest} />
    </Page>
  );
}

export function PrinciplesPage(): JSX.Element {
  return (
    <MarkdownPage
      source={principlesSource}
      title="Principles"
      eyebrow="Agents & Grammar"
      actions={<SpecActions mdPath="principles.md" />}
    >
      <div className="flex flex-wrap items-center gap-x-16 gap-y-8 border-b border-border-subtle pb-12 font-ui text-small text-text-secondary">
        <span className="text-text-tertiary">Related specs:</span>
        <a href={hrefFor.agents} className="text-text-secondary hover:text-text">
          CLI &amp; setup
        </a>
        <a href={hrefFor.designLanguage} className="text-text-secondary hover:text-text">
          Design language
        </a>
      </div>
    </MarkdownPage>
  );
}

export function DesignLanguagePage(): JSX.Element {
  return (
    <MarkdownPage
      source={foundationSource}
      title="Design language"
      eyebrow="Agents & Grammar"
      actions={<SpecActions mdPath="design-language.md" />}
      extraToc={[{ id: 'specimens', title: 'Live specimens' }]}
    >
      <Section
        id="specimens"
        title="Live specimens"
        description="The same values, drawn from the generated tokens."
      >
        <ul className="m-0 flex list-none flex-wrap gap-x-16 gap-y-4 p-0">
          {foundationPages.map((p) => (
            <li key={p.slug}>
              <a
                href={hrefFor.foundation(p.slug)}
                className="font-ui text-body text-text-secondary hover:text-text"
              >
                {p.title}
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </MarkdownPage>
  );
}

const installSections = new Set([
  'Quick Start',
  'Native Agent Harness: CLI + MCP Server',
  'Packages (MIT Core)',
]);

const kindLabels: Record<string, string> = {
  component: 'components',
  lib: 'shared helpers',
  tokens: 'style and token files',
};
const kindCounts: Record<string, number> = {};
for (const item of registryIndex.items) kindCounts[item.kind] = (kindCounts[item.kind] ?? 0) + 1;

export function InstallPage(): JSX.Element {
  const doc = splitIntro(readmeSource);
  const sections = splitSections(doc.rest).filter((s) => installSections.has(s.title));
  const tocItems: TocItem[] = [
    ...toTocItems(sections.map((s) => s.title)),
    { id: 'fonts', title: 'Fonts' },
    { id: 'registry-contents', title: 'Registry contents' },
  ];
  return (
    <Page aside={<TocRail items={tocItems} />}>
      <PageHeader
        eyebrow="Getting started"
        title="Install"
        lead="Install the package or copy primitives from the registry, load the Tailwind v4 token stylesheet, and initialize the CLI."
      />
      {sections.map((s) => (
        <Markdown key={s.title} source={s.body} />
      ))}
      <Section
        id="fonts"
        title="Fonts"
        description="Zero-redistribution setup for Geist, Geist Mono, and SUIT Variable (Hangul)."
      >
        <p className="m-0 max-w-measure-prose font-ui text-body text-text-secondary text-pretty">
          <Mono>@caustic-ui/tokens</Mono> ships zero font binaries (100% pure MIT) and emits zero
          remote <Mono>@import</Mono> calls in <Mono>caustic.css</Mono> or <Mono>styles.css</Mono>.
          Run <Mono>npx @caustic-ui/cli fonts</Mono> (or pass <Mono>--fonts</Mono> to{' '}
          <Mono>init</Mono>) to configure your runtime:
        </p>
        <ul className="m-0 grid gap-8 pl-20 font-ui text-body text-text-secondary">
          <li>
            <Mono>cdn</Mono>: HTML <Mono>&lt;link&gt;</Mono> snippets for Geist / Geist Mono (Google
            Fonts) and SUIT Variable v2.0.5 (jsDelivr).
          </li>
          <li>
            <Mono>next</Mono>: <Mono>next/font/google</Mono> (<Mono>Geist</Mono>,{' '}
            <Mono>Geist_Mono</Mono>) bound to <Mono>--cs-font-ui</Mono> /{' '}
            <Mono>--cs-font-mono</Mono> plus SUIT Variable.
          </li>
          <li>
            <Mono>local</Mono>: Downloads SHA-256-verified <Mono>SUIT-Variable.woff2</Mono> and{' '}
            <Mono>OFL.txt</Mono> locally, writes <Mono>fonts.css</Mono>, and guides local{' '}
            <Mono>@fontsource-variable/geist</Mono> setup for Electron or offline apps.
          </li>
          <li>
            <Mono>system</Mono>: OS native fallbacks (<Mono>Apple SD Gothic Neo</Mono>,{' '}
            <Mono>Malgun Gothic</Mono>) with zero network requests.
          </li>
        </ul>
      </Section>
      <Section id="registry-contents" title="Registry contents">
        <p className="m-0 max-w-measure-prose font-ui text-body text-text-secondary text-pretty">
          Registry version <Mono>{registryIndex.version}</Mono>:{' '}
          {Object.entries(kindCounts)
            .map(([kind, n]) => `${n} ${kindLabels[kind] ?? kind}`)
            .join(', ')}
          . Registry dependencies resolve automatically; pass <Mono>--install</Mono> to install
          required npm packages.
        </p>
      </Section>
    </Page>
  );
}

export function ChangelogPage(): JSX.Element {
  return <MarkdownPage source={changelogSource} title="Changelog" eyebrow="Releases" />;
}
