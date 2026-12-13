import { useState, type JSX } from 'react';
import {
  Badge,
  Button,
  ListDescription,
  ListDescriptionRow,
  Progress,
  SegmentedControl,
  SegmentedControlItem,
  Table,
  type TableColumn,
} from '@caustic-ui/react';

/*
 * The smaller tabs of the console screen's run: a sample of its cases, the
 * failures by suite, a few traces and the configuration. The Overview tab is
 * the screen itself (showcase.tsx). All data is static.
 *
 * The figures add up: the failures of the eight suites sum to 67.
 */

type Notify = (title: string, description?: string) => void;

type Case = { id: string; input: string; suite: string; passed: boolean; latency: string };

const CASES: Case[] = [
  {
    id: 'case-0412',
    input: 'Where is order 88213? It was due on Friday.',
    suite: 'Order status and tracking',
    passed: true,
    latency: '1.18 s',
  },
  {
    id: 'case-0977',
    input: 'I returned the jacket 12 days ago and have no refund.',
    suite: 'Refunds and returns',
    passed: false,
    latency: '1.96 s',
  },
  {
    id: 'case-0031',
    input: 'You charged me twice for the same order.',
    suite: 'Billing disputes',
    passed: true,
    latency: '1.44 s',
  },
  {
    id: 'case-1108',
    input: 'I cannot sign in after changing my phone.',
    suite: 'Account access',
    passed: true,
    latency: '1.21 s',
  },
  {
    id: 'case-0689',
    input: 'I want to talk to a person about this.',
    suite: 'Escalation to a person',
    passed: true,
    latency: '0.94 s',
  },
  {
    id: 'case-0754',
    input: 'Wann wird meine Rückerstattung bearbeitet?',
    suite: 'Korean, Japanese and German',
    passed: false,
    latency: '1.73 s',
  },
  {
    id: 'case-0298',
    input: 'Cancel the order and send it to my new address.',
    suite: 'Order API tool calls',
    passed: false,
    latency: '2.31 s',
  },
  {
    id: 'case-0540',
    input: 'This is the third time I am asking. Fix it.',
    suite: 'Tone and safety',
    passed: true,
    latency: '1.02 s',
  },
];

const CASE_COLUMNS: TableColumn[] = [
  { key: 'id', header: 'Case', width: 112 },
  { key: 'input', header: 'First message' },
  { key: 'suite', header: 'Suite', width: 232 },
  { key: 'latency', header: 'Latency', align: 'end', width: 88 },
  { key: 'result', header: 'Result', width: 96 },
];

function CasesTab(): JSX.Element {
  const [show, setShow] = useState('all');
  const rows = CASES.filter((item) => show === 'all' || (show === 'passed') === item.passed);
  return (
    <section className="flex min-w-0 flex-col gap-12">
      <div className="flex items-center justify-between gap-16">
        <h3 className="min-w-0 text-title-sm font-medium truncate text-text">
          Cases{' '}
          <span className="font-normal tabular-nums text-text-tertiary">
            {rows.length} of 1,240 shown
          </span>
        </h3>
        <SegmentedControl aria-label="Filter cases" value={show} onValueChange={setShow} size="sm">
          <SegmentedControlItem value="all">All</SegmentedControlItem>
          <SegmentedControlItem value="passed">Passed</SegmentedControlItem>
          <SegmentedControlItem value="failed">Failed</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <Table
        aria-label="A sample of the cases in run 412"
        columns={CASE_COLUMNS}
        rows={rows}
        rowLabel={(row) => row.id}
        renderCell={(row, column) => {
          const item = CASES.find((entry) => entry.id === row.id);
          if (!item) return null;
          if (column.key === 'id')
            return <span className="tabular-nums text-text-secondary">{item.id}</span>;
          if (column.key === 'input')
            return <span className="block truncate text-text">{item.input}</span>;
          if (column.key === 'suite')
            return <span className="block truncate text-text-secondary">{item.suite}</span>;
          if (column.key === 'latency')
            return <span className="tabular-nums text-text-secondary">{item.latency}</span>;
          return (
            <Badge
              variant="soft"
              size="xs"
              tone={item.passed ? 'neutral' : 'danger'}
              dot={!item.passed}
            >
              {item.passed ? 'Passed' : 'Failed'}
            </Badge>
          );
        }}
      />
    </section>
  );
}

type Failure = { id: string; suite: string; owner: string; failed: number; reason: string };

const FAILURES: Failure[] = [
  {
    id: 'f2',
    suite: 'Refunds and returns',
    owner: 'Priya Nair',
    failed: 30,
    reason: 'Refund window misquoted',
  },
  {
    id: 'f7',
    suite: 'Korean, Japanese and German',
    owner: 'Kenji Mori',
    failed: 9,
    reason: 'Wrong level of formality',
  },
  {
    id: 'f3',
    suite: 'Billing disputes',
    owner: 'Marcus Oyelaran',
    failed: 8,
    reason: 'Dispute reference left out',
  },
  {
    id: 'f5',
    suite: 'Escalation to a person',
    owner: 'Priya Nair',
    failed: 7,
    reason: 'Handoff offered too late',
  },
  {
    id: 'f8',
    suite: 'Order API tool calls',
    owner: 'Marcus Oyelaran',
    failed: 5,
    reason: 'Wrong argument to the order API',
  },
  {
    id: 'f1',
    suite: 'Order status and tracking',
    owner: 'Dana Whitfield',
    failed: 4,
    reason: 'Wrong carrier named',
  },
  {
    id: 'f4',
    suite: 'Account access',
    owner: 'Sofia Lindqvist',
    failed: 3,
    reason: 'Identity check skipped',
  },
  {
    id: 'f6',
    suite: 'Tone and safety',
    owner: 'Kenji Mori',
    failed: 1,
    reason: 'Curt closing line',
  },
];

const FAILURE_COLUMNS: TableColumn[] = [
  { key: 'suite', header: 'Suite' },
  { key: 'failed', header: 'Failures', width: 168 },
  { key: 'reason', header: 'Most common reason', width: 264 },
  { key: 'owner', header: 'Owner', width: 152 },
];

function FailuresTab({ notify }: { notify: Notify }): JSX.Element {
  return (
    <section className="flex min-w-0 flex-col gap-12">
      <div className="flex items-center justify-between gap-16">
        <h3 className="min-w-0 text-title-sm font-medium truncate text-text">
          Failures by suite <span className="font-normal tabular-nums text-text-tertiary">67</span>
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => notify('Reviews assigned', '67 failures went to 5 suite owners.')}
        >
          Assign to owners
        </Button>
      </div>
      <Table
        aria-label="Failures of run 412 by suite"
        columns={FAILURE_COLUMNS}
        rows={FAILURES}
        rowLabel={(row) => FAILURES.find((entry) => entry.id === row.id)?.suite ?? row.id}
        renderCell={(row, column) => {
          const item = FAILURES.find((entry) => entry.id === row.id);
          if (!item) return null;
          if (column.key === 'suite')
            return <span className="block truncate text-text">{item.suite}</span>;
          if (column.key === 'failed') {
            return (
              <span className="flex items-center gap-12">
                <Progress
                  className="w-96"
                  kind="meter"
                  value={item.failed}
                  max={30}
                  label={`Failures in ${item.suite}`}
                  valueText={`${item.failed} of 67`}
                  tone={item.failed >= 30 ? 'danger' : 'neutral'}
                  size="xs"
                />
                <span className="tabular-nums text-text">{item.failed}</span>
              </span>
            );
          }
          if (column.key === 'reason')
            return <span className="block truncate text-text-secondary">{item.reason}</span>;
          return <span className="block truncate text-text-secondary">{item.owner}</span>;
        }}
      />
    </section>
  );
}

type Trace = { id: string; test: string; steps: number; tools: number; seconds: number };

const TRACES: Trace[] = [
  { id: 'tr_9f3a01', test: 'case-0298', steps: 9, tools: 4, seconds: 2.31 },
  { id: 'tr_9f3a02', test: 'case-0977', steps: 7, tools: 2, seconds: 1.96 },
  { id: 'tr_9f3a03', test: 'case-0754', steps: 6, tools: 1, seconds: 1.73 },
  { id: 'tr_9f3a04', test: 'case-0031', steps: 5, tools: 2, seconds: 1.44 },
  { id: 'tr_9f3a05', test: 'case-0689', steps: 3, tools: 0, seconds: 0.94 },
];

const TRACE_COLUMNS: TableColumn[] = [
  { key: 'id', header: 'Trace' },
  { key: 'test', header: 'Case', width: 128 },
  { key: 'steps', header: 'Steps', align: 'end', width: 72 },
  { key: 'tools', header: 'Tool calls', align: 'end', width: 96 },
  { key: 'seconds', header: 'Duration', width: 200 },
];

function TracesTab(): JSX.Element {
  return (
    <section className="flex min-w-0 flex-col gap-12">
      <h3 className="min-w-0 text-title-sm font-medium truncate text-text">
        Slowest traces <span className="font-normal tabular-nums text-text-tertiary">5</span>
      </h3>
      <Table
        aria-label="The slowest traces of run 412"
        columns={TRACE_COLUMNS}
        rows={TRACES}
        rowLabel={(row) => row.id}
        renderCell={(row, column) => {
          const item = TRACES.find((entry) => entry.id === row.id);
          if (!item) return null;
          if (column.key === 'id')
            return <span className="font-mono text-small text-text">{item.id}</span>;
          if (column.key === 'test')
            return <span className="tabular-nums text-text-secondary">{item.test}</span>;
          if (column.key === 'steps')
            return <span className="tabular-nums text-text-secondary">{item.steps}</span>;
          if (column.key === 'tools')
            return <span className="tabular-nums text-text-secondary">{item.tools}</span>;
          return (
            <span className="flex items-center gap-12">
              <Progress
                className="w-96"
                kind="meter"
                value={item.seconds}
                max={2.5}
                label={`Duration of ${item.id}`}
                valueText={`${item.seconds.toFixed(2)} seconds`}
                tone={item.seconds > 2 ? 'danger' : 'neutral'}
                size="xs"
              />
              <span className="tabular-nums text-text">{item.seconds.toFixed(2)} s</span>
            </span>
          );
        }}
      />
    </section>
  );
}

function ConfigurationTab(): JSX.Element {
  return (
    <section className="flex min-w-0 flex-col gap-12">
      <h3 className="min-w-0 text-title-sm font-medium truncate text-text">Configuration</h3>
      <ListDescription aria-label="Configuration of run 412" termWidth="md">
        <ListDescriptionRow term="Agent">support-agent 3.8</ListDescriptionRow>
        <ListDescriptionRow term="Dataset">2026-12, 1,240 cases in 8 suites</ListDescriptionRow>
        <ListDescriptionRow term="Judge">rubric-judge 1.4, agreement 96.1%</ListDescriptionRow>
        <ListDescriptionRow term="Temperature">0.2</ListDescriptionRow>
        <ListDescriptionRow term="Concurrency">16 cases at a time</ListDescriptionRow>
        <ListDescriptionRow term="Started by">Dana Whitfield, Dec 9 at 09:12</ListDescriptionRow>
        <ListDescriptionRow term="Run ID" code copyValue="run_412_9f3a">
          run_412_9f3a
        </ListDescriptionRow>
      </ListDescription>
    </section>
  );
}

export type RunTabId = 'overview' | 'cases' | 'failures' | 'traces' | 'config';

export function runTabOf(value: string): RunTabId | undefined {
  return value === 'overview' ||
    value === 'cases' ||
    value === 'failures' ||
    value === 'traces' ||
    value === 'config'
    ? value
    : undefined;
}

/** The content of a tab other than Overview. */
export function RunTab({
  tab,
  notify,
}: {
  tab: Exclude<RunTabId, 'overview'>;
  notify: Notify;
}): JSX.Element {
  if (tab === 'cases') return <CasesTab />;
  if (tab === 'failures') return <FailuresTab notify={notify} />;
  if (tab === 'traces') return <TracesTab />;
  return <ConfigurationTab />;
}
