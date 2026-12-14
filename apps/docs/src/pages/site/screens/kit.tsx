import { useCallback, useState, type JSX } from 'react';
import { Toast } from '@caustic-ui/react';

/*
 * What the product screens share once they are live in the theme tool: a
 * confirmation that floats at the bottom end of the screen, and a sort over
 * static rows. Nothing here renders until a screen is used, so a screen at
 * rest (the landing page shows one in a fixed, inert frame) is unchanged.
 */

export interface Notice {
  readonly id: number;
  readonly title: string;
  readonly description?: string | undefined;
  readonly tone: 'success' | 'warning';
}

export interface NoticeApi {
  readonly notice: Notice | null;
  readonly notify: (title: string, description?: string, tone?: 'success' | 'warning') => void;
  readonly dismiss: () => void;
}

/** One confirmation at a time; a new one replaces the one on show. */
export function useNotice(): NoticeApi {
  const [notice, setNotice] = useState<Notice | null>(null);
  const notify = useCallback(
    (title: string, description?: string, tone: 'success' | 'warning' = 'success'): void => {
      setNotice((before) => ({ id: (before?.id ?? 0) + 1, title, description, tone }));
    },
    [],
  );
  const dismiss = useCallback((): void => setNotice(null), []);
  return { notice, notify, dismiss };
}

/**
 * The confirmation of a screen, as the last child of the screen's root row. It
 * takes no room: a zero-size box held at the bottom of the scrolling frame,
 * with the toast placed from it. The toast leaves on its own.
 */
export function ScreenNotice({
  notice,
  onDismiss,
}: {
  notice: Notice | null;
  onDismiss: () => void;
}): JSX.Element | null {
  if (!notice) return null;
  return (
    <div className="pointer-events-none sticky bottom-0 z-10 h-0 w-0 self-end">
      <div className="pointer-events-auto absolute end-16 bottom-16 w-toast-w">
        <Toast
          key={notice.id}
          tone={notice.tone}
          title={notice.title}
          description={notice.description}
          dismissLabel="Dismiss"
          onDismiss={onDismiss}
        />
      </div>
    </div>
  );
}

export interface SortState {
  readonly key: string;
  readonly direction: 'ascending' | 'descending';
}

/** A signed figure as written on screen ("+21.4%", "−3.9%", "+0.3 pts") as a number. */
export function signedNumber(text: string): number {
  const value = Number.parseFloat(text.replace('−', '-').replace(/[^0-9.+-]/g, ''));
  return Number.isNaN(value) ? 0 : value;
}

/** A copy of the rows in the order of the sort; the order they came in when there is none. */
export function sortRows<Row>(
  rows: readonly Row[],
  sort: SortState | null,
  valueOf: (row: Row, key: string) => string | number,
): Row[] {
  const out = [...rows];
  if (!sort) return out;
  const sign = sort.direction === 'ascending' ? 1 : -1;
  out.sort((a, b) => {
    const x = valueOf(a, sort.key);
    const y = valueOf(b, sort.key);
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign;
    return String(x).localeCompare(String(y)) * sign;
  });
  return out;
}
