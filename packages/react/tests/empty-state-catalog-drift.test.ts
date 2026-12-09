// The empty-state catalog text (the generated bundle) must state the sizes the variants build: agents choose sizes from it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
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
