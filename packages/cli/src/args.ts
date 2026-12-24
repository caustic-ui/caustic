// Hand-rolled argv parsing: `--flag`, `--key value`, `--key=value`, `-h`. `--` ends the flags.

export class UsageError extends Error {
  readonly suggestions: string[];

  constructor(message: string, suggestions: string[] = []) {
    super(message);
    this.suggestions = suggestions;
  }
}

export type Parsed = {
  positionals: string[];
  flags: Record<string, string | true>;
  multiFlags?: Record<string, string[]> | undefined;
};

/** `bools` take no value; `values` take one; `gone` are former options with what to write instead. Else a usage error. */
export function parseArgs(
  argv: string[],
  bools: readonly string[],
  values: readonly string[],
  gone: Readonly<Record<string, string>> = {},
): Parsed {
  const positionals: string[] = [];
  const flags: Record<string, string | true> = {};
  const multiFlags: Record<string, string[]> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === undefined) throw new Error(`parseArgs: no argument at index ${i}`);
    if (arg === '--') {
      positionals.push(...argv.slice(i + 1));
      break;
    }
    if (arg === '-h') {
      flags.help = true;
      continue;
    }
    if (!arg.startsWith('--') || arg === '--') {
      positionals.push(arg);
      continue;
    }
    const eq = arg.indexOf('=');
    const key = arg.slice(2, eq === -1 ? undefined : eq);
    if (bools.includes(key)) {
      if (eq !== -1) throw new UsageError(`--${key} takes no value`);
      flags[key] = true;
    } else if (values.includes(key)) {
      const value = eq === -1 ? argv[++i] : arg.slice(eq + 1);
      if (value === undefined || value === '' || (eq === -1 && value.startsWith('--')))
        throw new UsageError(`--${key} needs a value`);
      flags[key] = value;
      multiFlags[key] = [...(multiFlags[key] ?? []), value];
    } else {
      const instead = gone[key];
      if (instead !== undefined) throw new UsageError(`--${instead}`);
      throw new UsageError(
        `unknown option --${key}`,
        closest(key, [...bools, ...values]).map((k) => `--${k}`),
      );
    }
  }
  return { positionals, flags, multiFlags };
}

export const str = (v: string | true | undefined): string | undefined =>
  typeof v === 'string' ? v : undefined;

/** The cell at `j` of an edit-distance row. Every index in range has a cell, so a missing one is a bug. */
function cellAt(row: readonly number[], j: number): number {
  const v = row[j];
  if (v === undefined) throw new Error(`edit-distance row has no cell ${j}`);
  return v;
}

function distance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = cellAt(prev, 0);
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const up = cellAt(prev, j);
      prev[j] = Math.min(up + 1, cellAt(prev, j - 1) + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = up;
    }
  }
  return cellAt(prev, b.length);
}

/** Up to `limit` candidates close to `input`: substring and word overlap first, then edit distance. */
export function closest(input: string, candidates: readonly string[], limit = 5): string[] {
  const q = input.toLowerCase();
  const words = q.split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const scored = candidates.map((c) => {
    const l = c.toLowerCase();
    const d = distance(q, l);
    let score = d / Math.max(q.length, l.length, 1);
    if (l.includes(q) || q.includes(l)) score -= 1;
    score -= 0.3 * words.filter((w) => l.includes(w)).length;
    return { c, score, d };
  });
  return scored
    .filter((s) => s.score < 0.5 || s.d <= 2)
    .toSorted((a, b) => a.score - b.score || a.c.localeCompare(b.c))
    .slice(0, limit)
    .map((s) => s.c);
}
