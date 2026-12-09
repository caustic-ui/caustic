import { type JSX, type ReactNode } from 'react';
import {
  Avatar,
  Badge,
  Breadcrumb,
  BreadcrumbCurrent,
  BreadcrumbItem,
  Button,
  Progress,
  Stepper,
  Table,
  Timeline,
  TimelineItem,
  type StepperStep,
  type TableColumn,
  type TableRow,
  NavList,
  NavListGroup,
  NavListItem,
} from '@caustic-ui/react';

/*
 * A real Caustic screen, used as the landing page's product surface: the detail
 * page of one release while it rolls out. Every part is an unmodified
 * @caustic-ui/react component laid out with theme utilities, and the file
 * passes `caustic check`.
 */

type Risk = 'Low' | 'Medium';

type Change = {
  id: string;
  pr: string;
  title: string;
  area: string;
  author: string;
  color: 'coral' | 'iris' | 'mint' | 'amber' | 'slate';
  risk: Risk;
  size: string;
};

const CHANGES: Change[] = [
  { id: 'c1', pr: '2184', title: 'Seat limit notice in the invite dialog', area: 'Team', author: 'Mina Park', color: 'coral', risk: 'Low', size: '+182 −40' },
  { id: 'c2', pr: '2179', title: 'Invoice export as CSV and PDF', area: 'Billing', author: 'Jun Seo', color: 'iris', risk: 'Medium', size: '+611 −97' },
  { id: 'c3', pr: '2171', title: 'Retry webhooks with backoff', area: 'Platform', author: 'Ana Ruiz', color: 'mint', risk: 'Medium', size: '+248 −63' },
  { id: 'c4', pr: '2166', title: 'Keyboard order in the command palette', area: 'Shell', author: 'Tom Ek', color: 'amber', risk: 'Low', size: '+54 −31' },
  { id: 'c5', pr: '2160', title: 'Usage chart keeps its range on reload', area: 'Usage', author: 'Mina Park', color: 'coral', risk: 'Low', size: '+29 −12' },
  { id: 'c6', pr: '2152', title: 'Audit log filter by actor', area: 'Security', author: 'Ivo Lang', color: 'slate', risk: 'Low', size: '+133 −18' },
];

const CHANGE_BY_ID: ReadonlyMap<string, Change> = new Map(CHANGES.map((change) => [change.id, change]));

const COLUMNS: TableColumn[] = [
  { key: 'title', header: 'Change' },
  { key: 'area', header: 'Area', width: 112 },
  { key: 'author', header: 'Author', width: 160 },
  { key: 'risk', header: 'Risk', width: 88 },
  { key: 'size', header: 'Lines', align: 'end', width: 96 },
];

function renderChangeCell(row: TableRow, column: TableColumn): ReactNode {
  const change = CHANGE_BY_ID.get(row.id);
  if (!change) return null;
  if (column.key === 'title') {
    return (
      <span className="flex min-w-0 items-baseline gap-8">
        <span className="tabular-nums text-text-tertiary">#{change.pr}</span>
        <span className="truncate text-text">{change.title}</span>
      </span>
    );
  }
  if (column.key === 'area') {
    return <span className="truncate text-text-secondary">{change.area}</span>;
  }
  if (column.key === 'author') {
    return (
      <span className="flex items-center gap-8">
        <Avatar name={change.author} color={change.color} size="xs" />
        <span className="truncate">{change.author}</span>
      </span>
    );
  }
  if (column.key === 'risk') {
    return (
      <Badge
        variant="soft"
        size="xs"
        tone={change.risk === 'Medium' ? 'warning' : 'neutral'}
        data-c={change.risk === 'Medium' ? 'warning' : undefined}
      >
        {change.risk}
      </Badge>
    );
  }
  return <span className="whitespace-nowrap tabular-nums text-text-secondary">{change.size}</span>;
}

const STAGES: StepperStep[] = [
  { label: 'Build', description: '3m 12s' },
  { label: 'Canary', description: '1%, 30 min' },
  { label: 'Early', description: '25%, now', busy: true },
  { label: 'Half', description: '50%' },
  { label: 'Everyone', description: '100%' },
];

interface MetricProps {
  readonly label: string;
  readonly value: string;
  readonly unit?: string;
  readonly meta: string;
  readonly children?: ReactNode;
}

/** TL3-3: eyebrow, stat, meta. Columns are separated by space, not by cards. */
function Metric({ label, value, unit, meta, children }: MetricProps): JSX.Element {
  return (
    <div data-g="metric" className="flex min-w-0 flex-col gap-4">
      <span data-t="eyebrow" className="text-small font-medium text-text-secondary">
        {label}
      </span>
      <span className="flex items-baseline gap-4">
        <span data-t="stat" className="text-stat font-normal tabular-nums text-text">
          {value}
        </span>
        {unit ? <span className="text-body text-text-tertiary">{unit}</span> : null}
      </span>
      {children}
      <span data-t="meta" className="text-small text-text-tertiary">
        {meta}
      </span>
    </div>
  );
}

export function ReleaseConsoleScreen(): JSX.Element {
  return (
    <div className="flex h-full min-h-0 bg-bg font-ui text-text">
      <aside className="flex w-240 shrink-0 flex-col gap-16 border-e border-border-subtle p-16">
        <span className="px-8 text-body font-medium text-text">Acme Cloud</span>
        <NavList aria-label="Product">
          <NavListGroup heading="Ship">
            <NavListItem>Overview</NavListItem>
            <NavListItem current count={3}>
              Releases
            </NavListItem>
            <NavListItem>Environments</NavListItem>
            <NavListItem>Feature flags</NavListItem>
          </NavListGroup>
          <NavListGroup heading="Watch">
            <NavListItem count={1}>Incidents</NavListItem>
            <NavListItem>Usage</NavListItem>
            <NavListItem>Audit log</NavListItem>
          </NavListGroup>
          <NavListGroup heading="Workspace">
            <NavListItem count={12}>Members</NavListItem>
            <NavListItem>Billing</NavListItem>
          </NavListGroup>
        </NavList>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header data-g="bar" className="flex items-center justify-between gap-16 border-b border-border-subtle px-32 py-12">
        <Breadcrumb aria-label="Location">
          <BreadcrumbItem>Acme Cloud</BreadcrumbItem>
          <BreadcrumbItem>Releases</BreadcrumbItem>
          <BreadcrumbCurrent>4.12</BreadcrumbCurrent>
        </Breadcrumb>
        <div className="flex items-center gap-8">
          <Button variant="ghost" size="sm" data-g="quiet">
            Roll back
          </Button>
          <Button variant="solid" size="sm" data-g="primary">
            Promote to 50%
          </Button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 auto-rows-max content-start gap-32 px-32 py-32">
        <div data-g="head" className="flex items-end justify-between gap-32">
          <div className="flex min-w-0 flex-col gap-12">
            <div className="flex items-center gap-8">
              <Badge variant="soft" tone="info" size="xs" dot data-c="info">
                Rolling out
              </Badge>
              <span className="text-small text-text-tertiary">
                Started 14:02 by Mina Park, 38 minutes ago
              </span>
            </div>
            <h2 data-t="display" className="text-display font-normal text-balance text-text">
              Release 4.12{' '}
              <span className="text-text-secondary">Seat limits and invoice exports</span>
            </h2>
          </div>
          <span className="shrink-0 font-mono text-code-sm text-text-tertiary">main @ 9f3c2ab</span>
        </div>

        <div data-g="metrics" className="grid grid-cols-4 gap-32 border-t border-border-subtle pt-24">
          <Metric label="Rollout" value="25" unit="% of traffic" meta="Next stage unlocks at 14:55">
            <Progress value={25} label="Rollout" size="xs" />
          </Metric>
          <Metric label="Error rate" value="0.08" unit="%" meta="Limit 0.50%, baseline 0.07%" />
          <Metric label="Latency, p95" value="212" unit="ms" meta="4 ms faster than 4.11" />
          <Metric label="Crash-free sessions" value="99.97" unit="%" meta="18,204 sessions on 4.12" />
        </div>

        <div data-g="stages">
          <Stepper value={3} steps={STAGES} size="sm" />
        </div>

        <div data-g="cols" className="grid grid-cols-[minmax(0,1fr)_360px] gap-32">
          <section className="flex min-w-0 flex-col gap-12">
            <div data-g="changes-head" className="flex items-baseline justify-between gap-8">
              <h3 data-t="title-sm" className="text-title-sm font-medium text-text">Changes</h3>
              <span className="text-small tabular-nums text-text-tertiary">6 of 14</span>
            </div>
            <Table
              data-g="table"
              aria-label="Changes in release 4.12"
              columns={COLUMNS}
              rows={CHANGES}
              renderCell={renderChangeCell}
              rowLabel={(row) => CHANGE_BY_ID.get(row.id)?.title ?? row.id}
            />
          </section>

          <section className="flex min-w-0 flex-col gap-12">
            <h3 className="text-title-sm font-medium text-text">Activity</h3>
            <Timeline aria-label="Release activity" size="sm">
              <TimelineItem running title="Early access, 25%" detail="Watching error rate" time="now" />
              <TimelineItem title="Canary passed" detail="30 min at 1%, no alerts" time="14:36" />
              <TimelineItem title="Design check passed" detail="0 errors in 212 files" time="14:01" />
              <TimelineItem title="Build 8841 finished" detail="3m 12s, 1,204 tests" time="13:58" />
              <TimelineItem title="Release branch cut" detail="14 changes from main" time="13:41" />
            </Timeline>
          </section>
        </div>
      </div>
      </div>
    </div>
  );
}
