import { useMemo, useState, type JSX, type ReactNode } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Calendar as CalendarPanel,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardHeading,
  CardMeta,
  CardSpacer,
  CardTitle,
  CardTrailing,
  CopyLine,
  Dialog,
  DialogClose,
  Field,
  IconButton,
  Input,
  Kbd,
  List,
  ListRow,
  Menu,
  MenuGroup,
  MenuItem,
  MenuSeparator,
  NavList,
  NavListGroup,
  NavListItem,
  PickerTrigger,
  PickerTriggerChevron,
  Popover,
  Progress,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectGroup,
  SelectOption,
  Table,
  Tooltip,
  type TableColumn,
  type TableRow,
} from '@caustic-ui/react';
import {
  BarChart,
  Bell,
  Building,
  Calendar,
  Download,
  Ellipsis,
  FileText,
  Gauge,
  LineChart,
  PieChart,
  Repeat,
  Search,
  Settings,
  Share,
  Target,
  Users,
} from '@caustic-ui/icons';
import {
  ACCOUNTS,
  BREAKDOWNS,
  PERIODS,
  REGIONS,
  ROW_BY_ID,
  breakdownOf,
  periodOf,
  segmentOf,
  type BreakdownId,
  type BreakdownRow,
  type PeriodId,
  type SegmentId,
} from './analytics/data.ts';
import { AXIS_STEPS, LegendKey, RevenueChart, StatTile } from './analytics/parts.tsx';
import { ScreenNotice, signedNumber, sortRows, useNotice, type SortState } from './kit.tsx';

/*
 * A revenue overview for a B2B product with subscription and usage pricing
 * ("Merrow"). The recessed metric well archetype inside a product shell: a
 * tray of four figures, one chart sheet, a breakdown table by plan, and a
 * quiet rail with the largest accounts and the regional split. Every part is
 * an unmodified @caustic-ui/react component or a mark drawn with theme
 * colours, and the file passes `caustic check`.
 *
 * The screen works like the product would: the period and the date range
 * change the figures and the chart, the chart's readout follows the pointer
 * (a click keeps a bar), the table breaks the total down three ways, filters
 * by segment and sorts, the sidebar keeps the chosen item, and the report can
 * be shared. The figures are static and live in analytics/data.ts; at rest the
 * screen is the 13 week view.
 */

const DOLLARS = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

const STATE_TONE = {
  Growing: 'success',
  Steady: 'neutral',
  'At risk': 'warning',
  New: 'info',
} as const;

function breakdownColumns(noun: string): TableColumn[] {
  return [
    { key: 'name', header: noun, sortable: true },
    { key: 'accounts', header: 'Accounts', align: 'end', sortable: true, width: 96 },
    { key: 'revenue', header: 'Net revenue', align: 'end', sortable: true, width: 120 },
    { key: 'share', header: 'Share of revenue', width: 184 },
    { key: 'arpa', header: 'Per account', align: 'end', sortable: true, width: 112 },
    { key: 'delta', header: 'Change', align: 'end', sortable: true, width: 88 },
    { key: 'state', header: 'Trend', width: 104 },
  ];
}

function sortValue(row: BreakdownRow, key: string): string | number {
  if (key === 'name') return row.name;
  if (key === 'accounts') return row.accounts;
  if (key === 'arpa') return row.revenue / row.accounts;
  if (key === 'delta') return signedNumber(row.delta);
  return row.revenue;
}

function renderBreakdownCell(row: TableRow, column: TableColumn, meterMax: number): ReactNode {
  const item = ROW_BY_ID.get(row.id);
  if (!item) return null;
  if (column.key === 'name') {
    return (
      <span className="flex min-w-0 items-baseline gap-8">
        <span className="truncate text-text">{item.name}</span>
        {item.detail ? <span className="truncate text-text-tertiary">{item.detail}</span> : null}
      </span>
    );
  }
  if (column.key === 'accounts') {
    return <span className="tabular-nums text-text-secondary">{item.accounts}</span>;
  }
  if (column.key === 'revenue') {
    return <span className="tabular-nums text-text">${item.revenue.toFixed(1)}k</span>;
  }
  if (column.key === 'share') {
    return (
      <span className="flex items-center gap-12">
        <Progress
          className="w-96"
          kind="meter"
          value={item.share}
          max={meterMax}
          label={`Share of net revenue from ${item.name}`}
          valueText={`${item.share.toFixed(1)}%`}
          tone="neutral"
          size="xs"
        />
        <span className="tabular-nums text-text-secondary">{item.share.toFixed(1)}%</span>
      </span>
    );
  }
  if (column.key === 'arpa') {
    return (
      <span className="tabular-nums text-text-secondary">
        ${DOLLARS.format((item.revenue * 1000) / item.accounts)}
      </span>
    );
  }
  if (column.key === 'delta') {
    return <span className="whitespace-nowrap tabular-nums text-text-secondary">{item.delta}</span>;
  }
  return (
    <Badge variant="soft" size="xs" tone={STATE_TONE[item.state]} dot={item.state === 'At risk'}>
      {item.state}
    </Badge>
  );
}

interface NavEntry {
  readonly label: string;
  readonly icon: ReactNode;
  readonly count?: number;
}

const NAV: readonly { readonly heading: string; readonly items: readonly NavEntry[] }[] = [
  {
    heading: 'Reports',
    items: [
      { label: 'Overview', icon: <Gauge /> },
      { label: 'Revenue', icon: <LineChart /> },
      { label: 'Usage', icon: <BarChart /> },
      { label: 'Retention', icon: <Repeat /> },
      { label: 'Cohorts', icon: <PieChart /> },
    ],
  },
  {
    heading: 'Customers',
    items: [
      { label: 'Accounts', icon: <Building />, count: 412 },
      { label: 'Segments', icon: <Users />, count: 9 },
      { label: 'Contracts', icon: <FileText />, count: 38 },
    ],
  },
  {
    heading: 'Workspace',
    items: [
      { label: 'Goals', icon: <Target /> },
      { label: 'Alerts', icon: <Bell />, count: 2 },
      { label: 'Settings', icon: <Settings /> },
    ],
  },
];

const SHORT_DATE = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

function shortDate(iso: string): string {
  return SHORT_DATE.format(new Date(`${iso}T00:00:00Z`));
}

/** "Sep 7 to Dec 6, 2026"; the first year is written only when it differs. */
function rangeText(from: string, to: string): string {
  const fromYear = from.slice(0, 4);
  const toYear = to.slice(0, 4);
  return `${shortDate(from)}${fromYear === toYear ? '' : `, ${fromYear}`} to ${shortDate(to)}, ${toYear}`;
}

/* The label row under the chart: one column per bar. */
const LABEL_COLUMNS: Readonly<Record<PeriodId, string>> = {
  '4w': 'grid-cols-4',
  '13w': 'grid-cols-13',
  '12m': 'grid-cols-12',
};

export function AnalyticsScreen(): JSX.Element {
  const [nav, setNav] = useState('Overview');
  const [query, setQuery] = useState('');
  const [periodId, setPeriodId] = useState<PeriodId>('13w');
  const [range, setRange] = useState({ from: PERIODS['13w'].from, to: PERIODS['13w'].to });
  const [picking, setPicking] = useState(false);
  const [segment, setSegment] = useState<SegmentId>('all');
  const [breakdownId, setBreakdownId] = useState<BreakdownId>('plan');
  const [sort, setSort] = useState<SortState | null>({ key: 'revenue', direction: 'descending' });
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [sharing, setSharing] = useState(false);
  const { notice, notify, dismiss } = useNotice();

  const period = PERIODS[periodId];
  const { series } = period;
  const last = series.subscription.length - 1;
  const active = Math.min(hovered ?? pinned ?? last, last);
  const custom = range.from !== period.from || range.to !== period.to;
  const totals = series.subscription.map((value, index) => value + (series.usage[index] ?? 0));
  const best = totals.indexOf(Math.max(...totals));
  const unitTitle = period.unit === 'week' ? 'Week' : 'Month';

  const breakdown = BREAKDOWNS[breakdownId];
  const columns = useMemo(() => breakdownColumns(breakdown.noun), [breakdown.noun]);
  const needle = query.trim().toLowerCase();
  const rows = useMemo(
    () =>
      sortRows(
        breakdown.rows.filter(
          (row) =>
            (segment === 'all' || row.segment === 'all' || row.segment === segment) &&
            (needle === '' ||
              [row.name, row.detail ?? '', row.state].some((text) =>
                text.toLowerCase().includes(needle),
              )),
        ),
        sort,
        sortValue,
      ),
    [breakdown.rows, needle, segment, sort],
  );
  const accounts = useMemo(
    () =>
      needle === ''
        ? ACCOUNTS
        : ACCOUNTS.filter((account) =>
            [account.name, account.plan].some((text) => text.toLowerCase().includes(needle)),
          ),
    [needle],
  );

  const choosePeriod = (id: PeriodId): void => {
    setPeriodId(id);
    setRange({ from: PERIODS[id].from, to: PERIODS[id].to });
    setHovered(null);
    setPinned(null);
  };

  return (
    <div className="flex h-full min-h-0 bg-bg font-ui text-text">
      <aside className="flex w-240 shrink-0 flex-col gap-16 border-e border-border-subtle p-16">
        <div className="flex items-baseline gap-8 px-8">
          <span className="text-body font-medium text-text">Merrow</span>
          <span className="text-small text-text-tertiary">Revenue</span>
        </div>
        <Input
          aria-label="Search reports and accounts"
          placeholder="Search"
          size="sm"
          variant="soft"
          prefix={<Search />}
          suffix={<Kbd>⌘K</Kbd>}
          value={query}
          onValueChange={setQuery}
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
          <Avatar name="Odile Marchetti" color="mint" size="sm" presence />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-small font-medium text-text">Odile Marchetti</span>
            <span className="truncate text-caption text-text-tertiary">Revenue operations</span>
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-sections px-container-x py-container-y">
        {/* The title keeps its full text: its column never gets narrower than the title, the line under it
            takes the column's width without adding to it, and the controls give way first (they wrap). */}
        <header className="flex items-end justify-between gap-24">
          <div className="flex min-w-min flex-1 flex-col gap-4">
            <h2 className="text-display font-normal truncate text-text">Revenue overview</h2>
            <span className="w-0 min-w-full truncate text-small tabular-nums text-text-tertiary">
              {custom
                ? `${rangeText(range.from, range.to)}, a custom range. Updated today at 08:15.`
                : period.subtitle}
            </span>
          </div>
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-8">
            <SegmentedControl
              aria-label="Period"
              value={custom ? '' : periodId}
              onValueChange={(value) => {
                const next = periodOf(value);
                if (next) choosePeriod(next);
              }}
              size="sm"
            >
              <SegmentedControlItem value="4w">4 weeks</SegmentedControlItem>
              <SegmentedControlItem value="13w">13 weeks</SegmentedControlItem>
              <SegmentedControlItem value="12m">12 months</SegmentedControlItem>
            </SegmentedControl>
            <Popover
              aria-label="Date range"
              size="lg"
              open={picking}
              onOpenChange={setPicking}
              anchor={
                <PickerTrigger
                  className="w-auto shrink-0 whitespace-nowrap"
                  aria-label="Date range"
                  size="sm"
                  open={picking}
                  leading={<Calendar />}
                  trailing={<PickerTriggerChevron />}
                >
                  {rangeText(range.from, range.to)}
                </PickerTrigger>
              }
            >
              <CalendarPanel
                mode="range"
                shortcuts={false}
                today="2026-12-09"
                defaultValue={range}
                onValueChange={(value) => {
                  if (typeof value === 'string' || value.to === undefined) return;
                  setRange({ from: value.from, to: value.to });
                  setPicking(false);
                }}
              />
            </Popover>
            <Select
              className="w-144"
              aria-label="Segment"
              value={segment}
              onValueChange={(value) => {
                const next = segmentOf(value);
                if (next) setSegment(next);
              }}
              size="sm"
            >
              <SelectGroup>
                <SelectOption value="all">All segments</SelectOption>
                <SelectOption value="enterprise">Enterprise</SelectOption>
                <SelectOption value="mid">Mid-market</SelectOption>
                <SelectOption value="self">Self-serve</SelectOption>
              </SelectGroup>
            </Select>
            <Tooltip content="Export as CSV">
              <IconButton
                label="Export as CSV"
                variant="outline"
                size="sm"
                onClick={() =>
                  notify('Export started', 'revenue-overview.csv will be in your downloads.')
                }
              >
                <Download />
              </IconButton>
            </Tooltip>
            <Button
              size="sm"
              iconStart={<Share />}
              aria-haspopup="dialog"
              onClick={() => setSharing(true)}
            >
              Share report
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-4 gap-bento-tiles rounded-lg bg-bg-sunken p-tray">
          {period.tiles.map((tile) => (
            <StatTile key={tile.label} {...tile} />
          ))}
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_320px] items-start gap-columns">
          <div className="flex min-w-0 flex-col gap-sections">
            <Card>
              <CardHeader>
                <CardHeading>
                  <CardTitle>Net revenue by {period.unit}</CardTitle>
                </CardHeading>
                <CardTrailing>
                  <div className="flex items-center gap-16">
                    <LegendKey
                      swatch={<span className="size-8 rounded-xs bg-text-secondary" />}
                      label="Subscription"
                      value={`$${DOLLARS.format(sum(series.subscription))}k`}
                    />
                    <LegendKey
                      swatch={<span className="size-8 rounded-xs bg-border-strong" />}
                      label="Usage"
                      value={`$${DOLLARS.format(sum(series.usage))}k`}
                    />
                    <LegendKey
                      swatch={<span className="w-12 border-t border-dashed border-text-tertiary" />}
                      label="Previous period"
                      value={`$${DOLLARS.format(sum(series.previous))}k`}
                    />
                  </div>
                </CardTrailing>
              </CardHeader>
              <CardBody>
                <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-12 gap-y-8">
                  <div className="flex h-176 flex-col justify-between text-end text-caption tabular-nums text-text-tertiary">
                    {AXIS_STEPS.map((step) => (
                      <span key={step}>{step === 0 ? '$0' : `$${series.max * step}k`}</span>
                    ))}
                  </div>
                  <div className="relative h-176 min-w-0">
                    <RevenueChart
                      series={series}
                      label={period.chartLabel}
                      active={active}
                      onHover={setHovered}
                      onPin={setPinned}
                    />
                    {/* The readout keeps out of the way of the bar it describes. */}
                    <div
                      className={`pointer-events-none absolute top-0 flex flex-col gap-4 rounded-md bg-surface-raised p-12 shadow-md ${
                        active === last || active < series.subscription.length / 2
                          ? 'end-0'
                          : 'start-0'
                      }`}
                    >
                      <span className="text-caption text-text-tertiary">
                        {unitTitle} of {series.labels[active]}
                      </span>
                      <span className="flex items-baseline justify-between gap-24 text-small">
                        <span className="text-text-secondary">Subscription</span>
                        <span className="tabular-nums text-text">
                          ${series.subscription[active]}k
                        </span>
                      </span>
                      <span className="flex items-baseline justify-between gap-24 text-small">
                        <span className="text-text-secondary">Usage</span>
                        <span className="tabular-nums text-text">${series.usage[active]}k</span>
                      </span>
                      <span className="flex items-baseline justify-between gap-24 border-t border-border-subtle pt-4 text-small">
                        <span className="text-text-secondary">Total</span>
                        <span className="font-medium tabular-nums text-text">
                          ${totals[active]}k
                        </span>
                      </span>
                    </div>
                  </div>
                  <span />
                  <div
                    className={`grid ${LABEL_COLUMNS[periodId]} text-center text-caption tabular-nums text-text-tertiary`}
                  >
                    {series.labels.map((label) => (
                      <span key={label} className="whitespace-nowrap">
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              </CardBody>
              <CardFooter>
                <CardMeta>Recognised revenue net of refunds and credits, in US dollars</CardMeta>
                <CardSpacer />
                <CardMeta>
                  Best {period.unit}: {series.labels[best]}, ${totals[best]}k
                </CardMeta>
              </CardFooter>
            </Card>

            <section className="flex min-w-0 flex-col gap-12">
              <div className="flex items-center justify-between gap-16">
                <h3 className="min-w-0 text-title-sm font-medium truncate text-text">
                  Breakdown by {breakdown.noun.toLowerCase()}{' '}
                  <span className="font-normal tabular-nums text-text-tertiary">{rows.length}</span>
                </h3>
                <div className="flex shrink-0 items-center gap-8">
                  <SegmentedControl
                    aria-label="Break down by"
                    value={breakdownId}
                    onValueChange={(value) => {
                      const next = breakdownOf(value);
                      if (next) setBreakdownId(next);
                    }}
                    size="sm"
                  >
                    <SegmentedControlItem value="plan">Plan</SegmentedControlItem>
                    <SegmentedControlItem value="region">Region</SegmentedControlItem>
                    <SegmentedControlItem value="industry">Industry</SegmentedControlItem>
                  </SegmentedControl>
                  <Menu
                    align="end"
                    trigger={
                      <IconButton label="More options" size="sm">
                        <Ellipsis />
                      </IconButton>
                    }
                  >
                    <MenuGroup>
                      <MenuItem
                        icon={<Download />}
                        onSelect={() =>
                          notify(
                            'Breakdown exported',
                            `revenue-by-${breakdown.noun.toLowerCase()}.csv will be in your downloads.`,
                          )
                        }
                      >
                        Export breakdown CSV
                      </MenuItem>
                      <MenuItem
                        icon={<Repeat />}
                        onSelect={() => {
                          setSort({ key: 'revenue', direction: 'descending' });
                          notify('Sort reset', 'Ordered by net revenue, highest first.');
                        }}
                      >
                        Reset sort order
                      </MenuItem>
                    </MenuGroup>
                    <MenuSeparator />
                    <MenuGroup>
                      <MenuItem
                        onSelect={() => {
                          setSegment('all');
                          setQuery('');
                          notify('Filters cleared', 'Showing all segments.');
                        }}
                      >
                        Clear filters
                      </MenuItem>
                    </MenuGroup>
                  </Menu>
                </div>
              </div>
              <Table
                aria-label={`Net revenue by ${breakdown.noun.toLowerCase()}`}
                columns={columns}
                rows={rows}
                renderCell={(row, column) => renderBreakdownCell(row, column, breakdown.meterMax)}
                rowLabel={(row) => ROW_BY_ID.get(row.id)?.name ?? row.id}
                sort={sort}
                onSortChange={setSort}
              />
            </section>
          </div>

          <aside className="flex min-w-0 flex-col gap-divider">
            <section className="flex flex-col gap-12">
              <div className="flex items-center justify-between gap-8">
                <h3 className="min-w-0 text-title-sm font-medium truncate text-text">
                  Top accounts
                </h3>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => {
                    setNav('Accounts');
                    notify('All 412 accounts', 'Showing the top 5 accounts in this preview.');
                  }}
                >
                  View all 412
                </Button>
              </div>
              <List aria-label="Top accounts by net revenue" rowSize="sm">
                {accounts.map((account) => (
                  <ListRow
                    key={account.id}
                    leading={
                      <Avatar name={account.name} color={account.color} size="sm" radius="md" />
                    }
                    title={account.name}
                    description={account.plan}
                    end={
                      <span className="flex flex-col items-end">
                        <span className="text-small tabular-nums text-text">{account.revenue}</span>
                        <span className="text-caption tabular-nums text-text-tertiary">
                          {account.delta}
                        </span>
                      </span>
                    }
                  />
                ))}
              </List>
            </section>

            <section className="flex flex-col gap-heading-content border-t border-border-subtle pt-divider">
              <div className="flex items-baseline justify-between gap-8">
                <h3 className="min-w-0 text-title-sm font-medium truncate text-text">
                  Revenue by region
                </h3>
                <span className="text-small tabular-nums text-text-tertiary">$1,274.0k</span>
              </div>
              {REGIONS.map((region) => (
                <div key={region.id} className="flex flex-col gap-8">
                  <div className="flex items-baseline justify-between gap-8">
                    <span className="text-body text-text">{region.name}</span>
                    <span className="text-small tabular-nums text-text">
                      ${region.revenue.toFixed(1)}k{' '}
                      <span className="text-text-tertiary">{region.share}%</span>
                    </span>
                  </div>
                  <Progress
                    kind="meter"
                    value={region.share}
                    max={60}
                    label={`Share of net revenue from ${region.name}`}
                    valueText={`${region.share}%`}
                    tone="neutral"
                    size="xs"
                  />
                </div>
              ))}
            </section>
          </aside>
        </div>
      </main>

      <Dialog
        open={sharing}
        onOpenChange={setSharing}
        title="Share report"
        description="The link opens this view with the same period and filters."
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
                setSharing(false);
                notify('Report shared', 'People with access can open the link.');
              }}
            >
              Share
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-16">
          <CopyLine
            aria-label="Link to this report"
            text={`merrow.example/reports/revenue?period=${periodId}&segment=${segment}`}
            copyLabel="Copy link"
            copiedLabel="Link copied"
          />
          <Field label="Who can open it">
            <Select defaultValue="workspace">
              <SelectGroup>
                <SelectOption value="workspace">Everyone at Merrow</SelectOption>
                <SelectOption value="team">Revenue operations</SelectOption>
                <SelectOption value="invited">Only people I invite</SelectOption>
              </SelectGroup>
            </Select>
          </Field>
        </div>
      </Dialog>
      <ScreenNotice notice={notice} onDismiss={dismiss} />
    </div>
  );
}
