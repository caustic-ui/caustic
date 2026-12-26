// ISO date helpers for Calendar and DatePicker. Dates are 'YYYY-MM-DD' strings, months 'YYYY-MM'.
// All arithmetic runs in UTC so results never depend on the viewer's time zone.

export type IsoDate = string;
export interface DateRange {
  from: IsoDate;
  to?: IsoDate;
}
export type DateValue = IsoDate | DateRange;

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

export function parseIso(iso: IsoDate): Date {
  const [y = Number.NaN, m = Number.NaN, d = Number.NaN] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toIso(d: Date): IsoDate {
  return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export const monthOf = (iso: IsoDate): string => iso.slice(0, 7);

export function utcTodayIso(): IsoDate {
  return toIso(new Date());
}

export function todayIso(): IsoDate {
  const d = new Date();
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(iso: IsoDate, n: number): IsoDate {
  const d = parseIso(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
}

export const daysInMonth = (month: string): number => {
  const [y = Number.NaN, m = Number.NaN] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};

export function addMonths(month: string, n: number): string {
  const [y = Number.NaN, m = Number.NaN] = month.split('-').map(Number);
  const t = y * 12 + (m - 1) + n;
  return `${pad(Math.floor(t / 12), 4)}-${pad((t % 12) + 1)}`;
}

/** Same day in another month; clamped to the last day when the target month is shorter. */
export function shiftMonth(iso: IsoDate, n: number): IsoDate {
  const month = addMonths(monthOf(iso), n);
  return `${month}-${pad(Math.min(Number(iso.slice(8, 10)), daysInMonth(month)))}`;
}

export const firstOfMonth = (month: string): IsoDate => `${month}-01`;
export const lastOfMonth = (month: string): IsoDate => `${month}-${pad(daysInMonth(month))}`;
/** 0 = Sunday. */
export const weekday = (iso: IsoDate): number => parseIso(iso).getUTCDay();

export function normalizeRange(a: IsoDate, b: IsoDate): DateRange {
  return a <= b ? { from: a, to: b } : { from: b, to: a };
}

/** The locale of names and dates when the app gives none. Fixed, so the server and the browser write the same text. */
export const DEFAULT_LOCALE = 'en-US';

// The grid shows Gregorian months, so the names and years are Gregorian too where the locale would use another calendar.
const fmt = (locale: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { timeZone: 'UTC', calendar: 'gregory', ...opts });
export const formatMonthTitle = (month: string, locale: string): string =>
  fmt(locale, { month: 'long', year: 'numeric' }).format(parseIso(firstOfMonth(month)));
export const formatLongDate = (iso: IsoDate, locale: string): string =>
  fmt(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(
    parseIso(iso),
  );
const SHORT_DATE = { month: 'short', day: 'numeric', year: 'numeric' } as const;
const formatShort = (iso: IsoDate, locale: string, year = true): string =>
  fmt(locale, year ? SHORT_DATE : { month: 'short', day: 'numeric' }).format(parseIso(iso));

/** Sunday to Saturday: the full name, and the narrow one for a column head. */
export const weekdayNames = (locale: string): Array<{ long: string; narrow: string }> => {
  const long = fmt(locale, { weekday: 'long' });
  const narrow = fmt(locale, { weekday: 'narrow' });
  return [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const day = new Date(Date.UTC(2026, 0, 4 + i));
    return { long: long.format(day), narrow: narrow.format(day) };
  });
};

/** January to December, as the locale names a month that stands alone. */
export const monthNames = (locale: string): string[] => {
  const long = fmt(locale, { month: 'long' });
  return Array.from({ length: 12 }, (_, i) => long.format(new Date(Date.UTC(2026, i, 1))));
};

/** Day and year numbers in the digits of the locale, without grouping. */
export const numberFormat = (locale: string): Intl.NumberFormat =>
  new Intl.NumberFormat(locale, { useGrouping: false });

/**
 * “Oct 8 – Oct 14, 2026”, or “Oct 8, 2026 – Jan 3, 2027” when the years differ; a single date for from = to. A shared year
 * is written once, on the outer side: at the end, or at the start where the locale writes the year first.
 */
export function formatValue(value: DateValue | null | undefined, locale: string): string {
  if (!value) return '';
  if (typeof value === 'string') return formatShort(value, locale);
  if (!value.to || value.to === value.from) return formatShort(value.from, locale);
  const sameYear = value.from.slice(0, 4) === value.to.slice(0, 4);
  const order = fmt(locale, SHORT_DATE)
    .formatToParts(parseIso(value.from))
    .map((part) => part.type);
  const yearFirst = order.indexOf('year') < order.indexOf('month');
  const from = formatShort(value.from, locale, !sameYear || yearFirst);
  const to = formatShort(value.to, locale, !sameYear || !yearFirst);
  return `${from} – ${to}`;
}
