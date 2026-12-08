import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Page } from 'playwright';
import { Button } from '../src/components/button/button.tsx';
import { Chip } from '../src/components/chip/chip.tsx';
import { CodeDiff, CodeDiffHunk, CodeDiffLine } from '../src/components/code-diff/code-diff.tsx';
import { DatePicker } from '../src/components/date-picker/date-picker.tsx';
import { Field } from '../src/components/field/field.tsx';
import { Menu, MenuGroup, MenuHeading, MenuItem } from '../src/components/menu/menu.tsx';
import {
  ResizableSplit,
  ResizableSplitPrimary,
  ResizableSplitSecondary,
} from '../src/components/resizable-split/resizable-split.tsx';
import {
  Select,
  SelectGroup,
  SelectHeading,
  SelectOption,
} from '../src/components/select/select.tsx';
import { renderIconSvg } from '@caustic-ui/icons/svg';
import { SidePanel } from '../src/components/side-panel/side-panel.tsx';
import { Table } from '../src/components/table/table.tsx';
import { ThemeGallery, ThemeGalleryItem } from '../src/components/theme-gallery/theme-gallery.tsx';
import { Timeline, TimelineItem } from '../src/components/timeline/timeline.tsx';
import { DotOrb } from '../src/icons/dot-orb.tsx';
import { cn } from '../src/lib/cn.ts';
import { assignRef, mergeRefs } from '../src/lib/merge-refs.ts';
import { renderFixture, startHarness, type Harness } from './support/browser.ts';
import { repoRoot } from './support/paths.ts';

const previewTheme = {
  background: '#ffffff',
  surface: '#f5f5f5',
  accent: '#111111',
  ink: '#111111',
  muted: '#777777',
  radius: '8px',
};

function matchImport(code: string, needle: string): string {
  const m = new RegExp(`from\\s+["']([^"']*${needle}[^"']*)["']`).exec(code);
  if (!m?.[1]) throw new Error(`Could not resolve Vite module URL for ${needle}`);
  return m[1];
}

void describe('remediation r2 unit & SSR checks', () => {
  void test('cn resolves Caustic custom Tailwind v4 scale groups', () => {
    assert.equal(cn('max-w-measure-body max-w-full'), 'max-w-full');
    assert.equal(cn('max-w-page-lg max-w-measure-narrow'), 'max-w-measure-narrow');
    assert.equal(cn('duration-base duration-0'), 'duration-0');
    assert.equal(cn('ease-spring ease-linear'), 'ease-linear');
    assert.equal(cn('animate-enter animate-exit'), 'animate-exit');
  });

  void test('mergeRefs collects React 19 cleanups and resets non-cleanup refs', () => {
    const events: string[] = [];
    const objRef: { current: string | null } = { current: null };
    const plainCbValues: (string | null)[] = [];
    const cleanupCb = (node: string | null) => {
      events.push(`attach:${String(node)}`);
      return () => {
        events.push(`cleanup:${String(node)}`);
      };
    };
    const plainCb = (node: string | null) => {
      plainCbValues.push(node);
    };

    const merged = mergeRefs<string>(cleanupCb, objRef, plainCb);
    const cleanup = merged('el');
    assert.equal(typeof cleanup, 'function');
    assert.equal(objRef.current, 'el');
    assert.deepEqual(plainCbValues, ['el']);

    if (typeof cleanup === 'function') cleanup();
    assert.deepEqual(events, ['attach:el', 'cleanup:el']);
    assert.equal(objRef.current, null);
    assert.deepEqual(plainCbValues, ['el', null]);

    const objOnly: { current: string | null } = { current: null };
    assert.equal(assignRef(objOnly, 'x'), undefined);
    assert.equal(objOnly.current, 'x');
    assert.equal(mergeRefs<string>(objOnly)('y'), undefined);
    assert.equal(objOnly.current, 'y');
  });

  void test('Button loading sets type="button" and aria-busy without disabled; asChild sets aria-disabled', () => {
    const loadingHtml = renderToStaticMarkup(<Button loading>Save</Button>);
    assert.match(loadingHtml, /type="button"/);
    assert.match(loadingHtml, /aria-busy="true"/);
    assert.doesNotMatch(loadingHtml, /\sdisabled(?:=|>|\s)/);

    const asChildLoadingHtml = renderToStaticMarkup(
      <Button asChild loading>
        <a href="/docs">Docs</a>
      </Button>,
    );
    assert.match(asChildLoadingHtml, /aria-disabled="true"/);
    assert.match(asChildLoadingHtml, /aria-busy="true"/);
  });

  void test('CodeDiff counts lines recursively through CodeDiffHunk', () => {
    const html = renderToStaticMarkup(
      <CodeDiff aria-label="Diff" filename="a.ts">
        <CodeDiffHunk header="@@ -1,2 +1,3 @@">
          <CodeDiffLine kind="context" number={1}>
            const a = 1;
          </CodeDiffLine>
          <CodeDiffLine kind="remove" number={2}>
            const b = 2;
          </CodeDiffLine>
          <CodeDiffLine kind="add" number={2}>
            const b = 3;
          </CodeDiffLine>
          <CodeDiffLine kind="add" number={3}>
            const c = 4;
          </CodeDiffLine>
        </CodeDiffHunk>
      </CodeDiff>,
    );
    assert.match(html, /data-slot="code-diff-stat-add"[^>]*>\+2</);
    assert.match(html, /data-slot="code-diff-stat-del"[^>]*>−1</);
  });

  void test('Chip with onClick and onRemove renders sibling buttons without nesting', () => {
    const html = renderToStaticMarkup(
      <Chip onClick={() => {}} onRemove={() => {}}>
        Filter
      </Chip>,
    );
    assert.match(html, /^<span[^>]*data-slot="chip"/);
    assert.match(html, /<button[^>]*data-slot="chip-action"/);
    assert.match(html, /<button[^>]*data-slot="chip-remove"/);
    assert.doesNotMatch(html, /<button[^>]*>(?:(?!<\/button>).)*<button/);
  });

  void test('Table disables prev on page 1 and next on last page', () => {
    const cols = [{ key: 'name', header: 'Name' }];
    const rows = [{ id: '1', name: 'Alpha' }];
    const firstHtml = renderToStaticMarkup(
      <Table columns={cols} rows={rows} page={1} pageCount={3} onPageChange={() => {}} />,
    );
    assert.match(firstHtml, /<button[^>]*data-slot="table-page-prev"[^>]*\sdisabled(?:=|>|\s)/);
    assert.doesNotMatch(
      firstHtml,
      /<button[^>]*data-slot="table-page-next"[^>]*\sdisabled(?:=|>|\s)/,
    );

    const lastHtml = renderToStaticMarkup(
      <Table columns={cols} rows={rows} page={3} pageCount={3} onPageChange={() => {}} />,
    );
    assert.doesNotMatch(
      lastHtml,
      /<button[^>]*data-slot="table-page-prev"[^>]*\sdisabled(?:=|>|\s)/,
    );
    assert.match(lastHtml, /<button[^>]*data-slot="table-page-next"[^>]*\sdisabled(?:=|>|\s)/);
  });

  void test('DatePicker inside Field multiControl does not emit undefined-label', () => {
    const html = renderToStaticMarkup(
      <Field label="Dates" multiControl>
        <DatePicker />
      </Field>,
    );
    assert.doesNotMatch(html, /undefined-label/);
  });

  void test('SelectGroup and MenuGroup omit aria-labelledby when no heading is mounted', () => {
    const selectHtml = renderToStaticMarkup(
      <Select inline defaultOpen aria-label="Pick">
        <SelectGroup>
          <SelectOption value="a">A</SelectOption>
        </SelectGroup>
      </Select>,
    );
    assert.match(selectHtml, /data-slot="select-group"/);
    assert.doesNotMatch(selectHtml, /data-slot="select-group"[^>]*aria-labelledby/);

    const menuHtml = renderToStaticMarkup(
      <Menu inline defaultOpen aria-label="Actions">
        <MenuGroup>
          <MenuItem>Run</MenuItem>
        </MenuGroup>
      </Menu>,
    );
    assert.match(menuHtml, /role="group"/);
    assert.doesNotMatch(menuHtml, /role="group"[^>]*aria-labelledby/);
  });

  void test('Timeline NodeItem and MarkerItem merge custom style with --timeline-gap', () => {
    const html = renderToStaticMarkup(
      <Timeline aria-label="History">
        <TimelineItem title="Node" style={{ opacity: 0.5 }} />
        <TimelineItem marker={<span>M</span>} title="Marker" style={{ zIndex: 2 }}>
          Done
        </TimelineItem>
      </Timeline>,
    );
    assert.match(html, /--timeline-gap:16px[^"]*opacity:0\.5/);
    assert.match(html, /--timeline-gap:24px[^"]*z-index:2/);
  });

  void test('DotOrb renders in SSR without window.matchMedia', () => {
    const html = renderToStaticMarkup(<DotOrb state="working" tone="ink" size={16} kind="mark" />);
    assert.match(html, /<canvas/);
  });

  void test('registry-build prepends use client to generated icons/caustic/index.ts', () => {
    const source = readFileSync(
      resolve(repoRoot, 'packages/gateway/src/registry-build.ts'),
      'utf8',
    );
    assert.match(source, /const causticEntryContent = \[\s*"'use client';"/);
  });

  void test('MenuHeading and SelectHeading in inline SSR markup keep ids consistent', () => {
    const selectHtml = renderToStaticMarkup(
      <Select inline defaultOpen aria-label="Pick">
        <SelectGroup>
          <SelectHeading id="custom-sh">Group</SelectHeading>
          <SelectOption value="a">A</SelectOption>
        </SelectGroup>
      </Select>,
    );
    assert.match(selectHtml, /id="custom-sh"/);

    const menuHtml = renderToStaticMarkup(
      <Menu inline defaultOpen aria-label="Actions">
        <MenuGroup>
          <MenuHeading id="custom-mh">Group</MenuHeading>
          <MenuItem>Run</MenuItem>
        </MenuGroup>
      </Menu>,
    );
    assert.match(menuHtml, /id="custom-mh"/);
  });

  void test('ResizableSplit renders cleanly with custom primary id in markup', () => {
    const html = renderToStaticMarkup(
      <ResizableSplit>
        <ResizableSplitPrimary id="pane-a">A</ResizableSplitPrimary>
        <ResizableSplitSecondary>B</ResizableSplitSecondary>
      </ResizableSplit>,
    );
    assert.match(html, /id="pane-a"/);
  });

  void test('ThemeGallery renders without errors in SSR', () => {
    const html = renderToStaticMarkup(
      <ThemeGallery aria-label="Themes" value="">
        <ThemeGalleryItem themeId="light" name="Light" preview={previewTheme} />
        <ThemeGalleryItem themeId="dark" name="Dark" preview={previewTheme} />
      </ThemeGallery>,
    );
    assert.match(html, /data-slot="theme-gallery"/);
  });

  void test('SidePanel and ThemeGalleryItem merge runtime style with CSS custom properties', () => {
    const panelWithWidth = renderToStaticMarkup(
      <SidePanel label="Inspector" width={300} style={{ opacity: 0.5 }} />,
    );
    assert.match(panelWithWidth, /--side-panel-w:300px/);
    assert.match(panelWithWidth, /opacity:0\.5/);

    const panelDefaultWidth = renderToStaticMarkup(
      <SidePanel label="Inspector" style={{ opacity: 0.4 }} />,
    );
    assert.match(panelDefaultWidth, /opacity:0\.4/);

    const galleryHtml = renderToStaticMarkup(
      <ThemeGallery aria-label="Themes" value="light">
        <ThemeGalleryItem
          themeId="light"
          name="Light"
          preview={previewTheme}
          style={{ opacity: 0.7 }}
        />
      </ThemeGallery>,
    );
    assert.match(galleryHtml, /--m-bg:#ffffff/);
    assert.match(galleryHtml, /opacity:0\.7/);
  });

  void test('renderIconSvg generates distinct maskIds for selected cuts and preserves explicit maskId', () => {
    const first = renderIconSvg('AuditLog', { emphasis: 'selected' });
    const second = renderIconSvg('AuditLog', { emphasis: 'selected' });
    assert.ok(first);
    assert.ok(second);
    const id1 = /<mask id="([^"]+)"/.exec(first)?.[1];
    const id2 = /<mask id="([^"]+)"/.exec(second)?.[1];
    assert.ok(id1);
    assert.ok(id2);
    assert.match(id1, /^cs-auditlog-cut-\d+$/);
    assert.match(id2, /^cs-auditlog-cut-\d+$/);
    assert.notEqual(id1, id2);
    assert.match(first, new RegExp(`mask="url\\(#${id1}\\)"`));

    const explicit = renderIconSvg('AuditLog', { emphasis: 'selected', maskId: 'custom-mask' });
    assert.ok(explicit);
    assert.match(explicit, /<mask id="custom-mask">/);
    assert.match(explicit, /mask="url\(#custom-mask\)"/);
  });
});

void describe('remediation r2 browser DOM & interaction checks', () => {
  let harness: Harness | undefined;
  let page: Page | undefined;
  let runtimeUrls = { react: '', client: '', dom: '' };

  before(async () => {
    harness = await startHarness();
    page = await harness.newPage({ theme: 'light', freeze: false });
    const [mainCode, mergeCode] = await Promise.all([
      fetch(`${harness.url}/main.tsx`).then((r) => r.text()),
      fetch(`${harness.url}/@fs/${repoRoot}/packages/react/src/lib/merge-refs.ts`).then((r) =>
        r.text(),
      ),
    ]);
    runtimeUrls = {
      react: matchImport(mergeCode, 'react\\.js'),
      client: matchImport(mainCode, 'react-dom_client'),
      dom: matchImport(mainCode, 'react-dom\\.js'),
    };
  });

  after(async () => {
    await page?.close();
    await harness?.close();
  });

  void test('useMergedRefs keeps stable ref identity across re-renders and runs React 19 cleanups', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, urls }: { rootPath: string; urls: typeof runtimeUrls }) => {
        const rawReact = await import(urls.react);
        const rawClient = await import(urls.client);
        const rawDom = await import(urls.dom);
        const reactMod = rawReact.default ?? rawReact;
        const clientMod = rawClient.default ?? rawClient;
        const { flushSync } = rawDom.default ?? rawDom;
        const mergeMod = await import(`/@fs/${rootPath}/packages/react/src/lib/merge-refs.ts`);

        const log: string[] = [];
        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = clientMod.createRoot(host);

        function Box({ count }: { count: number }) {
          const objRef: { current: HTMLDivElement | null } = reactMod.useRef(null);
          const cbRef = (node: HTMLDivElement | null) => {
            log.push(`attach:${node ? 'node' : 'null'}:${count}`);
            return () => {
              log.push(`cleanup:${count}`);
            };
          };
          const merged = mergeMod.useMergedRefs(objRef, cbRef);
          return reactMod.createElement('div', { ref: merged, 'data-count': count });
        }

        flushSync(() => root.render(reactMod.createElement(Box, { count: 1 })));
        flushSync(() => root.render(reactMod.createElement(Box, { count: 2 })));
        flushSync(() => root.unmount());
        host.remove();
        return log;
      },
      { rootPath: repoRoot, urls: runtimeUrls },
    );

    assert.deepEqual(result, ['attach:node:1', 'cleanup:1']);
  });

  void test('Select !inline forwards ref, onClick, Field attrs, and SelectGroup syncs custom SelectHeading id', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, urls }: { rootPath: string; urls: typeof runtimeUrls }) => {
        const rawReact = await import(urls.react);
        const rawClient = await import(urls.client);
        const rawDom = await import(urls.dom);
        const reactMod = rawReact.default ?? rawReact;
        const clientMod = rawClient.default ?? rawClient;
        const { flushSync } = rawDom.default ?? rawDom;
        const selectMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/select/select.tsx`
        );
        const fieldMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/field/field.tsx`
        );

        let clicked = 0;
        const selectRef: { current: HTMLButtonElement | null } = { current: null };
        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = clientMod.createRoot(host);

        flushSync(() =>
          root.render(
            reactMod.createElement(
              fieldMod.Field,
              { label: 'Fruit', error: 'Required', necessity: 'required', disabled: true },
              reactMod.createElement(
                selectMod.Select,
                {
                  ref: selectRef,
                  defaultOpen: true,
                  onClick: () => {
                    clicked += 1;
                  },
                },
                reactMod.createElement(
                  selectMod.SelectGroup,
                  null,
                  reactMod.createElement(
                    selectMod.SelectHeading,
                    { id: 'custom-fruits-hd' },
                    'Fruits',
                  ),
                  reactMod.createElement(selectMod.SelectOption, { value: 'apple' }, 'Apple'),
                ),
                reactMod.createElement(
                  selectMod.SelectGroup,
                  null,
                  reactMod.createElement(selectMod.SelectOption, { value: 'plain' }, 'Plain'),
                ),
              ),
            ),
          ),
        );

        const trigger = host.querySelector('[data-slot="select-trigger"]');
        const triggerAttrs = {
          refMatches: selectRef.current === trigger,
          ariaInvalid: trigger?.getAttribute('aria-invalid'),
          disabled: trigger?.hasAttribute('disabled'),
          describedBy: trigger?.getAttribute('aria-describedby'),
          required: trigger?.getAttribute('aria-required'),
        };
        const groups = [...document.querySelectorAll('[data-slot="select-group"]')];
        const groupLabels = groups.map((g) => g.getAttribute('aria-labelledby'));
        flushSync(() => root.unmount());

        const host2 = document.createElement('div');
        document.body.appendChild(host2);
        const root2 = clientMod.createRoot(host2);
        flushSync(() =>
          root2.render(
            reactMod.createElement(
              selectMod.Select,
              {
                'aria-label': 'Enabled select',
                onClick: () => {
                  clicked += 1;
                },
              },
              reactMod.createElement(selectMod.SelectOption, { value: 'a' }, 'A'),
            ),
          ),
        );
        const trig2 = host2.querySelector<HTMLButtonElement>('[data-slot="select-trigger"]');
        trig2?.click();
        flushSync(() => root2.unmount());
        host.remove();
        host2.remove();
        return { triggerAttrs, groupLabels, clicked };
      },
      { rootPath: repoRoot, urls: runtimeUrls },
    );

    assert.equal(result.triggerAttrs.refMatches, true);
    assert.equal(result.triggerAttrs.ariaInvalid, 'true');
    assert.equal(result.triggerAttrs.disabled, true);
    assert.ok(result.triggerAttrs.describedBy);
    assert.equal(result.triggerAttrs.required, 'true');
    assert.deepEqual(result.groupLabels, ['custom-fruits-hd', null]);
    assert.equal(result.clicked, 1);
  });

  void test('ColorPickerPopover uncontrolled closes on X, embedded forwards onKeyDown, and HSV/alphaField flags wire cleanly', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, urls }: { rootPath: string; urls: typeof runtimeUrls }) => {
        const rawReact = await import(urls.react);
        const rawClient = await import(urls.client);
        const rawDom = await import(urls.dom);
        const reactMod = rawReact.default ?? rawReact;
        const clientMod = rawClient.default ?? rawClient;
        const { flushSync } = rawDom.default ?? rawDom;
        const cpMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/color-picker/color-picker.tsx`
        );

        const labels = {
          dialog: 'Color',
          tabsGroup: 'Mode',
          tabs: { custom: 'Custom', tokens: 'Tokens' },
          close: 'Close',
          typesGroup: 'Paint',
          types: {
            solid: 'Solid',
            linear: 'Linear',
            radial: 'Radial',
            angular: 'Angular',
            diamond: 'Diamond',
            image: 'Image',
          },
          plane: 'Plane',
          planeValueText: (s: number, v: number) => `${s} ${v}`,
          eyedropper: 'Pick',
          hue: 'Hue',
          alpha: 'Alpha',
          format: 'Format',
          hex: 'Hex',
          alphaField: 'Opacity',
          swatchesTitle: 'Swatches',
          addSwatch: 'Add',
          hsv: { h: 'Hue', s: 'Sat', v: 'Val', hShort: 'H', sShort: 'S', vShort: 'V' },
          mixed: 'Mixed',
        };

        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = clientMod.createRoot(host);

        flushSync(() =>
          root.render(
            reactMod.createElement(cpMod.ColorPickerPopover, {
              defaultOpen: true,
              labels,
              anchor: reactMod.createElement('button', { type: 'button' }, 'Open'),
            }),
          ),
        );
        const openBefore = document.querySelector('[data-slot="color-picker"]') !== null;
        const closeBtn = document.querySelector<HTMLButtonElement>(
          '[data-slot="color-picker-close"] button',
        );
        flushSync(() => closeBtn?.click());
        const openAfter = document.querySelector('[data-slot="color-picker"]') !== null;

        let embeddedKeys = 0;
        flushSync(() =>
          root.render(
            reactMod.createElement(cpMod.ColorPicker, {
              embedded: true,
              sections: ['fields', 'hsv'],
              labels,
              disabled: { hsvH: true, alphaField: true },
              readOnly: { hsvS: true },
              mixed: { hsvV: true },
              onKeyDown: () => {
                embeddedKeys += 1;
              },
            }),
          ),
        );

        const pickerEl = host.querySelector<HTMLDivElement>('[data-slot="color-picker"]');
        pickerEl?.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));

        const alphaInput = host.querySelector<HTMLInputElement>(
          '[data-slot="color-picker-alpha-field"] input',
        );
        const hsvHInput = host.querySelector<HTMLInputElement>(
          '[data-slot="color-picker-hsv"] input[aria-label="Hue"]',
        );
        const hsvSInput = host.querySelector<HTMLInputElement>(
          '[data-slot="color-picker-hsv"] input[aria-label="Sat"]',
        );
        const hsvVInput = host.querySelector<HTMLInputElement>(
          '[data-slot="color-picker-hsv"] input[aria-label="Val"]',
        );

        flushSync(() => root.unmount());
        host.remove();
        return {
          openBefore,
          openAfter,
          embeddedKeys,
          alphaDisabled: alphaInput?.disabled ?? false,
          hsvHDisabled: hsvHInput?.disabled ?? false,
          hsvSReadOnly: hsvSInput?.readOnly ?? false,
          hsvVPlaceholder: hsvVInput?.placeholder ?? '',
          hsvVValue: hsvVInput?.value ?? 'nonempty',
        };
      },
      { rootPath: repoRoot, urls: runtimeUrls },
    );

    assert.equal(result.openBefore, true);
    assert.equal(result.openAfter, false);
    assert.equal(result.embeddedKeys, 1);
    assert.equal(result.alphaDisabled, true);
    assert.equal(result.hsvHDisabled, true);
    assert.equal(result.hsvSReadOnly, true);
    assert.equal(result.hsvVPlaceholder, 'Mixed');
    assert.equal(result.hsvVValue, '');
  });

  void test('TagInput and FileUpload ignore enter animationend events', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, urls }: { rootPath: string; urls: typeof runtimeUrls }) => {
        const rawReact = await import(urls.react);
        const rawClient = await import(urls.client);
        const rawDom = await import(urls.dom);
        const reactMod = rawReact.default ?? rawReact;
        const clientMod = rawClient.default ?? rawClient;
        const { flushSync } = rawDom.default ?? rawDom;
        const tagMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/tag-input/tag-input.tsx`
        );
        const fileMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/file-upload/file-upload.tsx`
        );

        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = clientMod.createRoot(host);

        flushSync(() => root.render(reactMod.createElement(tagMod.TagInput, { value: ['alpha'] })));
        flushSync(() =>
          root.render(reactMod.createElement(tagMod.TagInput, { value: ['alpha', 'beta'] })),
        );
        const chips = [...host.querySelectorAll('[data-slot="chip"]')];
        flushSync(() => {
          chips[1]?.dispatchEvent(new Event('animationend', { bubbles: true }));
        });
        const chipCountAfterEnterAnim = host.querySelectorAll('[data-slot="chip"]').length;

        flushSync(() =>
          root.render(
            reactMod.createElement(fileMod.FileUpload, {
              files: [{ id: 'f1', name: 'one.txt', status: 'done' }],
            }),
          ),
        );
        flushSync(() =>
          root.render(
            reactMod.createElement(fileMod.FileUpload, {
              files: [
                { id: 'f1', name: 'one.txt', status: 'done' },
                { id: 'f2', name: 'two.txt', status: 'done' },
              ],
            }),
          ),
        );
        const fileItems = [...host.querySelectorAll('[data-slot="file-upload-item"]')];
        flushSync(() => {
          fileItems[1]?.dispatchEvent(new Event('animationend', { bubbles: true }));
        });
        const fileCountAfterEnterAnim = host.querySelectorAll(
          '[data-slot="file-upload-item"]',
        ).length;

        flushSync(() => root.unmount());
        host.remove();
        return { chipCountAfterEnterAnim, fileCountAfterEnterAnim };
      },
      { rootPath: repoRoot, urls: runtimeUrls },
    );

    assert.equal(result.chipCountAfterEnterAnim, 2);
    assert.equal(result.fileCountAfterEnterAnim, 2);
  });

  void test('Combobox mode="popup" trigger={null} renders inline and Field attrs attach to trigger, not search input', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, urls }: { rootPath: string; urls: typeof runtimeUrls }) => {
        const rawReact = await import(urls.react);
        const rawClient = await import(urls.client);
        const rawDom = await import(urls.dom);
        const reactMod = rawReact.default ?? rawReact;
        const clientMod = rawClient.default ?? rawClient;
        const { flushSync } = rawDom.default ?? rawDom;
        const comboMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/combobox/combobox.tsx`
        );
        const fieldMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/field/field.tsx`
        );

        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = clientMod.createRoot(host);

        flushSync(() =>
          root.render(
            reactMod.createElement(comboMod.Combobox, {
              mode: 'popup',
              trigger: null,
              'aria-label': 'Models',
              options: [{ value: 'a', label: 'Alpha' }],
            }),
          ),
        );
        const panelInRoot = host.querySelector('[data-slot="combobox-panel"]') !== null;

        let triggerKeys = 0;
        flushSync(() =>
          root.render(
            reactMod.createElement(
              fieldMod.Field,
              { label: 'Model', error: 'Pick one', necessity: 'required', disabled: true },
              reactMod.createElement(comboMod.Combobox, {
                mode: 'popup',
                defaultOpen: true,
                options: [{ value: 'a', label: 'Alpha' }],
                onKeyDown: () => {
                  triggerKeys += 1;
                },
              }),
            ),
          ),
        );
        const trigger = host.querySelector<HTMLButtonElement>('[data-slot="combobox-trigger"]');
        trigger?.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
        const triggerCheck = {
          hasId: Boolean(trigger?.id),
          ariaInvalid: trigger?.getAttribute('aria-invalid'),
          disabled: trigger?.disabled ?? false,
          describedBy: trigger?.getAttribute('aria-describedby'),
          required: trigger?.getAttribute('aria-required'),
        };

        flushSync(() =>
          root.render(
            reactMod.createElement(
              fieldMod.Field,
              { label: 'Model', error: 'Pick one', necessity: 'required' },
              reactMod.createElement(comboMod.Combobox, {
                mode: 'popup',
                defaultOpen: true,
                options: [{ value: 'a', label: 'Alpha' }],
              }),
            ),
          ),
        );
        const trigOpen = host.querySelector<HTMLButtonElement>('[data-slot="combobox-trigger"]');
        const searchInput = document.querySelector<HTMLInputElement>(
          '[data-slot="combobox-search"] input',
        );
        const searchCheck = {
          sameIdAsTrigger: searchInput?.id === trigOpen?.id,
          ariaInvalid: searchInput?.getAttribute('aria-invalid'),
          describedBy: searchInput?.getAttribute('aria-describedby'),
        };

        flushSync(() => root.unmount());
        host.remove();
        return { panelInRoot, triggerKeys, triggerCheck, searchCheck };
      },
      { rootPath: repoRoot, urls: runtimeUrls },
    );

    assert.equal(result.panelInRoot, true);
    assert.equal(result.triggerKeys, 1);
    assert.equal(result.triggerCheck.hasId, true);
    assert.equal(result.triggerCheck.ariaInvalid, 'true');
    assert.equal(result.triggerCheck.disabled, true);
    assert.ok(result.triggerCheck.describedBy);
    assert.equal(result.triggerCheck.required, 'true');
    assert.equal(result.searchCheck.sameIdAsTrigger, false);
    assert.equal(result.searchCheck.ariaInvalid, null);
    assert.equal(result.searchCheck.describedBy, null);
  });

  void test('Button loading blocks form submit and asChild disabled/loading blocks child click and navigation', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, urls }: { rootPath: string; urls: typeof runtimeUrls }) => {
        const rawReact = await import(urls.react);
        const rawClient = await import(urls.client);
        const rawDom = await import(urls.dom);
        const reactMod = rawReact.default ?? rawReact;
        const clientMod = rawClient.default ?? rawClient;
        const { flushSync } = rawDom.default ?? rawDom;
        const btnMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/button/button.tsx`
        );

        let submits = 0;
        let btnClicks = 0;
        let linkClicks = 0;

        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = clientMod.createRoot(host);

        flushSync(() =>
          root.render(
            reactMod.createElement(
              'div',
              null,
              reactMod.createElement(
                'form',
                {
                  onSubmit: (e: React.FormEvent) => {
                    e.preventDefault();
                    submits += 1;
                  },
                },
                reactMod.createElement(
                  btnMod.Button,
                  {
                    loading: true,
                    onClick: () => {
                      btnClicks += 1;
                    },
                  },
                  'Save',
                ),
              ),
              reactMod.createElement(
                btnMod.Button,
                { asChild: true, disabled: true },
                reactMod.createElement(
                  'a',
                  {
                    href: '#blocked',
                    onClick: () => {
                      linkClicks += 1;
                    },
                  },
                  'Go',
                ),
              ),
            ),
          ),
        );

        const submitBtn = host.querySelector<HTMLButtonElement>('form [data-slot="button"]');
        submitBtn?.click();
        const linkBtn = host.querySelector<HTMLAnchorElement>('a[data-slot="button"]');
        const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
        linkBtn?.dispatchEvent(ev);
        const defaultPreventedOnLink = ev.defaultPrevented;

        flushSync(() => root.unmount());
        host.remove();
        return { submits, btnClicks, linkClicks, defaultPreventedOnLink };
      },
      { rootPath: repoRoot, urls: runtimeUrls },
    );

    assert.equal(result.submits, 0);
    assert.equal(result.btnClicks, 0);
    assert.equal(result.linkClicks, 0);
    assert.equal(result.defaultPreventedOnLink, true);
  });

  void test('Timeline single, ThemeGallery, MenuGroup, ResizableSplit, ToggleGroup, Toast, Slider, resolveCssColor, useScrub, Chip/IconButton, Tooltip', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, urls }: { rootPath: string; urls: typeof runtimeUrls }) => {
        const rawReact = await import(urls.react);
        const rawClient = await import(urls.client);
        const rawDom = await import(urls.dom);
        const reactMod = rawReact.default ?? rawReact;
        const clientMod = rawClient.default ?? rawClient;
        const { flushSync } = rawDom.default ?? rawDom;
        const tlMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/timeline/timeline.tsx`
        );
        const tgGalleryMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/theme-gallery/theme-gallery.tsx`
        );
        const menuMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/menu/menu.tsx`
        );
        const splitMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/resizable-split/resizable-split.tsx`
        );
        const tgroupMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/toggle-group/toggle-group.tsx`
        );
        const toastMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/toast/toast.tsx`
        );
        const sliderMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/slider/slider.tsx`
        );
        const colorResolveMod = await import(
          `/@fs/${rootPath}/packages/react/src/lib/color-resolve.ts`
        );
        const numMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/number-field/number-field.tsx`
        );
        const chipMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/chip/chip.tsx`
        );
        const iconBtnMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/icon-button/icon-button.tsx`
        );
        const tooltipMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/tooltip/tooltip.tsx`
        );

        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = clientMod.createRoot(host);

        const themePrev = {
          background: '#fff',
          surface: '#eee',
          accent: '#000',
          ink: '#000',
          muted: '#666',
          radius: '8px',
        };

        const tgRef: { current: HTMLDivElement | null } = { current: null };
        let tgCapturePointer = 0;
        let tgCaptureKey = 0;
        let sliderCommit: number | null = null;
        let sliderPreview: number | null = null;
        let scrubStarts = 0;
        let chipPressed = false;
        let iconPressed = false;
        let toastDismissed = 0;

        flushSync(() =>
          root.render(
            reactMod.createElement(
              'div',
              null,
              reactMod.createElement(
                tlMod.Timeline,
                { 'aria-label': 'Rev', selectionMode: 'single', value: '' },
                reactMod.createElement(tlMod.TimelineItem, { itemId: 'r1', title: 'R1' }),
                reactMod.createElement(tlMod.TimelineItem, { itemId: 'r2', title: 'R2' }),
              ),
              reactMod.createElement(
                tgGalleryMod.ThemeGallery,
                { 'aria-label': 'Themes', value: 'missing' },
                reactMod.createElement(tgGalleryMod.ThemeGalleryItem, {
                  themeId: 't1',
                  name: 'T1',
                  preview: themePrev,
                }),
                reactMod.createElement(tgGalleryMod.ThemeGalleryItem, {
                  themeId: 't2',
                  name: 'T2',
                  preview: themePrev,
                }),
              ),
              reactMod.createElement(
                menuMod.Menu,
                { inline: true, defaultOpen: true, 'aria-label': 'M' },
                reactMod.createElement(
                  menuMod.MenuGroup,
                  null,
                  reactMod.createElement(menuMod.MenuHeading, { id: 'custom-mh-2' }, 'Group'),
                  reactMod.createElement(menuMod.MenuItem, null, 'Action'),
                ),
              ),
              reactMod.createElement(
                splitMod.ResizableSplit,
                null,
                reactMod.createElement(
                  splitMod.ResizableSplitPrimary,
                  { id: 'custom-primary' },
                  'P',
                ),
                reactMod.createElement(splitMod.ResizableSplitSecondary, null, 'S'),
              ),
              reactMod.createElement(
                tgroupMod.ToggleGroup,
                {
                  ref: tgRef,
                  type: 'single',
                  defaultValue: 'a',
                  onPointerDownCapture: () => {
                    tgCapturePointer += 1;
                  },
                  onKeyDownCapture: () => {
                    tgCaptureKey += 1;
                  },
                },
                reactMod.createElement(tgroupMod.ToggleGroupItem, { value: 'a' }, 'A'),
                reactMod.createElement(tgroupMod.ToggleGroupItem, { value: 'b' }, 'B'),
              ),
              reactMod.createElement(sliderMod.Slider, {
                label: 'Opacity',
                field: true,
                defaultValue: 50,
                commitMode: 'release',
                onValueCommit: (v: number) => {
                  sliderCommit = v;
                },
                onPreviewChange: (v: number | null) => {
                  sliderPreview = v;
                },
              }),
              reactMod.createElement(numMod.NumberField, {
                label: 'X',
                defaultValue: 10,
                onScrubStart: () => {
                  scrubStarts += 1;
                },
              }),
              reactMod.createElement(
                chipMod.Chip,
                {
                  defaultPressed: false,
                  onClick: (e: React.MouseEvent<HTMLButtonElement>) => e.preventDefault(),
                  onPressedChange: (next: boolean) => {
                    chipPressed = next;
                  },
                },
                'Tag',
              ),
              reactMod.createElement(
                iconBtnMod.IconButton,
                {
                  label: 'Pin',
                  defaultPressed: false,
                  onClick: (e: React.MouseEvent<HTMLButtonElement>) => e.preventDefault(),
                  onPressedChange: (next: boolean) => {
                    iconPressed = next;
                  },
                },
                'P',
              ),
              reactMod.createElement(toastMod.Toast, {
                title: 'Saved',
                duration: 60,
                onDismiss: () => {
                  toastDismissed += 1;
                },
              }),
              reactMod.createElement(
                tooltipMod.Tooltip,
                {
                  content: 'First',
                  delayDuration: 500,
                  skipDelayDuration: 500,
                },
                reactMod.createElement('button', { type: 'button', id: 'tt-1' }, '1'),
              ),
              reactMod.createElement(
                tooltipMod.Tooltip,
                {
                  content: 'Second',
                  delayDuration: 500,
                  skipDelayDuration: 500,
                },
                reactMod.createElement('button', { type: 'button', id: 'tt-2' }, '2'),
              ),
            ),
          ),
        );

        const timelineTabs = [...host.querySelectorAll('[data-slot="timeline-item"]')].map((el) =>
          el.getAttribute('tabindex'),
        );
        const galleryTabs = [...host.querySelectorAll('[data-slot="theme-gallery-item"]')].map(
          (el) => el.getAttribute('tabindex'),
        );
        const menuGroupLabelledBy = host
          .querySelector('[data-slot="menu"] [role="group"]')
          ?.getAttribute('aria-labelledby');
        const resizeAriaControls = host
          .querySelector('[data-slot="resize-handle"]')
          ?.getAttribute('aria-controls');

        const tgEl = host.querySelector<HTMLDivElement>('[data-slot="toggle-group"]');
        const tgRefOk = tgRef.current === tgEl;
        tgEl?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        tgEl?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));

        const sliderInput = host.querySelector<HTMLInputElement>(
          '[data-slot="slider-field"] input',
        );
        if (sliderInput) {
          sliderInput.focus();
          sliderInput.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
          );
        }

        const scrubLabel = host.querySelector<HTMLElement>('[data-slot="number-field-label"]');
        scrubLabel?.dispatchEvent(new PointerEvent('pointerdown', { button: 2, bubbles: true }));
        const scrubAfterRightClick = scrubStarts;

        host.querySelector<HTMLButtonElement>('[data-slot="chip"]')?.click();
        host.querySelector<HTMLButtonElement>('[data-slot="icon-button"]')?.click();

        const invalidCss = colorResolveMod.resolveCssColor('not-a-color', host);
        const emptyCss = colorResolveMod.resolveCssColor('', host);

        const toastEl = host.querySelector<HTMLDivElement>('[data-slot="toast"]');
        toastEl?.dispatchEvent(new Event('focusin', { bubbles: true }));
        toastEl?.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
        toastEl?.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
        await new Promise((r) => setTimeout(r, 90));
        const dismissedWhileFocused = toastDismissed;
        toastEl?.dispatchEvent(new Event('focusout', { bubbles: true }));
        await new Promise((r) => setTimeout(r, 90));
        const dismissedAfterBlur = toastDismissed;

        const tt1 = host.querySelector<HTMLButtonElement>('#tt-1');
        const tt2 = host.querySelector<HTMLButtonElement>('#tt-2');
        tt1?.focus();
        await new Promise((r) => setTimeout(r, 20));
        tt1?.blur();
        await new Promise((r) => setTimeout(r, 20));
        tt2?.dispatchEvent(
          new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }),
        );
        await new Promise((r) => setTimeout(r, 50));
        const tt2OpenedFast = [...document.querySelectorAll('[data-slot="tooltip"]')].some((el) =>
          el.textContent?.includes('Second'),
        );

        flushSync(() => root.unmount());
        host.remove();
        return {
          timelineTabs,
          galleryTabs,
          menuGroupLabelledBy,
          resizeAriaControls,
          tgRefOk,
          tgCapturePointer,
          tgCaptureKey,
          sliderCommit,
          sliderPreview,
          scrubAfterRightClick,
          chipPressed,
          iconPressed,
          invalidCss,
          emptyCss,
          dismissedWhileFocused,
          dismissedAfterBlur,
          tt2OpenedFast,
        };
      },
      { rootPath: repoRoot, urls: runtimeUrls },
    );

    assert.deepEqual(result.timelineTabs, ['0', '-1']);
    assert.deepEqual(result.galleryTabs, ['0', '-1']);
    assert.equal(result.menuGroupLabelledBy, 'custom-mh-2');
    assert.equal(result.resizeAriaControls, 'custom-primary');
    assert.equal(result.tgRefOk, true);
    assert.equal(result.tgCapturePointer, 1);
    assert.equal(result.tgCaptureKey, 1);
    assert.equal(result.sliderCommit, 51);
    assert.equal(result.sliderPreview, null);
    assert.equal(result.scrubAfterRightClick, 0);
    assert.equal(result.chipPressed, false);
    assert.equal(result.iconPressed, false);
    assert.equal(result.invalidCss, null);
    assert.equal(result.emptyCss, null);
    assert.equal(result.dismissedWhileFocused, 0);
    assert.equal(result.dismissedAfterBlur, 1);
    assert.equal(result.tt2OpenedFast, true);
  });

  void test('EasingCurve ignores right-click and handles detached getScreenCTM safely', async () => {
    if (!page) throw new Error('page is not open');
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await renderFixture(page, 'easing-curve');
    const handled = await page.evaluate(() => {
      const svg = document.querySelector<SVGSVGElement>('[data-slot="easing-curve-graph"] svg');
      const handle = document.querySelector<SVGCircleElement>('[data-slot="easing-curve-handle"]');
      if (!svg || !handle) return false;
      handle.dispatchEvent(new PointerEvent('pointerdown', { button: 2, bubbles: true }));
      const orig = svg.getScreenCTM.bind(svg);
      svg.getScreenCTM = () => null;
      svg.dispatchEvent(new PointerEvent('pointerdown', { button: 0, bubbles: true }));
      svg.getScreenCTM = orig;
      return true;
    });
    assert.equal(handled, true);
    assert.deepEqual(errors, []);
  });

  void test('TooltipProvider, same-ms Tooltip close sequence, resolveCssColor var(--missing), DatePicker onKeyDown, ScrollRail reduced-motion, and Slider levels guards', async () => {
    if (!page) throw new Error('page is not open');
    const result = await page.evaluate(
      async ({ rootPath, urls }: { rootPath: string; urls: typeof runtimeUrls }) => {
        const rawReact = await import(urls.react);
        const rawClient = await import(urls.client);
        const rawDom = await import(urls.dom);
        const reactMod = rawReact.default ?? rawReact;
        const clientMod = rawClient.default ?? rawClient;
        const { flushSync } = rawDom.default ?? rawDom;

        const tooltipMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/tooltip/tooltip.tsx`
        );
        const colorResolveMod = await import(
          `/@fs/${rootPath}/packages/react/src/lib/color-resolve.ts`
        );
        const dpMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/date-picker/date-picker.tsx`
        );
        const railMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/scroll-rail/scroll-rail.tsx`
        );
        const sliderMod = await import(
          `/@fs/${rootPath}/packages/react/src/components/slider/slider.tsx`
        );

        const host = document.createElement('div');
        document.body.appendChild(host);
        const root = clientMod.createRoot(host);

        const dpKeys: string[] = [];
        const levelChanges: number[] = [];

        flushSync(() =>
          root.render(
            reactMod.createElement(
              'div',
              null,
              reactMod.createElement(
                tooltipMod.TooltipProvider,
                { delayDuration: 400, skipDelayDuration: 500 },
                reactMod.createElement(
                  tooltipMod.Tooltip,
                  { content: 'Provider First', delayDuration: 400 },
                  reactMod.createElement('button', { type: 'button', id: 'tp-1' }, 'P1'),
                ),
                reactMod.createElement(
                  tooltipMod.Tooltip,
                  { content: 'Provider Second', delayDuration: 400 },
                  reactMod.createElement('button', { type: 'button', id: 'tp-2' }, 'P2'),
                ),
              ),
              reactMod.createElement(
                tooltipMod.Tooltip,
                { content: 'Standalone A', delayDuration: 500, skipDelayDuration: 120 },
                reactMod.createElement('button', { type: 'button', id: 'sa-1' }, 'SA1'),
              ),
              reactMod.createElement(
                tooltipMod.Tooltip,
                { content: 'Standalone B', delayDuration: 500, skipDelayDuration: 250 },
                reactMod.createElement('button', { type: 'button', id: 'sa-2' }, 'SA2'),
              ),
              reactMod.createElement(dpMod.DatePicker, {
                onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
                  dpKeys.push(e.key);
                },
              }),
              reactMod.createElement(
                'div',
                { style: { width: '160px' } },
                reactMod.createElement(
                  railMod.ScrollRail,
                  { controls: true, label: 'Items' },
                  reactMod.createElement(
                    railMod.ScrollRailItem,
                    { itemWidth: 'md' },
                    reactMod.createElement(
                      'div',
                      { style: { width: '320px', height: '20px' } },
                      '1',
                    ),
                  ),
                  reactMod.createElement(
                    railMod.ScrollRailItem,
                    { itemWidth: 'md' },
                    reactMod.createElement(
                      'div',
                      { style: { width: '320px', height: '20px' } },
                      '2',
                    ),
                  ),
                ),
              ),
              reactMod.createElement(sliderMod.Slider, {
                label: 'Level',
                levels: ['Low', 'Med', 'High'],
                defaultValue: 0,
                onValueChange: (v: number) => {
                  levelChanges.push(v);
                },
              }),
            ),
          ),
        );

        const waitForTooltip = (label: string, timeoutMs: number): Promise<boolean> =>
          new Promise((done) => {
            const doc = host.ownerDocument;
            const deadline = performance.now() + timeoutMs;
            const poll = () => {
              if (
                [...doc.querySelectorAll('[data-slot="tooltip"]')].some((el) =>
                  el.textContent?.includes(label),
                )
              ) {
                done(true);
                return;
              }
              if (performance.now() >= deadline) {
                done(false);
                return;
              }
              setTimeout(poll, 5);
            };
            poll();
          });

        // 1. TooltipProvider shared skip delay
        const tp1 = host.querySelector<HTMLButtonElement>('#tp-1');
        const tp2 = host.querySelector<HTMLButtonElement>('#tp-2');
        tp1?.focus();
        await waitForTooltip('Provider First', 200);
        tp1?.blur();
        await new Promise((r) => setTimeout(r, 20));
        tp2?.dispatchEvent(
          new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }),
        );
        const providerOpenedFast = await waitForTooltip('Provider Second', 150);
        tp2?.blur();

        // 2. Standalone same-millisecond close sequence
        const origNow = Date.now;
        let sameMsOpenedFast = false;
        try {
          Date.now = () => 10_000;
          const sa1 = host.querySelector<HTMLButtonElement>('#sa-1');
          const sa2 = host.querySelector<HTMLButtonElement>('#sa-2');
          sa1?.focus();
          await waitForTooltip('Standalone A', 200);
          sa1?.blur();
          // Wait past skipDelayDuration (120ms) so expiredSeq matches the first close sequence.
          await new Promise((r) => setTimeout(r, 160));
          // Close again in the exact same mocked millisecond (10_000): monotonic closeSeq must still open sa2 fast.
          sa1?.focus();
          await waitForTooltip('Standalone A', 200);
          sa1?.blur();
          await new Promise((r) => setTimeout(r, 10));
          sa2?.dispatchEvent(
            new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }),
          );
          sameMsOpenedFast = await waitForTooltip('Standalone B', 120);
        } finally {
          Date.now = origNow;
        }

        // 3. resolveCssColor('var(--missing)') vs defined CSS variable
        const missingVar = colorResolveMod.resolveCssColor('var(--missing-caustic-token)', host);
        host.style.setProperty('--defined-caustic-color', 'rgb(12, 34, 56)');
        const definedVar = colorResolveMod.resolveCssColor('var(--defined-caustic-color)', host);

        // 4. DatePicker popup onKeyDown forwarding
        const dpTrigger = host.querySelector<HTMLButtonElement>('[data-slot="date-picker"] button');
        dpTrigger?.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true }));

        // 5. ScrollRail honoring <html data-motion="reduce">
        const track = host.querySelector<HTMLDivElement>('[data-slot="scroll-rail-track"]');
        const behaviors: (ScrollBehavior | undefined)[] = [];
        if (track) {
          const stubScrollBy: typeof track.scrollBy = (options?: ScrollToOptions | number) => {
            if (typeof options === 'object' && options !== null) behaviors.push(options.behavior);
          };
          track.scrollBy = stubScrollBy;
        }
        const nextBtn = host.querySelector<HTMLButtonElement>(
          '[data-slot="scroll-rail-next"] button',
        );
        document.documentElement.removeAttribute('data-motion');
        nextBtn?.click();
        document.documentElement.dataset.motion = 'reduce';
        try {
          nextBtn?.click();
        } finally {
          delete document.documentElement.dataset.motion;
        }

        // 6. Slider levels right-click guard and r.width === 0 guard
        const sliderCtrl = host.querySelector<HTMLDivElement>(
          '[data-slot="slider"][data-levels] [data-slot="slider-control"]',
        );
        sliderCtrl?.dispatchEvent(
          new PointerEvent('pointerdown', { button: 2, clientX: 500, bubbles: true }),
        );
        const afterRightClick = levelChanges.length;
        if (sliderCtrl) {
          const origRect = sliderCtrl.getBoundingClientRect.bind(sliderCtrl);
          const origCapture = sliderCtrl.setPointerCapture.bind(sliderCtrl);
          const zeroRect: DOMRect = {
            x: 0,
            y: 0,
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: 0,
            height: 24,
            toJSON: () => ({}),
          };
          sliderCtrl.setPointerCapture = () => {};
          sliderCtrl.getBoundingClientRect = () => zeroRect;
          sliderCtrl.dispatchEvent(
            new PointerEvent('pointerdown', { button: 0, clientX: 100, bubbles: true }),
          );
          sliderCtrl.getBoundingClientRect = origRect;
          sliderCtrl.setPointerCapture = origCapture;
        }
        const afterZeroWidth = levelChanges.length;

        flushSync(() => root.unmount());
        host.remove();
        return {
          providerOpenedFast,
          sameMsOpenedFast,
          missingVar,
          definedVar,
          dpKeys,
          behaviors,
          afterRightClick,
          afterZeroWidth,
        };
      },
      { rootPath: repoRoot, urls: runtimeUrls },
    );

    assert.equal(result.providerOpenedFast, true);
    assert.equal(result.sameMsOpenedFast, true);
    assert.equal(result.missingVar, null);
    assert.deepEqual(result.definedVar, { r: 12, g: 34, b: 56, a: 100 });
    assert.deepEqual(result.dpKeys, ['k']);
    assert.deepEqual(result.behaviors, ['smooth', 'auto']);
    assert.equal(result.afterRightClick, 0);
    assert.equal(result.afterZeroWidth, 0);
  });
});
