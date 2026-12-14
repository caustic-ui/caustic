// Regression tests for `caustic show --depth api` documentation and rendering gaps:
//   1. toast: includes imperative `toast` in import + signature/ToastOptions/dismiss in `--depth api`
//   2. checkbox: prints `boolean | 'indeterminate'` + `type CheckedState` on checked/defaultChecked/onCheckedChange
//   3. choice-group & settings-list: quotes numeric string literal values in columns, preserves numeric/keyword unions, and clarifies SettingsRow.lead DOM placement in `--depth api`.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import type { CatalogProp } from '@caustic-ui/catalog';
import { formatPropEntry, showData, showText } from '../src/show.ts';
import { testCatalog } from './check/cli.ts';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../../..');
const bin = join(here, '../src/bin.ts');
const distBin = join(here, '../dist/bin.js');
const catalog = testCatalog();

function runShow(...args: string[]): string {
  const r = spawnSync(
    process.execPath,
    ['--no-deprecation', '--import', 'tsx', bin, 'show', ...args],
    {
      encoding: 'utf8',
      cwd: repo,
    },
  );
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

function runBuiltShow(...args: string[]): string {
  const r = spawnSync(process.execPath, [distBin, 'show', ...args], {
    encoding: 'utf8',
    cwd: repo,
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

void describe('formatPropEntry union quoting', () => {
  void it('quotes numeric-looking string literal values without quoting keywords or genuine numeric props', () => {
    const choiceGroupCols: CatalogProp = {
      type: "'auto' | '1' | '2' | '3' | '4' | '5'",
      default: 'auto',
      required: false,
      description: 'Equal columns.',
      values: ['auto', '1', '2', '3', '4', '5'],
    };
    assert.deepEqual(formatPropEntry('columns', choiceGroupCols, false), [
      '  columns?: auto* | "1" | "2" | "3" | "4" | "5"',
    ]);

    const choiceTilesCols: CatalogProp = {
      type: "'1' | '2' | '3' | '4' | '5'",
      default: '4',
      required: false,
      description: 'Equal columns.',
      values: ['1', '2', '3', '4', '5'],
    };
    assert.deepEqual(formatPropEntry('columns', choiceTilesCols, false), [
      '  columns?: "1" | "2" | "3" | "4"* | "5"',
    ]);

    const keywordUnion: CatalogProp = {
      type: "'xs' | 'sm' | 'md' | 'lg'",
      default: 'md',
      required: false,
      description: 'Size.',
      values: ['xs', 'sm', 'md', 'lg'],
    };
    assert.deepEqual(formatPropEntry('size', keywordUnion, false), ['  size?: xs | sm | md* | lg']);

    const numericUnion: CatalogProp = {
      type: '2 | 3 | 4',
      default: 2,
      required: false,
      description: 'Heading level.',
    };
    assert.deepEqual(formatPropEntry('headingLevel', numericUnion, false), [
      '  headingLevel?: 2 | 3 | 4 = 2',
    ]);
  });
});

void describe('caustic show --depth api gaps', () => {
  void it('documents imperative toast import, signature, dismiss, and ToastOptions in --depth api', () => {
    const comp = catalog.components.toast;
    assert.ok(comp, 'toast component in catalog');
    assert.equal(
      comp.import,
      "import { Toast, Toaster, ToastViewport, toast } from '@caustic-ui/react';",
    );
    const fn = comp.functions?.find((f) => f.name === 'toast');
    assert.ok(fn, 'toast imperative function extracted');
    assert.equal(fn.signature, 'toast(options: ToastOptions): number');
    assert.equal(fn.optionsType, 'ToastOptions');
    assert.equal(fn.members?.dismiss?.signature, 'toast.dismiss(id?: number): void');
    assert.ok(fn.options?.title?.required);
    assert.deepEqual(fn.options?.tone?.values, ['neutral', 'success', 'warning', 'danger', 'info']);
    assert.deepEqual(fn.options?.variant?.values, ['solid', 'soft']);
    assert.equal(fn.options?.inline, undefined, 'ToastOptions excludes Toast-only inline prop');
    assert.equal(fn.options?.radius, undefined, 'ToastOptions excludes Toast-only radius prop');

    const apiJson = showData(comp, 'api');
    assert.equal(
      apiJson.import,
      "import { Toast, Toaster, ToastViewport, toast } from '@caustic-ui/react';",
    );
    assert.ok('functions' in apiJson && Array.isArray(apiJson.functions));

    const out = runShow('toast', '--depth', 'api');
    assert.match(
      out,
      /import \{ Toast, Toaster, ToastViewport, toast \} from '@caustic-ui\/react';/,
    );
    assert.match(out, /imperative API:/);
    assert.match(out, /toast\(options: ToastOptions\): number/);
    assert.match(out, /toast\.dismiss\(id\?: number\): void/);
    assert.match(out, /type ToastOptions \(options for toast\(\)\):/);
    assert.match(out, /no toast\.success\/error helpers/);

    const builtOut = runBuiltShow('toast', '--depth', 'api');
    assert.equal(builtOut, out);
  });

  void it("prints boolean | 'indeterminate' and type CheckedState on checkbox state props and event", () => {
    const comp = catalog.components.checkbox;
    assert.ok(comp, 'checkbox component in catalog');
    const props = comp.exportProps.Checkbox;
    assert.ok(props);
    assert.equal(props.checked?.type, "boolean | 'indeterminate' (type CheckedState)");
    assert.equal(props.defaultChecked?.type, "boolean | 'indeterminate' (type CheckedState)");
    assert.equal(props.defaultChecked?.default, false);
    assert.equal(
      props.onCheckedChange?.type,
      "(checked: boolean | 'indeterminate') => void (type CheckedState)",
    );

    const out = runShow('checkbox', '--depth', 'api');
    assert.match(out, /checked\?: boolean \| 'indeterminate' \(type CheckedState\)/);
    assert.match(out, /defaultChecked\?: boolean \| 'indeterminate' \(type CheckedState\) = false/);
    assert.match(
      out,
      /onCheckedChange\?: \(checked: boolean \| 'indeterminate'\) => void \(type CheckedState\)/,
    );
  });

  void it('quotes string-literal numeric columns on choice-group/choice-tiles without affecting numeric or keyword props', () => {
    const cgOut = runShow('choice-group', '--depth', 'api');
    assert.match(cgOut, /^\s+columns\?: auto\* \| "1" \| "2" \| "3" \| "4" \| "5"$/m);

    const ctOut = runShow('choice-tiles', '--depth', 'api');
    assert.match(ctOut, /^\s+columns\?: "1" \| "2" \| "3" \| "4"\* \| "5"$/m);

    const slOut = runShow('settings-list', '--depth', 'api');
    assert.match(slOut, /^\s+headingLevel\?: 2 \| 3 \| 4 = 2$/m);

    const btnOut = runShow('button', '--depth', 'api');
    assert.match(btnOut, /^\s+size\?: xs \| sm \| md\* \| lg$/m);
  });

  void it('documents exact SettingsRow.lead DOM placement in settings-list --depth api', () => {
    const comp = catalog.components['settings-list'];
    assert.ok(comp, 'settings-list component in catalog');
    const text = showText(comp, 'api').join('\n');
    assert.match(
      text,
      /SettingsRow\.lead renders after the label block \(never before the label\): inline just before the trailing control, or stacked at the end of the label row\./,
    );

    const out = runShow('settings-list', '--depth', 'api');
    assert.match(out, /SettingsRow\.lead renders after the label block \(never before the label\)/);
    assert.match(out, /inline just before the trailing control/);
    assert.match(out, /stacked at the end of the label row/);
  });
});
