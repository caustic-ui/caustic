import { useMemo, useState, type JSX, type ReactNode } from 'react';
import {
  Avatar,
  Badge,
  Breadcrumb,
  BreadcrumbCurrent,
  BreadcrumbItem,
  Button,
  CardMeta,
  CardSpacer,
  CardTitle,
  Dialog,
  DialogClose,
  Field,
  Input,
  Kbd,
  NavList,
  NavListGroup,
  NavListItem,
  Progress,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectGroup,
  SelectOption,
  Switch,
  Table,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Timeline,
  TimelineItem,
  WellCard,
  WellCardFooter,
  WellCardHeader,
  WellCardPanel,
  type TableColumn,
  type TableRow,
} from '@caustic-ui/react';
import {
  Bell,
  Bot,
  ClipboardCheck,
  Database,
  Download,
  EvalCheck,
  FlaskConical,
  Prompt,
  Search,
  Settings,
  TracePath,
} from '@caustic-ui/icons';
import { ScreenNotice, signedNumber, sortRows, useNotice, type SortState } from './kit.tsx';
import { RunTab, runTabOf, type RunTabId } from './showcase/tabs.tsx';

/*
 * The landing page's hero product surface: one run of an evaluation suite for
 * a support agent, in a workspace that tests agents before they ship. A framed
 * focal card (pass rate over the last 14 nightly runs) sits over an unframed
 * table of suites, beside a quiet rail with the release gate and the activity
 * of the run. Every part is an unmodified @caustic-ui/react component laid out
 * with theme utilities, and the file passes `caustic check`.
 *
 * The screen works like the product would when it is live (the theme tool):
 * the tabs switch, the suites filter by gate state, compare against another
 * baseline, sort and can be chosen, and the actions of the header open a
 * dialog or confirm. On the landing page it sits in a fixed, inert frame, so
 * what it shows at rest is what counts there; `sortable` (the sort buttons in
 * the table header) is therefore off unless asked for.
 *
 * The figures add up: 8 suites, 1,240 cases, 1,173 passed (94.6%), 67 failed.
 */

type SuiteState = 'Passing' | 'At risk' | 'Below floor';

type Suite = {
  id: string;
  name: string;
  scope: string;
  owner: string;
  color: 'coral' | 'iris' | 'mint' | 'amber' | 'slate';
  cases: number;
  passed: number;
  rate: number;
  delta: string;
  state: SuiteState;
};

const SUITES: Suite[] = [
  {
    id: 's1',
    name: 'Order status and tracking',
    scope: 'Lookup',
    owner: 'Dana Whitfield',
    color: 'coral',
    cases: 260,
    passed: 256,
    rate: 98.5,
    delta: '+1.5',
    state: 'Passing',
  },
  {
    id: 's2',
    name: 'Refunds and returns',
    scope: 'Policy',
    owner: 'Priya Nair',
    color: 'iris',
    cases: 220,
    passed: 190,
    rate: 86.4,
    delta: '−3.2',
    state: 'Below floor',
  },
  {
    id: 's3',
    name: 'Billing disputes',
    scope: 'Policy',
    owner: 'Marcus Oyelaran',
    color: 'mint',
    cases: 180,
    passed: 172,
    rate: 95.6,
    delta: '+3.9',
    state: 'Passing',
  },
  {
    id: 's4',
    name: 'Account access',
    scope: 'Security',
    owner: 'Sofia Lindqvist',
    color: 'amber',
    cases: 160,
    passed: 157,
    rate: 98.1,
    delta: '+1.3',
    state: 'Passing',
  },
  {
    id: 's5',
    name: 'Escalation to a person',
    scope: 'Handoff',
    owner: 'Priya Nair',
    color: 'iris',
    cases: 140,
    passed: 133,
    rate: 95.0,
    delta: '+6.4',
    state: 'Passing',
  },
  {
    id: 's6',
    name: 'Tone and safety',
    scope: 'Safety',
    owner: 'Kenji Mori',
    color: 'slate',
    cases: 120,
    passed: 119,
    rate: 99.2,
    delta: '+0.8',
    state: 'Passing',
  },
  {
    id: 's7',
    name: 'Korean, Japanese and German',
    scope: 'Language',
    owner: 'Kenji Mori',
    color: 'slate',
    cases: 100,
    passed: 91,
    rate: 91.0,
    delta: '+4.0',
    state: 'At risk',
  },
  {
    id: 's8',
    name: 'Order API tool calls',
    scope: 'Tools',
    owner: 'Marcus Oyelaran',
    color: 'mint',
    cases: 60,
    passed: 55,
    rate: 91.7,
    delta: '+4.1',
    state: 'At risk',
  },
];

const SUITE_BY_ID: ReadonlyMap<string, Suite> = new Map(SUITES.map((suite) => [suite.id, suite]));

const STATE_TONE = {
  Passing: 'neutral',
  'At risk': 'warning',
  'Below floor': 'danger',
} as const;

type BaselineId = 'v37' | 'v36' | 'prod';

/* What a baseline is called in the column header, and how far its pass rates sit from those of 3.7. */
const BASELINES: Readonly<
  Record<BaselineId, { readonly header: string; readonly name: string; readonly shift: number }>
> = {
  v37: { header: 'vs 3.7', name: 'run 409, support-agent 3.7', shift: 0 },
  v36: { header: 'vs 3.6', name: 'run 402, support-agent 3.6', shift: 1.2 },
  prod: { header: 'vs prod', name: 'production, support-agent 3.7', shift: -0.4 },
};

function baselineOf(value: string): BaselineId | undefined {
  return value === 'v37' || value === 'v36' || value === 'prod' ? value : undefined;
}

/** The change of a suite against a baseline, written like the figures of 3.7 ("+1.5", "−3.2"). */
function deltaText(suite: Suite, baseline: BaselineId): string {
  if (baseline === 'v37') return suite.delta;
  const value = signedNumber(suite.delta) + BASELINES[baseline].shift;
  return `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(1)}`;
}

/** The columns of the suites table. The three wide ones can sort; the narrow ones have no room for the button. */
function suiteColumns(baseline: BaselineId, sortable: boolean): TableColumn[] {
  return [
    { key: 'name', header: 'Suite', sortable },
    { key: 'owner', header: 'Owner', width: 168, sortable },
    { key: 'cases', header: 'Cases', align: 'end', width: 72 },
    { key: 'rate', header: 'Pass rate', width: 152, sortable },
    { key: 'delta', header: BASELINES[baseline].header, align: 'end', width: 72 },
    { key: 'state', header: 'Gate', width: 112 },
  ];
}

function sortValue(suite: Suite, key: string): string | number {
  if (key === 'owner') return suite.owner;
  if (key === 'rate') return suite.rate;
  return suite.name;
}

function renderSuiteCell(row: TableRow, column: TableColumn, baseline: BaselineId): ReactNode {
  const suite = SUITE_BY_ID.get(row.id);
  if (!suite) return null;
  if (column.key === 'name') {
    return (
      <span className="flex min-w-0 items-baseline gap-8">
        <span className="truncate text-text">{suite.name}</span>
        <span className="text-text-tertiary">{suite.scope}</span>
      </span>
    );
  }
  if (column.key === 'owner') {
    return (
      <span className="flex min-w-0 items-center gap-8">
        <Avatar name={suite.owner} color={suite.color} size="xs" />
        <span className="truncate text-text-secondary">{suite.owner}</span>
      </span>
    );
  }
  if (column.key === 'cases') {
    return <span className="tabular-nums text-text-secondary">{suite.cases}</span>;
  }
  if (column.key === 'rate') {
    return (
      <span className="flex items-center gap-12">
        <Progress
          className="w-64"
          value={suite.rate}
          label={`Pass rate of ${suite.name}`}
          valueText={`${suite.rate.toFixed(1)}%`}
          tone={STATE_TONE[suite.state]}
          size="xs"
        />
        <span className="tabular-nums text-text">{suite.rate.toFixed(1)}%</span>
      </span>
    );
  }
  if (column.key === 'delta') {
    return (
      <span className="whitespace-nowrap tabular-nums text-text-secondary">
        {deltaText(suite, baseline)}
      </span>
    );
  }
  return (
    <Badge variant="soft" size="xs" tone={STATE_TONE[suite.state]} dot={suite.state !== 'Passing'}>
      {suite.state}
    </Badge>
  );
}

/* Pass rate of the 14 nightly runs from Nov 26 to Dec 9, oldest first. */
const TREND: readonly { readonly day: string; readonly rate: number }[] = [
  { day: 'Nov 26', rate: 91.9 },
  { day: 'Nov 27', rate: 92.3 },
  { day: 'Nov 28', rate: 92.1 },
  { day: 'Nov 29', rate: 92.6 },
  { day: 'Nov 30', rate: 92.4 },
  { day: 'Dec 1', rate: 92.9 },
  { day: 'Dec 2', rate: 92.7 },
  { day: 'Dec 3', rate: 93.0 },
  { day: 'Dec 4', rate: 92.5 },
  { day: 'Dec 5', rate: 92.8 },
  { day: 'Dec 6', rate: 93.4 },
  { day: 'Dec 7', rate: 93.1 },
  { day: 'Dec 8', rate: 93.9 },
  { day: 'Dec 9', rate: 94.6 },
];
const TREND_FLOOR = 90;
const TREND_CEILING = 95;
const BAR_STEP = 20;
const BAR_WIDTH = 12;
const CHART_HEIGHT = 64;
const CHART_WIDTH = TREND.length * BAR_STEP - (BAR_STEP - BAR_WIDTH);

/** The trend as plain bars: quiet ink for history, full ink for this run. */
function TrendBars(): JSX.Element {
  return (
    <svg
      role="img"
      aria-label="Pass rate of the last 14 nightly runs, rising from 91.9% to 94.6%"
      viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      className="h-64 w-full"
    >
      {TREND.map(({ day, rate }, index) => {
        const height = Math.round(
          ((rate - TREND_FLOOR) / (TREND_CEILING - TREND_FLOOR)) * CHART_HEIGHT,
        );
        return (
          <rect
            key={day}
            x={index * BAR_STEP}
            y={CHART_HEIGHT - height}
            width={BAR_WIDTH}
            height={height}
            className={index === TREND.length - 1 ? 'fill-text' : 'fill-border-strong'}
          />
        );
      })}
    </svg>
  );
}

interface FactProps {
  readonly label: string;
  readonly value: string;
  readonly note: string;
}

/** A small label over a figure and its comparison with the baseline. */
function Fact({ label, value, note }: FactProps): JSX.Element {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <span className="text-small text-text-secondary">{label}</span>
      <span className="flex items-baseline gap-8">
        <span className="text-body font-medium tabular-nums text-text">{value}</span>
        <span className="truncate text-small tabular-nums text-text-tertiary">{note}</span>
      </span>
    </div>
  );
}

type GateTone = 'neutral' | 'danger';

interface GateRowProps {
  readonly label: string;
  readonly value: string;
  readonly limit: string;
  readonly percent: number;
  readonly tone: GateTone;
}

/** One condition of the release gate: the measured value against its limit. */
function GateRow({ label, value, limit, percent, tone }: GateRowProps): JSX.Element {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-baseline justify-between gap-8">
        <span className="text-body text-text">{label}</span>
        <span className="text-small tabular-nums text-text">
          {value} <span className="text-text-tertiary">{limit}</span>
        </span>
      </div>
      <Progress
        value={percent}
        label={label}
        valueText={`${value}, ${limit}`}
        tone={tone}
        size="xs"
      />
    </div>
  );
}

interface NavEntry {
  readonly label: string;
  readonly icon: ReactNode;
  readonly count?: number;
}

const NAV: readonly { readonly heading: string; readonly items: readonly NavEntry[] }[] = [
  {
    heading: 'Build',
    items: [
      { label: 'Agents', icon: <Bot />, count: 4 },
      { label: 'Prompts', icon: <Prompt /> },
      { label: 'Datasets', icon: <Database /> },
    ],
  },
  {
    heading: 'Evaluate',
    items: [
      { label: 'Runs', icon: <EvalCheck /> },
      { label: 'Suites', icon: <FlaskConical />, count: 8 },
      { label: 'Reviews', icon: <ClipboardCheck />, count: 12 },
    ],
  },
  {
    heading: 'Observe',
    items: [
      { label: 'Traces', icon: <TracePath /> },
      { label: 'Alerts', icon: <Bell />, count: 1 },
      { label: 'Settings', icon: <Settings /> },
    ],
  },
];

export function ShowcaseScreen({ sortable = false }: { sortable?: boolean }): JSX.Element {
  const [nav, setNav] = useState('Runs');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<RunTabId>('overview');
  const [filter, setFilter] = useState('all');
  const [baseline, setBaseline] = useState<BaselineId>('v37');
  const [sort, setSort] = useState<SortState | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [against, setAgainst] = useState<BaselineId>('v36');
  const { notice, notify, dismiss } = useNotice();

  const columns = useMemo(() => suiteColumns(baseline, sortable), [baseline, sortable]);
  const needle = query.trim().toLowerCase();
  const rows = useMemo(
    () =>
      sortRows(
        SUITES.filter(
          (suite) =>
            (filter === 'all' ||
              (filter === 'risk' ? suite.state === 'At risk' : suite.state === 'Below floor')) &&
            (needle === '' ||
              [suite.name, suite.scope, suite.owner, suite.state].some((text) =>
                text.toLowerCase().includes(needle),
              )),
        ),
        sort,
        sortValue,
      ),
    [filter, needle, sort],
  );
  return (
    <div className="flex h-full min-h-0 bg-bg font-ui text-text">
      <aside className="flex w-240 shrink-0 flex-col gap-16 border-e border-border-subtle p-16">
        <div className="flex items-baseline gap-8 px-8">
          <span className="text-body font-medium text-text">Halden</span>
          <span className="text-small text-text-tertiary">Evals</span>
        </div>
        <Input
          aria-label="Search runs, suites and cases"
          placeholder="Search"
          size="sm"
          variant="soft"
          prefix={<Search />}
          suffix={<Kbd>⌘K</Kbd>}
          value={query}
          onValueChange={(value) => {
            setQuery(value);
            if (value.trim() !== '' && tab !== 'overview') setTab('overview');
          }}
        />
        <NavList aria-label="Workspace">
          {NAV.map((group) => (
            <NavListGroup key={group.heading} heading={group.heading}>
              {group.items.map((item) => (
                <NavListItem
                  key={item.label}
                  icon={item.icon}
                  count={item.count}
                  current={item.label === nav}
                  onSelect={() => setNav(item.label)}
                >
                  {item.label}
                </NavListItem>
              ))}
            </NavListGroup>
          ))}
        </NavList>
        <div className="mt-auto flex items-center gap-8 border-t border-border-subtle px-8 pt-16">
          <Avatar name="Dana Whitfield" color="coral" size="sm" presence />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-small font-medium text-text">Dana Whitfield</span>
            <span className="truncate text-caption text-text-tertiary">Evaluation lead</span>
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-sections px-container-x py-container-x">
        <header className="flex flex-col gap-8">
          <div className="flex items-center justify-between gap-24">
            <Breadcrumb aria-label="Location">
              <BreadcrumbItem>Runs</BreadcrumbItem>
              <BreadcrumbItem>Nightly regression</BreadcrumbItem>
              <BreadcrumbCurrent>Run 412</BreadcrumbCurrent>
            </Breadcrumb>
            <div className="flex items-center gap-12">
              <span className="text-small tabular-nums text-text-tertiary">
                Finished Dec 9 at 09:41, took 28m 40s
              </span>
              <Badge variant="soft" tone="danger" size="xs" dot>
                Gate not met
              </Badge>
            </div>
          </div>
          <div className="flex items-end justify-between gap-32">
            <h2 className="min-w-0 text-display font-normal truncate text-text">
              Run 412 <span className="text-text-secondary">support-agent 3.8</span>
            </h2>
            <div className="flex shrink-0 items-center gap-8">
              <Button
                variant="ghost"
                iconStart={<Download />}
                onClick={() => notify('Export started', 'run-412.csv will be in your downloads.')}
              >
                Export
              </Button>
              <Button variant="outline" aria-haspopup="dialog" onClick={() => setComparing(true)}>
                Compare runs
              </Button>
              <Button onClick={() => setTab('failures')}>Review 67 failures</Button>
            </div>
          </div>
        </header>

        <Tabs
          className="gap-24"
          value={tab}
          onValueChange={(value) => {
            const next = runTabOf(value);
            if (next) setTab(next);
          }}
        >
          <TabsList aria-label="Run sections">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="cases" count="1,240">
              Cases
            </TabsTrigger>
            <TabsTrigger value="failures" count={67}>
              Failures
            </TabsTrigger>
            <TabsTrigger value="traces">Traces</TabsTrigger>
            <TabsTrigger value="config">Configuration</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-columns">
              <div className="flex min-w-0 flex-col gap-sections">
                <WellCard>
                  <WellCardHeader>
                    <CardTitle>Pass rate</CardTitle>
                    <CardMeta>Last 14 nightly runs</CardMeta>
                  </WellCardHeader>
                  <WellCardPanel>
                    <div className="grid grid-cols-[176px_minmax(0,1fr)_264px] items-stretch gap-24">
                      <div className="flex flex-col justify-between gap-8">
                        <span className="flex items-baseline gap-4">
                          <span className="text-stat font-normal tabular-nums text-text">94.6</span>
                          <span className="text-body text-text-tertiary">%</span>
                        </span>
                        <div className="flex flex-col gap-4">
                          <span className="text-small tabular-nums text-text-secondary">
                            1,173 of 1,240 cases
                          </span>
                          <span className="flex items-center gap-8">
                            <Badge variant="soft" tone="success" size="xs">
                              +1.8 pts
                            </Badge>
                            <span className="text-small text-text-tertiary">vs 3.7</span>
                          </span>
                        </div>
                      </div>
                      <div className="flex min-w-0 flex-col justify-end gap-8 border-s border-border-subtle ps-24">
                        <TrendBars />
                        <div className="flex items-center justify-between gap-8 text-caption tabular-nums text-text-tertiary">
                          <span>Nov 26</span>
                          <span>Dec 9</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 content-between gap-16 border-s border-border-subtle ps-24">
                        <Fact label="Failures" value="67" note="−22" />
                        <Fact label="Median latency" value="1.42 s" note="−0.11" />
                        <Fact label="Cost per case" value="$0.018" note="+$0.002" />
                        <Fact label="Judge agreement" value="96.1%" note="+0.4" />
                      </div>
                    </div>
                  </WellCardPanel>
                  <WellCardFooter>
                    <CardMeta>Baseline: run 409, support-agent 3.7, Dec 6</CardMeta>
                    <CardSpacer />
                    <CardMeta>Run cost $22.32</CardMeta>
                  </WellCardFooter>
                </WellCard>

                <section className="flex min-w-0 flex-col gap-12">
                  <div className="flex items-center justify-between gap-16">
                    <h3 className="min-w-0 text-title-sm font-medium truncate text-text">
                      Suites{' '}
                      <span className="font-normal tabular-nums text-text-tertiary">
                        {rows.length}
                      </span>
                    </h3>
                    <div className="flex shrink-0 items-center gap-8">
                      <SegmentedControl
                        aria-label="Filter suites"
                        value={filter}
                        onValueChange={setFilter}
                        size="sm"
                      >
                        <SegmentedControlItem value="all">All</SegmentedControlItem>
                        <SegmentedControlItem value="risk" count={2}>
                          At risk
                        </SegmentedControlItem>
                        <SegmentedControlItem value="below" count={1}>
                          Below floor
                        </SegmentedControlItem>
                      </SegmentedControl>
                      <Select
                        className="w-176"
                        aria-label="Baseline to compare with"
                        value={baseline}
                        onValueChange={(value) => {
                          const next = baselineOf(value);
                          if (next) setBaseline(next);
                        }}
                        size="sm"
                      >
                        <SelectGroup>
                          <SelectOption value="v37">Against 3.7</SelectOption>
                          <SelectOption value="v36">Against 3.6</SelectOption>
                          <SelectOption value="prod">Against production</SelectOption>
                        </SelectGroup>
                      </Select>
                    </div>
                  </div>
                  <Table
                    aria-label="Suites in run 412"
                    columns={columns}
                    rows={rows}
                    renderCell={(row, column) => renderSuiteCell(row, column, baseline)}
                    rowLabel={(row) => SUITE_BY_ID.get(row.id)?.name ?? row.id}
                    selectionMode="single"
                    selectedKeys={chosen}
                    onSelectedKeysChange={setChosen}
                    sort={sort}
                    onSortChange={setSort}
                  />
                </section>
              </div>

              <aside className="flex min-w-0 flex-col gap-divider">
                <section className="flex flex-col gap-16">
                  <div className="flex items-center justify-between gap-8">
                    <h3 className="min-w-0 text-title-sm font-medium truncate text-text">
                      Release gate
                    </h3>
                    <span className="text-small tabular-nums text-text-tertiary">3 of 4 met</span>
                  </div>
                  <GateRow
                    label="Overall pass rate"
                    value="94.6%"
                    limit="floor 93%"
                    percent={94.6}
                    tone="neutral"
                  />
                  <GateRow
                    label="Suites above 90%"
                    value="7 of 8"
                    limit="needs 8"
                    percent={87.5}
                    tone="danger"
                  />
                  <GateRow
                    label="Median latency"
                    value="1.42 s"
                    limit="limit 2.00 s"
                    percent={71}
                    tone="neutral"
                  />
                  <GateRow
                    label="Cost per case"
                    value="$0.018"
                    limit="limit $0.025"
                    percent={72}
                    tone="neutral"
                  />
                  <div className="flex items-center justify-between gap-16">
                    <span id="showcase-auto-promote" className="text-body text-text-secondary">
                      Promote when the gate is met
                    </span>
                    <Switch aria-labelledby="showcase-auto-promote" size="sm" defaultChecked />
                  </div>
                </section>

                <section className="flex flex-col gap-12 border-t border-border-subtle pt-divider">
                  <h3 className="min-w-0 text-title-sm font-medium truncate text-text">Activity</h3>
                  <Timeline aria-label="Activity of run 412" size="sm">
                    <TimelineItem
                      title="Gate not met"
                      detail="Refunds and returns at 86.4%"
                      time="09:41"
                    />
                    <TimelineItem
                      title="Run finished"
                      detail="1,240 cases in 28m 40s"
                      time="09:41"
                    />
                    <TimelineItem
                      title="Judge sent 12 cases to review"
                      detail="Assigned to Priya Nair"
                      time="09:38"
                    />
                    <TimelineItem
                      title="Run started by Dana Whitfield"
                      detail="support-agent 3.8 on dataset 2026-12"
                      time="09:12"
                    />
                    <TimelineItem
                      title="Dataset synced"
                      detail="38 cases added from November tickets"
                      time="08:55"
                    />
                  </Timeline>
                </section>
              </aside>
            </div>
          </TabsContent>
          <TabsContent value="cases">
            <RunTab tab="cases" notify={notify} />
          </TabsContent>
          <TabsContent value="failures">
            <RunTab tab="failures" notify={notify} />
          </TabsContent>
          <TabsContent value="traces">
            <RunTab tab="traces" notify={notify} />
          </TabsContent>
          <TabsContent value="config">
            <RunTab tab="config" notify={notify} />
          </TabsContent>
        </Tabs>
      </main>

      <Dialog
        open={comparing}
        onOpenChange={setComparing}
        size="sm"
        title="Compare runs"
        description="Run 412 is set beside another run, suite by suite."
        showClose
        closeLabel="Close"
        footer={
          <>
            <DialogClose asChild>
              <Button variant="soft" size="sm">
                Cancel
              </Button>
            </DialogClose>
            <Button
              size="sm"
              onClick={() => {
                setBaseline(against);
                setTab('overview');
                setComparing(false);
                notify('Comparing runs', `Run 412 against ${BASELINES[against].name}.`);
              }}
            >
              Compare
            </Button>
          </>
        }
      >
        <Field label="Compare run 412 with">
          <Select
            value={against}
            onValueChange={(value) => {
              const next = baselineOf(value);
              if (next) setAgainst(next);
            }}
          >
            <SelectGroup>
              <SelectOption value="v37">Run 409, support-agent 3.7</SelectOption>
              <SelectOption value="v36">Run 402, support-agent 3.6</SelectOption>
              <SelectOption value="prod">Production, support-agent 3.7</SelectOption>
            </SelectGroup>
          </Select>
        </Field>
      </Dialog>
      <ScreenNotice notice={notice} onDismiss={dismiss} />
    </div>
  );
}
