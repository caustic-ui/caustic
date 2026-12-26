import { useMemo, useState, type JSX } from 'react';
import {
  ArrowUpRight,
  Download,
  Ellipsis,
  Plus,
  Search,
  Terminal,
  Trash2,
} from '@caustic-ui/icons';
import {
  Avatar,
  Badge,
  BentoGrid,
  Button,
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  Chip,
  CopyLine,
  Dialog,
  DialogBody,
  DialogClose,
  Field,
  IconButton,
  Input,
  Menu,
  MenuItem,
  MenuSeparator,
  PageContainer,
  Progress,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectOption,
  Skeleton,
  SplitLayout,
  SplitLayoutPrimary,
  SplitLayoutSecondary,
  Table,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  WellCard,
  WellCardHeader,
  WellCardPanel,
  toast,
  type TableColumn,
  type TableRow,
  type TableSort,
} from '@caustic-ui/react';

type RangeKey = '7d' | '30d' | '90d';
type CustomerStatus = 'all' | 'active' | 'pending' | 'past_due';

interface CustomerRecord {
  id: string;
  name: string;
  color: 'coral' | 'iris' | 'mint' | 'amber' | 'slate';
  plan: string;
  status: 'active' | 'pending' | 'past_due';
  usagePct: number;
  mrr: number;
}

const CUSTOMERS: readonly CustomerRecord[] = [
  {
    id: 'cus-1',
    name: 'Linear Orbit Labs',
    color: 'iris',
    plan: 'Scale',
    status: 'active',
    usagePct: 84,
    mrr: 4820,
  },
  {
    id: 'cus-2',
    name: 'Northstar Compute',
    color: 'mint',
    plan: 'Enterprise',
    status: 'active',
    usagePct: 68,
    mrr: 6200,
  },
  {
    id: 'cus-3',
    name: 'Atelier Ray',
    color: 'coral',
    plan: 'Pro',
    status: 'pending',
    usagePct: 41,
    mrr: 1490,
  },
  {
    id: 'cus-4',
    name: 'Kestrel Data Systems',
    color: 'amber',
    plan: 'Scale',
    status: 'past_due',
    usagePct: 96,
    mrr: 3180,
  },
  {
    id: 'cus-5',
    name: 'Vespera AI',
    color: 'slate',
    plan: 'Pro',
    status: 'active',
    usagePct: 53,
    mrr: 2730,
  },
  {
    id: 'cus-6',
    name: 'Cinder Protocol',
    color: 'iris',
    plan: 'Pro',
    status: 'active',
    usagePct: 29,
    mrr: 1120,
  },
];

const CHART_SERIES: Record<
  RangeKey,
  {
    total: string;
    delta: string;
    labels: readonly string[];
    points: readonly number[];
  }
> = {
  '7d': {
    total: '9.84M events',
    delta: '+11.4%',
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    points: [38, 46, 42, 61, 58, 74, 82],
  },
  '30d': {
    total: '42.8M events',
    delta: '+18.2%',
    labels: ['Nov 1', 'Nov 6', 'Nov 11', 'Nov 16', 'Nov 21', 'Nov 26', 'Nov 30'],
    points: [28, 35, 48, 44, 62, 71, 86],
  },
  '90d': {
    total: '118.4M events',
    delta: '+34.6%',
    labels: ['Sep 1', 'Sep 15', 'Oct 1', 'Oct 15', 'Nov 1', 'Nov 15', 'Nov 30'],
    points: [18, 26, 33, 47, 54, 69, 88],
  },
};

const INVOICE_LINES = [
  { label: 'Event ingestion (42.8M)', unit: '$0.28 / 1M', amount: '$11,984.00' },
  { label: 'Dedicated stream partitions (6)', unit: '$420 / mo', amount: '$2,520.00' },
  { label: 'Webhook retries and replay', unit: 'Included in Pro', amount: '$0.00' },
  { label: 'Regional EU data residency', unit: 'Flat monthly', amount: '$1,200.00' },
] as const;

const STATUS_META: Record<
  CustomerRecord['status'],
  { label: string; tone: 'success' | 'warning' | 'danger'; dotClass: string }
> = {
  active: { label: 'Active', tone: 'success', dotClass: 'bg-success' },
  pending: { label: 'Pending', tone: 'warning', dotClass: 'bg-warning' },
  past_due: { label: 'Past due', tone: 'danger', dotClass: 'bg-danger' },
};

const COLUMNS: TableColumn[] = [
  { key: 'name', header: 'Workspace', sortable: true },
  { key: 'plan', header: 'Plan' },
  { key: 'status', header: 'Status' },
  { key: 'usagePct', header: 'Quota', sortable: true },
  { key: 'mrr', header: 'Billed', align: 'end', sortable: true },
];

function MeterLineChart({ range }: { range: RangeKey }): JSX.Element {
  const series = CHART_SERIES[range];
  const width = 560;
  const height = 180;
  const padX = 24;
  const padY = 18;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const coords = series.points.map((val, idx) => {
    const x = padX + (idx / (series.points.length - 1)) * plotW;
    const y = padY + plotH - (val / 100) * plotH;
    return { x, y, val };
  });

  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const area = `${padX},${padY + plotH} ${polyline} ${padX + plotW},${padY + plotH}`;

  return (
    <div className="grid gap-12">
      <div className="flex flex-wrap items-baseline justify-between gap-8">
        <div className="flex items-baseline gap-8">
          <span className="font-ui text-title-lg font-normal tabular-nums text-text">
            {series.total}
          </span>
          <Badge variant="soft" tone="success" size="xs">
            {series.delta}
          </Badge>
        </div>
        <span className="font-ui text-caption tabular-nums text-text-tertiary">
          p99 ingest 14ms
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label={`Streamed events over ${range}`}
      >
        {[0.2, 0.5, 0.8].map((t) => {
          const y = padY + plotH * t;
          return (
            <line
              key={t}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="var(--cs-color-border)"
              strokeWidth="1"
              strokeDasharray="0.1 4"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
        <polygon points={area} fill="var(--cs-color-text)" fillOpacity="0.04" />
        <polyline
          points={polyline}
          fill="none"
          stroke="var(--cs-color-text)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        {coords.map((c, idx) => (
          <circle
            key={series.labels[idx]}
            cx={c.x}
            cy={c.y}
            r="3"
            fill="var(--cs-color-surface)"
            stroke="var(--cs-color-text)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>

      <div className="flex items-center justify-between px-4 font-ui text-caption tabular-nums text-text-tertiary">
        {series.labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}

function findCustomerById(id: string) {
  return CUSTOMERS.find((c) => c.id === id);
}

function renderCustomerRowActions(row: TableRow): JSX.Element {
  const customer = findCustomerById(row.id);
  return (
    <Menu
      align="end"
      trigger={
        <IconButton size="xs" variant="ghost" label={`Actions for ${customer?.name ?? row.id}`}>
          <Ellipsis />
        </IconButton>
      }
    >
      <MenuItem
        icon={<ArrowUpRight />}
        onSelect={() =>
          toast({
            tone: 'info',
            title: `Opened ${customer?.name ?? 'workspace'}`,
            description: 'Inspecting real-time event ledger.',
          })
        }
      >
        Inspect ledger
      </MenuItem>
      <MenuItem
        icon={<Download />}
        onSelect={() =>
          toast({
            tone: 'success',
            title: 'Invoice downloaded',
            description: `${customer?.name ?? 'Workspace'} PDF invoice saved.`,
          })
        }
      >
        Download invoice
      </MenuItem>
      <MenuSeparator />
      <MenuItem
        danger
        icon={<Trash2 />}
        onSelect={() =>
          toast({
            tone: 'warning',
            title: 'Pause requested',
            description: 'Confirm pausing metering in workspace policy.',
          })
        }
      >
        Pause metering
      </MenuItem>
    </Menu>
  );
}

export function BillingScreen({ loading }: { loading: boolean }): JSX.Element {
  const [range, setRange] = useState<RangeKey>('30d');
  const [rightTab, setRightTab] = useState('invoice');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CustomerStatus>('all');
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [sort, setSort] = useState<TableSort | null>({ key: 'mrr', direction: 'descending' });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [meterName, setMeterName] = useState('token_completions');
  const [meterAgg, setMeterAgg] = useState('sum');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = CUSTOMERS.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.plan.toLowerCase().includes(q);
    });
    if (!sort) return list;
    return list.toSorted((a, b) => {
      const dir = sort.direction === 'ascending' ? 1 : -1;
      if (sort.key === 'mrr') return (a.mrr - b.mrr) * dir;
      if (sort.key === 'usagePct') return (a.usagePct - b.usagePct) * dir;
      return a.name.localeCompare(b.name) * dir;
    });
  }, [search, statusFilter, sort]);

  const pageSize = 5;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleRows: TableRow[] = filtered
    .slice((safePage - 1) * pageSize, safePage * pageSize)
    .map((c) => ({
      id: c.id,
      name: c.name,
      color: c.color,
      plan: c.plan,
      status: c.status,
      usagePct: c.usagePct,
      mrr: c.mrr,
    }));

  const handleCreateMeter = () => {
    const clean = meterName.trim() || 'custom_meter';
    setDialogOpen(false);
    toast({
      tone: 'success',
      title: `Meter "${clean}" published`,
      description: `Aggregating by ${meterAgg.toUpperCase()} across live streams.`,
    });
  };

  return (
    <PageContainer width="xl" density="product" gutters="product">
      <header className="flex flex-wrap items-end justify-between gap-16">
        <div className="grid gap-4">
          <h1 className="m-0 font-ui text-title font-normal text-text text-balance">
            Overview &amp; Billing
          </h1>
          <p className="m-0 max-w-measure-body font-ui text-small text-text-secondary text-pretty">
            Track live metered revenue, current cycle settlement, and customer quota health.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-8">
          <Button
            variant="soft"
            size="sm"
            iconStart={<Download />}
            onClick={() =>
              toast({
                tone: 'success',
                title: 'Ledger export ready',
                description: 'lumen-november-billing.csv downloaded.',
              })
            }
          >
            Export CSV
          </Button>
          <Dialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            title="Create billing meter"
            description="Define an ingestion event key and aggregation strategy."
            showClose
            closeLabel="Close"
            trigger={
              <Button variant="solid" size="sm" iconStart={<Plus />}>
                Create meter
              </Button>
            }
            footer={
              <>
                <DialogClose asChild>
                  <Button variant="ghost" size="sm">
                    Cancel
                  </Button>
                </DialogClose>
                <Button variant="solid" size="sm" onClick={handleCreateMeter}>
                  Publish meter
                </Button>
              </>
            }
          >
            <DialogBody className="grid gap-16">
              <Field
                label="Event key"
                hint="Lowercase snake_case identifier emitted by your SDK."
                necessity="required"
              >
                <Input
                  value={meterName}
                  onValueChange={setMeterName}
                  placeholder="token_completions"
                />
              </Field>
              <Field label="Aggregation">
                <Select value={meterAgg} onValueChange={setMeterAgg}>
                  <SelectOption value="sum">Sum of numeric property</SelectOption>
                  <SelectOption value="count">Count of distinct events</SelectOption>
                  <SelectOption value="max">Peak concurrent value</SelectOption>
                </Select>
              </Field>
            </DialogBody>
          </Dialog>
        </div>
      </header>

      {/* Nested Shell KPI Strip */}
      <BentoGrid variant="tray" columns={3}>
        {loading ? (
          [0, 1, 2].map((k) => (
            <Card key={k} variant="surface" radius="md" size="md">
              <CardBody className="grid gap-12">
                <Skeleton width="42%" height={12} />
                <Skeleton width="64%" height={28} />
                <Skeleton width="34%" height={14} />
              </CardBody>
            </Card>
          ))
        ) : (
          <>
            <Card variant="surface" radius="md" size="md">
              <CardHeader>
                <CardHeading>
                  <CardDescription className="text-small font-medium text-text-secondary">
                    Net revenue
                  </CardDescription>
                  <CardTitle className="text-stat font-normal tabular-nums text-text">
                    $18,420
                  </CardTitle>
                </CardHeading>
                <Badge variant="soft" tone="success" size="xs">
                  +14.8%
                </Badge>
              </CardHeader>
              <CardBody className="text-small font-normal text-text-tertiary">
                Settled across 6 active metered accounts
              </CardBody>
            </Card>

            <Card variant="surface" radius="md" size="md">
              <CardHeader>
                <CardHeading>
                  <CardDescription className="text-small font-medium text-text-secondary">
                    Unit margin
                  </CardDescription>
                  <CardTitle className="text-stat font-normal tabular-nums text-text">
                    74.2%
                  </CardTitle>
                </CardHeading>
                <Badge variant="soft" tone="success" size="xs">
                  +2.1 pts
                </Badge>
              </CardHeader>
              <CardBody className="text-small font-normal text-text-tertiary">
                After inference and egress costs
              </CardBody>
            </Card>

            <Card variant="surface" radius="md" size="md">
              <CardHeader>
                <CardHeading>
                  <CardDescription className="text-small font-medium text-text-secondary">
                    Streamed events
                  </CardDescription>
                  <CardTitle className="text-stat font-normal tabular-nums text-text">
                    42.8M
                  </CardTitle>
                </CardHeading>
                <Badge variant="soft" tone="success" size="xs">
                  99.98% SLA
                </Badge>
              </CardHeader>
              <CardBody className="text-small font-normal text-text-tertiary">
                Zero dropped batches in current cycle
              </CardBody>
            </Card>
          </>
        )}
      </BentoGrid>

      {/* Split Analytical Row */}
      <SplitLayout ratio="main-aside" stackBelow="lg" gap="xl">
        <SplitLayoutPrimary>
          <WellCard variant="surface" radius="lg">
            <WellCardHeader>
              <div className="flex w-full flex-wrap items-center justify-between gap-12">
                <span className="font-ui text-small font-medium text-text-secondary">
                  Event velocity
                </span>
                <SegmentedControl
                  size="xs"
                  value={range}
                  onValueChange={(next) => {
                    if (next === '7d' || next === '30d' || next === '90d') setRange(next);
                  }}
                >
                  <SegmentedControlItem value="7d">7d</SegmentedControlItem>
                  <SegmentedControlItem value="30d">30d</SegmentedControlItem>
                  <SegmentedControlItem value="90d">90d</SegmentedControlItem>
                </SegmentedControl>
              </div>
            </WellCardHeader>
            <WellCardPanel>
              {loading ? (
                <div className="grid gap-12 py-8">
                  <Skeleton width="38%" height={24} />
                  <Skeleton width="100%" height={164} radius="md" />
                </div>
              ) : (
                <MeterLineChart range={range} />
              )}
            </WellCardPanel>
          </WellCard>
        </SplitLayoutPrimary>

        <SplitLayoutSecondary>
          <WellCard variant="surface" radius="lg">
            <WellCardHeader>
              <div className="flex w-full items-center justify-between gap-8">
                <span className="font-ui text-small font-medium text-text-secondary">
                  Cycle settlement
                </span>
                <span className="font-ui text-caption tabular-nums text-text-tertiary">
                  INV-2026-11
                </span>
              </div>
            </WellCardHeader>
            <WellCardPanel>
              <Tabs value={rightTab} onValueChange={setRightTab} variant="soft">
                <TabsList aria-label="Invoice or CLI">
                  <TabsTrigger value="invoice">Invoice</TabsTrigger>
                  <TabsTrigger value="cli">Ingest CLI</TabsTrigger>
                </TabsList>

                <TabsContent value="invoice" className="grid gap-16 pt-16">
                  <div className="grid">
                    {INVOICE_LINES.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-16 border-b border-border-subtle py-12 first:pt-2 last:border-b-0"
                      >
                        <div className="grid min-w-0 gap-4">
                          <span className="truncate font-ui text-body font-medium text-text">
                            {item.label}
                          </span>
                          <span className="font-ui text-small font-normal text-text-tertiary">
                            {item.unit}
                          </span>
                        </div>
                        <span className="shrink-0 font-ui text-body font-medium tabular-nums text-text">
                          {item.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-baseline justify-between border-t border-border pt-16">
                    <span className="font-ui text-body font-medium text-text-secondary">
                      Estimated total
                    </span>
                    <span className="font-ui text-title font-normal tabular-nums text-text">
                      $15,704.00
                    </span>
                  </div>
                </TabsContent>

                <TabsContent value="cli" className="grid gap-16 pt-16">
                  <p className="m-0 max-w-measure-narrow text-small text-text-secondary text-pretty">
                    Emit a metered usage event directly from your terminal or CI runner.
                  </p>
                  <CopyLine
                    size="sm"
                    text="npx lumen-meter ingest --event token_completions --units 1420"
                    onCopy={() =>
                      toast({
                        tone: 'success',
                        title: 'Command copied',
                        description: 'Paste in your shell to test event ingestion.',
                      })
                    }
                  />
                  <CopyLine
                    size="sm"
                    text="curl -X POST https://api.lumen.cloud/v1/meters/flush -H 'Authorization: Bearer $KEY'"
                    onCopy={() =>
                      toast({
                        tone: 'success',
                        title: 'cURL command copied',
                      })
                    }
                  />
                  <div className="flex items-center gap-8 text-caption text-text-tertiary">
                    <Terminal className="size-icon-sm flex-none" />
                    <span>Idempotency keys are deduplicated for 24 hours.</span>
                  </div>
                </TabsContent>
              </Tabs>
            </WellCardPanel>
          </WellCard>
        </SplitLayoutSecondary>
      </SplitLayout>

      {/* Customer Accounts Section with Clean Outer Toolbar */}
      <section aria-label="Customer accounts" className="grid gap-16">
        <div className="flex flex-wrap items-center justify-between gap-12">
          <div className="flex flex-wrap items-center gap-12">
            <h2 className="m-0 font-ui text-title-sm font-medium text-text">Customer accounts</h2>
            <div className="flex flex-wrap items-center gap-8">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'active', label: 'Active' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'past_due', label: 'Past due' },
                ] as const
              ).map((f) => (
                <Chip
                  key={f.id}
                  size="sm"
                  variant={statusFilter === f.id ? 'soft' : 'outline'}
                  pressed={statusFilter === f.id}
                  onPressedChange={() => {
                    setStatusFilter(f.id);
                    setPage(1);
                  }}
                >
                  {f.label}
                </Chip>
              ))}
            </div>
          </div>

          <div className="w-220 max-w-full">
            <Input
              size="sm"
              placeholder="Filter workspaces…"
              aria-label="Filter workspaces"
              prefix={<Search />}
              value={search}
              onValueChange={(next) => {
                setSearch(next);
                setPage(1);
              }}
            />
          </div>
        </div>

        <Table
          size="md"
          selectable
          columns={COLUMNS}
          rows={visibleRows}
          selectedKeys={selectedKeys}
          onSelectedKeysChange={setSelectedKeys}
          summary={`${visibleRows.filter((row) => selectedKeys.includes(row.id)).length} of ${visibleRows.length} selected`}
          sort={sort}
          onSortChange={setSort}
          page={safePage}
          pageCount={pageCount}
          onPageChange={setPage}
          pagerLabel="Customer accounts pagination"
          renderCell={(row, col) => {
            const customer = findCustomerById(row.id);
            if (!customer) return null;
            if (col.key === 'name') {
              return (
                <div className="flex items-center gap-8">
                  <Avatar name={customer.name} color={customer.color} size="xs" />
                  <span className="truncate text-body font-normal text-text">{customer.name}</span>
                </div>
              );
            }
            if (col.key === 'plan') {
              return <span className="text-small text-text-secondary">{customer.plan}</span>;
            }
            if (col.key === 'status') {
              const st = STATUS_META[customer.status];
              return (
                <Badge variant="soft" tone={st.tone} size="xs">
                  <span aria-hidden="true" className={`size-6 rounded-full ${st.dotClass}`} />
                  {st.label}
                </Badge>
              );
            }
            if (col.key === 'usagePct') {
              return (
                <div className="flex w-112 items-center gap-8">
                  <Progress
                    size="xs"
                    value={customer.usagePct}
                    tone={customer.usagePct > 90 ? 'danger' : 'neutral'}
                    label={`${customer.name} quota`}
                  />
                  <span className="w-28 shrink-0 text-right font-ui text-caption tabular-nums text-text-secondary">
                    {customer.usagePct}%
                  </span>
                </div>
              );
            }
            return (
              <span className="font-ui text-small font-normal tabular-nums text-text">
                ${customer.mrr.toLocaleString('en-US')}
              </span>
            );
          }}
          rowActions={renderCustomerRowActions}
        />
      </section>
    </PageContainer>
  );
}
