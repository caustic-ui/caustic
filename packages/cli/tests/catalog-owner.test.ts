// Owner of every variant axis and event in the generated catalog: 'root' or the part export that declares it.
//   pnpm -s test:check
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import type { DocsCatalog } from '@caustic-ui/catalog';

const catalog: DocsCatalog = JSON.parse(
  readFileSync(
    new URL('../../catalog/generated/bundles/docs-catalog.json', import.meta.url),
    'utf8',
  ),
);
const component = (id: string) => {
  const c = catalog.components[id];
  assert.ok(c, `catalog has ${id}`);
  return c;
};

void describe('catalog owner', () => {
  void it('assigns a part event to the part export', () => {
    assert.equal(component('accordion').events.onOpenChange?.owner, 'Disclosure');
    assert.equal(component('composer').events.onRemove?.owner, 'ComposerImage');
    assert.equal(component('gradient-editor').events.onStopsChange?.owner, 'GradientEditorStrip');
  });

  void it('assigns a root event and a root axis to root', () => {
    assert.equal(component('accordion').events.onValueChange?.owner, 'root');
    assert.equal(component('accordion').variants.variant?.owner, 'root');
    assert.equal(component('button').events.onClick?.owner, 'root');
  });

  void it('assigns a cva axis only a part applies to that part', () => {
    assert.equal(component('card').variants.headerAlign?.owner, 'CardHeader');
    assert.equal(component('code-diff').variants.syntax?.owner, 'CodeDiffToken');
  });

  void it('names an existing part export for every non-root owner', () => {
    for (const c of Object.values(catalog.components)) {
      for (const item of [...Object.values(c.events), ...Object.values(c.variants)]) {
        assert.ok(
          item.owner === 'root' || c.exports.includes(item.owner),
          `${c.id}: owner ${item.owner}`,
        );
      }
    }
  });
});
