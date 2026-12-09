// The size text of the catalog (the generated bundle) must state the sizes the variants build: agents choose sizes from it.
// empty-state has a structured check; the other components go through the probe table at the end of this file.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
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
import { repoRoot } from './support/paths.ts';

const bundle = JSON.parse(
  readFileSync(join(repoRoot, 'packages/catalog/generated/bundles/catalog.json'), 'utf8'),
);

const SIZES = ['xs', 'sm', 'md', 'lg'] as const;
// The icon steps of the semantic size tokens (packages/ir/src/foundation/tokens.mjs).
const GLYPH: Record<string, number> = { sm: 14, md: 16, lg: 20, xl: 24 };

const num = (classes: string, pattern: RegExp): number => {
  const m = pattern.exec(classes);
  assert.ok(m?.[1], `${pattern} not found in "${classes}"`);
  return Number(m[1]);
};

void describe('empty-state catalog text', () => {
  const sizeText: unknown =
    bundle.components['empty-state']?.exportProps?.EmptyState?.size?.description;
  void it('has a size description', () => {
    assert.equal(typeof sizeText, 'string');
  });
  for (const size of SIZES) {
    void it(`${size}: padding, gaps, tile and glyph match empty-state.variants.ts`, () => {
      const root = emptyStateVariants({ size });
      const gap = num(root, /(?:^|\s)gap-(\d+)/);
      const px = /(?:^|\s)p-(\d+)/.exec(root);
      const pad = px
        ? px[1]
        : `${num(root, /(?:^|\s)px-(\d+)/)} / ${num(root, /(?:^|\s)py-(\d+)/)}`;
      const textGap = num(emptyStateText({ size }), /gap-(\d+)/);
      const icon = emptyStateIcon({ size });
      const tile = num(icon, /(?:^|\s)size-(\d+)/);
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

/** The px a Tailwind step or a token name stands for: `32` is 32, `control-md` is --cs-control-md (the :root value). */
const tokenCss = readFileSync(join(repoRoot, 'packages/tokens/dist/caustic.tokens.css'), 'utf8');
const TOKEN_ALIAS: Record<string, string> = { card: 'pad-card', 'card-sm': 'pad-card-sm' };
const resolve = (step: string): number => {
  if (/^\d+$/.test(step)) return Number(step);
  const name = TOKEN_ALIAS[step] ?? step;
  // A size token is --cs-<name> (control-md) or --cs-size-<name> (popover-md).
  for (const candidate of [name, `size-${name}`]) {
    const m = new RegExp(`^\\s*--cs-${candidate}: (\\d+)px;`, 'm').exec(tokenCss);
    if (m?.[1]) return Number(m[1]);
  }
  throw new Error(`no token ${name}`);
};
/** The px of the first class matching `prefix-<step>` in a class string. */
const px = (classes: string, prefix: string): number => {
  const m = new RegExp(`(?:^|\\s)${prefix}-([a-z0-9-]+)(?=\\s|$)`).exec(classes);
  assert.ok(m?.[1], `${prefix}-* not found in "${classes}"`);
  return resolve(m[1]);
};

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
    runs: [(size) => px(cardVariants({ size }), 'p'), (size) => px(cardVariants({ size }), 'gap')],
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
