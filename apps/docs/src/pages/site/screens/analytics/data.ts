/*
 * The static figures of the analytics screen: one set per period, and the
 * breakdown of the 13 week total by plan, by region and by industry.
 *
 * The figures add up. Thirteen weeks from Sep 7 to Dec 6: subscription $882k
 * plus usage $392k is $1,274k net revenue, against $1,108k in the thirteen
 * weeks before (+15.0%). The five plans, the four regions and the six
 * industries each sum to the same $1,274.0k and to the 412 active accounts.
 * Four weeks: $431k against $395k (+9.1%). Twelve months: $4,620k against
 * $3,708k (+24.6%).
 */

export type PeriodId = '4w' | '13w' | '12m';

/** Net revenue in thousands of dollars per week or month, oldest first. */
export interface Series {
  readonly subscription: readonly number[];
  readonly usage: readonly number[];
  readonly previous: readonly number[];
  readonly labels: readonly string[];
  /** The top of the value axis. */
  readonly max: number;
}

export interface Tile {
  readonly label: string;
  readonly value: string;
  readonly unit?: string;
  readonly delta: string;
  readonly tone: 'success' | 'danger';
  readonly rising: boolean;
  readonly note: string;
  readonly trend: readonly number[];
}

export interface Period {
  readonly id: PeriodId;
  readonly unit: 'week' | 'month';
  readonly from: string;
  readonly to: string;
  readonly subtitle: string;
  readonly chartLabel: string;
  readonly series: Series;
  readonly tiles: readonly Tile[];
}

const SUBSCRIPTION: readonly number[] = [62, 63, 63, 64, 66, 66, 67, 69, 70, 71, 72, 74, 75];
const USAGE: readonly number[] = [24, 26, 25, 28, 27, 30, 29, 31, 33, 32, 35, 34, 38];
const PREVIOUS: readonly number[] = [78, 80, 79, 82, 81, 84, 85, 86, 88, 89, 90, 92, 94];
const WEEK_LABELS: readonly string[] = [
  'Sep 7',
  'Sep 14',
  'Sep 21',
  'Sep 28',
  'Oct 5',
  'Oct 12',
  'Oct 19',
  'Oct 26',
  'Nov 2',
  'Nov 9',
  'Nov 16',
  'Nov 23',
  'Nov 30',
];

const MONTH_SUBSCRIPTION: readonly number[] = [
  228, 236, 243, 251, 258, 266, 272, 281, 290, 301, 312, 325,
];
const MONTH_USAGE: readonly number[] = [84, 88, 95, 97, 104, 109, 112, 118, 127, 133, 139, 151];

export const PERIODS: Readonly<Record<PeriodId, Period>> = {
  '4w': {
    id: '4w',
    unit: 'week',
    from: '2026-11-09',
    to: '2026-12-06',
    subtitle: 'Nov 9 to Dec 6, compared with the 4 weeks before. Updated today at 08:15.',
    chartLabel:
      'Weekly net revenue from Nov 9 to Dec 6, rising from $103k to $113k, above the previous period every week',
    series: {
      subscription: SUBSCRIPTION.slice(-4),
      usage: USAGE.slice(-4),
      previous: [96, 96, 100, 103],
      labels: WEEK_LABELS.slice(-4),
      max: 120,
    },
    tiles: [
      {
        label: 'Net revenue',
        value: '$431.0',
        unit: 'k',
        delta: '+9.1%',
        tone: 'success',
        rising: true,
        note: 'from $395.0k',
        trend: [103, 107, 108, 113],
      },
      {
        label: 'Subscription MRR',
        value: '$325.0',
        unit: 'k',
        delta: '+5.5%',
        tone: 'success',
        rising: true,
        note: 'from $308.0k',
        trend: [308, 312, 321, 325],
      },
      {
        label: 'Active accounts',
        value: '412',
        delta: '+6',
        tone: 'success',
        rising: true,
        note: '9 new, 3 churned',
        trend: [406, 408, 410, 412],
      },
      {
        label: 'Gross revenue churn',
        value: '1.9',
        unit: '%',
        delta: '+0.1 pts',
        tone: 'danger',
        rising: true,
        note: 'target under 1.5%',
        trend: [1.8, 1.9, 1.8, 1.9],
      },
    ],
  },
  '13w': {
    id: '13w',
    unit: 'week',
    from: '2026-09-07',
    to: '2026-12-06',
    subtitle: 'Sep 7 to Dec 6, compared with the 13 weeks before. Updated today at 08:15.',
    chartLabel:
      'Weekly net revenue from Sep 7 to Dec 6, rising from $86k to $113k, above the previous period every week',
    series: {
      subscription: SUBSCRIPTION,
      usage: USAGE,
      previous: PREVIOUS,
      labels: WEEK_LABELS,
      max: 120,
    },
    tiles: [
      {
        label: 'Net revenue',
        value: '$1.274',
        unit: 'M',
        delta: '+15.0%',
        tone: 'success',
        rising: true,
        note: 'from $1.108M',
        trend: [86, 89, 88, 92, 93, 96, 96, 100, 103, 103, 107, 108, 113],
      },
      {
        label: 'Subscription MRR',
        value: '$325.0',
        unit: 'k',
        delta: '+6.2%',
        tone: 'success',
        rising: true,
        note: 'from $306.0k',
        trend: [269, 273, 273, 277, 286, 286, 290, 299, 303, 308, 312, 321, 325],
      },
      {
        label: 'Active accounts',
        value: '412',
        delta: '+23',
        tone: 'success',
        rising: true,
        note: '31 new, 8 churned',
        trend: [389, 391, 392, 394, 397, 398, 400, 403, 404, 406, 408, 410, 412],
      },
      {
        label: 'Gross revenue churn',
        value: '1.9',
        unit: '%',
        delta: '+0.3 pts',
        tone: 'danger',
        rising: true,
        note: 'target under 1.5%',
        trend: [1.5, 1.6, 1.5, 1.4, 1.6, 1.7, 1.6, 1.8, 1.7, 1.8, 1.9, 1.8, 1.9],
      },
    ],
  },
  '12m': {
    id: '12m',
    unit: 'month',
    from: '2025-12-07',
    to: '2026-12-06',
    subtitle:
      'Dec 7, 2025 to Dec 6, 2026, compared with the 12 months before. Updated today at 08:15.',
    chartLabel:
      'Monthly net revenue from December to November, rising from $312k to $476k, above the previous year every month',
    series: {
      subscription: MONTH_SUBSCRIPTION,
      usage: MONTH_USAGE,
      previous: [262, 268, 279, 284, 296, 301, 312, 318, 329, 341, 352, 366],
      labels: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
      max: 480,
    },
    tiles: [
      {
        label: 'Net revenue',
        value: '$4.620',
        unit: 'M',
        delta: '+24.6%',
        tone: 'success',
        rising: true,
        note: 'from $3.708M',
        trend: [312, 324, 338, 348, 362, 375, 384, 399, 417, 434, 451, 476],
      },
      {
        label: 'Subscription MRR',
        value: '$325.0',
        unit: 'k',
        delta: '+42.5%',
        tone: 'success',
        rising: true,
        note: 'from $228.0k',
        trend: MONTH_SUBSCRIPTION,
      },
      {
        label: 'Active accounts',
        value: '412',
        delta: '+97',
        tone: 'success',
        rising: true,
        note: '148 new, 51 churned',
        trend: [315, 322, 331, 339, 348, 357, 366, 375, 384, 394, 403, 412],
      },
      {
        label: 'Gross revenue churn',
        value: '1.7',
        unit: '%',
        delta: '+0.1 pts',
        tone: 'danger',
        rising: true,
        note: 'target under 1.5%',
        trend: [1.6, 1.5, 1.7, 1.6, 1.8, 1.7, 1.6, 1.7, 1.8, 1.7, 1.8, 1.9],
      },
    ],
  },
};

export function periodOf(value: string): PeriodId | undefined {
  return value === '4w' || value === '13w' || value === '12m' ? value : undefined;
}

export type BreakdownId = 'plan' | 'region' | 'industry';
export type RowState = 'Growing' | 'Steady' | 'At risk' | 'New';
export type SegmentId = 'all' | 'enterprise' | 'mid' | 'self';

/** One row of the breakdown table. A type, not an interface, so it is also a Table row. */
export type BreakdownRow = {
  id: string;
  name: string;
  /** A quiet second text beside the name; empty for none. */
  detail: string;
  accounts: number;
  /** Net revenue in thousands of dollars. */
  revenue: number;
  /** Per cent of $1,274.0k. */
  share: number;
  delta: string;
  state: RowState;
  /** The customer segment a plan belongs to; "all" where the split is not by plan. */
  segment: SegmentId;
};

export interface Breakdown {
  readonly id: BreakdownId;
  /** The header of the first column, and the word in the section title. */
  readonly noun: string;
  /** The value the share meter is full at. */
  readonly meterMax: number;
  readonly rows: readonly BreakdownRow[];
}

export const BREAKDOWNS: Readonly<Record<BreakdownId, Breakdown>> = {
  plan: {
    id: 'plan',
    noun: 'Plan',
    meterMax: 50,
    rows: [
      {
        id: 'p1',
        name: 'Enterprise',
        detail: 'Annual contract',
        accounts: 38,
        revenue: 560.6,
        share: 44.0,
        delta: '+21.4%',
        state: 'Growing',
        segment: 'enterprise',
      },
      {
        id: 'p2',
        name: 'Scale',
        detail: '$1,490 per month',
        accounts: 96,
        revenue: 382.2,
        share: 30.0,
        delta: '+16.8%',
        state: 'Growing',
        segment: 'mid',
      },
      {
        id: 'p3',
        name: 'Team',
        detail: '$490 per month',
        accounts: 164,
        revenue: 229.3,
        share: 18.0,
        delta: '+6.1%',
        state: 'Steady',
        segment: 'mid',
      },
      {
        id: 'p4',
        name: 'Starter',
        detail: '$190 per month',
        accounts: 102,
        revenue: 76.4,
        share: 6.0,
        delta: '−3.9%',
        state: 'At risk',
        segment: 'self',
      },
      {
        id: 'p5',
        name: 'Pay as you go',
        detail: 'Usage only',
        accounts: 12,
        revenue: 25.5,
        share: 2.0,
        delta: '+48.0%',
        state: 'New',
        segment: 'self',
      },
    ],
  },
  region: {
    id: 'region',
    noun: 'Region',
    meterMax: 60,
    rows: [
      {
        id: 'g1',
        name: 'North America',
        detail: '',
        accounts: 204,
        revenue: 662.5,
        share: 52.0,
        delta: '+17.2%',
        state: 'Growing',
        segment: 'all',
      },
      {
        id: 'g2',
        name: 'Europe',
        detail: '',
        accounts: 131,
        revenue: 394.9,
        share: 31.0,
        delta: '+14.9%',
        state: 'Growing',
        segment: 'all',
      },
      {
        id: 'g3',
        name: 'Asia Pacific',
        detail: '',
        accounts: 58,
        revenue: 165.6,
        share: 13.0,
        delta: '+9.6%',
        state: 'Steady',
        segment: 'all',
      },
      {
        id: 'g4',
        name: 'Latin America',
        detail: '',
        accounts: 19,
        revenue: 51.0,
        share: 4.0,
        delta: '−2.1%',
        state: 'At risk',
        segment: 'all',
      },
    ],
  },
  industry: {
    id: 'industry',
    noun: 'Industry',
    meterMax: 40,
    rows: [
      {
        id: 'i1',
        name: 'Logistics',
        detail: '',
        accounts: 96,
        revenue: 356.7,
        share: 28.0,
        delta: '+19.3%',
        state: 'Growing',
        segment: 'all',
      },
      {
        id: 'i2',
        name: 'Healthcare',
        detail: '',
        accounts: 71,
        revenue: 280.3,
        share: 22.0,
        delta: '+24.8%',
        state: 'Growing',
        segment: 'all',
      },
      {
        id: 'i3',
        name: 'Financial services',
        detail: '',
        accounts: 64,
        revenue: 229.3,
        share: 18.0,
        delta: '+11.0%',
        state: 'Steady',
        segment: 'all',
      },
      {
        id: 'i4',
        name: 'Software',
        detail: '',
        accounts: 118,
        revenue: 203.8,
        share: 16.0,
        delta: '+7.4%',
        state: 'Steady',
        segment: 'all',
      },
      {
        id: 'i5',
        name: 'Manufacturing',
        detail: '',
        accounts: 39,
        revenue: 127.4,
        share: 10.0,
        delta: '−1.8%',
        state: 'At risk',
        segment: 'all',
      },
      {
        id: 'i6',
        name: 'Other',
        detail: '',
        accounts: 24,
        revenue: 76.5,
        share: 6.0,
        delta: '+33.5%',
        state: 'New',
        segment: 'all',
      },
    ],
  },
};

export function breakdownOf(value: string): BreakdownId | undefined {
  return value === 'plan' || value === 'region' || value === 'industry' ? value : undefined;
}

export function segmentOf(value: string): SegmentId | undefined {
  return value === 'all' || value === 'enterprise' || value === 'mid' || value === 'self'
    ? value
    : undefined;
}

export const ROW_BY_ID: ReadonlyMap<string, BreakdownRow> = new Map(
  Object.values(BREAKDOWNS).flatMap((breakdown) =>
    breakdown.rows.map((row) => [row.id, row] as const),
  ),
);

export interface Account {
  readonly id: string;
  readonly name: string;
  readonly plan: string;
  readonly color: 'coral' | 'iris' | 'mint' | 'amber' | 'slate';
  readonly revenue: string;
  readonly delta: string;
}

export const ACCOUNTS: readonly Account[] = [
  {
    id: 'a1',
    name: 'Halvorsen Freight',
    plan: 'Enterprise, 420 seats',
    color: 'iris',
    revenue: '$84.2k',
    delta: '+12%',
  },
  {
    id: 'a2',
    name: 'Brightwater Health',
    plan: 'Enterprise, 310 seats',
    color: 'mint',
    revenue: '$71.9k',
    delta: '+31%',
  },
  {
    id: 'a3',
    name: 'Koto Robotics',
    plan: 'Enterprise, 265 seats',
    color: 'coral',
    revenue: '$63.4k',
    delta: '+8%',
  },
  {
    id: 'a4',
    name: 'Arcadia Mutual',
    plan: 'Scale, 180 seats',
    color: 'amber',
    revenue: '$58.0k',
    delta: '+19%',
  },
  {
    id: 'a5',
    name: 'Pellworth Group',
    plan: 'Enterprise, 150 seats',
    color: 'slate',
    revenue: '$49.6k',
    delta: '−4%',
  },
];

export interface Region {
  readonly id: string;
  readonly name: string;
  readonly revenue: number;
  readonly share: number;
}

export const REGIONS: readonly Region[] = [
  { id: 'r1', name: 'North America', revenue: 662.5, share: 52 },
  { id: 'r2', name: 'Europe', revenue: 394.9, share: 31 },
  { id: 'r3', name: 'Asia Pacific', revenue: 165.6, share: 13 },
  { id: 'r4', name: 'Latin America', revenue: 51.0, share: 4 },
];
