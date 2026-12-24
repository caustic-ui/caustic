import { useEffect, useMemo, useState, type JSX, type ReactNode } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Contrast,
  Download,
  Eye,
  History,
  House,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Maximize,
  Menu,
  Moon,
  Palette,
  Scale,
  Search,
  SlidersHorizontal,
  Sparkles,
  Square,
  Sun,
  Terminal,
  Type,
  X,
  Zap,
} from '@caustic-ui/icons';
import {
  Badge,
  Button,
  CommandPalette,
  IconButton,
  Input,
  Kbd,
  Toaster,
  type CommandPaletteGroup,
} from '@caustic-ui/react';
import {
  agentComponentGroup,
  catalog,
  componentGroups,
  componentIds,
  coreComponentGroups,
  foundationPages,
  type ComponentGroup,
} from './data.ts';
import { hrefFor, navigate, SITE_NAV, type Route } from './router.ts';
import { useSettings } from './settings.tsx';

import { CausticMark } from './brand.tsx';

const isCurrent = (route: Route, key: string) =>
  route.page === key ||
  (route.page === 'foundation' && key === `f:${route.slug}`) ||
  (route.page === 'component' && key === `c:${route.id}`);

function SidebarLink({
  href,
  current,
  icon,
  topLevel = false,
  children,
}: {
  href: string;
  current: boolean;
  icon?: ReactNode;
  topLevel?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      aria-current={current ? 'page' : undefined}
      className={`flex items-center gap-8 px-8 font-ui no-underline transition-colors duration-quick ${
        topLevel ? 'h-36 rounded-md text-body' : 'h-32 rounded-sm text-small'
      } ${
        current
          ? 'bg-fill-selected font-medium text-text'
          : 'font-normal text-text-secondary hover:bg-fill-hover hover:text-text'
      }`}
    >
      {icon ? (
        <span
          className={`inline-flex flex-none items-center justify-center ${
            topLevel ? 'size-icon-md [&_svg]:size-icon-md' : 'size-icon-sm [&_svg]:size-icon-sm'
          } ${current ? 'text-text-secondary' : 'text-text-tertiary'}`}
        >
          {icon}
        </span>
      ) : null}
      <span className="truncate">{children}</span>
    </a>
  );
}

function CollapsibleSection({
  title,
  count,
  badge,
  open,
  onToggle,
  children,
}: {
  title: string;
  count?: number;
  badge?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Button
        type="button"
        variant="ghost"
        size="md"
        aria-expanded={open}
        onClick={onToggle}
        className="w-full justify-between px-8 text-left [&_svg]:size-icon-sm"
      >
        <span className="flex min-w-0 items-center gap-8">
          {open ? (
            <ChevronDown className="flex-none text-text-tertiary" />
          ) : (
            <ChevronRight className="flex-none text-text-tertiary" />
          )}
          <span className="truncate">{title}</span>
          {badge ? (
            <span className="rounded-full bg-surface-muted px-8 py-2 font-ui text-caption font-normal text-text-secondary">
              {badge}
            </span>
          ) : null}
        </span>
        {count !== undefined ? (
          <span className="font-ui text-caption font-normal tabular-nums text-text-tertiary">
            {count}
          </span>
        ) : null}
      </Button>
      {open ? <div className="grid gap-2 pl-8">{children}</div> : null}
    </div>
  );
}

const AGENT_LINKS = [
  { key: 'agents', label: 'CLI & setup', href: hrefFor.agents, Icon: Terminal },
  {
    key: 'design-language',
    label: 'Design language',
    href: hrefFor.designLanguage,
    Icon: BookOpen,
  },
  { key: 'principles', label: 'Principles', href: hrefFor.principles, Icon: Scale },
] as const;

function foundationIcon(slug: string): JSX.Element {
  switch (slug) {
    case 'color':
      return <Palette />;
    case 'semantic':
      return <Contrast />;
    case 'contrast':
      return <Eye />;
    case 'typography':
      return <Type />;
    case 'space':
      return <LayoutGrid />;
    case 'radius':
      return <Square />;
    case 'sizes':
      return <Maximize />;
    case 'elevation':
      return <Layers />;
    case 'surfaces':
      return <SlidersHorizontal />;
    case 'motion':
      return <Zap />;
    case 'icons':
      return <Sparkles />;
    default:
      return <Palette />;
  }
}

function activeGroupIdOf(route: Route): string | null {
  if (route.page === 'foundation') return 'foundation';
  if (route.page === 'agents' || route.page === 'design-language' || route.page === 'principles') {
    return 'agents';
  }
  if (route.page === 'component') {
    const found = componentGroups.find((g) => g.items.some((i) => i.id === route.id));
    return found?.id ?? null;
  }
  return null;
}

function filterGroupsByQuery(groups: ComponentGroup[], q: string): ComponentGroup[] {
  return groups
    .map((g) => ({
      ...g,
      items: q
        ? g.items.filter(
            (s) =>
              s.name.toLowerCase().includes(q) ||
              s.id.includes(q) ||
              g.title.toLowerCase().includes(q),
          )
        : g.items,
    }))
    .filter((g) => g.items.length > 0);
}

function Nav({ route, query }: { route: Route; query: string }) {
  const q = query.trim().toLowerCase();
  const activeGroup = activeGroupIdOf(route);

  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => ({
    agents: activeGroup === 'agents',
    foundation: activeGroup === 'foundation',
    actions: true,
    'text-fields': true,
    ...(activeGroup ? { [activeGroup]: true } : {}),
  }));

  // Auto-open the group containing the active route during navigation.
  const [lastActive, setLastActive] = useState<string | null>(activeGroup);
  if (activeGroup !== lastActive) {
    setLastActive(activeGroup);
    if (activeGroup) {
      setExpanded((prev) => (prev[activeGroup] ? prev : { ...prev, [activeGroup]: true }));
    }
  }

  const toggle = (id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const filteredCore = useMemo(() => filterGroupsByQuery(coreComponentGroups, q), [q]);
  const filteredAgent = useMemo(
    () => (agentComponentGroup ? filterGroupsByQuery([agentComponentGroup], q)[0] : undefined),
    [q],
  );
  const filteredFoundation = useMemo(
    () =>
      q
        ? foundationPages.filter(
            (p) =>
              p.title.toLowerCase().includes(q) || p.slug.includes(q) || 'foundation'.includes(q),
          )
        : foundationPages,
    [q],
  );
  const filteredAgentLinks = useMemo(
    () =>
      q
        ? AGENT_LINKS.filter(
            (g) => g.label.toLowerCase().includes(q) || 'agents & grammar'.includes(q),
          )
        : AGENT_LINKS,
    [q],
  );

  const hasResults =
    !q ||
    filteredCore.length > 0 ||
    filteredAgent !== undefined ||
    filteredFoundation.length > 0 ||
    filteredAgentLinks.length > 0;

  return (
    <nav aria-label="Documentation" className="grid gap-12">
      {!q ? (
        <div className="grid gap-2">
          <SidebarLink
            topLevel
            href={hrefFor.home}
            current={isCurrent(route, 'home')}
            icon={<House />}
          >
            Overview
          </SidebarLink>
          <SidebarLink
            topLevel
            href={hrefFor.install}
            current={isCurrent(route, 'install')}
            icon={<Download />}
          >
            Install
          </SidebarLink>
          <SidebarLink
            topLevel
            href={hrefFor.showcase}
            current={isCurrent(route, 'showcase')}
            icon={<LayoutGrid />}
          >
            Showcase
          </SidebarLink>
          <SidebarLink
            topLevel
            href={hrefFor.archetypes}
            current={isCurrent(route, 'archetypes') || route.page === 'archetype'}
            icon={<LayoutTemplate />}
          >
            Archetypes
          </SidebarLink>
          <SidebarLink
            topLevel
            href={hrefFor.icons}
            current={isCurrent(route, 'icons')}
            icon={<Sparkles />}
          >
            Icons
          </SidebarLink>
        </div>
      ) : null}

      {filteredAgentLinks.length > 0 || filteredFoundation.length > 0 ? (
        <div className="grid gap-2 border-t border-border-subtle pt-12">
          {filteredAgentLinks.length > 0 ? (
            <CollapsibleSection
              title="Agents & Grammar"
              count={filteredAgentLinks.length}
              open={Boolean(q) || Boolean(expanded['agents'])}
              onToggle={() => toggle('agents')}
            >
              {filteredAgentLinks.map((g) => {
                const Icon = g.Icon;
                return (
                  <SidebarLink
                    key={g.key}
                    href={g.href}
                    current={isCurrent(route, g.key)}
                    icon={<Icon />}
                  >
                    {g.label}
                  </SidebarLink>
                );
              })}
            </CollapsibleSection>
          ) : null}

          {filteredFoundation.length > 0 ? (
            <CollapsibleSection
              title="Foundation"
              count={filteredFoundation.length}
              open={Boolean(q) || Boolean(expanded['foundation'])}
              onToggle={() => toggle('foundation')}
            >
              {filteredFoundation.map((p) => (
                <SidebarLink
                  key={p.slug}
                  href={hrefFor.foundation(p.slug)}
                  current={isCurrent(route, `f:${p.slug}`)}
                  icon={foundationIcon(p.slug)}
                >
                  {p.title}
                </SidebarLink>
              ))}
            </CollapsibleSection>
          ) : null}
        </div>
      ) : null}

      {filteredCore.length > 0 ? (
        <div className="grid gap-8 border-t border-border-subtle pt-12">
          <span className="px-8 font-ui text-small font-medium text-text-secondary">
            Core Primitives
          </span>
          <div className="grid gap-2">
            {filteredCore.map((g) => (
              <CollapsibleSection
                key={g.id}
                title={g.title}
                count={g.items.length}
                open={Boolean(q) || Boolean(expanded[g.id])}
                onToggle={() => toggle(g.id)}
              >
                {g.items.map((s) => (
                  <SidebarLink
                    key={s.id}
                    href={hrefFor.component(s.id)}
                    current={isCurrent(route, `c:${s.id}`)}
                  >
                    {s.name}
                  </SidebarLink>
                ))}
              </CollapsibleSection>
            ))}
          </div>
        </div>
      ) : null}

      {filteredAgent ? (
        <div className="grid gap-2 border-t border-border-subtle pt-12">
          <CollapsibleSection
            title={filteredAgent.title}
            badge="Preview"
            count={filteredAgent.items.length}
            open={Boolean(q) || Boolean(expanded[filteredAgent.id])}
            onToggle={() => toggle(filteredAgent.id)}
          >
            {filteredAgent.items.map((s) => (
              <SidebarLink
                key={s.id}
                href={hrefFor.component(s.id)}
                current={isCurrent(route, `c:${s.id}`)}
              >
                {s.name}
              </SidebarLink>
            ))}
          </CollapsibleSection>
        </div>
      ) : null}

      {!hasResults ? (
        <p className="m-0 px-8 font-ui text-body text-text-tertiary">No page matches “{query}”.</p>
      ) : null}
    </nav>
  );
}

export function Shell({ route, children }: { route: Route; children: ReactNode }): JSX.Element {
  const [open, setOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { theme, set } = useSettings();

  // Close mobile drawer when route changes.
  const [shownRoute, setShownRoute] = useState(route);
  if (shownRoute !== route) {
    setShownRoute(route);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return undefined;
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [open]);

  const commandGroups = useMemo<CommandPaletteGroup[]>(() => {
    const groups: CommandPaletteGroup[] = [
      {
        label: 'Start',
        items: [
          {
            value: hrefFor.home,
            label: 'Overview',
            description: 'Docs home and component directory',
            icon: <House />,
          },
          {
            value: hrefFor.install,
            label: 'Install',
            description: 'Setup tokens, Tailwind v4 and CLI',
            icon: <Download />,
          },
          {
            value: hrefFor.showcase,
            label: 'Showcase',
            description: 'Production SaaS sample screens built with Caustic',
            icon: <LayoutGrid />,
          },
          {
            value: hrefFor.archetypes,
            label: 'Archetypes',
            description: 'Frames, sections and modules, drawn slot by slot',
            icon: <LayoutTemplate />,
          },
          {
            value: hrefFor.icons,
            label: 'Icons',
            description: 'Caustic dedicated icon catalog',
            icon: <Sparkles />,
          },
        ],
      },
      {
        label: 'Agents & Grammar',
        items: [
          {
            value: hrefFor.agents,
            label: 'CLI & setup',
            description: 'Routing catalog, CLI and checks',
            icon: <Terminal />,
          },
          {
            value: hrefFor.designLanguage,
            label: 'Design language',
            description: 'Foundation tokens and decisions',
            icon: <BookOpen />,
          },
          {
            value: hrefFor.principles,
            label: 'Principles',
            description: 'Component rules and usage guide',
            icon: <Scale />,
          },
        ],
      },
      {
        label: 'Foundation',
        items: foundationPages.map((p) => ({
          value: hrefFor.foundation(p.slug),
          label: p.title,
          description: `Foundation / ${p.slug}`,
          icon: foundationIcon(p.slug),
        })),
      },
      {
        label: 'Releases',
        items: [
          {
            value: hrefFor.changelog,
            label: 'Changelog',
            description: 'Release history',
            icon: <History />,
          },
        ],
      },
      {
        label: 'Site',
        items: SITE_NAV.filter((item) => item.id !== 'docs').map((item) => ({
          value: item.href,
          label: item.label,
          description: 'Leaves the docs',
        })),
      },
      {
        label: 'Archetypes',
        items: catalog.archetypes.map((a) => ({
          value: hrefFor.archetype(a.id),
          label: a.name,
          description: a.bestFor,
        })),
      },
      ...componentGroups.map((g) => ({
        label: g.section === 'agent' ? `${g.title} (Preview)` : g.title,
        items: g.items.map((c) => ({
          value: hrefFor.component(c.id),
          label: c.name,
          description: c.intent,
        })),
      })),
    ];
    return groups;
  }, []);

  return (
    <div className="min-h-screen bg-bg font-ui text-text">
      <header className="sticky top-0 z-30 flex h-48 items-center gap-12 border-b border-border-subtle bg-bg px-12 min-[900px]:px-24">
        <div className="min-[900px]:hidden">
          <IconButton
            size="sm"
            variant="ghost"
            label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls="docs-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X /> : <Menu />}
          </IconButton>
        </div>

        <div className="flex items-center gap-8">
          <a
            href={hrefFor.site}
            aria-label="Caustic, to the product page"
            className="inline-flex items-center gap-8 font-ui text-body font-medium tracking-[-0.01em] text-text no-underline"
          >
            <CausticMark size={16} />
            <span>Caustic</span>
          </a>
          <a
            href={hrefFor.home}
            className="font-ui text-body font-normal text-text-secondary no-underline hover:text-text max-[520px]:hidden min-[900px]:hidden"
          >
            Docs
          </a>
          <a
            href={hrefFor.changelog}
            aria-label="View changelog"
            className="no-underline max-[640px]:hidden"
          >
            <Badge size="xs" variant="soft" className="tabular-nums">
              v
              {catalog.version.includes('-')
                ? catalog.version
                : catalog.version.split('.').slice(0, 2).join('.')}
            </Badge>
          </a>
        </div>

        {/* The site navigation, the same four items the product pages show. In the drawer under 900px. */}
        <nav aria-label="Site" className="flex items-center gap-2 max-[899px]:hidden">
          {SITE_NAV.map((item) => (
            <Button key={item.id} asChild size="sm" variant={item.id === 'docs' ? 'soft' : 'ghost'}>
              <a href={item.href} aria-current={item.id === 'docs' ? 'page' : undefined}>
                {item.label}
              </a>
            </Button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-12">
          <Button
            size="sm"
            variant="soft"
            radius="full"
            iconStart={<Search />}
            onClick={() => setPaletteOpen(true)}
            aria-label="Quick search documentation"
            className="ps-12 pe-6 text-text-secondary hover:text-text"
          >
            <span className="max-[640px]:hidden">Search {componentIds.length} components</span>
            <Kbd size="xs" radius="full" className="max-[640px]:hidden">
              ⌘K
            </Kbd>
          </Button>

          <Button
            size="sm"
            variant="soft"
            radius="full"
            iconStart={theme === 'dark' ? <Sun /> : <Moon />}
            aria-label="Toggle color theme"
            onClick={() => set({ theme: theme === 'dark' ? 'light' : 'dark' })}
          >
            <span className="max-[520px]:hidden">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </Button>
        </div>
      </header>

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        shortcut="mod+k"
        label="Quick jump to docs and components"
        placeholder="Jump to component, foundation or guide…"
        groups={commandGroups}
        emptyMessage="No matching page."
        onSelect={(href) => navigate(href)}
      />

      {open ? (
        <div
          aria-hidden
          className="fixed inset-0 z-30 bg-scrim min-[900px]:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <div className="grid min-[900px]:grid-cols-[15.5rem_minmax(0,1fr)]">
        <aside
          id="docs-nav"
          aria-label="Navigation"
          className={[
            'z-40 grid content-start gap-12 overflow-y-auto bg-bg px-8 py-12 scrollbar-none',
            'min-[900px]:sticky min-[900px]:top-48 min-[900px]:h-[calc(100vh-3rem)] min-[900px]:border-r min-[900px]:border-border-subtle',
            'max-[899px]:fixed max-[899px]:inset-y-0 max-[899px]:left-0 max-[899px]:top-48 max-[899px]:w-[min(20rem,calc(100%-2.5rem))] max-[899px]:border-r max-[899px]:border-border-subtle max-[899px]:shadow-lg max-[899px]:transition-transform max-[899px]:duration-gentle max-[899px]:ease-spring',
            open ? '' : 'max-[899px]:-translate-x-[110%] max-[899px]:invisible',
          ].join(' ')}
        >
          <Input
            size="sm"
            variant="soft"
            aria-label="Filter navigation"
            placeholder="Filter…"
            prefix={<Search />}
            value={query}
            onValueChange={setQuery}
          />
          <Nav route={route} query={query} />
          <nav
            aria-label="Site"
            className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-10 min-[900px]:hidden"
          >
            {SITE_NAV.filter((item) => item.id !== 'docs').map((item) => (
              <Button key={item.id} asChild size="sm" variant="ghost">
                <a href={item.href}>{item.label}</a>
              </Button>
            ))}
          </nav>
          <div className="flex items-center justify-between gap-8 border-t border-border-subtle px-8 pt-10 font-ui text-caption text-text-tertiary">
            <span className="tabular-nums">{componentIds.length} components</span>
            <a
              href={hrefFor.changelog}
              aria-current={isCurrent(route, 'changelog') ? 'page' : undefined}
              className={`inline-flex items-center gap-4 no-underline transition-colors duration-quick hover:text-text ${
                isCurrent(route, 'changelog') ? 'font-medium text-text' : 'text-text-tertiary'
              }`}
            >
              <History className="size-icon-sm" />
              <span>Changelog</span>
            </a>
          </div>
        </aside>
        <main className="min-w-0 bg-bg">{children}</main>
      </div>
    </div>
  );
}

/** The layout of every docs page: the shell with the page inside it, and the toasts the pages raise. */
export function DocsLayout({
  route,
  children,
}: {
  route: Route;
  children: ReactNode;
}): JSX.Element {
  return (
    <>
      <Shell route={route}>{children}</Shell>
      <Toaster label="Notifications" />
    </>
  );
}
