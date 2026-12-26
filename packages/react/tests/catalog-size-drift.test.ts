// The size text of the catalog (the generated bundle) must state the sizes the variants build: agents choose sizes from it.
// empty-state has a structured check, nine components go through the ordered probe table, and every other size text goes through
// the stale-number check at the end of this file.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve as resolvePath } from 'node:path';
import { describe, it } from 'node:test';
import { cardVariants } from '../src/components/card/card.variants.ts';
import { chipVariants } from '../src/components/chip/chip.variants.ts';
import { badgeVariants } from '../src/components/badge/badge.variants.ts';
import { messageVariants } from '../src/components/message/message.variants.ts';
import { switchVariants } from '../src/components/switch/switch.variants.ts';
import { tabsTriggerVariants } from '../src/components/tabs/tabs.variants.ts';
import { popoverVariants } from '../src/components/popover/popover.variants.ts';
import { tableHeadingVariants, tableRowVariants } from '../src/components/table/table.variants.ts';
import {
  emptyStateIcon,
  emptyStateText,
  emptyStateVariants,
} from '../src/components/empty-state/empty-state.variants.ts';
import { cn } from '../src/lib/cn.ts';
import { densitySpace } from '@caustic-ui/tokens/theme-input';
import { pageContainerVariants } from '../src/components/page-container/page-container.variants.ts';
import { componentsDir, repoRoot } from './support/paths.ts';

const bundle = JSON.parse(
  readFileSync(join(repoRoot, 'packages/catalog/generated/bundles/catalog.json'), 'utf8'),
);

const SIZES = ['xs', 'sm', 'md', 'lg'] as const;
// The icon steps of the semantic size tokens (packages/ir/src/foundation/tokens.mjs).
const GLYPH: Record<string, number> = { sm: 14, md: 16, lg: 20, xl: 24 };

void describe('empty-state catalog text', () => {
  const sizeText: unknown =
    bundle.components['empty-state']?.exportProps?.EmptyState?.size?.description;
  void it('has a size description', () => {
    assert.equal(typeof sizeText, 'string');
  });
  for (const size of SIZES) {
    void it(`${size}: padding, gaps, tile and glyph match empty-state.variants.ts`, () => {
      const root = emptyStateVariants({ size });
      // Numeric steps (gap-12) and role steps (gap-blocks) both resolve to the px they build.
      const gap = px(root, 'gap');
      const pad = /(?:^|\s)p-[a-z0-9-]+(?=\s|$)/.test(root)
        ? `${px(root, 'p')}`
        : `${px(root, 'px')} / ${px(root, 'py')}`;
      const textGap = px(emptyStateText({ size }), 'gap');
      const icon = emptyStateIcon({ size });
      const tile = px(icon, 'size');
      const glyph = GLYPH[/\[&_svg\]:size-icon-(\w+)/.exec(icon)?.[1] ?? ''];
      assert.ok(glyph, 'glyph step');
      const expected = `${size}: padding ${pad}`;
      const text = String(sizeText);
      const start = text.indexOf(expected);
      assert.ok(start >= 0, `"${expected}" is missing from the size text`);
      const segment = text.slice(start).split(';')[0];
      assert.ok(
        segment?.includes(`gaps ${gap} / ${textGap}, tile ${tile} with a ${glyph} glyph`),
        `"${segment}" does not state gaps ${gap} / ${textGap}, tile ${tile}, glyph ${glyph}`,
      );
    });
  }
});

// ---- Every other component: the numbers of the size text, in the order the text gives them, as the variants build them ----

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** The px a spacing class step stands for, the way the Tailwind theme builds it: `32` is 32 (`--spacing` is 1px), a
 *  named step reads `--spacing-<step>` from theme.css and follows its var() chain to the :root value in
 *  caustic.tokens.css (`gap-title-desc` is --spacing-title-desc -> --cs-space-title-desc -> --cs-gap-xs -> 4px). */
const tokenCss = readFileSync(join(repoRoot, 'packages/tokens/dist/caustic.tokens.css'), 'utf8');
const themeCss = readFileSync(join(repoRoot, 'packages/tokens/dist/theme.css'), 'utf8');
/** The first declaration of each custom property: the @theme block, then the :root block of the default theme. */
const cssVars = new Map<string, string>();
for (const css of [themeCss, tokenCss])
  for (const m of css.matchAll(/^\s*(--[a-z0-9-]+): ([^;]+);/gm))
    if (m[1] && m[2] && !cssVars.has(m[1])) cssVars.set(m[1], m[2].trim());
assert.equal(cssVars.get('--spacing'), '1px', 'a numeric spacing step is that many px');
/** The px of a custom property: a px value, or the px of the property its var() names. */
const varPx = (name: string, seen: readonly string[] = []): number | undefined => {
  const value = cssVars.get(name);
  if (value === undefined || seen.includes(name)) return undefined;
  const literal = /^(\d+(?:\.\d+)?)px$/.exec(value);
  if (literal?.[1]) return Number(literal[1]);
  const ref = /^var\((--[a-z0-9-]+)\)$/.exec(value);
  return ref?.[1] ? varPx(ref[1], [...seen, name]) : undefined;
};
const resolve = (step: string): number => {
  if (/^\d+$/.test(step)) return Number(step);
  const value = varPx(`--spacing-${step}`);
  if (value === undefined) throw new Error(`no px value for --spacing-${step}`);
  return value;
};
/** Inset -> role -> px: the ratio roles that `surface-inset-<px>` sets for everything inside a surface. */
const surfaceRoles = new Map<string, Map<string, number>>();
for (const m of themeCss.matchAll(/^@utility surface-inset-(\d+) \{(.*)\}$/gm)) {
  const roles = new Map<string, number>();
  for (const d of (m[2] ?? '').matchAll(/--spacing-([a-z-]+): var\((--[a-z0-9-]+)\);/g)) {
    const value = varPx(d[2] ?? '');
    if (d[1] && value !== undefined) roles.set(d[1], value);
  }
  surfaceRoles.set(m[1] ?? '', roles);
}
assert.ok(surfaceRoles.size > 0, 'theme.css has the surface-inset utilities');
/** The px of a space role inside the surface whose classes are given: the value its surface-inset sets, else the default. */
const rolePx = (classes: string, role: string): number => {
  const inset = /(?:^|\s)surface-inset-(\d+)(?=\s|$)/.exec(classes)?.[1];
  return (inset === undefined ? undefined : surfaceRoles.get(inset)?.get(role)) ?? resolve(role);
};
/** The px of the first class matching `prefix-<step>` in a class string. */
const px = (classes: string, prefix: string): number => {
  const m = new RegExp(`(?:^|\\s)${prefix}-([a-z0-9-]+)(?=\\s|$)`).exec(classes);
  assert.ok(m?.[1], `${prefix}-* not found in "${classes}"`);
  // A two-axis role (px-bubble, pb-bubble) has no spacing value: each axis or side reads the variable of its axis.
  const axis = /^p[xse]$/.test(prefix) ? 'x' : /^p[ytb]$/.test(prefix) ? 'y' : undefined;
  const twoAxis = axis === undefined ? undefined : varPx(`--cs-space-${m[1]}-${axis}`);
  return twoAxis ?? rolePx(classes, m[1]);
};

void describe('cn() with one side of a two-axis role', () => {
  // The last class wins where it sets every side the earlier one sets; one side after a wider padding keeps both.
  for (const [given, merged] of [
    ['pb-cell p-24', 'p-24'],
    ['pt-bubble py-8', 'py-8'],
    ['ps-bar px-cell', 'px-cell'],
    ['pe-cell pe-16', 'pe-16'],
    ['pb-8 pb-cell', 'pb-cell'],
    ['p-24 pb-cell', 'p-24 pb-cell'],
    ['pt-cell pb-cell', 'pt-cell pb-cell'],
  ] as const)
    void it(`${given} gives ${merged}`, () => {
      assert.equal(cn(given), merged);
    });
});

const numbersIn = (text: string): number[] =>
  [...text.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const isSubsequence = (wanted: number[], have: number[]): boolean => {
  let i = 0;
  for (const n of have) if (n === wanted[i]) i += 1;
  return i === wanted.length;
};

interface Probe<S extends Size> {
  id: string;
  exportName: string;
  /** Per size, in the order the text states them. */
  sizes: S[];
  /** The runs the text states, each one value per size: [row height, header height] gives two runs. */
  runs: ((size: S) => number)[];
  /** True when the text states the values size by size ("xs 12 / 8, sm 16 / 12"), false when run after run ("28 / 32 / 36"). */
  bySize: boolean;
}

/** What the describe block needs from a probe: the numbers the variants build, in the order the text states them. */
interface BuiltProbe {
  id: string;
  exportName: string;
  expected: () => number[];
}

/** Each probe is typed with its own size union, so a variant function only receives sizes it accepts. */
const probe = <S extends Size>(p: Probe<S>): BuiltProbe => ({
  id: p.id,
  exportName: p.exportName,
  expected: () =>
    p.bySize
      ? p.sizes.flatMap((size) => p.runs.map((run) => run(size)))
      : p.runs.flatMap((run) => p.sizes.map((size) => run(size))),
});

const probes: BuiltProbe[] = [
  probe({
    id: 'table',
    exportName: 'Table',
    sizes: ['sm', 'md', 'lg', 'xl'],
    bySize: false,
    runs: [
      (size) => px(tableRowVariants({ size }), 'h'),
      (size) => px(tableHeadingVariants({ size }), 'h'),
    ],
  }),
  probe({
    id: 'card',
    exportName: 'Card',
    sizes: ['xs', 'sm', 'md', 'lg'],
    bySize: true,
    runs: [
      (size) => px(cardVariants({ size }), 'p'),
      (size) => rolePx(cardVariants({ size }), 'header-body'),
      (size) => px(cardVariants({ size }), 'gap'),
      (size) => rolePx(cardVariants({ size }), 'body-footer'),
    ],
  }),
  probe({
    id: 'message',
    exportName: 'Message',
    sizes: ['sm', 'md', 'lg'],
    bySize: true,
    runs: [
      (size) => px(messageVariants({ size }), 'py'),
      (size) => px(messageVariants({ size }), 'px'),
    ],
  }),
  probe({
    id: 'popover',
    exportName: 'Popover',
    sizes: ['xs', 'sm', 'md', 'lg'],
    bySize: true,
    runs: [
      (size) => px(popoverVariants({ size }), 'w'),
      (size) => px(popoverVariants({ size }), 'p'),
    ],
  }),
  probe({
    id: 'badge',
    exportName: 'Badge',
    sizes: ['xs', 'sm', 'md', 'lg'],
    bySize: false,
    runs: [(size) => px(badgeVariants({ size }), 'h'), (size) => px(badgeVariants({ size }), 'px')],
  }),
  probe({
    id: 'switch',
    exportName: 'Switch',
    sizes: ['xs', 'sm', 'md', 'lg'],
    bySize: true,
    runs: [
      (size) => px(switchVariants({ size }), 'w'),
      (size) => px(switchVariants({ size }), 'h'),
    ],
  }),
  probe({
    id: 'tabs',
    exportName: 'Tabs',
    sizes: ['sm', 'md', 'lg'],
    bySize: true,
    runs: [(size) => px(tabsTriggerVariants({ size }), 'h')],
  }),
  probe({
    id: 'chip',
    exportName: 'Chip',
    sizes: ['xs', 'sm', 'md', 'lg'],
    bySize: false,
    runs: [(size) => px(chipVariants({ size }), 'h'), (size) => px(chipVariants({ size }), 'px')],
  }),
];

void describe('catalog size text states the sizes the variants build', () => {
  for (const built of probes) {
    void it(`${built.id}: ${built.exportName} size text`, () => {
      const text: unknown =
        bundle.components[built.id]?.exportProps?.[built.exportName]?.size?.description;
      assert.equal(typeof text, 'string', `${built.id} has no size description`);
      const expected = built.expected();
      assert.ok(
        isSubsequence(expected, numbersIn(String(text))),
        `${built.id}: the text does not state ${expected.join(', ')} in that order: "${String(text)}"`,
      );
    });
  }
});

// ---- Every component: a number in a size text must be one the component's code produces ----

const stripComments = (src: string): string =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

/** Every `--cs-<name>` token of the build, with the px values of its value. */
const tokenPx = new Map<string, number[]>();
for (const m of tokenCss.matchAll(/^\s*--cs-([a-z0-9-]+): ([^;]+);/gm)) {
  const name = m[1];
  if (!name || tokenPx.has(name)) continue;
  const values = [...(m[2] ?? '').matchAll(/(\d+(?:\.\d+)?)px/g)].map((x) => Number(x[1]));
  if (values.length > 0) tokenPx.set(name, values);
}

const addTokenValues = (name: string, into: Set<number>): void => {
  for (const key of [name, `size-${name}`]) tokenPx.get(key)?.forEach((n) => into.add(n));
  // A role step (p-popover, gap-title-desc) sets the px at the end of its var() chain; a two-axis role (px-cell) has
  // no spacing value and reads one variable per axis.
  for (const v of [`--spacing-${name}`, `--cs-space-${name}-x`, `--cs-space-${name}-y`]) {
    const role = varPx(v);
    if (role !== undefined) into.add(role);
  }
};

/** The numbers a source file can produce: `\d+px`, the step of a class (`gap-8`, `h-[30px]`), and the value of a token a class names. */
const numbersOfSource = (src: string, into: Set<number>): void => {
  for (const m of src.matchAll(/(\d+(?:\.\d+)?)px/g)) into.add(Number(m[1]));
  for (const lit of src.matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/gs)) {
    for (const word of (lit[2] ?? '').split(/[\s,]+/)) {
      const base =
        word
          .split(':')
          .pop()
          ?.replace(/^[-!]+/, '') ?? '';
      const inset = /^surface-inset-(\d+)$/.exec(base)?.[1];
      if (inset !== undefined) surfaceRoles.get(inset)?.forEach((n) => into.add(n));
      const step = /-(\d+(?:\.\d+)?)(?:\/\d+)?$/.exec(base);
      if (step?.[1]) into.add(Number(step[1]));
      for (const arbitrary of base.matchAll(/\[(\d+(?:\.\d+)?)(?:px|rem)?\]/g))
        into.add(Number(arbitrary[1]));
      const parts = base.replace(/\[.*$/, '').split('-');
      for (let from = 0; from < parts.length; from += 1)
        for (let to = from + 1; to <= parts.length; to += 1)
          addTokenValues(parts.slice(from, to).join('-'), into);
    }
  }
};

/** A component's own files, plus the lib and hooks files they import and the sibling components they build on. */
const collectNumbers = (file: string, seen: Set<string>, into: Set<number>): void => {
  if (seen.has(file) || !existsSync(file)) return;
  seen.add(file);
  const src = readFileSync(file, 'utf8');
  numbersOfSource(stripComments(src), into);
  for (const m of src.matchAll(/from '(\.[^']*\/(?:lib|hooks)\/[^']+)'/g))
    collectNumbers(resolvePath(dirname(file), m[1] ?? ''), seen, into);
  if (file.includes('/lib/'))
    for (const m of src.matchAll(/from '(\.\/[^']+\.tsx?)'/g))
      collectNumbers(resolvePath(dirname(file), m[1] ?? ''), seen, into);
  for (const m of src.matchAll(/from '(\.\.\/[a-z-]+\/[a-z.-]+\.(?:variants\.ts|tsx))'/g))
    collectNumbers(resolvePath(dirname(file), m[1] ?? ''), seen, into);
};

/** Numbers the code does not spell out, with the reason each one is still true. A new entry needs a reason. */
const KNOWN_NUMBERS: Record<string, Record<string, readonly number[]>> = {
  'alias-chain': {
    AliasChain: [20, 14], // Chip heights come from Badge (probed above) and the arrow from the icon steps.
  },
  popover: { Popover: [100] }, // "100%": the width of the trigger, not a size in px.
};

const fieldCompact = [...tokenPx].filter(([name]) => name.startsWith('field-compact-'));

void describe('catalog size text has no number the component cannot produce', () => {
  const components: Record<
    string,
    { exportProps?: Record<string, { size?: { description?: unknown } }> }
  > = bundle.components;
  const entries = Object.entries(components);
  for (const [id, entry] of entries) {
    const dir = join(componentsDir, id);
    if (!existsSync(dir)) continue;
    for (const [exportName, props] of Object.entries(entry.exportProps ?? {})) {
      const text: unknown = props.size?.description;
      if (typeof text !== 'string' || !/\d/.test(text)) continue;
      void it(`${id}: ${exportName}`, () => {
        const known = new Set<number>();
        for (const [, values] of fieldCompact) values.forEach((n) => known.add(n));
        const seen = new Set<string>();
        for (const file of readdirSync(dir))
          if (/\.tsx?$/.test(file) && !/fixture|index|test/.test(file))
            collectNumbers(join(dir, file), seen, known);
        const allowed = new Set(KNOWN_NUMBERS[id]?.[exportName] ?? []);
        const stale = [...new Set(numbersIn(text))].filter(
          (n) => n >= 2 && !known.has(n) && !allowed.has(n),
        );
        assert.deepEqual(stale, [], `${id}: the size text names numbers the code never produces`);
      });
    }
  }
});

/** The gap, block padding and gutter steps of PageContainer classes, narrow page first. */
const rhythmSteps = (classes: string): string[] =>
  ['gap', 'py', 'px', 'min-\\[900px\\]:px'].map(
    (prefix) => new RegExp(`(?:^|\\s)${prefix}-([a-z0-9-]+)(?=\\s|$)`).exec(classes)?.[1] ?? '',
  );

// PageContainer: compact and editorial are the compact and spacious values of the roles product uses (SPACE-ROLES R10), so
// the default rhythm in a density and the fixed rhythm of that density are the same page.
void describe('page-container rhythms are the densities of the default rhythm', () => {
  const product = rhythmSteps(pageContainerVariants({ density: 'product', gutters: 'product' }));
  /** product at a density level: the variable each step reads. */
  const at = (level: number): (number | undefined)[] =>
    product.map((step) => densitySpace(level)[step] ?? densitySpace(level)[`space-${step}`]);
  void it('compact density gives the compact rhythm, spacious density the editorial one', () => {
    const [gap, y] = rhythmSteps(pageContainerVariants({ density: 'compact' })).map(Number);
    assert.deepEqual(at(-2).slice(0, 2), [gap, y]);
    const editorial = pageContainerVariants({ density: 'editorial', gutters: 'editorial' });
    assert.deepEqual(at(2), rhythmSteps(editorial).map(Number));
  });
  void it('a fixed rhythm is raw steps, so the density of the page does not change it again', () => {
    for (const density of ['compact', 'editorial', 'spacious'] as const)
      for (const step of rhythmSteps(pageContainerVariants({ density })).slice(0, 2))
        assert.match(step, /^\d+$/);
  });
});
