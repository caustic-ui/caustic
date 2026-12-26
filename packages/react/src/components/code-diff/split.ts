/** What a child of the diff is to the side-by-side view. */
export type SplitKind = 'context' | 'add' | 'remove' | 'comment' | 'other';

export interface SplitItem<T> {
  kind: SplitKind;
  value: T;
}

/**
 * One row of the side-by-side view. An unchanged line is the same value on both sides; a side without a counterpart is
 * undefined. `full` spans both columns.
 */
export type SplitRow<T> =
  | { type: 'lines'; before: T | undefined; after: T | undefined }
  | { type: 'comments'; before: readonly T[]; after: readonly T[] }
  | { type: 'full'; value: T };

interface Line<T> {
  value: T;
  comments: T[];
}

/** Whether a line continues the run of the line before it: removed lines, then the added lines that replace them. */
const continuesRun = (previous: SplitKind | undefined, kind: SplitKind): boolean =>
  kind === 'add'
    ? previous === 'add' || previous === 'remove'
    : kind === 'remove' && previous === 'remove';

/**
 * Lays the lines of a unified diff out in two columns. A run of removed lines and the run of added lines after it pair by
 * position, and the shorter side stays empty. A comment goes in a row under its line, on the side of that line (an
 * unchanged line: the after side). Everything else keeps its place and spans both columns, and ends the run.
 */
export function splitRows<T>(items: readonly SplitItem<T>[]): SplitRow<T>[] {
  const rows: SplitRow<T>[] = [];
  let before: Line<T>[] = [];
  let after: Line<T>[] = [];
  let previous: SplitKind | undefined;
  let commented: Line<T> | undefined;

  const endRun = () => {
    for (let i = 0; i < Math.max(before.length, after.length); i += 1) {
      const left = before[i];
      const right = after[i];
      rows.push({ type: 'lines', before: left?.value, after: right?.value });
      const comments = { before: left?.comments ?? [], after: right?.comments ?? [] };
      if (comments.before.length > 0 || comments.after.length > 0)
        rows.push({ type: 'comments', ...comments });
    }
    before = [];
    after = [];
    previous = undefined;
    commented = undefined;
  };

  for (const { kind, value } of items) {
    if (kind === 'comment' && commented) {
      commented.comments.push(value);
    } else if (kind === 'comment' || kind === 'other') {
      endRun();
      rows.push({ type: 'full', value });
    } else {
      if (!continuesRun(previous, kind)) endRun();
      const line: Line<T> = { value, comments: [] };
      if (kind === 'context') before.push({ value, comments: [] });
      (kind === 'remove' ? before : after).push(line);
      previous = kind;
      commented = line;
    }
  }
  endRun();
  return rows;
}
