import { Compass, Inbox, Layers, Settings } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  AppShell,
  AppShellAside,
  AppShellAsideTrigger,
  AppShellHeader,
  AppShellMain,
  AppShellRail,
  AppShellSidebar,
  AppShellSidebarHeader,
  AppShellSidebarTrigger,
  type AppShellProps,
} from './app-shell.tsx';

type Props = Partial<AppShellProps>;

const NAV_ITEMS = ['Overview', 'Deployments', 'Analytics', 'Billing', 'Settings'];
const CHANNELS = ['Metrics', 'Logs', 'Traces', 'Alerts', 'Dashboards'];

export const fixture: Fixture = defineFixture({
  id: 'app-shell',
  playgroundDefaults: {
    variant: 'connected',
    sidebarWidth: 'sm',
    trafficLightInset: true,
    contained: true,
  },
  render: (props: Props) => (
    <div className="h-[360px] w-[960px] max-w-full overflow-hidden rounded-md border border-border-subtle">
      <AppShell variant="connected" sidebarWidth="sm" trafficLightInset contained {...props}>
        <AppShellSidebar>
          <AppShellSidebarHeader draggable>
            <span className="font-ui text-title-sm font-medium text-balance text-text">
              Workspace
            </span>
          </AppShellSidebarHeader>
          <nav aria-label="Workspace sections" className="flex flex-col gap-4 p-12">
            {NAV_ITEMS.map((item, i) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                aria-current={i === 0 ? 'page' : undefined}
                className={
                  i === 0
                    ? 'rounded-sm bg-fill-selected px-8 py-4 font-ui text-body font-medium text-text'
                    : 'rounded-sm px-8 py-4 font-ui text-body text-text-secondary hover:bg-fill-hover'
                }
              >
                {item}
              </a>
            ))}
          </nav>
        </AppShellSidebar>
        <AppShellHeader draggable>
          <div className="flex items-center gap-8">
            <AppShellSidebarTrigger />
            <span className="font-ui text-title-sm font-medium text-balance text-text">
              Overview
            </span>
          </div>
          <div className="flex items-center gap-8">
            <Button size="xs">New project</Button>
            <AppShellAsideTrigger />
          </div>
        </AppShellHeader>
        <AppShellMain>
          <div className="flex flex-col gap-16 p-24">
            <h2 className="font-ui text-title font-normal text-balance text-text">
              Active environments
            </h2>
            <p className="max-w-measure-body font-ui text-body text-pretty text-text-secondary">
              Connected desktop chrome frames the workspace stage with a continuous sunken rail,
              sidebar and draggable titlebar.
            </p>
          </div>
        </AppShellMain>
        <AppShellAside width="toc">
          <div className="flex flex-col gap-8 p-16">
            <span className="font-ui text-caption uppercase tracking-kicker text-text-tertiary">
              Summary
            </span>
            <span className="font-ui text-small text-text-secondary">All regions operational</span>
          </div>
        </AppShellAside>
      </AppShell>
    </div>
  ),
  examples: {
    dualRail: () => (
      <div className="h-[340px] w-full overflow-hidden rounded-md border border-border-subtle">
        <AppShell variant="connected" headerSpan="full" trafficLightInset contained>
          <AppShellHeader draggable>
            <div className="flex items-center gap-8">
              <AppShellSidebarTrigger />
              <span className="font-ui text-title-sm font-medium text-balance text-text">
                Observability
              </span>
            </div>
            <Button size="xs">Create alert</Button>
          </AppShellHeader>
          <AppShellRail>
            <IconButton label="Explore" size="sm" variant="soft" radius="sm">
              <Compass />
            </IconButton>
            <IconButton label="Inbox" size="sm" variant="ghost" radius="sm">
              <Inbox />
            </IconButton>
            <IconButton label="Stacks" size="sm" variant="ghost" radius="sm">
              <Layers />
            </IconButton>
            <IconButton label="Settings" size="sm" variant="ghost" radius="sm">
              <Settings />
            </IconButton>
          </AppShellRail>
          <AppShellSidebar>
            <nav aria-label="Observability sections" className="flex flex-col gap-4 p-12">
              {CHANNELS.map((item, i) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  aria-current={i === 0 ? 'page' : undefined}
                  className={
                    i === 0
                      ? 'rounded-sm bg-fill-selected px-8 py-4 font-ui text-body font-medium text-text'
                      : 'rounded-sm px-8 py-4 font-ui text-body text-text-secondary hover:bg-fill-hover'
                  }
                >
                  {item}
                </a>
              ))}
            </nav>
          </AppShellSidebar>
          <AppShellMain>
            <div className="flex flex-col gap-12 p-24">
              <h2 className="font-ui text-title-sm font-medium text-balance text-text">
                Service throughput
              </h2>
              <p className="max-w-measure-body font-ui text-body text-pretty text-text-secondary">
                Pair AppShellRail with a full-span draggable titlebar for multi-tier desktop tools.
              </p>
            </div>
          </AppShellMain>
        </AppShell>
      </div>
    ),
    inset: () => (
      <div className="h-[320px] w-full overflow-hidden rounded-md border border-border-subtle">
        <AppShell variant="inset" sidebarWidth="sm" contained>
          <AppShellSidebar>
            <AppShellSidebarHeader>
              <span className="font-ui text-title-sm font-medium text-balance text-text">
                Console
              </span>
            </AppShellSidebarHeader>
            <div className="flex flex-col gap-8 p-12">
              <span className="font-ui text-body text-text-secondary">Dashboard</span>
              <span className="font-ui text-body text-text-secondary">Customers</span>
              <span className="font-ui text-body text-text-secondary">Invoices</span>
            </div>
          </AppShellSidebar>
          <AppShellHeader>
            <div className="flex items-center gap-8">
              <AppShellSidebarTrigger />
              <span className="font-ui text-body font-medium text-text">Dashboard</span>
            </div>
            <Button size="xs" variant="soft">
              Export
            </Button>
          </AppShellHeader>
          <AppShellMain>
            <div className="flex flex-col gap-12 p-24">
              <h2 className="font-ui text-title-sm font-medium text-balance text-text">
                Inset stage
              </h2>
              <p className="max-w-measure-body font-ui text-body text-pretty text-text-secondary">
                The sunken outer shell frames a rounded main stage with a single subtle edge.
              </p>
            </div>
          </AppShellMain>
        </AppShell>
      </div>
    ),
  },
});
