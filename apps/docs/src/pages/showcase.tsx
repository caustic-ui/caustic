import { useEffect, useMemo, useState, type JSX } from 'react';
import {
  ChevronRight,
  ChevronsUpDown,
  Compass,
  CreditCard,
  Layers,
  Maximize2,
  Minimize2,
  Search,
  Settings,
  Users,
} from '@caustic-ui/icons';
import {
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellSidebar,
  AppShellSidebarTrigger,
  Avatar,
  Badge,
  Button,
  CommandPalette,
  Kbd,
  Menu,
  MenuItem,
  MenuSeparator,
  NavList,
  NavListGroup,
  NavListItem,
  PageContainer,
  Progress,
  Switch,
  Tooltip,
  toast,
  type CommandPaletteGroup,
} from '@caustic-ui/react';
import { BillingScreen } from '../showcase/billing-screen.tsx';
import { SettingsScreen } from '../showcase/settings-screen.tsx';
import { TeamScreen } from '../showcase/team-screen.tsx';
import { OnboardingScreen } from '../showcase/onboarding-screen.tsx';

type ScreenKey = 'billing' | 'team' | 'settings' | 'onboarding';

const SCREENS = [
  { id: 'billing', label: 'Overview & Billing', shortLabel: 'Billing', group: 'revenue' },
  { id: 'onboarding', label: 'Plan & Onboarding', shortLabel: 'Plan', group: 'revenue' },
  { id: 'team', label: 'Team & Access', shortLabel: 'Team', group: 'organization' },
  { id: 'settings', label: 'Workspace Settings', shortLabel: 'Settings', group: 'organization' },
] as const;

const SCREEN_LABEL: Record<ScreenKey, string> = {
  billing: 'Overview & Billing',
  onboarding: 'Plan & Onboarding',
  team: 'Team & Access',
  settings: 'Workspace Settings',
};

const WORKSPACES = [
  { id: 'prod', name: 'Lumen Cloud', tier: 'Pro', env: 'Production' },
  { id: 'staging', name: 'Lumen Staging', tier: 'Core', env: 'Sandbox' },
] as const;

function LumenMark(): JSX.Element {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-24 flex-none items-center justify-center rounded-xs bg-surface-inverse text-text-inverse"
    >
      <Compass className="size-icon-sm" />
    </span>
  );
}

function screenIcon(id: ScreenKey): JSX.Element {
  switch (id) {
    case 'billing':
      return <CreditCard />;
    case 'team':
      return <Users />;
    case 'settings':
      return <Settings />;
    case 'onboarding':
    default:
      return <Layers />;
  }
}

export function ShowcasePage(): JSX.Element {
  const [screen, setScreen] = useState<ScreenKey>('billing');
  const [simulateLoading, setSimulateLoading] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [workspaceId, setWorkspaceId] = useState<'prod' | 'staging'>('prod');
  const [appPaletteOpen, setAppPaletteOpen] = useState(false);

  const activeWorkspace = WORKSPACES.find((w) => w.id === workspaceId) ?? WORKSPACES[0];
  const activeScreenLabel = SCREEN_LABEL[screen];

  const selectScreen = (next: ScreenKey) => {
    setScreen(next);
    setMobileNavOpen(false);
  };

  useEffect(() => {
    if (!fullscreen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onFullscreenKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setAppPaletteOpen((prev) => !prev);
      }
    };
    document.addEventListener('keydown', onFullscreenKey, { capture: true });
    return () => {
      document.removeEventListener('keydown', onFullscreenKey, { capture: true });
      document.body.style.overflow = prevOverflow;
    };
  }, [fullscreen]);

  const appCommands = useMemo<CommandPaletteGroup[]>(
    () => [
      {
        label: 'Pages',
        items: SCREENS.map((item) => ({
          value: `nav:${item.id}`,
          label: item.label,
          description: `${activeWorkspace.name} workspace`,
          icon: screenIcon(item.id),
        })),
      },
      {
        label: 'Workspace Actions',
        items: [
          {
            value: 'act:loading',
            label: simulateLoading ? 'Disable loading preview' : 'Simulate loading states',
            description: 'Preview skeleton loaders across live views',
          },
          {
            value: 'act:fullscreen',
            label: fullscreen ? 'Exit fullscreen preview' : 'Open fullscreen app view',
            description: 'Expand Lumen Cloud across the full viewport',
            icon: fullscreen ? <Minimize2 /> : <Maximize2 />,
          },
        ],
      },
    ],
    [activeWorkspace.name, simulateLoading, fullscreen],
  );

  const handleCommandSelect = (value: string) => {
    if (value === 'nav:billing') selectScreen('billing');
    else if (value === 'nav:team') selectScreen('team');
    else if (value === 'nav:settings') selectScreen('settings');
    else if (value === 'nav:onboarding') selectScreen('onboarding');
    else if (value === 'act:loading') setSimulateLoading((prev) => !prev);
    else if (value === 'act:fullscreen') setFullscreen((prev) => !prev);
  };

  const appShell = (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex flex-col overflow-hidden bg-bg-sunken font-ui text-text'
          : 'overflow-clip rounded-xl border border-border-subtle bg-bg-sunken font-ui text-text'
      }
    >
      <AppShell
        variant="inset"
        sidebarWidth="sm"
        contained={fullscreen}
        mobileNavOpen={mobileNavOpen}
        onMobileNavOpenChange={setMobileNavOpen}
        mobileNavTitle="Lumen Cloud"
      >
        {/* Left App Sidebar (collapses into left Sheet below 900px) */}
        <AppShellSidebar label="Lumen Cloud navigation">
          {/* Workspace Switcher */}
          <div className="flex h-shell-header-h shrink-0 items-center px-8">
            <Menu
              align="start"
              trigger={
                <Button
                  variant="ghost"
                  size="md"
                  radius="md"
                  className="w-full justify-between px-8"
                >
                  <span className="flex min-w-0 items-center gap-8">
                    <LumenMark />
                    <span className="truncate text-small font-medium text-text">
                      {activeWorkspace.name}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-4">
                    <Badge variant="soft" size="xs">
                      {activeWorkspace.tier}
                    </Badge>
                    <ChevronsUpDown className="size-icon-xs text-text-tertiary" />
                  </span>
                </Button>
              }
            >
              {WORKSPACES.map((ws) => (
                <MenuItem
                  key={ws.id}
                  onSelect={() => {
                    setWorkspaceId(ws.id);
                    setMobileNavOpen(false);
                    toast({
                      tone: 'info',
                      title: `Switched to ${ws.name}`,
                      description: `${ws.env} environment active.`,
                    });
                  }}
                >
                  <span className="flex w-full items-center justify-between gap-12">
                    <span>{ws.name}</span>
                    <span className="text-caption text-text-tertiary">{ws.env}</span>
                  </span>
                </MenuItem>
              ))}
              <MenuSeparator />
              <MenuItem onSelect={() => selectScreen('onboarding')}>
                Upgrade workspace plan
              </MenuItem>
            </Menu>
          </div>

          {/* Grouped App Navigation */}
          <div className="flex-1 overflow-y-auto px-8 py-12 scrollbar-none">
            <NavList aria-label="Workspace sections" variant="ghost" size="xs">
              <NavListGroup heading="Revenue">
                <NavListItem
                  icon={<CreditCard />}
                  current={screen === 'billing'}
                  onSelect={() => selectScreen('billing')}
                >
                  Overview &amp; Billing
                </NavListItem>
                <NavListItem
                  icon={<Layers />}
                  current={screen === 'onboarding'}
                  meta="Pro"
                  onSelect={() => selectScreen('onboarding')}
                >
                  Plan &amp; Onboarding
                </NavListItem>
              </NavListGroup>

              <NavListGroup heading="Organization">
                <NavListItem
                  icon={<Users />}
                  current={screen === 'team'}
                  count="5"
                  onSelect={() => selectScreen('team')}
                >
                  Team &amp; Access
                </NavListItem>
                <NavListItem
                  icon={<Settings />}
                  current={screen === 'settings'}
                  onSelect={() => selectScreen('settings')}
                >
                  Workspace Settings
                </NavListItem>
              </NavListGroup>
            </NavList>
          </div>

          {/* Compact Nested Shell Quota Meter */}
          <div className="shrink-0 p-8">
            <div className="grid gap-8 rounded-lg border border-border-subtle bg-surface p-12">
              <div className="flex items-center justify-between gap-8">
                <span className="text-caption font-medium text-text">Monthly events</span>
                <span className="font-mono text-caption tabular-nums text-text-secondary">85%</span>
              </div>
              <Progress size="xs" value={85} tone="neutral" label="Monthly event quota" />
              <div className="flex items-center justify-between gap-8">
                <span className="font-mono text-caption tabular-nums text-text-tertiary">
                  42.8M / 50M
                </span>
                <Button
                  variant="ghost"
                  size="xs"
                  radius="sm"
                  className="px-8"
                  onClick={() => selectScreen('onboarding')}
                >
                  Upgrade
                </Button>
              </div>
            </div>
          </div>
        </AppShellSidebar>

        {/* Top App Header */}
        <AppShellHeader>
          <div className="flex min-w-0 items-center gap-8">
            <AppShellSidebarTrigger label="Toggle Lumen Cloud navigation" />
            <span className="inline-flex min-[900px]:hidden">
              <LumenMark />
            </span>
            <span className="truncate text-small text-text-tertiary">{activeWorkspace.name}</span>
            <ChevronRight className="size-icon-xs shrink-0 text-text-tertiary" />
            <span className="truncate text-small font-medium text-text">{activeScreenLabel}</span>
          </div>

          <div className="flex shrink-0 items-center gap-12">
            <Button
              variant="soft"
              size="xs"
              radius="full"
              iconStart={<Search />}
              onClick={() => setAppPaletteOpen(true)}
              aria-label="Search Lumen Cloud workspace"
            >
              <span className="hidden min-[640px]:inline">Quick jump</span>
              {fullscreen ? (
                <Kbd size="xs" className="hidden min-[640px]:inline-flex">
                  ⌘K
                </Kbd>
              ) : null}
            </Button>

            {fullscreen ? (
              <>
                <div className="hidden items-center gap-8 rounded-full border border-border-subtle bg-surface px-12 py-4 min-[720px]:flex">
                  <span className="text-caption text-text-secondary">Simulate loading</span>
                  <Switch
                    aria-label="Simulate loading state"
                    size="xs"
                    checked={simulateLoading}
                    onCheckedChange={setSimulateLoading}
                  />
                </div>
                <Button
                  variant="soft"
                  size="xs"
                  iconStart={<Minimize2 />}
                  onClick={() => setFullscreen(false)}
                >
                  Exit fullscreen
                </Button>
              </>
            ) : null}

            <Tooltip content="Mina Kang (Owner)">
              <span className="inline-flex">
                <Avatar name="Mina Kang" color="coral" size="xs" presence />
              </span>
            </Tooltip>
          </div>
        </AppShellHeader>

        {/* Main Inset Workspace Stage */}
        <AppShellMain className={fullscreen ? 'flex flex-col' : 'flex flex-col overflow-clip'}>
          {screen === 'billing' ? (
            <BillingScreen loading={simulateLoading} />
          ) : screen === 'team' ? (
            <TeamScreen loading={simulateLoading} />
          ) : screen === 'settings' ? (
            <SettingsScreen loading={simulateLoading} />
          ) : (
            <OnboardingScreen loading={simulateLoading} />
          )}
        </AppShellMain>
      </AppShell>

      <CommandPalette
        open={appPaletteOpen}
        onOpenChange={setAppPaletteOpen}
        label="Lumen Cloud quick navigation"
        placeholder="Jump to a workspace page or action…"
        groups={appCommands}
        emptyMessage="No matching workspace item."
        onSelect={handleCommandSelect}
      />
    </div>
  );

  if (fullscreen) {
    return appShell;
  }

  return (
    <PageContainer
      width="xl"
      density="compact"
      gutters="product"
      className="gap-16 py-24 min-[900px]:py-32"
    >
      {/* Quiet Showcase Utility Bar */}
      <div className="flex flex-wrap items-center justify-between gap-12 px-2">
        <div className="flex items-center gap-8">
          <span aria-hidden="true" className="size-6 rounded-full bg-success" />
          <span className="font-ui text-small font-medium text-text">Lumen Cloud</span>
          <span className="text-small text-text-tertiary">/</span>
          <span className="font-ui text-small text-text-tertiary">Live Product Preview</span>
        </div>

        <div className="flex flex-wrap items-center gap-12">
          <div className="flex items-center gap-8">
            <span className="font-ui text-small text-text-secondary">Simulate loading</span>
            <Switch
              aria-label="Simulate loading state"
              size="xs"
              checked={simulateLoading}
              onCheckedChange={setSimulateLoading}
            />
          </div>

          <Button
            variant="soft"
            size="xs"
            iconStart={<Maximize2 />}
            onClick={() => setFullscreen(true)}
          >
            Fullscreen
          </Button>
        </div>
      </div>

      {/* Product Application Window */}
      {appShell}
    </PageContainer>
  );
}
