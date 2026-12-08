import { createElement, useMemo, useState, type JSX } from 'react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CopyLine,
  Input,
  SegmentedControl,
  SegmentedControlItem,
} from '@caustic-ui/react';
import {
  Check,
  Copy,
  IconEmphasisProvider,
  Search,
  type IconEmphasis,
} from '@caustic-ui/react/icons';
import { ICON_DOMAINS, iconMeta } from '@caustic-ui/icons/meta';
import { renderIconSvg } from '@caustic-ui/icons/svg';
import * as allIcons from '@caustic-ui/icons/icons';
import type { CausticIcon, IconDomain, IconMeta } from '@caustic-ui/icons';
import { Page, PageHeader, Section } from '../ui.tsx';

const DOMAIN_LABELS: Record<IconDomain, string> = {
  core: 'Core UI',
  'ai-agentic': 'AI & Agentic',
  identity: 'Identity & RBAC',
  billing: 'Billing & Metering',
  'data-ops': 'Data Ops',
  'dev-ops': 'Dev & Observability',
  marketing: 'Marketing & Launch',
  editor: 'Editor Compat',
};

const PUBLIC_DOMAINS: readonly IconDomain[] = ICON_DOMAINS;
const PUBLIC_ICON_META: readonly IconMeta[] = iconMeta;
const publicIconCount = PUBLIC_ICON_META.length;

const SIZES = ['14', '16', '20', '24'] as const;
const EMPHASES: readonly IconEmphasis[] = ['muted', 'default', 'selected'];

const ICON_TABLE: Readonly<Record<string, CausticIcon>> = allIcons;

function IconByName({
  name,
  size,
  emphasis,
}: {
  name: string;
  size: number;
  emphasis?: IconEmphasis;
}): JSX.Element | null {
  const glyph = ICON_TABLE[name];
  return glyph ? createElement(glyph, { size, emphasis }) : null;
}

function isEmphasis(v: string): v is IconEmphasis {
  return v === 'muted' || v === 'default' || v === 'selected';
}

export function IconsHubPage(): JSX.Element {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState<'all' | IconDomain>('all');
  const [sizeStr, setSizeStr] = useState<string>('20');
  const [emphasis, setEmphasis] = useState<IconEmphasis>('default');
  const [selectedName, setSelectedName] = useState<string>('ShieldCheck');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const size = Number(sizeStr);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PUBLIC_ICON_META.filter((item) => {
      if (domain !== 'all' && item.domain !== domain) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.kebab.includes(q) ||
        item.category.includes(q) ||
        item.domain.includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, domain]);

  const selectedMeta: IconMeta | undefined =
    PUBLIC_ICON_META.find((m) => m.name === selectedName) ?? filtered[0] ?? PUBLIC_ICON_META[0];

  const copyText = (key: string, text: string) => {
    void (async () => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        window.setTimeout(() => {
          setCopiedKey((prev) => (prev === key ? null : prev));
        }, 1500);
      } catch {
        /* clipboard unavailable */
      }
    })();
  };

  const jsxSnippet = selectedMeta
    ? emphasis === 'default'
      ? `<${selectedMeta.name} size={${size}} />`
      : `<${selectedMeta.name} size={${size}} emphasis="${emphasis}" />`
    : '';
  const importSnippet = selectedMeta
    ? `import { ${selectedMeta.name} } from '@caustic-ui/icons';`
    : '';
  const svgSnippet = selectedMeta
    ? (renderIconSvg(selectedMeta.name, { size, emphasis }) ?? '')
    : '';

  return (
    <Page>
      <PageHeader
        eyebrow={
          <>
            <Badge>@caustic-ui/icons</Badge>
            <Badge variant="soft">MIT</Badge>
            <span>Zero dependencies</span>
          </>
        }
        title="Caustic Icons"
        lead={`${publicIconCount} dedicated icons crafted on a 24×24 optical grid with G2 squircle geometry, 1.5px stroke precision, and Optical Solid emphasis for active states.`}
        badges={
          <>
            <Badge variant="soft">24×24 Grid</Badge>
            <Badge variant="soft">G2 Squircle</Badge>
            <Badge variant="soft">Optical Solid</Badge>
            <Badge variant="soft">Tree-shakeable</Badge>
          </>
        }
      />

      <div className="grid gap-12 min-[720px]:grid-cols-2">
        <CopyLine text="pnpm add @caustic-ui/icons" copyLabel="Copy pnpm add command" />
        <CopyLine
          text="npx @caustic-ui/cli add icons --install"
          copyLabel="Copy caustic add command"
        />
      </div>

      {selectedMeta ? (
        <Card>
          <CardBody>
            <div className="grid gap-24 min-[780px]:grid-cols-[auto_minmax(0,1fr)] min-[780px]:items-center">
              <div className="flex flex-wrap items-center gap-12">
                <div className="flex size-80 items-center justify-center rounded-lg bg-surface-raised text-text shadow-edge">
                  <IconByName name={selectedMeta.name} size={40} emphasis={emphasis} />
                </div>
                <div className="grid gap-8">
                  <div className="flex items-center gap-12">
                    {EMPHASES.map((e) => (
                      <div
                        key={e}
                        className="flex flex-col items-center gap-4 rounded-sm bg-surface-raised px-12 py-8 text-text"
                      >
                        <IconByName name={selectedMeta.name} size={20} emphasis={e} />
                        <span className="font-ui text-caption text-text-tertiary">{e}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-end gap-12 px-4 text-text-secondary">
                    {SIZES.map((s) => (
                      <div key={s} className="flex flex-col items-center gap-2">
                        <IconByName name={selectedMeta.name} size={Number(s)} emphasis={emphasis} />
                        <span className="font-ui text-caption tabular-nums text-text-tertiary">
                          {s}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid min-w-0 gap-12">
                <div className="flex flex-wrap items-center gap-8">
                  <span className="font-ui text-title font-medium text-text">
                    {selectedMeta.name}
                  </span>
                  <Badge variant="soft">{DOMAIN_LABELS[selectedMeta.domain]}</Badge>
                  <Badge variant="outline">
                    {selectedMeta.hasSolid ? 'Optical Solid' : 'Weight Step'}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-8 text-small text-text-tertiary">
                  {selectedMeta.tags.map((tag) => (
                    <span key={tag} className="font-ui text-caption">
                      #{tag}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-8">
                  <Button size="sm" variant="solid" onClick={() => copyText('jsx', jsxSnippet)}>
                    {copiedKey === 'jsx' ? <Check size={14} /> : <Copy size={14} />}
                    {copiedKey === 'jsx' ? 'Copied JSX' : 'Copy JSX'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => copyText('svg', svgSnippet)}>
                    {copiedKey === 'svg' ? <Check size={14} /> : <Copy size={14} />}
                    {copiedKey === 'svg' ? 'Copied SVG' : 'Copy SVG'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyText('import', importSnippet)}
                  >
                    {copiedKey === 'import' ? <Check size={14} /> : <Copy size={14} />}
                    {copiedKey === 'import' ? 'Copied Import' : 'Copy Import'}
                  </Button>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      ) : null}

      <Section
        id="catalog"
        title={`Browse (${filtered.length} of ${publicIconCount})`}
        description="Search by icon name, domain, or keyword. Click any glyph to inspect Optical Solid states and copy JSX or SVG."
      >
        <div className="grid gap-12">
          <div className="flex flex-wrap items-center gap-12">
            <div className="min-w-shell-sidebar-sm flex-1">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search icons (e.g. billing, agent, webhook, shield)..."
                aria-label="Search Caustic icons"
                prefix={<Search size={16} />}
              />
            </div>

            <SegmentedControl
              value={emphasis}
              onValueChange={(v) => {
                if (isEmphasis(v)) setEmphasis(v);
              }}
              aria-label="Icon emphasis"
            >
              {EMPHASES.map((e) => (
                <SegmentedControlItem key={e} value={e}>
                  {e}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>

            <SegmentedControl value={sizeStr} onValueChange={setSizeStr} aria-label="Icon size">
              {SIZES.map((s) => (
                <SegmentedControlItem key={s} value={s}>
                  {s}px
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </div>

          <div className="flex flex-wrap gap-8" role="group" aria-label="Filter by domain">
            <Button
              size="xs"
              variant={domain === 'all' ? 'solid' : 'soft'}
              onClick={() => setDomain('all')}
            >
              All ({publicIconCount})
            </Button>
            {PUBLIC_DOMAINS.map((d) => {
              const count = PUBLIC_ICON_META.filter((m) => m.domain === d).length;
              return (
                <Button
                  key={d}
                  size="xs"
                  variant={domain === d ? 'solid' : 'soft'}
                  onClick={() => setDomain(d)}
                >
                  {DOMAIN_LABELS[d]} ({count})
                </Button>
              );
            })}
          </div>
        </div>

        <IconEmphasisProvider value={emphasis}>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(calc(var(--spacing)*108),1fr))] gap-8">
            {filtered.map((item) => {
              const active = selectedMeta?.name === item.name;
              return (
                <Button
                  key={item.name}
                  type="button"
                  variant="ghost"
                  aria-pressed={active}
                  onClick={() => setSelectedName(item.name)}
                  className={
                    active
                      ? 'h-auto w-full flex-col gap-8 bg-surface-raised px-8 py-12 text-text shadow-edge-strong hover:bg-surface-raised [&_svg]:size-auto'
                      : 'h-auto w-full flex-col gap-8 bg-surface px-8 py-12 text-text shadow-edge hover:bg-fill-hover [&_svg]:size-auto'
                  }
                >
                  <IconByName name={item.name} size={size} />
                  <span className="max-w-full truncate font-ui text-caption text-text-secondary">
                    {item.name}
                  </span>
                </Button>
              );
            })}
          </div>
        </IconEmphasisProvider>

        {filtered.length === 0 ? (
          <p className="m-0 py-24 text-center font-ui text-body text-text-tertiary">
            No icons match “{query}”.
          </p>
        ) : null}
      </Section>
    </Page>
  );
}
