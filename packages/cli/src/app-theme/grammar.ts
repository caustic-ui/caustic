// The grammar with the app's sizes in it. grammar.md is written for the default theme and says `card` (24px by default);
// where the app's theme changes a size, both are printed: `card` (this app: 28px, default: 24px).
import { bothValues, DENSITY_NAMES, type AppTheme, type AppValue, type Density } from './index.ts';
import { appSizes, changedSpace, changedTokens, SPACE_SIZES } from './scales.ts';

type Lookup = (name: string, density?: Density) => AppValue | undefined;

function lookup(values: readonly AppValue[]): Lookup {
  const by = new Map(values.map((v) => [`${v.name} ${v.density ?? 'default'}`, v]));
  return (name, density = 'default') => by.get(`${name} ${density}`);
}

/** `name` (24px by default), `name` (36px by default, 32px compact), `name` (52rem = 832px by default). */
const NAMED = /`([a-z][\w-]*)` \((\S+)( = \d+px)? by default(?:, (\S+) compact)?\)/g;

function named(line: string, of: Lookup): string {
  return line.replace(
    NAMED,
    (whole, name: string, base: string, _px, compactBase: string | undefined) => {
      // A gutter prints its step as a padding utility: `px-lg` is the step gap-lg. A two-axis role prints its inline size.
      const at = [name, `px-${name}`, name.replace(/^px-/, 'gap-')].find(
        (n) => of(n) || of(n, 'compact'),
      );
      if (at === undefined) return whole;
      const now = of(at)?.app ?? base;
      if (compactBase === undefined) return of(at) ? `\`${name}\` ${bothValues(now, base)}` : whole;
      const compact = of(at, 'compact')?.app ?? compactBase;
      return `\`${name}\` ${bothValues(`${now}, ${compact} compact`, `${base}, ${compactBase} compact`).replace(', default:', '; default:')}`;
    },
  );
}

const CELLS = /^(\| .*?`([a-z][\w-]*)` \|(?: [^|]* \|)?) (\d+px) \| (\d+px) \| (\d+px) \|$/;

/** A row of a density table: `| … | `card` | inset | 16px | 24px | 24px |`. */
function densityRow(line: string, of: Lookup): string {
  const m = CELLS.exec(line);
  const role = m?.[2];
  if (!m || role === undefined) return line;
  const cells = DENSITY_NAMES.map((d, i) => {
    const base = m[i + 3] ?? '';
    const app = (of(role, d) ?? of(`px-${role}`, d))?.app;
    return app === undefined ? base : `this app: ${app}, default: ${base}`;
  });
  return `${m[1]} ${cells.join(' | ')} |`;
}

/** The block axis of a two-axis role, printed in words beside its row: `py-cell` is 4px / 8px / 8px. */
function blockAxis(line: string, theme: AppTheme): string {
  return line.replace(
    /`(py-[\w-]+)` is ((?:\d+px)(?: \/ \d+px){2})/,
    (whole, name: string, base: string) => {
      const size = SPACE_SIZES.find((s) => s.name === name);
      const now = size && appSizes(theme, size);
      if (!size || !now || !DENSITY_NAMES.some((d) => now[d] !== undefined)) return whole;
      return `\`${name}\` is ${DENSITY_NAMES.map((d) => now[d] ?? `${size.px[d]}px`).join(' / ')} in this app (default ${base})`;
    },
  );
}

/** Surface insets have no row of their own in the grammar, so the ones the app changes are listed. */
function insetRows(values: readonly AppValue[]): string[] {
  const insets = values.filter((v) => v.name.startsWith('surface-inset-'));
  if (!insets.length) return [];
  const byName = new Map<string, string[]>();
  for (const v of insets) {
    const said = `${v.density ?? 'default'} ${bothValues(v.app, v.default)}`;
    byName.set(v.name, (byName.get(v.name) ?? []).concat(said));
  }
  const rows = Array.from(byName, ([name, said]) => `- \`${name}\`: ${said.join(', ')}`);
  return ['**Surface insets in this app:**', '', rows.join('\n'), ''];
}

export const grammarChanges = (theme: AppTheme): AppValue[] => [
  ...changedTokens(theme),
  ...changedSpace(theme),
];

export function grammarForApp(md: string, theme: AppTheme): string {
  const values = grammarChanges(theme);
  if (!values.length) return md;
  const of = lookup(values);
  const lines: string[] = [];
  for (const line of md.split('\n')) {
    if (line.startsWith('### SL4: ')) lines.push(...insetRows(values));
    lines.push(blockAxis(densityRow(named(line, of), of), theme));
  }
  // The note goes under the first heading of the text, a whole grammar or one domain.
  const heading = lines.findIndex((l) => l.startsWith('#'));
  lines.splice(
    heading + 1,
    0,
    '',
    `> The theme of this app (${theme.files.join(', ')}) changes ${values.length} sizes of the grammar. Where one is named below, both values are shown: "this app: …, default: …".`,
  );
  return lines.join('\n');
}
