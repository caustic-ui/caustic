import {
  Fragment,
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type JSX,
  type ReactNode,
} from 'react';
import tokens from '@caustic-ui/tokens/tokens';
import contrast from '@caustic-ui/tokens/contrast';
import grammar from '../../../../packages/catalog/generated/bundles/grammar.json';
import {
  Bell,
  Check,
  FileText,
  Folder,
  Layers,
  Moon,
  Play,
  RotateCw,
  Search,
  SlidersHorizontal,
  Sun,
  TriangleAlert,
  X,
} from '@caustic-ui/icons';
import {
  Badge,
  Button,
  Chip as CausticChip,
  Input,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectOption,
  SettingsList,
  SettingsRow,
  Table,
  Tabs,
  TabsList,
  TabsTrigger,
  type TableColumn,
  type TableRow,
} from '@caustic-ui/react';
import { CATEGORY_KINDS, DrawnCheck, Info, KindGlyph } from '@caustic-ui/react/icons';
import { DotOrb, ProgressOrb } from '@caustic-ui/react/orbs';
import { componentGroups, foundationPages } from '../data.ts';
import { hrefFor } from '../router.ts';
import { isTheme, useSettings } from '../settings.tsx';
import {
  Bullets,
  Chip,
  GovernanceSpec,
  Mono,
  Page,
  PageHeader,
  Section,
  SpecActions,
} from '../ui.tsx';

const T = tokens;
const G = grammar.domains;

interface PageWidthEntry {
  readonly token: string;
  readonly rem: string;
  readonly px: string;
  readonly useCase: string;
}

interface ShellDimensionEntry {
  readonly token: string;
  readonly cssVar: string;
  readonly px: number;
  readonly role: string;
}

interface PagePolicyRule {
  readonly id: string;
  readonly title: string;
  readonly rule: string;
}

interface PagePoliciesData {
  readonly title: string;
  readonly summary: string;
  readonly pageWidths: readonly PageWidthEntry[];
  readonly shellDimensions: readonly ShellDimensionEntry[];
  readonly policies: readonly PagePolicyRule[];
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

// The grammar names page widths and shell sizes; their default values come from the token build.
const pageWidthEntry = (v: unknown): PageWidthEntry | null => {
  if (!isObj(v) || typeof v.token !== 'string' || typeof v.useCase !== 'string') return null;
  const rem = T.pageWidth[v.token.replace(/^page-/, '')];
  if (rem === undefined) return { token: v.token, rem: '100%', px: '100%', useCase: v.useCase };
  return { token: v.token, rem, px: `${Number.parseFloat(rem) * 16}px`, useCase: v.useCase };
};

const shellDimensionEntry = (v: unknown): ShellDimensionEntry | null => {
  if (!isObj(v) || typeof v.token !== 'string' || typeof v.cssVar !== 'string') return null;
  if (typeof v.role !== 'string') return null;
  const px = T.shell[v.token.replace(/^shell-/, '')];
  return px === undefined ? null : { token: v.token, cssVar: v.cssVar, px, role: v.role };
};

/** All items, or null when any is missing. */
const present = <Item,>(items: readonly (Item | null)[]): Item[] | null => {
  const kept = items.filter((i): i is Item => i !== null);
  return kept.length === items.length ? kept : null;
};

const isPagePolicyRule = (v: unknown): v is PagePolicyRule =>
  isObj(v) && typeof v.id === 'string' && typeof v.title === 'string' && typeof v.rule === 'string';

const pagePoliciesData = (v: unknown): PagePoliciesData | null => {
  if (!isObj(v) || typeof v.title !== 'string' || typeof v.summary !== 'string') return null;
  if (!Array.isArray(v.pageWidths) || !Array.isArray(v.shellDimensions)) return null;
  if (!Array.isArray(v.policies) || !v.policies.every(isPagePolicyRule)) return null;
  const pageWidths = present(v.pageWidths.map(pageWidthEntry));
  const shellDimensions = present(v.shellDimensions.map(shellDimensionEntry));
  if (pageWidths === null || shellDimensions === null) return null;
  return { title: v.title, summary: v.summary, pageWidths, shellDimensions, policies: v.policies };
};

const FALLBACK_PAGE_POLICIES: PagePoliciesData = {
  title: 'Page Layouts & Shells (PL1-PL9)',
  summary:
    'App shells, purpose-built page layouts, and core structural primitives share semantic page-width tokens, fixed shell chrome dimensions, predictable responsive collapse breakpoints, and single-scroll-owner panes.',
  pageWidths: [
    {
      token: 'page-narrow',
      rem: '52rem',
      px: '832px',
      useCase: 'Focused reading, status pages, settings forms, single-step wizards, feeds',
    },
    {
      token: 'page-md',
      rem: '64rem',
      px: '1024px',
      useCase: 'Checkout flows, resource details, split wizards, standard editorial pages',
    },
    {
      token: 'page-lg',
      rem: '72rem',
      px: '1152px',
      useCase: 'Pricing comparison grids, documentation pages with outline rail, catalogs',
    },
    {
      token: 'page-xl',
      rem: '80rem',
      px: '1280px',
      useCase: 'Executive dashboards, telemetry consoles, wide collections, galleries',
    },
    {
      token: 'full',
      rem: '100%',
      px: '100%',
      useCase:
        'Full-viewport shells, Kanban boards, calendars, diff studios, full-bleed workspaces',
    },
  ],
  shellDimensions: [
    {
      token: 'shell-header-h',
      cssVar: '--cs-shell-header-h',
      px: 48,
      role: 'Sticky top chrome header and AppShellSidebarHeader baseline height',
    },
    {
      token: 'shell-rail',
      cssVar: '--cs-shell-rail',
      px: 60,
      role: 'Optional far-left icon and workspace switcher rail via AppShellRail',
    },
    {
      token: 'shell-sidebar-sm',
      cssVar: '--cs-shell-sidebar-sm',
      px: 220,
      role: 'Compact AppShellSidebar width and secondary navigation rail',
    },
    {
      token: 'shell-sidebar-md',
      cssVar: '--cs-shell-sidebar-md',
      px: 248,
      role: 'Default AppShellSidebar width and AutoGrid small item minimum width',
    },
    {
      token: 'shell-list',
      cssVar: '--cs-shell-list',
      px: 320,
      role: 'AutoGrid medium item width and master list pane width',
    },
    {
      token: 'shell-list-lg',
      cssVar: '--cs-shell-list-lg',
      px: 360,
      role: 'AutoGrid large item width and wide master list pane',
    },
    {
      token: 'shell-inspector',
      cssVar: '--cs-shell-inspector',
      px: 320,
      role: 'Trailing detail inspector panel in AppShellAside (width="inspector")',
    },
    {
      token: 'shell-toc',
      cssVar: '--cs-shell-toc',
      px: 200,
      role: 'Right-hand On this page outline rail in AppShellAside (width="toc") and SplitLayout',
    },
  ],
  policies: [
    {
      id: 'PL1',
      title: 'Page Width 4-Tier Tokens',
      rule: 'Constrain centered page canvases with PageContainer or max-w-page-narrow/md/lg/xl (52 / 64 / 72 / 80rem) instead of arbitrary width literals.',
    },
    {
      id: 'PL2',
      title: 'Shell Chrome Proportions',
      rule: 'Size chrome rails, sidebars, lists, inspectors, outline rails, and the 48px sticky header strictly through --cs-shell-* tokens (48 / 60 / 220 / 248 / 320 / 360 / 320 / 200).',
    },
    {
      id: 'PL3',
      title: 'Responsive Collapse & Gutters',
      rule: 'Step down display typography below 720px, collapse AppShell sidebars to Sheet and stack SplitLayout/ResizableSplit below 900px, stack inspector splits below 1024px, and hide AppShellAside rails below 1280px; gutters scale from 16px to 32px (product) or 48px (editorial).',
    },
    {
      id: 'PL4',
      title: 'Single Scroll Owner & Sticky Offset',
      rule: 'Give each independent column a single scroll owner (AppShellMain contained or overflow-y-auto panes) so workspaces never nest double scrollbars, and offset sticky rails by var(--cs-shell-header-h, 48px).',
    },
    {
      id: 'PL5',
      title: 'Core Structure vs. Product Composition',
      rule: 'Core @caustic-ui/react ships domain-agnostic Layout Primitives (11) and the unified AppShell. Compose domain-specific workspace shells and page templates in product code from these primitives rather than adding custom shell wrappers.',
    },
    {
      id: 'PL6',
      title: 'Grid-Track vs Page-Width Policy',
      rule: 'Custom CSS grid track templates (grid-cols-[...], grid-rows-[...]) are legitimate layout geometry, whereas outer page container widths must always use max-w-page-* tokens.',
    },
  ],
};

const LAYOUT_DIRECTORY_GROUPS = componentGroups.filter(
  (g) => g.id === 'layout-primitives' || g.id === 'app-shells',
);

function readPagePolicies(raw: unknown): PagePoliciesData {
  if (isObj(raw)) {
    const top = 'pagePolicies' in raw ? pagePoliciesData(raw.pagePolicies) : null;
    if (top !== null) return top;
    if ('domains' in raw && isObj(raw.domains) && 'pagePolicies' in raw.domains) {
      const candidate = pagePoliciesData(raw.domains.pagePolicies);
      if (candidate !== null) return candidate;
    }
  }
  return FALLBACK_PAGE_POLICIES;
}

const PAGE_POLICIES: PagePoliciesData = readPagePolicies(grammar);

const PAGE_WIDTH_BAR_PCT: Record<string, number> = {
  'page-narrow': 65,
  'page-md': 80,
  'page-lg': 90,
  'page-xl': 100,
  full: 100,
};

const grid =
  'grid grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*200)),1fr))] gap-12';
const card = 'rounded-md bg-surface p-16';

/** A color from resolved token data, drawn over a checker so alpha stays visible. */
const rgba = (c: { hex: string; alpha: number }) =>
  `color-mix(in srgb, ${c.hex} ${Math.round(c.alpha * 100)}%, transparent)`;

function Swatch({ color, className = 'h-32 w-full' }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`checker block overflow-hidden rounded-sm shadow-[inset_0_0_0_1px_var(--cs-color-swatch-edge)] ${className}`}
    >
      <span className="block size-full" style={{ background: color }} />
    </span>
  );
}

// ───────────────────────── Color primitives

/** What each hue step is for (FOUNDATION.md, Color). */
const stepRole: Record<string, string> = {
  50: 'Pale wash in the light theme',
  100: 'Face, and edge in the light theme',
  200: 'Text on dark backgrounds',
  300: 'Marks: dots, icons, charts',
  400: 'Fill that carries white text, and state marks in the light theme',
  500: 'Text on light backgrounds',
  550: 'Focus band in the light theme (neutral only)',
  600: 'Edge in the dark theme',
  650: 'Focus band in the dark theme (neutral only)',
  800: 'Wash in the dark theme',
  900: 'Ink on surfaces',
};
const stepGrid = 'grid grid-cols-[repeat(auto-fill,minmax(calc(var(--spacing)*64),1fr))] gap-8';

/** One row of swatches: the primitive steps of a gray scale or a hue, read from the token source. */
function StepRow({ name, steps }: { name: string; steps: string[] }) {
  return (
    <div className={stepGrid}>
      {steps.map((s) => (
        <div key={s} className="grid min-w-0 gap-4">
          <Swatch color={`var(--cs-${name}-${s})`} className="h-48 w-full" />
          <span className="font-ui text-caption font-medium text-text tabular-nums">{s}</span>
          <span className="truncate font-ui text-caption tabular-nums text-text-tertiary">
            {T.primitiveHex[`${name}-${s}`]}
          </span>
        </div>
      ))}
    </div>
  );
}

function ColorPage() {
  const lightSteps = Object.keys(T.grayLight);
  const darkSteps = Object.keys(T.grayDark);
  return (
    <>
      <Section
        id="gray"
        title="Neutrals"
        description="12-step monochrome ladders in OKLCH lightness for Light and Dark themes."
      >
        <div className="grid gap-24">
          <div className="grid gap-8">
            <h3 className="m-0 font-ui text-title-sm">Light neutral</h3>
            <StepRow name="gray-light" steps={lightSteps} />
          </div>
          <div className="grid gap-8">
            <h3 className="m-0 font-ui text-title-sm">Dark neutral</h3>
            <StepRow name="gray-dark" steps={darkSteps} />
          </div>
        </div>
      </Section>

      <Section
        id="hues"
        title="Hues"
        description="Shared step roles across state hues and category hues."
      >
        <div className="grid gap-24">
          {Object.entries(T.hues).map(([name, [hue, steps]]) => (
            <div key={name} className="grid gap-8">
              <div className="flex flex-wrap items-baseline gap-8">
                <h3 className="m-0 font-ui text-title-sm capitalize">{name}</h3>
                <span className="font-ui text-body text-text-tertiary">hue {hue}°</span>
              </div>
              <StepRow name={name} steps={Object.keys(steps)} />
            </div>
          ))}
        </div>
      </Section>

      <GovernanceSpec badge="Color roles" summary="Step roles and semantic token usage">
        <div className="grid gap-8">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">Step roles</h3>
          <Bullets
            items={Object.entries(stepRole).map(([step, role]) => (
              <Fragment key={step}>
                <Mono>{step}</Mono> {role}
              </Fragment>
            ))}
          />
        </div>
        <div className="grid gap-8 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">Usage rules</h3>
          <Bullets
            items={[
              <Fragment key="semantic-tokens">
                Components read semantic tokens (<Mono>bg-surface</Mono>), never primitive steps.
              </Fragment>,
              'State hues (green, yellow, coral, blue) show state only. Category hues show category only. Do not use either as decoration.',
              'Agents have no color of their own. Do not mark an agent with a hue.',
            ]}
          />
        </div>
      </GovernanceSpec>
    </>
  );
}

// ───────────────────────── Semantic colors

const COMPACT_SEMANTIC_USE: Record<string, string> = {
  bg: 'Page canvas',
  'bg-sunken': 'Recessed wells & code',
  surface: 'Cards, panels, fields',
  'surface-raised': 'Popovers, menus, toasts',
  'surface-muted': 'Quiet control fill',
  'surface-inverse': 'Primary button fill',
  scrim: 'Modal backdrop',
  text: 'Primary ink',
  'text-secondary': 'Supporting copy',
  'text-tertiary': 'Metadata & hints',
  'text-placeholder': 'Empty input hint',
  'text-disabled': 'Disabled controls',
  'text-inverse': 'Ink on inverse fill',
  'text-inverse-secondary': 'Muted ink on inverse',
  'fill-inverse': 'Hover/select on inverse',
  'track-off': 'Switch off track',
  'track-surface': 'Segmented track fill',
  'track-thumb': 'Active segment thumb',
  'border-subtle': 'Card & inner hairlines',
  border: 'Field & table rules',
  'border-strong': 'Active & focus edges',
  'fill-hover': 'Pointer hover overlay',
  'fill-pressed': 'Active press overlay',
  'fill-selected': 'Selected row overlay',
  'focus-ring': 'Keyboard focus band',
  'focus-field-border': 'Quiet edge of a focused field',
  'focus-field-halo': 'Soft halo of a focused field',
};

function compactSemanticUse(name: string, raw: string | undefined): string {
  const mapped = COMPACT_SEMANTIC_USE[name];
  if (mapped) return mapped;
  if (!raw) return '';
  return (
    raw
      .replace(/\s*Use as `[^`]+`\./g, '')
      .replace(/\s*Fixed in both themes\./g, '')
      .split(/[.;]/)[0]
      ?.trim() ?? ''
  );
}

function SemanticPage() {
  const light = T.themes.light;
  const names = Object.keys(light);
  const groups = Object.entries(T.semanticGroups)
    .map(([id, title]) => ({ id, title, list: names.filter((n) => T.semanticGroupOf[n] === id) }))
    .filter((g) => g.list.length > 0);
  const cell = (theme: 'light' | 'dark', name: string) => {
    const c = T.resolved[theme][name];
    const ref = T.themes[theme][name];
    return (
      <div className="flex min-w-0 items-center gap-12">
        <Swatch color={c ? rgba(c) : 'transparent'} className="size-28 shrink-0" />
        <div className="grid min-w-0 gap-2">
          <span className="truncate font-ui text-caption text-text-secondary">{ref}</span>
          <span className="truncate font-ui text-caption text-text-tertiary tabular-nums">
            {c ? `${c.hex}${c.alpha < 1 ? ` · ${c.alpha}` : ''}` : ''}
          </span>
        </div>
      </div>
    );
  };
  return (
    <>
      {groups.map(({ id, title, list }) => (
        <Section key={id} id={id} title={title}>
          <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
            <div className="hidden grid-cols-[minmax(12rem,1.25fr)_1fr_1fr] gap-12 px-16 py-8 font-ui text-caption text-text-tertiary min-[700px]:grid">
              <span>Token</span>
              <span>Light</span>
              <span>Dark</span>
            </div>
            <div className="overflow-hidden rounded-lg bg-surface">
              {list.map((n) => {
                const summary = compactSemanticUse(n, T.semanticUse[n]);
                return (
                  <div
                    key={n}
                    className="grid items-center gap-12 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[700px]:grid-cols-[minmax(12rem,1.25fr)_1fr_1fr]"
                  >
                    <div className="grid min-w-0 gap-2">
                      <span className="font-ui text-body font-medium text-text">{n}</span>
                      {summary ? (
                        <span className="font-ui text-small text-text-tertiary text-pretty">
                          {summary}
                        </span>
                      ) : null}
                    </div>
                    <div className="grid grid-cols-2 gap-12 min-[700px]:col-span-2">
                      {cell('light', n)}
                      {cell('dark', n)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Section>
      ))}
    </>
  );
}

// ───────────────────────── Contrast

const contrastColumns: TableColumn[] = [
  { key: 'pair', header: 'Pair' },
  { key: 'sample', header: 'Sample' },
  { key: 'min', header: 'Required', align: 'end' },
  { key: 'ratio', header: 'Ratio', align: 'end' },
  { key: 'result', header: 'Result' },
  { key: 'note', header: 'Rule' },
];
const PAGE = 15;

function ContrastPage() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [page, setPage] = useState(1);
  const all = contrast.results;
  const scoped = useMemo(
    () => all.filter((r) => r.theme === theme).map((r, i) => ({ id: `${theme}-${i}`, r })),
    [all, theme],
  );
  // The table keys rows by id only; renderCell reads each rule from resultById.
  const rows = useMemo<TableRow[]>(() => scoped.map(({ id }) => ({ id })), [scoped]);
  const resultById = useMemo(() => new Map(scoped.map(({ id, r }) => [id, r] as const)), [scoped]);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE));
  const slice = rows.slice((page - 1) * PAGE, page * PAGE);
  const res = T.resolved[theme];
  const renderCell = (row: TableRow, col: TableColumn): ReactNode => {
    const r = resultById.get(row.id);
    if (!r) return null;
    switch (col.key) {
      case 'pair':
        return (
          <span className="font-ui text-small font-medium text-text">
            {r.fg} <span className="font-normal text-text-tertiary">on</span> {r.bg}
          </span>
        );
      case 'sample': {
        const fg = res[r.fg];
        const bg = res[r.bg];
        return (
          <span
            className="inline-flex h-24 min-w-40 items-center justify-center rounded-sm px-8 font-ui text-body font-medium shadow-[inset_0_0_0_1px_var(--cs-color-swatch-edge)]"
            style={{ background: bg ? rgba(bg) : undefined, color: fg ? rgba(fg) : undefined }}
          >
            Aa
          </span>
        );
      }
      case 'min':
        return `${r.min}:1`;
      case 'ratio':
        return `${r.ratio.toFixed(2)}:1`;
      case 'result':
        return r.pass ? (
          <span className="inline-flex items-center gap-8 font-ui text-small font-medium text-success-text">
            <Check className="size-icon-small" />
            <span>Pass</span>
          </span>
        ) : r.warn ? (
          <span className="inline-flex items-center gap-8 font-ui text-small font-medium text-warning-text">
            <TriangleAlert className="size-icon-small" />
            <span>Warn</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-8 font-ui text-small font-medium text-danger-text">
            <X className="size-icon-small" />
            <span>Fail</span>
          </span>
        );
      default:
        return <span className="text-text-secondary">{r.note}</span>;
    }
  };
  return (
    <>
      <Section id="rules" title="Contrast checks">
        <Tabs
          variant="underline"
          size="sm"
          value={theme}
          onValueChange={(v) => {
            if (isTheme(v)) {
              setTheme(v);
              setPage(1);
            }
          }}
        >
          <TabsList aria-label="Theme">
            <TabsTrigger value="light">
              <Sun className="size-icon-sm" />
              <span>Light</span>
            </TabsTrigger>
            <TabsTrigger value="dark">
              <Moon className="size-icon-sm" />
              <span>Dark</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <Table
          aria-label={`Contrast rules, ${theme}`}
          columns={contrastColumns}
          rows={slice}
          renderCell={renderCell}
          page={page}
          pageCount={pageCount}
          onPageChange={setPage}
          pagerLabel="Contrast pages"
          summary={`${rows.length} rules in ${theme}`}
        />
      </Section>

      <GovernanceSpec
        badge="Build gates"
        summary="4.5:1 build failures, 3:1 warnings, and pairing rules"
      >
        <div className="grid gap-8">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">Thresholds</h3>
          <Bullets
            items={[
              'These pairs fail the build, each at 4.5:1: primary, secondary and tertiary text on the surfaces they are used on (including a selected or pressed row), the label on the primary button, the label on a status fill (including the canvas selection label), info text on the canvas ruler band, code on a diff line, initials on a category mark (avatar), and the canvas smart guide label.',
              'Every other pair is measured and reported as a warning without failing the build: status text on its wash and on surfaces, syntax colors on the code surface, text on sunken and selected rows, ink on category faces (4.5:1), and status marks, category marks and the focus ring (3:1).',
              'A new color pairing needs a rule in tokens.mjs before it ships. Components use color only through tokens.',
            ]}
          />
        </div>
      </GovernanceSpec>
    </>
  );
}

// ───────────────────────── Typography

const samples: Record<string, string> = {
  ui: 'Sphinx of black quartz, judge my vow',
  mono: '--cs-color-surface-inverse',
};

const MEASURE_SPECIMENS: Record<string, { maxClass: string; use: string; sample: string }> = {
  narrow: {
    maxClass: 'max-w-measure-narrow',
    use: 'Dialog descriptions, card descriptions, compact callouts',
    sample:
      'Confirm before rotating the workspace signing secret. Active tokens expire immediately across connected deployments.',
  },
  body: {
    maxClass: 'max-w-measure-body',
    use: 'Section descriptions, settings guidance, general UI paragraphs',
    sample:
      'Caustic uses solid opaque surfaces and ink contrast to separate hierarchy cleanly without translucent materials or decorative borders.',
  },
  prose: {
    maxClass: 'max-w-measure-prose',
    use: 'Long-form reading, agent responses, documentation prose',
    sample:
      'Every token pair in the color system is verified against OKLCH contrast thresholds in both Light and Dark themes before the package builds, keeping reading surfaces calm over long sessions.',
  },
};

const INK_TIER_CLASS: Record<string, string> = {
  text: 'text-text',
  'text-secondary': 'text-text-secondary',
  'text-tertiary': 'text-text-tertiary',
  'text-placeholder': 'text-text-placeholder',
  'text-disabled': 'text-text-disabled',
};

const PAIRING_TABLE_DATA = [
  {
    id: 'ingestion',
    name: 'Event ingestion',
    meta: 'us-east-1',
    requests: '1,482,910',
    latency: '18 ms',
  },
  {
    id: 'relay',
    name: 'Webhook relay',
    meta: 'eu-central-1',
    requests: '428,304',
    latency: '24 ms',
  },
  {
    id: 'ledger',
    name: 'Billing ledger',
    meta: 'global',
    requests: '92,140',
    latency: '31 ms',
  },
] as const;

const PAIRING_TABLE_BY_ID: ReadonlyMap<string, (typeof PAIRING_TABLE_DATA)[number]> = new Map(
  PAIRING_TABLE_DATA.map((r) => [r.id, r]),
);

const PAIRING_TABLE_COLUMNS: TableColumn[] = [
  { key: 'pipeline', header: 'Pipeline' },
  { key: 'requests', header: 'Events', align: 'end' },
  { key: 'latency', header: 'P95 latency', align: 'end' },
];

const PAIRING_TABLE_ROWS: TableRow[] = PAIRING_TABLE_DATA.map((r) => ({ id: r.id }));

function renderPairingTableCell(row: TableRow, col: TableColumn): ReactNode {
  const item = PAIRING_TABLE_BY_ID.get(row.id);
  if (!item) return null;
  switch (col.key) {
    case 'pipeline':
      return (
        <div className="grid gap-2 py-2">
          <span className="font-ui text-body font-normal text-text">{item.name}</span>
          <span className="font-ui text-small font-normal text-text-tertiary">{item.meta}</span>
        </div>
      );
    case 'requests':
      return <span className="text-text">{item.requests}</span>;
    default:
      return <span className="text-text-secondary">{item.latency}</span>;
  }
}

function PairingSpecimen({ id }: { id: string }) {
  switch (id) {
    case 'editorial-2-tone':
      return (
        <div className="grid gap-0 rounded-md bg-bg p-24">
          <span className="font-ui text-title-lg font-normal text-text text-balance">
            Real-time usage metering
          </span>
          <span className="font-ui text-title-lg font-normal text-text-secondary text-pretty">
            Built for calm billing consoles
          </span>
        </div>
      );
    case 'control-settings-row':
      return (
        <div className="grid gap-16 rounded-md bg-bg p-24">
          <div className="grid gap-4">
            <span className="font-ui text-body font-medium text-text">Webhook endpoint</span>
            <span className="font-ui text-small font-normal text-text-secondary text-pretty">
              Signed payloads are delivered over HTTPS with automatic exponential retries.
            </span>
          </div>
          <Input
            aria-label="Webhook endpoint example"
            defaultValue="https://hooks.example.com/v2/events"
          />
        </div>
      );
    case 'kpi-metric-card':
      return (
        <div className="grid gap-16 rounded-md bg-bg p-24">
          <div className="grid gap-4">
            <span className="font-ui text-small font-medium text-text-secondary">
              Monthly recurring volume
            </span>
            <span className="font-ui text-stat font-normal text-text tabular-nums">$48,920</span>
          </div>
          <div className="flex flex-wrap items-center gap-8">
            <Badge size="xs" tone="success">
              +14.2%
            </Badge>
            <span className="font-ui text-small font-normal text-text-tertiary">
              Compared to the previous 30-day cycle
            </span>
          </div>
        </div>
      );
    default:
      return (
        <div className="rounded-md bg-bg p-8">
          <Table
            aria-label="Pipeline metrics example"
            variant="ghost"
            size="sm"
            columns={PAIRING_TABLE_COLUMNS}
            rows={PAIRING_TABLE_ROWS}
            renderCell={renderPairingTableCell}
          />
        </div>
      );
  }
}

/** Size and line height of a type role in the default theme (the grammar names the role, the tokens hold the value). */
function typeSize(role: string): { sizePx: number; lineHeightPx: number } {
  const spec = T.type[role];
  return spec ? { sizePx: spec[1], lineHeightPx: spec[2] } : { sizePx: 0, lineHeightPx: 0 };
}

/** The size a large role steps down to below the responsive breakpoint, if it steps down. */
function readCompactStep(role: string): { sizePx: number; lineHeightPx: number } | undefined {
  const to = T.typeCompact[role];
  return to === undefined ? undefined : typeSize(to);
}

function TypographyPage() {
  const { TL1, TL2, TL3, TL4, TL5 } = G.typography;
  const ligatureRoles = new Set<string>(TL4.ligatureSuppression.roles);
  const scaleGroups = [
    {
      id: 'roles',
      title: 'Type scale',
      description: 'Text role utilities bundle font size, line height, weight, and tracking.',
      items: TL1.uiScale,
    },
    {
      id: 'code',
      title: 'Code scale',
      description: 'Monospace steps for code blocks, token names, and inline values.',
      items: TL1.codeScale,
    },
  ];
  return (
    <>
      <Section
        id="families"
        title="Font families"
        description="Sans-serif for UI and reading; monospace for code and tokens."
      >
        <div className={grid}>
          {(['ui', 'mono'] as const).map((k) => (
            <div key={k} className={`${card} grid gap-4`}>
              <span className="font-ui text-body font-medium">font-{k}</span>
              <span className="text-title-sm" style={{ fontFamily: `var(--cs-font-${k})` }}>
                Aa Gg 한글 123
              </span>
              <span className="truncate font-ui text-caption text-text-tertiary">
                {T.font[k]?.split(',')[0]}
              </span>
            </div>
          ))}
        </div>
        <div className={`${card} grid gap-12`}>
          <div className="flex flex-wrap items-center justify-between gap-8">
            <span className="font-ui text-body font-medium text-text">
              Zero-redistribution runtime fonts
            </span>
            <Mono>npx @caustic-ui/cli fonts [cdn|local|next|system]</Mono>
          </div>
          <p className="m-0 max-w-measure-prose font-ui text-small text-text-secondary text-pretty">
            All five packages stay 100% pure MIT with zero bundled font binaries and zero remote{' '}
            <Mono>@import</Mono> calls in CSS. Configure Geist, Geist Mono, and SUIT Variable for
            your target runtime:
          </p>
          <div className="grid gap-8 min-[760px]:grid-cols-2">
            {(
              [
                ['cdn', TL4.fontSetup.modes.cdn],
                ['next', TL4.fontSetup.modes.next],
                ['local', TL4.fontSetup.modes.local],
                ['system', TL4.fontSetup.modes.system],
              ] as const
            ).map(([mode, desc]) => (
              <div key={mode} className="grid content-start gap-4 rounded-md bg-bg p-12">
                <Mono>{mode}</Mono>
                <span className="font-ui text-small text-text-secondary text-pretty">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {scaleGroups.map((group) => (
        <Section key={group.id} id={group.id} title={group.title} description={group.description}>
          <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
            <div className="overflow-hidden rounded-lg bg-surface">
              {group.items.map((entry) => {
                const isHeading = ligatureRoles.has(entry.role);
                const compactStep = readCompactStep(entry.role);
                const size = typeSize(entry.role);
                return (
                  <div
                    key={entry.role}
                    className="grid items-center gap-12 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[900px]:grid-cols-[15rem_minmax(0,1fr)]"
                  >
                    <div className="grid gap-4">
                      <div className="flex flex-wrap items-center gap-8">
                        <Mono>text-{entry.role}</Mono>
                        {compactStep ? (
                          <Badge size="xs" variant="soft">
                            {`<${TL1.responsiveBreakpoint.value}px: ${compactStep.sizePx}/${compactStep.lineHeightPx}`}
                          </Badge>
                        ) : null}
                      </div>
                      <span className="font-ui text-caption text-text-tertiary tabular-nums">
                        {size.sizePx}/{size.lineHeightPx}, weight {entry.weight}, tracking{' '}
                        {entry.trackingEm}em
                      </span>
                    </div>
                    <div
                      className="min-w-0 break-words text-text"
                      style={{
                        font: `var(--cs-text-${entry.role}, ${entry.weight} ${size.sizePx}px/${size.lineHeightPx}px var(--cs-font-${entry.family}))`,
                        letterSpacing: `var(--cs-text-${entry.role}-tracking, ${entry.trackingEm}em)`,
                        fontVariantLigatures: isHeading ? 'none' : undefined,
                        fontFeatureSettings: isHeading ? '"liga" 0, "ss01"' : undefined,
                      }}
                    >
                      {samples[entry.family] ?? samples.ui}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Section>
      ))}

      <Section
        id="ink-weights"
        title="Weights & ink tiers"
        description={`Regular (${TL2.weights.regular.value}) and Medium (${TL2.weights.medium.value}) for headings, labels and copy, one emphasis weight (${T.weight.emphasis}) for words inside body text, and ${TL2.inkHierarchy.length} semantic ink tiers.`}
      >
        <div className="grid gap-16">
          <div className="grid gap-12 min-[760px]:grid-cols-2">
            <div className={`${card} grid content-start gap-8`}>
              <div className="flex items-center justify-between gap-8">
                <span className="font-ui text-body font-medium text-text">
                  Regular ({TL2.weights.regular.value})
                </span>
                <Mono>{TL2.weights.regular.utility}</Mono>
              </div>
              <span className="font-ui text-title font-normal text-text-secondary">
                Hierarchy through contrast and scale
              </span>
            </div>
            <div className={`${card} grid content-start gap-8`}>
              <div className="flex items-center justify-between gap-8">
                <span className="font-ui text-body font-medium text-text">
                  Medium ({TL2.weights.medium.value})
                </span>
                <Mono>{TL2.weights.medium.utility}</Mono>
              </div>
              <span className="font-ui text-title font-medium text-text">
                Controls, titles, and compact labels
              </span>
            </div>
            <div className={`${card} grid content-start gap-8 min-[760px]:col-span-2`}>
              <div className="flex items-center justify-between gap-8">
                <span className="font-ui text-body font-medium text-text">
                  Emphasis ({T.weight.emphasis})
                </span>
                <Mono>{TL2.weights.emphasis.utility}</Mono>
              </div>
              <p className="m-0 max-w-measure-prose font-ui text-prose text-pretty text-text-secondary">
                A word inside body text takes{' '}
                <strong className="font-emphasis text-text">more weight and primary ink</strong>, so
                it reads as emphasis in Latin and in Hangul.
              </p>
            </div>
          </div>

          <div className={`${card} grid gap-16`}>
            <div className="grid gap-8">
              {TL2.inkHierarchy.map((ink) => (
                <div
                  key={ink.token}
                  className="grid items-baseline gap-8 border-b border-border-subtle pb-8 last:border-b-0 last:pb-0 min-[760px]:grid-cols-[12rem_minmax(0,1fr)]"
                >
                  <div className="flex items-center gap-8">
                    <span className="font-ui text-caption text-text-tertiary tabular-nums">
                      0{ink.tier}
                    </span>
                    <Mono>{ink.token}</Mono>
                  </div>
                  <div className="grid gap-2">
                    <span
                      className={`font-ui text-body ${INK_TIER_CLASS[ink.token] ?? 'text-text'}`}
                    >
                      Monochrome hierarchy in tier {ink.tier} ({ink.token})
                    </span>
                    <span className="font-ui text-small text-text-tertiary text-pretty">
                      {ink.role}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid gap-8 rounded-md bg-bg p-16">
              <span className="font-ui text-caption font-medium text-text-secondary">
                Placeholder ink
              </span>
              <div className="max-w-measure-narrow">
                <Input
                  aria-label="Placeholder ink example"
                  placeholder="Search workspace tokens or components..."
                />
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="measure"
        title="Line length & wrapping"
        description="Semantic line-length caps paired with balanced headings and pretty prose wrapping."
      >
        <div className="grid gap-12">
          {Object.entries(TL4.measureTokens).map(([tierKey, width]) => {
            const spec = MEASURE_SPECIMENS[tierKey];
            if (!spec) return null;
            return (
              <div key={tierKey} className={`${card} grid gap-12`}>
                <div className="flex flex-wrap items-center justify-between gap-8">
                  <div className="flex flex-wrap items-center gap-8">
                    <span className="font-ui text-body font-medium text-text">
                      measure-{tierKey}
                    </span>
                    <Badge variant="soft">{width}</Badge>
                  </div>
                  <span className="font-ui text-small text-text-tertiary">{spec.use}</span>
                </div>
                <div className="rounded-md bg-bg-sunken p-8">
                  {/* caustic-disable-next-line enclosure-depth: a drawing of a line length, not a box around content */}
                  <div
                    className={`${spec.maxClass} w-full rounded-sm border border-dashed border-border-strong bg-bg px-16 py-12`}
                  >
                    <p className="m-0 font-ui text-body text-text-secondary text-pretty">
                      {spec.sample}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid gap-12 min-[760px]:grid-cols-2">
          <div className={`${card} grid content-start gap-12`}>
            <div className="flex items-center justify-between gap-8">
              <span className="font-ui text-body font-medium text-text">text-balance</span>
              <Badge variant="soft">title-sm to display-lg</Badge>
            </div>
            <div className="grid gap-8 rounded-sm bg-bg-sunken p-16">
              <p className="m-0 max-w-measure-narrow font-ui text-title font-normal text-text text-balance">
                Calm, neutral interfaces built for focused product work
              </p>
              <p
                lang="ko"
                className="m-0 max-w-measure-narrow font-ui text-title-sm font-medium text-text-secondary text-balance"
              >
                한글 제목에서도 어절 단위 균형을 유지합니다
              </p>
            </div>
          </div>
          <div className={`${card} grid content-start gap-12`}>
            <div className="flex items-center justify-between gap-8">
              <span className="font-ui text-body font-medium text-text">text-pretty</span>
              <Badge variant="soft">prose, descriptions, messages</Badge>
            </div>
            <div className="rounded-sm bg-bg-sunken p-16">
              <p className="m-0 max-w-measure-narrow font-ui text-body text-text-secondary text-pretty">
                Descriptions, dialog copy, and agent responses use pretty wrapping so the final line
                never leaves an isolated trailing word hanging at the edge of the column.
              </p>
            </div>
          </div>
        </div>

        <div className={`${card} grid gap-12`}>
          <div className="flex flex-wrap items-center justify-between gap-8">
            <span className="font-ui text-body font-medium text-text">
              {TL4.kickerTracking.token}
            </span>
            <span className="font-ui text-caption text-text-tertiary tabular-nums">
              Latin {TL4.kickerTracking.latinEm}em / Korean {TL4.kickerTracking.koreanEm}em
            </span>
          </div>
          <div className="grid gap-12 rounded-sm bg-bg-sunken p-16 min-[760px]:grid-cols-2">
            <div className="grid gap-4">
              <span className="font-ui text-caption font-medium tracking-kicker uppercase text-text-secondary">
                Eyebrow label
              </span>
              <span className="font-ui text-small text-text-tertiary">
                English uppercase kickers use +{TL4.kickerTracking.latinEm}em tracking.
              </span>
            </div>
            <div lang="ko" className="grid gap-4">
              <span className="font-ui text-caption font-medium tracking-kicker text-text-secondary">
                디자인 문법 시스템
              </span>
              <span className="font-ui text-small text-text-tertiary">
                한국어 키커는 0em 자간과 word-break: keep-all을 유지합니다.
              </span>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="pairings"
        title="Pairings"
        description="Canonical lockups for headings, settings rows, KPI metrics, and tables."
      >
        <div className="grid gap-16">
          {TL3.pairings.map((pairing) => (
            <div key={pairing.code} className={`${card} grid gap-12`}>
              <h3 className="m-0 font-ui text-title-sm font-medium text-text text-balance">
                {pairing.name}
              </h3>
              <PairingSpecimen id={pairing.id} />
            </div>
          ))}
        </div>
      </Section>

      <GovernanceSpec badge="TL1–TL5" summary="Typographic governance and pairing spec">
        <div className="grid gap-8">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">
            TL1 Scale &amp; Ligature Rules
          </h3>
          <Bullets
            items={[
              `Minimum functional type size is ${TL1.minFloor.value}px (caption 12/16). ${TL1.responsiveRule}`,
              `Roles at or above ${TL4.ligatureSuppression.fromToken} (${TL4.ligatureSuppression.roles.join(', ')}) suppress standard ligatures (${TL4.ligatureSuppression.cssRule}).`,
              TL4.monospaceRule,
            ]}
          />
        </div>

        <div className="grid gap-12 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">TL2 {TL2.title}</h3>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">
            {TL2.slotSpecificityRule}
          </p>
          <div className="flex flex-wrap items-center gap-8">
            <span className="font-ui text-small font-medium text-text">Banned weights:</span>
            {TL2.weights.banned.map((w) => (
              <Badge key={w} size="sm" tone="danger" variant="soft">
                {w}
              </Badge>
            ))}
          </div>
          <Bullets
            items={[
              `Headings, labels and buttons use ${TL2.weights.regular.value} (${TL2.weights.regular.utility}) and ${TL2.weights.medium.value} (${TL2.weights.medium.utility}). ${TL2.weights.emphasis.utility}: ${TL2.weights.emphasis.uses}`,
            ]}
          />
        </div>

        <div className="grid gap-12 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">TL3 {TL3.title}</h3>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">{TL3.rule}</p>
          <div className="grid gap-12">
            {TL3.pairings.map((pairing) => {
              const tertiarySlot = 'tertiarySlot' in pairing ? pairing.tertiarySlot : undefined;
              return (
                <div
                  key={pairing.code}
                  className="grid gap-8 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-8">
                    <span className="font-ui text-small font-medium text-text">
                      {pairing.code} · {pairing.name}
                    </span>
                    <Mono>{pairing.gapRule}</Mono>
                  </div>
                  <div className="grid gap-4 min-[760px]:grid-cols-[8rem_minmax(0,1fr)]">
                    <span className="font-ui text-caption text-text-secondary">Primary slot</span>
                    <span className="font-ui text-caption text-text">{pairing.primarySlot}</span>
                  </div>
                  <div className="grid gap-4 min-[760px]:grid-cols-[8rem_minmax(0,1fr)]">
                    <span className="font-ui text-caption text-text-secondary">Secondary slot</span>
                    <span className="font-ui text-caption text-text-secondary">
                      {pairing.secondarySlot}
                    </span>
                  </div>
                  {tertiarySlot ? (
                    <div className="grid gap-4 min-[760px]:grid-cols-[8rem_minmax(0,1fr)]">
                      <span className="font-ui text-caption text-text-secondary">
                        Supporting slot
                      </span>
                      <span className="font-ui text-caption text-text-tertiary">
                        {tertiarySlot}
                      </span>
                    </div>
                  ) : null}
                  <p className="m-0 font-ui text-small text-text-tertiary text-pretty">
                    {pairing.notes}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-8 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">
            TL4 Wrapping, Numerals &amp; Script Rules
          </h3>
          <Bullets
            items={[TL4.headingWrap, TL4.descriptionWrap, TL4.tabularNumeralsRule, TL4.hangulRule]}
          />
        </div>

        <div className="grid gap-8 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">TL5 {TL5.title}</h3>
          <Bullets
            items={[
              `${TL5.paragraphRule} The gap is at least ${TL5.paragraphGapRatio} times the line height minus the font size.`,
              TL5.emphasisRule,
              TL5.headingRule,
              TL5.voiceRule,
              TL5.nestingRule,
            ]}
          />
        </div>
      </GovernanceSpec>
    </>
  );
}

// ───────────────────────── Space, radius, sizes

const ESCALATION_COPY: Record<string, { label: string; cue: string }> = {
  space: {
    label: '1. Space first',
    cue: 'Start with open rhythm on bg-bg (gap-sections / gap-page-sections) whenever proximity alone makes grouping clear.',
  },
  surface: {
    label: '2. Surface contrast',
    cue: 'Lift peer groups onto opaque bg-surface sheets (M2 / M3) with no default outline border.',
  },
  hairline: {
    label: '3. 1px Hairline',
    cue: 'Reach for a 1px border-border-subtle rule only when equal bands or same-luminance sheets require a seam.',
  },
};

const SURFACE_PAD_UTILITY: Record<string, string> = {
  'card-sm': 'p-card-sm',
  card: 'p-card',
  panel: 'p-panel',
  section: 'py-section',
  'section-lg': 'py-section-lg',
  page: 'px-page',
  'pad-control-x': 'px-pad-control-x',
  'pad-control-y': 'py-pad-control-y',
};

const SURFACE_PAD_ROLE: Record<string, string> = {
  'card-sm': 'Dense cards & rows',
  card: 'Standard card inset',
  panel: 'Inspector & drawer panel',
  section: 'Vertical band padding',
  'section-lg': 'Editorial section band',
  page: 'Horizontal page gutter',
  'pad-control-x': 'Control horizontal inset',
  'pad-control-y': 'Control vertical inset',
};

const BL2_MODE_COLUMNS: TableColumn[] = [
  { key: 'mode', header: 'Mode' },
  { key: 'surfaces', header: 'Surfaces' },
  { key: 'outerBezel', header: 'Outer Bezel' },
  { key: 'gap', header: 'Gap' },
  { key: 'innerPad', header: 'Inner Pad' },
  { key: 'concentric', header: 'Concentric' },
];

const BL2_MODE_BY_ID = new Map(G.boundary.BL2.modes.map((m) => [m.code, m] as const));
const BL2_MODE_ROWS: TableRow[] = G.boundary.BL2.modes.map((m) => ({ id: m.code }));

function renderBl2ModeCell(row: TableRow, col: TableColumn): ReactNode {
  const mode = BL2_MODE_BY_ID.get(row.id);
  if (!mode) return null;
  switch (col.key) {
    case 'mode':
      return (
        <div className="flex items-center gap-8 whitespace-nowrap">
          <Badge size="xs" variant="soft">
            {mode.code}
          </Badge>
          <span className="font-ui text-body font-medium text-text">{mode.name}</span>
        </div>
      );
    case 'surfaces':
      return <span className="font-ui text-small text-text-secondary">{mode.surfaces}</span>;
    case 'outerBezel':
      return (
        <span className="whitespace-nowrap font-ui text-caption text-text tabular-nums">
          {insetLabel(mode.outerBezel)}
        </span>
      );
    case 'gap':
      return (
        <span className="font-ui text-caption text-text">
          {Object.entries(mode.gap)
            .map(([use, role]) => `gap-${role} (${use})`)
            .join(' / ')}
        </span>
      );
    case 'innerPad':
      return (
        <span className="whitespace-nowrap font-ui text-caption text-text tabular-nums">
          {insetLabel(mode.innerPad)}
        </span>
      );
    default:
      return <span className="font-ui text-small text-text-tertiary">{mode.concentricRule}</span>;
  }
}

/** Pixels of a space role in one density (0 for none), read from the token build. */
function rolePx(role: string, density: 'compact' | 'default' | 'spacious' = 'default'): number {
  return T.spaceRoleScale[role]?.[density] ?? 0;
}

/** "24px (p-card)" for an inset role, "none" when there is none. */
function insetLabel(role: string | null): string {
  return role === null || role === 'none' ? 'none' : `${rolePx(role)}px (p-${role})`;
}

/** "gap-cards · p-card" for a surface mode: its bezel, its first gap and its inner padding, as BL2 names them. */
function modeSpaceLabel(id: string): string {
  const mode = G.boundary.BL2.modes.find((m) => m.id === id);
  if (!mode) return '';
  const [gap] = Object.values(mode.gap);
  // Inside a tray the bezel and the gap between tiles are the pair to compare; elsewhere the gap and the inner padding.
  const inset = mode.outerBezel ?? mode.innerPad;
  return [gap ? `gap-${gap}` : null, inset === null ? null : `p-${inset}`]
    .filter((part) => part !== null)
    .join(' · ');
}

const SPACE_ROLE_COLUMNS: TableColumn[] = [
  { key: 'utility', header: 'Utility' },
  { key: 'use', header: 'Between or inside' },
  { key: 'compact', header: 'Compact' },
  { key: 'default', header: 'Default' },
  { key: 'spacious', header: 'Spacious' },
];

const SPACE_ROLE_ROWS: TableRow[] = [
  ...new Set([...G.spatial.SL4.insetRoles, ...G.spatial.SL4.gapRoles]),
].map((role) => ({ id: role }));

const SPACE_ROLE_USE = new Map(G.spatial.SL3.matrix.map((r) => [r.role, r.relationship] as const));

/** "small buttons" for buttons-sm: the words of a role that has no row of its own in SL3. */
const roleWords = (role: string): string =>
  (role.endsWith('-sm') ? `small ${role.slice(0, -3)}` : role).replaceAll('-', ' ');

function renderSpaceRoleCell(row: TableRow, col: TableColumn): ReactNode {
  const spec = T.spaceRoleScale[row.id];
  if (!spec) return null;
  if (col.key === 'utility') {
    const names = { inset: ['p'], gap: ['gap'], both: ['gap', 'p'] }[spec.kind];
    return (
      <span className="whitespace-nowrap font-ui text-caption font-medium text-text">
        {names.map((prefix) => `${prefix}-${row.id}`).join(' / ')}
      </span>
    );
  }
  if (col.key === 'use')
    return (
      <span className="font-ui text-small text-text-secondary text-pretty">
        {SPACE_ROLE_USE.get(row.id) ??
          `${spec.kind === 'inset' ? 'Inside' : 'Between'}: ${roleWords(row.id)}`}
      </span>
    );
  const density = col.key === 'compact' || col.key === 'spacious' ? col.key : 'default';
  return (
    <span className="whitespace-nowrap font-ui text-caption text-text-secondary tabular-nums">
      {spec.y ? `${spec[density]} × ${spec.y[density]}px` : `${spec[density]}px`}
    </span>
  );
}

const SL3_MATRIX_COLUMNS: TableColumn[] = [
  { key: 'relationship', header: 'Relationship' },
  { key: 'tier', header: 'Tier' },
  { key: 'role', header: 'Role' },
  { key: 'productDefault', header: 'Default' },
  { key: 'spacious', header: 'Spacious' },
  { key: 'compact', header: 'Compact' },
];

const SL3_MATRIX_BY_ID = new Map(G.spatial.SL3.matrix.map((r) => [r.id, r] as const));
const SL3_MATRIX_ROWS: TableRow[] = G.spatial.SL3.matrix.map((r) => ({ id: r.id }));

function renderSl3MatrixCell(row: TableRow, col: TableColumn): ReactNode {
  const item = SL3_MATRIX_BY_ID.get(row.id);
  if (!item) return null;
  switch (col.key) {
    case 'relationship':
      return <span className="font-ui text-body text-text">{item.relationship}</span>;
    case 'tier':
      return (
        <span className="whitespace-nowrap font-ui text-caption text-text-secondary">
          {item.tier}
        </span>
      );
    case 'role':
      return (
        <span className="whitespace-nowrap font-ui text-caption font-medium text-text">
          {item.role}
        </span>
      );
    case 'productDefault':
      return (
        <span className="whitespace-nowrap font-ui text-caption text-text tabular-nums">
          {rolePx(item.role)}px
        </span>
      );
    case 'spacious':
      return (
        <span className="whitespace-nowrap font-ui text-caption text-text-secondary tabular-nums">
          {rolePx(item.role, 'spacious')}px
        </span>
      );
    default:
      return (
        <span className="whitespace-nowrap font-ui text-caption text-text-tertiary tabular-nums">
          {rolePx(item.role, 'compact')}px
        </span>
      );
  }
}

const PAGE_WIDTH_COLUMNS: TableColumn[] = [
  { key: 'token', header: 'Token' },
  { key: 'width', header: 'Width' },
  { key: 'proportion', header: 'Proportion' },
  { key: 'useCase', header: 'Primary use' },
];

const PAGE_WIDTH_BY_ID = new Map(PAGE_POLICIES.pageWidths.map((t) => [t.token, t] as const));
const PAGE_WIDTH_ROWS: TableRow[] = PAGE_POLICIES.pageWidths.map((t) => ({ id: t.token }));

function renderPageWidthCell(row: TableRow, col: TableColumn): ReactNode {
  const tier = PAGE_WIDTH_BY_ID.get(row.id);
  if (!tier) return null;
  switch (col.key) {
    case 'token':
      return <Mono>{tier.token === 'full' ? 'max-w-none' : `max-w-${tier.token}`}</Mono>;
    case 'width':
      return (
        <span className="whitespace-nowrap font-ui text-caption text-text tabular-nums">
          {tier.rem === tier.px ? tier.rem : `${tier.rem} (${tier.px})`}
        </span>
      );
    case 'proportion':
      return (
        <div className="w-120">
          <span
            aria-hidden
            className="block h-8 rounded-full bg-border-strong"
            style={{ width: `${PAGE_WIDTH_BAR_PCT[tier.token] ?? 80}%` }}
          />
        </div>
      );
    default:
      return (
        <span className="font-ui text-small text-text-secondary text-pretty">{tier.useCase}</span>
      );
  }
}

/** The size steps the grammar names (gap-xs … gap-5xl) with their default px, plus none. */
const GAP_ALIASES: [string, number][] = [
  ['none', 0],
  ...G.spatial.SL4.steps.map((step): [string, number] => [
    step.replace(/^gap-/, ''),
    T.spaceSemantic[step] ?? 0,
  ]),
];

/** Surface paddings (p-card …) first, then the control paddings. */
const SURFACE_PADDINGS: [string, number][] = Object.entries(T.spaceSemantic)
  .filter(([k]) => k.startsWith('pad-'))
  .map(([k, px]): [string, number] => [k.startsWith('pad-control-') ? k : k.slice(4), px])
  .toSorted(
    (a, b) => Number(a[0].startsWith('pad-control-')) - Number(b[0].startsWith('pad-control-')),
  );

/** "16 / 24 / 24px" (compact, default, spacious) for a padding that is a role, its one size otherwise. */
function surfacePadLabel(name: string, px: number): string {
  const role = T.spaceRoleScale[name];
  return role ? `${role.compact} / ${role.default} / ${role.spacious}px` : `${px}px`;
}

function SpacePage() {
  const { BL1, BL2, BL3 } = G.boundary;
  const { SL1, SL2, SL3, SL4 } = G.spatial;
  const { moodInvariants, archetypes, antiPatterns } = G.composition;
  const entries = Object.entries(T.space).toSorted((a, b) => a[1] - b[1]);
  const [selectedWidth, setSelectedWidth] = useState(
    PAGE_POLICIES.pageWidths[0]?.token ?? 'page-narrow',
  );
  const activeTier = PAGE_WIDTH_BY_ID.get(selectedWidth);

  return (
    <>
      <Section
        id="scale"
        title="Spacing scale"
        description={`${GAP_ALIASES.length} size steps from ${GAP_ALIASES[0]?.[1] ?? 0}px to ${GAP_ALIASES.at(-1)?.[1] ?? 0}px, plus numeric micro-steps for component internals. Layout names a space by its role (below), not by its size.`}
      >
        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="overflow-hidden rounded-lg bg-surface">
            {GAP_ALIASES.map(([alias, px]) => (
              <div
                key={alias}
                className="grid items-center gap-12 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[760px]:grid-cols-[12rem_4.5rem_minmax(0,1fr)]"
              >
                <span className="whitespace-nowrap font-ui text-caption font-medium text-text">
                  gap-{alias} / p-{px}
                </span>
                <span className="font-ui text-caption text-text-tertiary tabular-nums">{px}px</span>
                <span
                  aria-hidden
                  className="h-10 max-w-full rounded-xs bg-border-strong"
                  style={{ width: Math.max(px, 2) }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-8">
          <span className="font-ui text-small font-medium text-text-secondary">
            Full pixel allowlist
          </span>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,8.5rem),1fr))] gap-8">
            {entries.map(([k, px]) => (
              <div
                key={k}
                className="flex items-baseline justify-between gap-8 rounded-sm bg-surface px-12 py-8 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]"
              >
                <Mono>p-{k}</Mono>
                <span className="font-ui text-caption text-text-tertiary tabular-nums">{px}px</span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section
        id="roles"
        title="Space roles"
        description={`${SPACE_ROLE_ROWS.length} names for layout spacing, each by what it separates. Density picks the size: set data-density on the root element to compact or spacious.`}
      >
        <Table
          aria-label="Space roles"
          columns={SPACE_ROLE_COLUMNS}
          rows={SPACE_ROLE_ROWS}
          renderCell={renderSpaceRoleCell}
        />
      </Section>

      <Section
        id="surface-padding"
        title="Surface & inset padding"
        description="Separate groups with open space first, then opaque surface sheets or 1px hairlines. Three sizes are compact, default and spacious density."
      >
        <div className="grid gap-16 min-[900px]:grid-cols-3">
          <div className={`${card} grid content-between gap-12`}>
            <div className="grid justify-items-start gap-8">
              <span className="font-ui text-body font-medium text-text">Unframed</span>
              <Badge size="xs" variant="soft" className="tabular-nums">
                {modeSpaceLabel('unframed')}
              </Badge>
            </div>
            <div className="grid gap-12 rounded-md border border-dashed border-border bg-bg p-16">
              <div className="h-20 w-3/4 rounded-xs bg-surface-muted" />
              <div className="border-t border-border-subtle pt-12">
                <div className="h-20 w-2/3 rounded-xs bg-surface-muted" />
              </div>
            </div>
            <span className="font-ui text-small text-text-tertiary">
              Open canvas spacing and 1px hairlines
            </span>
          </div>

          <div className={`${card} grid content-between gap-12`}>
            <div className="grid justify-items-start gap-8">
              <span className="font-ui text-body font-medium text-text">Standalone matte</span>
              <Badge size="xs" variant="soft" className="tabular-nums">
                {modeSpaceLabel('standalone-matte')}
              </Badge>
            </div>
            <div className="grid gap-12 rounded-md bg-bg-sunken p-12">
              <div className="h-28 rounded-sm bg-surface px-12 py-8 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]">
                <div className="h-12 w-1/2 rounded-xs bg-surface-muted" />
              </div>
              <div className="h-28 rounded-sm bg-surface px-12 py-8 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]">
                <div className="h-12 w-2/3 rounded-xs bg-surface-muted" />
              </div>
            </div>
            <span className="font-ui text-small text-text-tertiary">
              Opaque bg-surface cards separated by grid gap
            </span>
          </div>

          <div className={`${card} grid content-between gap-12`}>
            <div className="grid justify-items-start gap-8">
              <span className="font-ui text-body font-medium text-text">Framed bento</span>
              <Badge size="xs" variant="soft" className="tabular-nums">
                {modeSpaceLabel('framed-bento-shell')}
              </Badge>
            </div>
            <div className="rounded-lg border border-border-subtle bg-bg-sunken p-4">
              <div className="grid grid-cols-2 gap-4">
                {/* caustic-disable-next-line enclosure-depth: a drawing of the framed tray, not a box around content */}
                <div className="grid h-64 content-between rounded-md bg-surface p-12">
                  <div className="h-8 w-1/2 rounded-xs bg-surface-muted" />
                  <div className="h-16 w-3/4 rounded-xs bg-fill-selected" />
                </div>
                {/* caustic-disable-next-line enclosure-depth: a drawing of the framed tray, not a box around content */}
                <div className="grid h-64 content-between rounded-md bg-surface p-12">
                  <div className="h-8 w-2/3 rounded-xs bg-surface-muted" />
                  <div className="h-16 w-1/2 rounded-xs bg-fill-selected" />
                </div>
              </div>
            </div>
            <span className="font-ui text-small text-text-tertiary">
              {rolePx('tray')}px sunken shell framing concentric inner tiles
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="overflow-hidden rounded-lg bg-surface">
            {SURFACE_PADDINGS.map(([name, px]) => (
              <div
                key={name}
                className="grid items-center gap-12 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[760px]:grid-cols-[12rem_7rem_8rem_minmax(0,1fr)]"
              >
                <span className="whitespace-nowrap font-ui text-caption font-medium text-text">
                  {SURFACE_PAD_UTILITY[name] ?? name}
                </span>
                <span className="whitespace-nowrap font-ui text-caption text-text-tertiary tabular-nums">
                  {surfacePadLabel(name, px)}
                </span>
                <span
                  aria-hidden
                  className="block h-8 rounded-full bg-border-strong"
                  style={{ width: Math.max(8, Math.round((px / 64) * 112)) }}
                />
                <span className="font-ui text-small text-text-secondary">
                  {SURFACE_PAD_ROLE[name] ?? name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-16 min-[760px]:grid-cols-2">
          {Object.entries(T.inset).map(([k, [x, y]]) => (
            <div key={k} className={`${card} grid gap-12`}>
              <div className="flex items-center justify-between gap-8">
                <span className="font-ui text-body font-medium text-text">inset-{k}</span>
                <span className="font-ui text-caption text-text-tertiary tabular-nums">
                  {x}px × {y}px
                </span>
              </div>
              <div
                className="rounded-md border border-dashed border-border-strong bg-bg-sunken"
                style={{ padding: `${y}px ${x}px` }}
              >
                {/* caustic-disable-next-line enclosure-depth: a drawing of an inset, not a box around content */}
                <div className="flex h-36 items-center justify-center rounded-sm bg-surface px-12 font-ui text-small text-text-secondary shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]">
                  Inner content ({x}px padding)
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="page-widths"
        title="Page widths & shell chrome"
        description="Semantic max-width tiers for centered pages and full-viewport workspaces."
      >
        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="flex flex-wrap items-center justify-between gap-12 px-16 py-8">
            <SegmentedControl
              aria-label="Preview page width tier"
              size="xs"
              value={selectedWidth}
              onValueChange={setSelectedWidth}
            >
              {PAGE_POLICIES.pageWidths.map((tier) => (
                <SegmentedControlItem key={tier.token} value={tier.token}>
                  {tier.token}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
            {activeTier ? (
              <span className="font-ui text-caption text-text-secondary tabular-nums">
                {activeTier.rem === activeTier.px
                  ? activeTier.rem
                  : `${activeTier.rem} · ${activeTier.px}`}
              </span>
            ) : null}
          </div>
          <div className="overflow-hidden rounded-lg bg-bg p-16">
            <div className="rounded-md bg-bg-sunken p-12">
              {/* caustic-disable-next-line enclosure-depth: a drawing of a page width, not a box around content */}
              <div
                className="mx-auto grid gap-4 rounded-sm bg-surface px-16 py-16 text-center shadow-[inset_0_0_0_1px_var(--cs-color-border)] transition-[width] duration-quick"
                style={{ width: `${PAGE_WIDTH_BAR_PCT[selectedWidth] ?? 100}%` }}
              >
                <span className="font-ui text-caption font-medium text-text">
                  {selectedWidth === 'full' ? 'max-w-none' : `max-w-${selectedWidth}`}
                </span>
                {activeTier ? (
                  <span className="font-ui text-small text-text-secondary text-pretty">
                    {activeTier.useCase}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <Table
          aria-label="Page width tiers"
          columns={PAGE_WIDTH_COLUMNS}
          rows={PAGE_WIDTH_ROWS}
          renderCell={renderPageWidthCell}
        />
      </Section>

      <Section
        id="lines"
        title="Hairlines"
        description="Stroke widths for hairlines, inset lines, and icon strokes. Never use them as spacing."
      >
        <div className="flex flex-wrap gap-8">
          {Object.entries(T.stroke)
            .toSorted((a, b) => a[1] - b[1])
            .map(([k, px]) => (
              <Chip key={k}>
                {k} · {px}px
              </Chip>
            ))}
        </div>
      </Section>

      <GovernanceSpec
        badge="BL1–BL3 · SL1–SL4 · PL1–PL9"
        summary="Boundary, spacing, layout, and composition rules"
      >
        <div className="grid gap-12">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">
            BL1 {BL1.title} &amp; BL3 Hairline Rules
          </h3>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">{BL1.rule}</p>
          <div className="grid gap-12 min-[760px]:grid-cols-3">
            {BL1.escalationOrder.map((step, index) => {
              const copy = ESCALATION_COPY[step];
              return (
                <div
                  key={step}
                  className="grid content-start gap-8 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]"
                >
                  <div className="flex items-center justify-between gap-8">
                    <Badge size="xs" variant="soft">
                      Step {index + 1}
                    </Badge>
                    <Mono>{step}</Mono>
                  </div>
                  <span className="font-ui text-body font-medium text-text">
                    {copy ? copy.label : step}
                  </span>
                  <p className="m-0 font-ui text-small text-text-secondary text-pretty">
                    {copy ? copy.cue : ''}
                  </p>
                </div>
              );
            })}
          </div>
          <Bullets items={BL1.neverDuplicate} />
          <div className="grid gap-12 min-[760px]:grid-cols-2">
            <div className="grid content-start gap-8 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]">
              <div className="flex items-center justify-between gap-8">
                <span className="font-ui text-body font-medium text-text">
                  Symmetric band divider (BL3)
                </span>
                <Badge size="xs" variant="soft">
                  {rolePx(BL3.symmetricBandRule.role)}px / {rolePx(BL3.symmetricBandRule.role)}px
                </Badge>
              </div>
              <Mono>{BL3.symmetricBandRule.classes}</Mono>
              <p className="m-0 font-ui text-small text-text-secondary text-pretty">
                {BL3.symmetricBandRule.rule}
              </p>
            </div>
            <div className="grid content-start gap-8 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]">
              <span className="font-ui text-body font-medium text-text">Resting card borders</span>
              <p className="m-0 font-ui text-small text-text-secondary text-pretty">
                {BL3.cardBorderRule}
              </p>
            </div>
            <div className="grid content-start gap-8 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]">
              <span className="font-ui text-body font-medium text-text">
                Table header hairlines
              </span>
              <p className="m-0 font-ui text-small text-text-secondary text-pretty">
                {BL3.tableHeaderRule}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-12 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">BL2 {BL2.title}</h3>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">{BL2.rule}</p>
          <Table
            aria-label="Surface-gap inversion modes"
            columns={BL2_MODE_COLUMNS}
            rows={BL2_MODE_ROWS}
            renderCell={renderBl2ModeCell}
          />
        </div>

        <div className="grid gap-12 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">
            SL2 Tier Jump &amp; SL3 {SL3.title}
          </h3>
          <div className="flex flex-wrap items-center justify-between gap-12 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]">
            <div className="grid gap-4">
              <span className="font-ui text-body font-medium text-text">
                SL2: {SL2.title} ({`>= ${SL2.minTierJumpRatio}x`} tier jump,{' '}
                {`${SL2.lockupToControlJumpRatio}x`} lockup to control)
              </span>
              <span className="font-ui text-small text-text-secondary text-pretty">{SL2.rule}</span>
            </div>
            <Mono>{SL2.lockupToControlExample}</Mono>
          </div>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">{SL3.rule}</p>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">{SL3.namingRule}</p>
          <Table
            aria-label="Spatial relationship matrix"
            columns={SL3_MATRIX_COLUMNS}
            rows={SL3_MATRIX_ROWS}
            renderCell={renderSl3MatrixCell}
          />
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">
            {SL3.densityNote}
          </p>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">
            {SL3.ratioRule}{' '}
            {SL3.surfaceRatios
              .map((r) => `${r.role} ${String(Math.round(r.insetRatio * 1000) / 1000)}`)
              .join(', ')}
            .
          </p>
        </div>

        <div className="grid gap-12 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">
            SL1 {SL1.title} &amp; SL4 Canonical Ladder
          </h3>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">{SL4.rule}</p>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">{SL1.rule}</p>
          <div className="flex flex-wrap items-center justify-between gap-12 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]">
            <span className="font-ui text-small font-medium text-text">
              Forbidden sibling utilities
            </span>
            <div className="flex flex-wrap gap-8">
              {SL1.forbiddenSiblingUtilities.map((util) => (
                <Badge key={util} size="sm" tone="danger" variant="soft">
                  {util}
                </Badge>
              ))}
            </div>
          </div>
          <div className="grid gap-12 min-[760px]:grid-cols-2">
            {SL1.legalMarginExemptions.map((ex, index) => (
              <div
                key={ex.id}
                className="grid content-start gap-8 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]"
              >
                <div className="flex items-center justify-between gap-8">
                  <span className="font-ui text-body font-medium text-text">
                    {index + 1}. {ex.id}
                  </span>
                  <Badge size="xs" variant="soft">
                    Legal exemption
                  </Badge>
                </div>
                <Mono>{ex.pattern}</Mono>
                <p className="m-0 font-ui text-small text-text-secondary text-pretty">
                  {ex.purpose}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-12 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">
            {PAGE_POLICIES.title.replace(/^Domain [A-Z]: /, '')}
          </h3>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">
            {PAGE_POLICIES.summary}
          </p>
          <div className="grid gap-12 min-[760px]:grid-cols-2">
            {PAGE_POLICIES.policies.map((policy) => (
              <div
                key={policy.id}
                className="grid content-start gap-8 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]"
              >
                <div className="flex flex-wrap items-center gap-8">
                  <Badge size="xs" variant="soft">
                    {policy.id}
                  </Badge>
                  <span className="font-ui text-body font-medium text-text">{policy.title}</span>
                </div>
                <p className="m-0 font-ui text-small text-text-secondary text-pretty">
                  {policy.rule}
                </p>
              </div>
            ))}
          </div>
          <div className="grid gap-16 pt-4">
            {LAYOUT_DIRECTORY_GROUPS.map((group) => (
              <div key={group.id} className="grid gap-12">
                <div className="flex flex-wrap items-center justify-between gap-8">
                  <span className="font-ui text-body font-medium text-text">{group.title}</span>
                  <span className="font-ui text-caption text-text-tertiary tabular-nums">
                    {group.items.length} components
                  </span>
                </div>
                <div className="grid gap-12 min-[760px]:grid-cols-2">
                  {group.items.map((item) => (
                    <a
                      key={item.id}
                      href={hrefFor.component(item.id)}
                      className="grid content-start gap-8 rounded-md bg-bg p-16 no-underline shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] transition-colors duration-quick hover:bg-fill-hover"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-8">
                        <Mono>{item.id}</Mono>
                        <Badge size="xs" variant="soft">
                          {item.scope}
                        </Badge>
                      </div>
                      <span className="font-ui text-small text-text-secondary text-pretty">
                        {item.intent}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-16 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">
            Creative Composition Playbook (CG)
          </h3>
          <div className="grid gap-8">
            <span className="font-ui text-small font-medium text-text">
              {moodInvariants.length} Mood Invariants
            </span>
            {moodInvariants.map((inv, index) => (
              <div
                key={inv.id}
                className="grid gap-8 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)] min-[760px]:grid-cols-[2.5rem_minmax(0,1fr)] min-[760px]:items-start"
              >
                <span className="font-ui text-caption text-text-tertiary tabular-nums">
                  0{index + 1}
                </span>
                <div className="grid gap-4">
                  <span className="font-ui text-body font-medium text-text">{inv.title}</span>
                  <p className="m-0 max-w-measure-body font-ui text-small text-text-secondary text-pretty">
                    {inv.rule}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-12">
            <span className="font-ui text-small font-medium text-text">
              {archetypes.length} Generative Composition Archetypes
            </span>
            <div className="grid gap-12 min-[760px]:grid-cols-2">
              {archetypes.map((arch) => (
                <div
                  key={arch.id}
                  className="grid content-start gap-12 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-8">
                    <span className="font-ui text-body font-medium text-text">{arch.name}</span>
                    <div className="flex flex-wrap items-center gap-8">
                      <Badge size="xs" variant="outline">
                        {arch.tier}
                      </Badge>
                      <Badge size="xs" variant="outline">
                        {arch.family}
                      </Badge>
                      <Badge size="xs" variant="soft">
                        {arch.surfaceMode}
                      </Badge>
                      <Badge size="xs" variant="soft">
                        {arch.density}
                      </Badge>
                      <Badge size="xs" variant="soft">
                        {arch.pageWidth}
                      </Badge>
                    </div>
                  </div>
                  <p className="m-0 font-ui text-small text-text-secondary text-pretty">
                    {arch.summary}
                  </p>
                  <div className="grid gap-8 border-t border-border-subtle pt-10">
                    <div className="flex flex-wrap gap-8">
                      <Chip>scroll: {arch.scrollModel}</Chip>
                      <Chip>topology: {arch.topology.kind}</Chip>
                      <Chip>measure: {arch.measure}</Chip>
                      <Chip>section: {arch.rhythm.sectionGap}</Chip>
                      <Chip>block: {arch.rhythm.blockGap}</Chip>
                      <Chip>lockup: {arch.rhythm.lockupGap}</Chip>
                      <Chip>pad: {arch.rhythm.containerPad}</Chip>
                      <Chip>type: {arch.typographyPairings.join(', ')}</Chip>
                    </div>
                    <Mono>{arch.topology.tracks}</Mono>
                    <div className="grid gap-4">
                      {arch.zones.map((z) => (
                        <div key={z.slot} className="flex flex-wrap items-center gap-8">
                          <span className="font-ui text-caption font-medium text-text">
                            {z.slot}
                          </span>
                          <Chip>{z.surface}</Chip>
                          <Chip>{z.emphasis}</Chip>
                          <Chip>rung: {z.rung}</Chip>
                          <Chip>pad: {z.pad}</Chip>
                        </div>
                      ))}
                    </div>
                    {arch.mixes.length > 0 && (
                      <span className="font-ui text-caption text-text-secondary text-pretty">
                        Mixes:{' '}
                        {arch.mixes
                          .map(
                            (m: {
                              with?: string;
                              withFamily?: string;
                              relation: string;
                              boundary: string;
                            }) =>
                              `${m.with ?? `family:${m.withFamily ?? ''}`} (${m.relation}, ${m.boundary})`,
                          )
                          .join(' · ')}
                      </span>
                    )}
                    <span className="font-ui text-caption text-text-tertiary text-pretty">
                      Best for: {arch.bestFor}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-12">
            <span className="font-ui text-small font-medium text-text">
              {antiPatterns.length} Creative Anti-Patterns
            </span>
            <div className="grid gap-12 min-[760px]:grid-cols-2">
              {antiPatterns.map((ap) => (
                <div
                  key={ap.id}
                  className="grid content-start gap-8 rounded-md bg-bg p-16 shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-8">
                    <span className="font-ui text-body font-medium text-text">{ap.name}</span>
                    <Badge size="xs" tone="danger" variant="soft">
                      Violates {ap.violates}
                    </Badge>
                  </div>
                  <p className="m-0 font-ui text-small text-text-secondary text-pretty">
                    {ap.symptom}
                  </p>
                  <p className="m-0 border-t border-border-subtle pt-8 font-ui text-small text-text text-pretty">
                    Remedy: {ap.remedy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </GovernanceSpec>
    </>
  );
}

/** CSS corner-shape is newer than the React style types, so this style type adds it. */
type CornerStyle = CSSProperties & { cornerShape?: string | undefined };

/** One radius sample: a square with the token as its corner radius. */
const tile = (name: string, px: number, varName: string) => {
  const style: CornerStyle = {
    borderRadius: `var(${varName})`,
    cornerShape: px === 999 ? undefined : 'squircle',
  };
  return (
    <div key={name} className="grid justify-items-center gap-8 text-center">
      <span aria-hidden className="size-72 bg-fill-selected" style={style} />
      <span className="font-ui text-small font-medium text-text whitespace-nowrap">{name}</span>
      <span className="font-ui text-caption text-text-tertiary tabular-nums">
        {px === 999 ? 'full' : `${px}px`}
      </span>
    </div>
  );
};

function RadiusPage() {
  const { GL1, GL2, GL3 } = G.geometry;
  const scale = Object.entries(T.radius).toSorted((a, b) => a[1] - b[1]);
  const studio = Object.entries(T.studio).filter(([k]) => k.endsWith('radius'));
  return (
    <>
      <Section
        id="scale"
        title="Radius scale"
        description={`${scale.length} corner steps from none to full. Cards default to md (${T.radius.md}px).`}
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-16">
          {scale.map(([k, px]) => tile(`rounded-${k}`, px, `--cs-radius-${k}`))}
        </div>
      </Section>

      <Section
        id="concentric"
        title="Concentric nesting"
        description="Nested surfaces step down one radius notch so inner and outer borders stay parallel."
      >
        <div className="grid gap-16 min-[760px]:grid-cols-2">
          <div className="grid gap-8">
            <div className="rounded-lg border border-border-subtle bg-bg-sunken p-4">
              <div className="flex items-center justify-between gap-8 px-12 py-8">
                <span className="font-ui text-caption text-text-tertiary">Outer · rounded-lg</span>
                <span className="font-ui text-caption text-text-tertiary tabular-nums">
                  {T.radius.lg}px − {rolePx('tray')}px
                </span>
              </div>
              <div className="flex min-h-80 items-center justify-center rounded-md bg-surface p-24 text-center">
                <div className="grid gap-2">
                  <span className="font-ui text-body font-medium text-text">
                    Inner · rounded-md
                  </span>
                  <span className="font-ui text-small text-text-tertiary">
                    Compact trays &amp; cards
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-8">
            <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
              <div className="flex items-center justify-between gap-8 px-12 py-8">
                <span className="font-ui text-caption text-text-tertiary">Outer · rounded-xl</span>
                <span className="font-ui text-caption text-text-tertiary tabular-nums">
                  {T.radius.xl}px − {rolePx('tray')}px
                </span>
              </div>
              <div className="flex min-h-80 items-center justify-center rounded-lg bg-surface p-24 text-center">
                <div className="grid gap-2">
                  <span className="font-ui text-body font-medium text-text">
                    Inner · rounded-lg
                  </span>
                  <span className="font-ui text-small text-text-tertiary">
                    Playgrounds &amp; multi-row panels
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="shell"
        title="Shell radii"
        description="Fixed integer radii for window, panel, toolbar, and toast shells."
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-16">
          {studio.map(([k, px]) => tile(k.replace('-radius', ''), px, `--cs-studio-${k}`))}
        </div>
      </Section>

      <GovernanceSpec badge="GL1–GL3" summary="Squircle geometry, concentric formula and depth">
        <div className="grid gap-8">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">GL1 {GL1.title}</h3>
          <Bullets
            items={[
              `Where CSS corner-shape is supported (Chromium 139+), corners render as squircles multiplied by ${GL1.squircleMultiplier}x; elsewhere the fallback multiplier is ${GL1.fallbackScale}x.`,
              GL1.fullRadiusRule,
            ]}
          />
        </div>
        <div className="grid gap-8 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">GL2 {GL2.title}</h3>
          <Bullets items={[GL2.formula, GL2.nestingRule]} />
        </div>
        <div className="grid gap-8 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">GL3 {GL3.title}</h3>
          <Bullets
            items={[
              GL3.rule,
              `Resting: ${GL3.restingCue}. Floating: ${GL3.floatingCues.join(', ')}.`,
            ]}
          />
        </div>
      </GovernanceSpec>
    </>
  );
}

const FOUR_SIZES = ['xs', 'sm', 'md', 'lg'] as const;
const FIELD_SIZES = ['sm', 'md', 'lg'] as const;

/** Default px of a size the grammar names: a theme token (`field-md`) or a fixed invariant ({ value }). */
function heightPx(v: unknown): number | undefined {
  if (isObj(v)) return typeof v.value === 'number' ? v.value : undefined;
  if (typeof v !== 'string') return undefined;
  const m = /^(field|row|control|icon)-(.+)$/.exec(v);
  return m?.[1] && m[2] ? T.size[m[1]]?.[m[2]] : undefined;
}

function formatHeights(heights: Record<string, unknown>): string {
  return Object.entries(heights)
    .map(([step, v]): [string, number | undefined] => [step, heightPx(v)])
    .filter((entry): entry is [string, number] => typeof entry[1] === 'number')
    .map(([step, px]) => `${step} ${px}px`)
    .join(', ');
}

const SZ1_FAMILY_COLUMNS: TableColumn[] = [
  { key: 'name', header: 'Family' },
  { key: 'scale', header: 'Scale' },
  { key: 'defaultSize', header: 'Default' },
  { key: 'compact', header: 'Compact' },
  { key: 'notes', header: 'Notes' },
];

const SZ1_FAMILY_BY_ID = new Map(G.sizing.SZ1.families.map((f) => [f.id, f] as const));
const SZ1_FAMILY_ROWS: TableRow[] = G.sizing.SZ1.families.map((f) => ({ id: f.id }));

function renderSz1FamilyCell(row: TableRow, col: TableColumn): ReactNode {
  const fam = SZ1_FAMILY_BY_ID.get(row.id);
  if (!fam) return null;
  switch (col.key) {
    case 'name':
      return (
        <span className="whitespace-nowrap font-ui text-body font-medium text-text">
          {fam.name}
        </span>
      );
    case 'scale':
      return (
        <span className="font-ui text-caption text-text tabular-nums">
          {formatHeights(fam.heights)}
        </span>
      );
    case 'defaultSize':
      return (
        <span className="whitespace-nowrap font-ui text-caption text-text-secondary">
          {fam.defaultSize}
        </span>
      );
    case 'compact':
      return (
        <span className="whitespace-nowrap font-ui text-caption text-text-tertiary tabular-nums">
          {fam.compact ?? 'n/a'}
        </span>
      );
    default:
      return (
        <span className="font-ui text-small text-text-secondary text-pretty">{fam.notes}</span>
      );
  }
}

type SizingFamily = (typeof G.sizing.SZ1.families)[number];

/** Default px of one step of a sizing family (0 when the family has no such step). */
function sizeOf(family: SizingFamily | undefined, step: string): number {
  const heights: Record<string, unknown> = family?.heights ?? {};
  return heightPx(heights[step]) ?? 0;
}

const ICON_ROLE_COLUMNS: TableColumn[] = [
  { key: 'text', header: 'Text' },
  { key: 'beside', header: 'Icon beside it' },
  { key: 'alone', header: 'Button without a label' },
];

const ICON_ROLE_ROWS: TableRow[] = G.sizing.SZ3.pairs.map((p) => ({
  id: p.text.replace(/^text-/, ''),
}));

function renderIconRoleCell(row: TableRow, col: TableColumn): ReactNode {
  const role = row.id;
  const size = typeSize(role);
  if (col.key === 'text')
    return (
      <span className="flex flex-wrap items-baseline gap-8">
        <Mono>text-{role}</Mono>
        <span className="font-ui text-caption text-text-tertiary tabular-nums">
          {size.sizePx}/{size.lineHeightPx}
        </span>
      </span>
    );
  const only = col.key === 'alone' ? T.iconOnlyPair[role] : undefined;
  const step = only ?? T.textIconPair[role] ?? 'md';
  const px = T.size.icon?.[step] ?? 0;
  return (
    <span className="flex items-center gap-8 whitespace-nowrap">
      <Folder aria-hidden className="shrink-0 text-text" style={{ width: px, height: px }} />
      <span className="font-ui text-caption text-text-secondary tabular-nums">
        size-icon-{only === undefined ? '' : 'only-'}
        {role} · {px}px
      </span>
    </span>
  );
}

const SHELL_SHORT_ROLE: Record<string, string> = {
  'shell-header-h': 'Sticky header bar',
  'shell-rail': 'Icon workspace rail',
  'shell-sidebar-sm': 'Compact sidebar',
  'shell-sidebar-md': 'Default sidebar',
  'shell-list': 'Master list pane',
  'shell-list-lg': 'Wide list pane',
  'shell-inspector': 'Trailing inspector',
  'shell-toc': 'Outline TOC rail',
};

const ROW_SPECIMENS = [
  { key: 'xs', label: 'Dense option row', icon: Search },
  { key: 'sm', label: 'Compact menu row', icon: FileText },
  { key: 'md', label: 'Default table row', icon: Folder },
  { key: 'lg', label: 'Standard list row', icon: Layers },
  { key: 'xl', label: 'Spacious list row', icon: Bell },
  { key: '2xl', label: 'Two-line item row', icon: SlidersHorizontal },
] as const;

const ICON_GLYPHS = {
  xs: Search,
  sm: Check,
  md: FileText,
  lg: Folder,
  xl: Layers,
} as const;

function SizesPage() {
  const { compact } = useSettings();
  const { SZ1, SZ2, SZ3 } = G.sizing;
  const sz = (name: string) => T.size[name] ?? {};
  const groups = (['field', 'control'] as const).map((g) => ({ g, keys: Object.keys(sz(g)) }));
  const comp = Object.entries(T.size.component ?? {});
  const [q, setQ] = useState('');
  const [standaloneEnv, setStandaloneEnv] = useState('production');
  const [inlineEnv, setInlineEnv] = useState('production');
  const shown = comp.filter(([k]) => k.includes(q.toLowerCase()));
  const badgeFamily = SZ1.families.find((f) => f.id === 'static-badge');
  const chipFamily = SZ1.families.find((f) => f.id === 'interactive-chip');

  return (
    <>
      <Section
        id="control"
        title="Control heights"
        description={`Fields and pickers share a ${FIELD_SIZES.map((s) => sz('field')[s]).join(' / ')}px ladder (md = ${sz('field').md}px; buttons add xs = ${sz('field').xs}px). Compact density takes one step less, down to ${sz('field-compact').md}px at md. Current density: ${compact ? 'compact' : 'default'}.`}
      >
        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="overflow-hidden rounded-lg bg-surface">
            {FIELD_SIZES.map((s) => (
              <div
                key={s}
                className="grid items-center gap-16 border-b border-border-subtle px-16 py-16 last:border-b-0 min-[760px]:grid-cols-[8.5rem_minmax(0,1fr)_auto]"
              >
                <div className="flex items-center gap-8">
                  <Mono>size=&quot;{s}&quot;</Mono>
                  <span className="font-ui text-caption text-text-tertiary tabular-nums">
                    {sz('field')[s]}px
                  </span>
                </div>
                <Input
                  size={s}
                  aria-label={`Field size ${s}`}
                  placeholder={`Input ${s} (${sz('field')[s]}px)`}
                />
                <Button size={s} variant={s === 'md' ? 'solid' : s === 'sm' ? 'outline' : 'soft'}>
                  Button {s}
                </Button>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-16 min-[760px]:grid-cols-2">
          {groups.map(({ g, keys }) => (
            <div key={g} className={`${card} grid content-start gap-12 p-16`}>
              <div className="flex items-center justify-between gap-8">
                <span className="font-ui text-body font-medium capitalize text-text">{g}</span>
                <span className="font-ui text-caption text-text-tertiary">Regular / compact</span>
              </div>
              <div className="grid gap-12">
                {keys.map((k) => (
                  <div key={k} className="grid grid-cols-[5.5rem_1fr] items-center gap-12">
                    <div className="grid gap-2">
                      <span className="font-ui text-caption font-medium text-text">
                        {g}-{k}
                      </span>
                      <span className="font-ui text-caption text-text-tertiary tabular-nums">
                        {sz(g)[k]} / {sz(`${g}-compact`)[k]}px
                      </span>
                    </div>
                    <span
                      aria-hidden
                      className="block rounded-sm bg-fill-pressed shadow-[inset_0_0_0_1px_var(--cs-color-border)]"
                      style={{ height: `var(--cs-${g}-${k})` }}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="badge-vs-chip"
        title="Badge vs Chip"
        description={`Static badges start at ${sizeOf(badgeFamily, 'xs')}px; interactive chips start at the ${SZ2.hitTargetFloor.value}px hit-target floor.`}
      >
        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="hidden grid-cols-[5rem_1fr_1fr] gap-16 px-16 py-8 font-ui text-caption text-text-tertiary min-[680px]:grid">
            <span>Size</span>
            <span>Static Badge</span>
            <span>
              Interactive Chip (+{sizeOf(chipFamily, 'xs') - sizeOf(badgeFamily, 'xs')}px)
            </span>
          </div>
          <div className="overflow-hidden rounded-lg bg-surface">
            {FOUR_SIZES.map((s) => (
              <div
                key={s}
                className="grid items-center gap-16 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[680px]:grid-cols-[5rem_1fr_1fr]"
              >
                <span className="font-ui text-caption font-medium text-text">{s}</span>
                <div className="flex items-center justify-between gap-12">
                  <Badge size={s} tone="success" dot>
                    Active
                  </Badge>
                  <span className="font-ui text-caption text-text-tertiary tabular-nums">
                    {badgeFamily ? `${heightPx(badgeFamily.heights[s]) ?? ''}px` : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-12">
                  <CausticChip size={s} defaultPressed={s === 'sm'}>
                    Filter
                  </CausticChip>
                  <span className="font-ui text-caption text-text-tertiary tabular-nums">
                    {chipFamily ? `${heightPx(chipFamily.heights[s]) ?? ''}px` : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section
        id="contextual-scaling"
        title="Contextual row scaling"
        description="Controls step down one size inside dense rows and compact density while staying baseline-aligned."
      >
        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="grid gap-4 min-[860px]:grid-cols-2">
            <div className="grid content-start gap-16 rounded-lg bg-surface p-16">
              <div className="flex items-center justify-between gap-8">
                <span className="font-ui text-body font-medium text-text">Default surface</span>
                <Badge size="xs" variant="soft" className="tabular-nums">
                  md · {sz('field').md}px
                </Badge>
              </div>
              <div className="grid gap-12">
                <Input
                  size="md"
                  aria-label="Standalone workspace slug"
                  defaultValue="caustic-prod"
                />
                <Select
                  size="md"
                  aria-label="Standalone deployment environment"
                  value={standaloneEnv}
                  onValueChange={setStandaloneEnv}
                >
                  <SelectOption value="production">Production</SelectOption>
                  <SelectOption value="staging">Staging</SelectOption>
                  <SelectOption value="preview">Preview</SelectOption>
                </Select>
                <div>
                  <Button size="md" variant="soft">
                    Rotate key
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid content-start gap-12 rounded-lg bg-surface p-16">
              <div className="flex items-center justify-between gap-8">
                <span className="font-ui text-body font-medium text-text">Inline row context</span>
                <Badge size="xs" tone="info" variant="soft" className="tabular-nums">
                  md → {sz('field').sm}px
                </Badge>
              </div>
              <SettingsList variant="ghost" label="Contextual inline scaling demo">
                <SettingsRow layout="inline" label="Workspace">
                  <Input
                    size="md"
                    aria-label="Inline workspace slug"
                    defaultValue="caustic-prod"
                    className="w-160 max-w-full"
                  />
                </SettingsRow>
                <SettingsRow layout="inline" label="Environment">
                  <Select
                    size="md"
                    aria-label="Inline deployment environment"
                    value={inlineEnv}
                    onValueChange={setInlineEnv}
                    className="w-160 max-w-full"
                  >
                    <SelectOption value="production">Production</SelectOption>
                    <SelectOption value="staging">Staging</SelectOption>
                    <SelectOption value="preview">Preview</SelectOption>
                  </Select>
                </SettingsRow>
                <SettingsRow layout="inline" label="Signing key">
                  <Button size="md" variant="soft">
                    Rotate key
                  </Button>
                </SettingsRow>
              </SettingsList>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="rows"
        title="Rows & icons"
        description="Standard list row heights paired with square icon slots aligned to first-line text."
      >
        <div className="grid gap-16 min-[860px]:grid-cols-2">
          <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
            <div className="px-12 py-8 font-ui text-caption text-text-tertiary">Row ladder</div>
            <div className="overflow-hidden rounded-lg bg-surface">
              {ROW_SPECIMENS.map(({ key, label, icon: Icon }) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-12 border-b border-border-subtle px-16 last:border-b-0"
                  style={{ height: sz('row')[key] }}
                >
                  <span className="flex min-w-0 items-center gap-12">
                    <Icon className="size-icon-sm shrink-0 text-text-tertiary" />
                    <span className="truncate font-ui text-small text-text">{label}</span>
                  </span>
                  <span className="shrink-0 font-ui text-caption text-text-tertiary tabular-nums">
                    row-{key} · {sz('row')[key]}px
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid content-between gap-16">
            <div className={`${card} grid gap-12 p-16`}>
              <span className="font-ui text-caption text-text-tertiary">Icon scale</span>
              <div className="flex flex-wrap items-end justify-between gap-12">
                {Object.keys(SZ2.iconScale).map((k) => {
                  const px = T.size.icon?.[k] ?? 0;
                  const Glyph =
                    k === 'xs' || k === 'sm' || k === 'md' || k === 'lg' || k === 'xl'
                      ? ICON_GLYPHS[k]
                      : Search;
                  return (
                    <div key={k} className="grid justify-items-center gap-8 text-center">
                      <span className="flex size-32 items-center justify-center rounded-sm bg-bg text-text shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]">
                        <Glyph style={{ width: px, height: px }} />
                      </span>
                      <span className="font-ui text-caption font-medium text-text">icon-{k}</span>
                      <span className="font-ui text-caption text-text-tertiary tabular-nums">
                        {px}px
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={`${card} grid content-start gap-8 p-16`}>
              <span className="font-ui text-caption text-text-tertiary">
                Optical first-line alignment
              </span>
              <div className="flex items-start gap-8 rounded-sm bg-bg p-12">
                <span className="inline-flex h-[1lh] shrink-0 items-center justify-center text-text-secondary">
                  <Info className="size-icon-small" aria-hidden />
                </span>
                <p className="m-0 font-ui text-small text-text-secondary text-pretty">
                  Icons stay anchored to the first line via items-start + h-[1lh].
                </p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="icon-by-text"
        title="Icon size by text role"
        description={`An icon follows the text beside it: the font size times ${SZ3.iconTextRatio}, on the nearest icon step. A button without a label takes one step more.`}
      >
        <Table
          aria-label="Icon size by text role"
          columns={ICON_ROLE_COLUMNS}
          rows={ICON_ROLE_ROWS}
          renderCell={renderIconRoleCell}
        />
      </Section>

      <Section
        id="shell-dimensions"
        title="Shell chrome"
        description="Shared chrome widths and header height across application shells."
      >
        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="overflow-hidden rounded-lg bg-surface">
            {PAGE_POLICIES.shellDimensions.map((dim) => (
              <div
                key={dim.token}
                className="grid items-center gap-12 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[760px]:grid-cols-[11rem_4rem_minmax(0,1fr)_10rem]"
              >
                <span className="whitespace-nowrap font-ui text-caption font-medium text-text">
                  {dim.token}
                </span>
                <span className="font-ui text-caption text-text-tertiary tabular-nums">
                  {dim.px}px
                </span>
                <span
                  aria-hidden
                  className="block h-8 max-w-full rounded-full bg-border-strong"
                  style={{ width: `${Math.round((dim.px / 360) * 100)}%` }}
                />
                <span className="font-ui text-small text-text-secondary text-right">
                  {SHELL_SHORT_ROLE[dim.token] ?? dim.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <GovernanceSpec badge="SZ1–SZ3 · PL2" summary="Coupled sizing families and shell chrome spec">
        <div className="grid gap-12">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">SZ1 {SZ1.title}</h3>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">{SZ1.rule}</p>
          <Table
            aria-label="Coupled sizing families"
            columns={SZ1_FAMILY_COLUMNS}
            rows={SZ1_FAMILY_ROWS}
            renderCell={renderSz1FamilyCell}
          />
        </div>

        <div className="grid gap-12 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">SZ2 {SZ2.title}</h3>
          <div className="flex flex-wrap items-center gap-8">
            <Chip>Hit floor &gt;= {SZ2.hitTargetFloor.value}px</Chip>
            <Chip>box-sizing: {SZ2.boxSizingInvariant}</Chip>
          </div>
          <Bullets
            items={[
              SZ2.iconBoxRule,
              SZ2.multiLineAlignment,
              `Every interactive target meets the ${SZ2.hitTargetFloor.value}px floor (min-h-hit / min-w-hit), and global ${SZ2.boxSizingInvariant} ensures 1px borders never inflate coupled heights.`,
            ]}
          />
        </div>

        <div className="grid gap-12 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">SZ3 {SZ3.title}</h3>
          <Bullets
            items={[
              `${SZ3.rule} Ratio: ${SZ3.iconTextRatio}.`,
              SZ3.labelRule,
              SZ3.iconOnlyRule,
              SZ3.bareRule,
              SZ3.emphasisRule,
              SZ3.ownBoxRule,
            ]}
          />
        </div>

        <div className="grid gap-12 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">
            PL2 Shell Chrome &amp; Component Sizing Utilities ({comp.length})
          </h3>
          <p className="m-0 font-ui text-small text-text-secondary text-pretty">
            Size chrome rails, sidebars, lists, inspectors, outline rails, and the{' '}
            {T.shell['header-h']}px sticky header strictly through <Mono>--cs-shell-*</Mono> tokens.
            Component-specific dimensions are exposed as <Mono>h-switch-md-h</Mono>,{' '}
            <Mono>w-dialog-md</Mono>, etc.
          </p>
          <div className="max-w-288">
            <Input
              aria-label="Filter sizes"
              placeholder="Filter, e.g. switch"
              value={q}
              onValueChange={setQ}
            />
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-x-16 gap-y-4">
            {shown.map(([k, px]) => (
              <div
                key={k}
                className="flex items-baseline justify-between gap-8 border-b border-border-subtle py-4"
              >
                <Mono>{k}</Mono>
                <span className="font-ui text-caption text-text-tertiary tabular-nums">{px}px</span>
              </div>
            ))}
          </div>
        </div>
      </GovernanceSpec>
    </>
  );
}

// ───────────────────────── Elevation & surfaces

/** What each documented shadow is for (single-line summaries). */
const shadowUse: Record<string, string> = {
  edge: '1px inset card border',
  'edge-strong': 'Emphasized 1px inset line',
  outline: '1px outer selection ring',
  divider: 'Header band bottom rule',
  sm: 'Slightly raised elements',
  md: 'Menus, popovers & bars',
  lg: 'Modal dialogs & sheets',
};

function ElevationPage() {
  const { theme } = useSettings();
  const levels = Object.keys(shadowUse).filter((k) => k in T.elevation.light);
  const componentShadows = Object.keys(T.elevation.light).filter((k) => !(k in shadowUse));
  return (
    <>
      <Section
        id="levels"
        title="Elevation levels"
        description={`Resolved values for the ${theme} theme. Switch theme in the header to compare.`}
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-16">
          {levels.map((k) => (
            <div key={k} className="grid gap-8">
              <div
                title={T.elevation[theme][k]}
                className="grid h-80 place-items-center rounded-md bg-surface font-ui text-small font-medium text-text-secondary"
                style={{ boxShadow: `var(--cs-elevation-${k})` }}
              >
                shadow-{k}
              </div>
              <span className="truncate font-ui text-small text-text-secondary">
                {shadowUse[k]}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <GovernanceSpec badge="Depth rules" summary="Edge vs shadow pairing and focus tokens">
        <div className="grid gap-8">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">
            Component geometry shadows
          </h3>
          <div className="flex flex-wrap gap-8">
            {componentShadows.map((k) => (
              <Chip key={k}>shadow-{k}</Chip>
            ))}
          </div>
        </div>
        <div className="grid gap-8 border-t border-border-subtle pt-16">
          <h3 className="m-0 font-ui text-title-sm font-medium text-text">Rules</h3>
          <Bullets
            items={[
              'Resting elements use shadow-edge. Floating elements use one elevation shadow. Never both on one element.',
              'Focus is one line. Controls wear a 2px band over their own edge with focus-ring. Text fields keep a quiet edge and add a soft halo with focus-field.',
              'thumb, thumb-sm and thumb-swatch are component geometry shadows for slider and color drag thumbs.',
            ]}
          />
        </div>
      </GovernanceSpec>
    </>
  );
}

function SurfacesPage() {
  const tiles = [
    { name: 'bg-sunken', cls: 'bg-bg-sunken', note: 'Wells, code blocks, tracks' },
    { name: 'bg', cls: 'bg-bg', note: 'Page background' },
    { name: 'surface', cls: 'bg-surface', note: 'Cards, panels, fields' },
    { name: 'surface-raised', cls: 'bg-surface-raised', note: 'Floating surfaces' },
    { name: 'surface-muted', cls: 'bg-surface-muted', note: 'Pale fill for a quiet control' },
    {
      name: 'surface-inverse',
      cls: 'bg-surface-inverse text-text-inverse',
      note: 'Deep fill, the primary button',
    },
  ];
  return (
    <>
      <Section
        id="depths"
        title="Surface tiers"
        description="Four opaque surface tiers from sunken canvas to raised cards, plus two control fills."
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,10rem),1fr))] gap-12">
          {tiles.map((t) => (
            <div
              key={t.name}
              className={`${t.cls} grid h-96 content-end gap-2 rounded-md p-12 shadow-[inset_0_0_0_1px_var(--cs-color-border)]`}
            >
              <span className="font-ui text-body font-medium">{t.name}</span>
              <span className="font-ui text-small opacity-80">{t.note}</span>
            </div>
          ))}
        </div>
      </Section>

      <GovernanceSpec
        badge="Surface rules"
        summary="Opacity invariants, depth cues, and interactive overlays"
      >
        <Bullets
          items={[
            'No translucent surfaces and no backdrop blur. A floating surface is a solid fill with one elevation shadow.',
            'A resting surface shows depth with a 1px edge. A floating surface shows it with a shadow. Never both.',
            'Hover, pressed and selected states are translucent layers (fill-hover, fill-pressed, fill-selected) laid over the surface below. There is no per-surface variant.',
          ]}
        />
      </GovernanceSpec>
    </>
  );
}

// ───────────────────────── Motion

const demoDurations = ['quick', 'swift', 'base', 'gentle', 'slow'] as const;
const demoEasings = ['standard', 'out', 'in-out', 'drawer', 'snappy', 'spring', 'bounce'] as const;
/** Narrows a control's string value to one of the listed options, so no cast is needed. */
const isOneOf = <T extends string>(options: readonly T[], value: string): value is T =>
  options.some((o) => o === value);
// A spring has no curve in the source (the build turns it into linear()); its label says how it is set.
const durationUse: Record<string, string> = {
  instant: 'No motion',
  quick: 'Immediate response (hover, press), and exit',
  swift: 'Short transitions, small elements appearing',
  base: 'Standard transitions',
  gentle: 'Large areas or large elements',
  slow: 'The slowest transition',
};
const easingUse: Record<string, string> = {
  standard: 'Color, size and changes that stay on screen',
  out: 'Appearance',
  'in-out': 'Movement within the screen',
  drawer: 'Sheets and side panels',
  in: 'Disappearance',
  'spring-soft': 'Soft overshoot, only on directly manipulated inputs such as the slider thumb',
  linear: 'Constant rate',
};
const easeLabel = (k: string) => {
  const s = T.motion.spring[k];
  return s
    ? `spring, stiffness ${s.stiffness}, ζ ${s.damping}`
    : (T.motion.easing[k] ?? '').slice(0, 40);
};

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}
const getReducedMotionSnapshot = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const getReducedMotionServerSnapshot = (): boolean => false;

function MotionPage() {
  const [dur, setDur] = useState<(typeof demoDurations)[number]>('base');
  const [ease, setEase] = useState<(typeof demoEasings)[number]>('out');
  const [on, setOn] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const dotStyle: CSSProperties = {
    left: on ? 'calc(100% - 2.25rem)' : '0.25rem',
    transition: reduced ? 'none' : `left var(--cs-duration-${dur}) var(--cs-ease-${ease})`,
  };
  const maxFinite = T.motion.duration.slow ?? 1; // the largest non-loop duration
  return (
    <>
      <Section
        id="demo"
        title="Motion playground"
        description="Pick a duration and easing curve, then play. Reduced motion disables travel."
      >
        <div className={`${card} grid grid-cols-[minmax(0,1fr)] gap-16`}>
          <div className="flex min-w-0 flex-wrap items-center gap-16">
            <div className="max-w-full overflow-x-auto">
              <SegmentedControl
                aria-label="Duration"
                size="xs"
                value={dur}
                onValueChange={(v) => {
                  if (isOneOf(demoDurations, v)) setDur(v);
                }}
              >
                {demoDurations.map((d) => (
                  <SegmentedControlItem key={d} value={d}>
                    {d}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </div>
            <div className="max-w-full overflow-x-auto">
              <SegmentedControl
                aria-label="Easing"
                size="xs"
                value={ease}
                onValueChange={(v) => {
                  if (isOneOf(demoEasings, v)) setEase(v);
                }}
              >
                {demoEasings.map((d) => (
                  <SegmentedControlItem key={d} value={d}>
                    {d}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </div>
            <Button variant="soft" size="sm" onClick={() => setOn((o) => !o)}>
              <Play />
              <span>Play</span>
            </Button>
          </div>
          <div className="relative h-40 rounded-md bg-bg-sunken">
            <span
              aria-hidden
              data-testid="motion-dot"
              className="absolute top-4 size-32 rounded-full bg-surface-inverse shadow-sm"
              style={dotStyle}
            />
          </div>
          <p className="m-0 font-ui text-caption tabular-nums text-text-tertiary">
            {T.motion.duration[dur]}ms, {easeLabel(ease)}
            {reduced ? ', reduced motion: no transition' : ''}
          </p>
        </div>
      </Section>

      <Section
        id="durations"
        title="Durations"
        description="Six transition timings from instant to slow, plus loop intervals."
      >
        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="overflow-hidden rounded-lg bg-surface">
            {Object.entries(T.motion.duration).map(([k, ms]) => (
              <div
                key={k}
                className="grid items-center gap-x-16 gap-y-8 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[700px]:grid-cols-[12.5rem_4.5rem_minmax(0,1fr)]"
              >
                <span className="whitespace-nowrap font-ui text-caption font-medium text-text">
                  duration-{k}
                </span>
                <span className="font-ui text-caption text-text-tertiary tabular-nums">{ms}ms</span>
                <span className="grid min-w-0 gap-4">
                  <span
                    aria-hidden
                    className="block h-8 rounded-full bg-surface-inverse"
                    style={{ width: `${Math.min(100, (ms / maxFinite) * 100)}%`, minWidth: 2 }}
                  />
                  {durationUse[k] ? (
                    <span className="font-ui text-small text-text-secondary">{durationUse[k]}</span>
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section
        id="easings"
        title="Easings"
        description="Curves for appearance, in-screen movement, drawers, and exits."
      >
        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="overflow-hidden rounded-lg bg-surface">
            {Object.entries(T.motion.easing).map(([k, v]) => (
              <div
                key={k}
                className="grid items-baseline gap-x-16 gap-y-4 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[700px]:grid-cols-[11.5rem_minmax(0,1fr)]"
              >
                <span className="whitespace-nowrap font-ui text-caption font-medium text-text">
                  ease-{k}
                </span>
                <div className="grid min-w-0 gap-2">
                  {easingUse[k] ? (
                    <span className="font-ui text-small text-text-secondary">{easingUse[k]}</span>
                  ) : null}
                  <span className="break-all font-ui text-caption tabular-nums text-text-tertiary">
                    {v.length > 90 ? `${v.slice(0, 90)}…` : v}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section
        id="springs"
        title="Springs"
        description="Critically damped motion curves paired with matching settle durations."
      >
        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="overflow-hidden rounded-lg bg-surface">
            {Object.entries(T.motion.spring).map(([k, s]) => (
              <div
                key={k}
                className="grid items-baseline gap-x-16 gap-y-4 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[700px]:grid-cols-[11.5rem_minmax(0,1fr)]"
              >
                <span className="whitespace-nowrap font-ui text-caption font-medium text-text">
                  spring-{k}
                </span>
                <span className="font-ui text-caption text-text-tertiary tabular-nums">
                  stiffness {s.stiffness}, ζ {s.damping}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section
        id="scale"
        title="Scale, shift & stagger"
        description="Micro-transforms for press feedback, entrance shifts, and list sequences."
      >
        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="overflow-hidden rounded-lg bg-surface">
            {Object.entries(T.motion.scale).map(([k, n]) => (
              <div
                key={k}
                className="grid items-baseline gap-x-16 gap-y-4 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[700px]:grid-cols-[11.5rem_minmax(0,1fr)]"
              >
                <span className="whitespace-nowrap font-ui text-caption font-medium text-text">
                  scale-{k}
                </span>
                <span className="font-ui text-caption text-text-tertiary tabular-nums">{n}</span>
              </div>
            ))}
            {Object.entries(T.motion.shift).map(([k, px]) => (
              <div
                key={k}
                className="grid items-baseline gap-x-16 gap-y-4 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[700px]:grid-cols-[11.5rem_minmax(0,1fr)]"
              >
                <span className="whitespace-nowrap font-ui text-caption font-medium text-text">
                  shift-{k}
                </span>
                <span className="font-ui text-caption text-text-tertiary tabular-nums">{px}px</span>
              </div>
            ))}
            <div className="grid items-baseline gap-x-16 gap-y-4 border-b border-border-subtle px-16 py-12 last:border-b-0 min-[700px]:grid-cols-[11.5rem_minmax(0,1fr)]">
              <span className="whitespace-nowrap font-ui text-caption font-medium text-text">
                stagger
              </span>
              <span className="font-ui text-caption text-text-tertiary tabular-nums">
                {T.motion.stagger.step}ms per item, at most {T.motion.stagger.max} items
              </span>
            </div>
          </div>
        </div>
      </Section>

      <GovernanceSpec
        badge="Motion rules"
        summary="Reduced motion, spring physics invariants, and exit ratios"
      >
        <Bullets
          items={[
            'Under prefers-reduced-motion, or with data-motion="reduce" on the root, all animation and transition stop.',
            'Repeating motion is only for indicators of running work. Do not repeat it as decoration.',
            'An exit runs at about 60% of its enter duration.',
            'Springs move position, size and scale; colors and opacity use curves. Each spring is a curve plus a settle time, so ease-<name> and duration-<name> always pair.',
            'Every spring has mass 1 and damping ratio 1, so none overshoots (bounce keeps its name and does not bounce). Nothing passes its target except directly manipulated inputs through ease-spring-soft.',
            'Press scales an element down by 2%. Hover never changes size or position. An element that appears starts at the enter scale and moves by the enter shift.',
          ]}
        />
      </GovernanceSpec>
    </>
  );
}

// ───────────────────────── Icons

const ORB_STATES = ['connecting', 'listening', 'working'] as const;
const ORB_TONES = ['ink', 'success', 'warning', 'danger', 'info'] as const;
const ORB_TONE_CLASS: Record<(typeof ORB_TONES)[number], string> = {
  ink: 'text-text',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
};

function IconsPage() {
  const [run, setRun] = useState(0);
  return (
    <>
      <Section
        id="dot-orb"
        title="DotOrb & ProgressOrb"
        description="Dotted status orbs sized for icon slots (12–16px), inline text (20px), and rings (24–32px). Pair each orb with a text label."
      >
        <div className="grid gap-16">
          {ORB_STATES.map((state) => (
            <div key={state} className="flex flex-wrap items-center gap-24">
              <span className="w-96">
                <Mono>{state}</Mono>
              </span>
              {ORB_TONES.map((tone) => (
                <span key={tone} className="grid justify-items-center gap-8">
                  <DotOrb
                    state={state}
                    tone={tone}
                    size={20}
                    kind="mark"
                    className={ORB_TONE_CLASS[tone]}
                  />
                  <span className="font-ui text-caption text-text-tertiary">{tone}</span>
                </span>
              ))}
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-24">
            <span className="w-96">
              <Mono>ProgressOrb</Mono>
            </span>
            <ProgressOrb size="sm" />
            <ProgressOrb size="md" />
          </div>
        </div>
      </Section>

      <Section
        id="drawn-check"
        title="DrawnCheck"
        description="Stroke-animated check used in checkboxes and confirmation states."
      >
        <div className="flex items-center gap-24">
          <span key={run} className="size-24 text-success">
            <DrawnCheck draw={run > 0} strokeWidth={2} className="size-24" />
          </span>
          <Button size="sm" variant="soft" onClick={() => setRun((n) => n + 1)}>
            <RotateCw />
            <span>Draw again</span>
          </Button>
        </div>
      </Section>

      <Section
        id="kind-glyph"
        title="KindGlyph"
        description="Plugin kind marks on a 12-unit grid with 1px strokes at every size."
      >
        <div className="grid gap-16">
          {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-24">
              <span className="w-96">
                <Mono>{size}</Mono>
              </span>
              {CATEGORY_KINDS.map((kind) => (
                <span key={kind} className="grid justify-items-center gap-8">
                  <KindGlyph kind={kind} size={size} title={kind} />
                  <span className="font-ui text-caption text-text-tertiary">{kind}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}

// ───────────────────────── Page switch

const bodies: Record<string, { lead: string; view: () => ReactNode }> = {
  color: {
    lead: 'Monochrome neutral ladders and nine OKLCH hues. Use semantic tokens in UI code.',
    view: ColorPage,
  },
  semantic: {
    lead: 'Role-named color tokens for light and dark themes.',
    view: SemanticPage,
  },
  contrast: {
    lead: 'Automated contrast checks enforced at token build time.',
    view: ContrastPage,
  },
  typography: {
    lead: 'Type scale, font families, weights, and line-length measures.',
    view: TypographyPage,
  },
  space: {
    lead: 'Spacing steps, surface padding, and page widths.',
    view: SpacePage,
  },
  radius: {
    lead: 'Corner radii for controls, cards, nested surfaces, and shells.',
    view: RadiusPage,
  },
  sizes: {
    lead: 'Control heights, row heights, icon boxes, and shell chrome dimensions.',
    view: SizesPage,
  },
  elevation: {
    lead: 'Hairlines for resting surfaces and shadows for floating layers.',
    view: ElevationPage,
  },
  surfaces: {
    lead: 'Opaque surface tiers from sunken canvas to raised cards.',
    view: SurfacesPage,
  },
  motion: {
    lead: 'Durations, easing curves, and springs with reduced-motion support.',
    view: MotionPage,
  },
  icons: {
    lead: 'Animated status orbs, drawn check, and plugin kind marks.',
    view: IconsPage,
  },
};

export function FoundationPage({ slug }: { slug: string }): JSX.Element {
  const meta = foundationPages.find((p) => p.slug === slug);
  const body = bodies[slug];
  if (!meta || !body)
    return (
      <Page>
        <PageHeader title="Not found" lead={`There is no foundation page “${slug}”.`} />
      </Page>
    );
  const View = body.view;
  return (
    <Page>
      <PageHeader
        eyebrow={
          <>
            Foundation · tokens <Mono>{T.meta.version}</Mono>
          </>
        }
        title={meta.title}
        lead={body.lead}
        actions={<SpecActions mdPath={`foundation/${slug}.md`} />}
      />
      <View />
    </Page>
  );
}
