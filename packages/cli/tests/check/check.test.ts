// `caustic check` rules against the fixtures: one bad file per rule plus a clean file that must stay silent.
//   pnpm -s test:check     (tsx --test packages/cli/tests/check/check.test.ts)
// Uses the generated packages/catalog/generated/bundles/catalog.json (run `pnpm catalog` first).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { check, globToRegExp, rules, run, type Finding } from '../../src/check/index.ts';
import { NON_COMPONENT_EXPORTS } from '../../src/check/analyze.ts';
import { loadTheme } from '../../src/check/theme.ts';
import { SPACE_ROLE_SCALE, SPACE_ROLES } from '@caustic-ui/catalog';
import { testCatalog } from './cli.ts';

const here = dirname(fileURLToPath(import.meta.url));
const fixtures = join(here, 'fixtures');
const catalog = testCatalog();

async function findings(
  file: string,
  extra: { rules?: string[]; advisory?: boolean } = {},
): Promise<Finding[]> {
  const r = await run([join(fixtures, file)], { cwd: fixtures, advisory: true, ...extra }, catalog);
  return r.findings;
}
const pick = (fs: Finding[], rule: string) =>
  fs.filter((f) => f.rule === rule).map((f) => `${f.line}:${f.snippet}`);

/** Candidate role utilities a space-raw-step fix lists. */
const candidates = (f: Finding | undefined): string[] =>
  /same default size: ([^.]+)\./.exec(f?.fix ?? '')?.[1]?.split(', ') ?? [];
const prefixOf = (snippet: string): string =>
  snippet.slice(snippet.lastIndexOf(':') + 1).replace(/-\d+$/, '');

void describe('caustic check', () => {
  void it('reports nothing on a clean file', async () => {
    const fs = await findings('clean.tsx');
    // clean.tsx copies the showcase samples, which still use raw ladder steps. Those are space-raw-step advisories by
    // design (asserted exactly below); every other rule, advisory or not, must stay silent.
    assert.deepEqual(
      fs.filter((f) => f.rule !== 'space-raw-step').map((f) => `${f.rule} ${f.line} ${f.snippet}`),
      [],
    );
    assert.deepEqual(
      fs.filter((f) => f.rule === 'space-raw-step').map((f) => `${f.line} ${f.snippet}`),
      ['11 gap-16', '11 py-12', '25 gap-16', '25 p-16', '25 gap-8'],
    );
  });

  void it('token-unknown-class: utilities the theme does not produce, not plain class names', async () => {
    const fs = await findings('token-unknown-class.tsx');
    assert.deepEqual(pick(fs, 'token-unknown-class'), [
      '5:bg-red-500',
      '5:text-inverse',
      '6:text-sm',
      '6:leading-tight',
      '7:md:p-16',
      '8:bg-surfase-muted',
      // A two-axis role has pt-, pb-, ps- and pe-, but no pl- or pr-: line 9 passes. `top-bar` on line 5 is the app's own.
      '10:pl-cell',
      '10:compact:pr-bar',
    ]);
    const tp = fs.find((f) => f.snippet === 'text-inverse');
    const surfase = fs.find((f) => f.snippet === 'bg-surfase-muted');
    const padding = fs.find((f) => f.snippet === 'md:p-16' && f.rule === 'token-unknown-class');
    assert.ok(tp && surfase && padding);
    assert.match(tp.fix, /text-text-inverse/);
    assert.match(surfase.fix, /bg-surface-muted/);
    assert.match(padding.message, /"md:" variant/);
    const fixOf = (snippet: string) => fs.find((f) => f.snippet === snippet)?.fix;
    assert.equal(fixOf('pl-cell'), 'Nearest token utilities: ps-cell.');
    assert.equal(fixOf('compact:pr-bar'), 'Nearest token utilities: compact:pe-bar.');
    assert.equal(
      tp.docs,
      'https://github.com/caustic-ui/caustic/blob/main/packages/catalog/skills/caustic/reference/check.md#token-unknown-class',
    );
  });

  void it('token-unknown-class: retired 1.0 token names and template-literal branches are reported, own class names are not', async () => {
    const fs = await findings('token-unknown-class-retired.tsx');
    assert.deepEqual(pick(fs, 'token-unknown-class'), [
      '5:text-text-primary',
      '5:border-border-default',
      '6:bg-neutral-selected',
    ]);
  });

  void it('prop-unknown: props and attributes the field forwards to its input are accepted on Combobox', async () => {
    const fs = await findings('prop-inherited.tsx');
    assert.deepEqual(pick(fs, 'prop-unknown'), []);
  });

  void it('layout-polar-ladder: single-side padding and every margin side are checked, 20 and 28 pass, and the fix states the rounding', async () => {
    const fs = await findings('layout-polar-ladder-sides.tsx');
    assert.deepEqual(pick(fs, 'layout-polar-ladder'), [
      '4:pt-6',
      '4:pb-10',
      '4:ps-14',
      '4:pe-6',
      '5:mt-6',
      '5:-ms-10',
      '6:px-6',
    ]);
    const up = fs.find((f) => f.snippet === 'pb-10');
    assert.ok(up);
    assert.match(up.fix, /round up to 12, or down to 8 when the box has a fixed height/);
  });

  void it('token-literal: colours are errors; lengths are warnings except on type, radius and shadow', async () => {
    const fs = await findings('token-literal.tsx');
    assert.deepEqual(
      fs
        .filter((f) => f.rule === 'token-literal')
        .map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '5:error:bg-[#ff0000]',
        '5:warning:w-[37px]',
        '5:error:shadow-[0_1px_2px_rgba(0,0,0,0.2)]',
        "6:error:color: 'red'",
        '6:warning:width: 12',
        "6:warning:padding: '1rem 0'",
        '8:error:bg-[linear-gradient(to_right,white,var(--cs-color-surface-inverse))]',
        '9:error:text-[16px]',
        '9:error:rounded-[28px]',
        '9:warning:max-w-[42rem]',
        '9:error:fontSize: 13',
        // Colours in a mask are opacity (line 10); the same gradient as a fill is a colour.
        '11:error:bg-[linear-gradient(#000,transparent)]',
      ],
    );
  });

  void it('token-literal: a literal z-index is an error; 0, 1, -1 and the layer tokens pass', async () => {
    const fs = await findings('token-literal-z-index.tsx');
    assert.deepEqual(
      fs.map((f) => `${f.rule}:${f.line}:${f.severity}:${f.snippet}`),
      [
        'token-literal:6:error:z-[999]',
        'token-literal:6:error:zIndex: 50',
        'token-literal:7:error:-z-[5]',
        "token-literal:7:error:zIndex: '200'",
      ],
    );
  });

  void it('class-variant-override: variant-owned classes on a component with a variant prop; layout, focus and parts pass', async () => {
    const rule = 'class-variant-override';
    const fs = await findings('class-variant-override.tsx');
    // The raw paddings in this file are space-raw-step advisories; this case is about the other rules.
    assert.deepEqual(
      fs
        .filter((f) => f.rule !== 'space-raw-step')
        .map((f) => `${f.rule}:${f.line}:${f.severity}:${f.snippet}`),
      [
        `${rule}:6:warning:bg-accent-solid px-8 rounded-full`,
        `${rule}:7:warning:shadow-md border border-border-subtle`,
        `${rule}:13:warning:hover:bg-surface-muted ring-2`,
        // A bare Textarea has no padding of its own, so padding passes; a fill does not.
        `${rule}:20:warning:bg-surface-muted`,
        `${rule}:21:warning:px-20`,
      ],
    );
    // Neither has a ghost Card, such as a plan that shares a tray with the one raised plan.
    const tray = await findings('class-variant-override-tray.tsx', { rules: [rule] });
    assert.deepEqual(
      tray.map((f) => `${f.line}:${f.snippet}`),
      ['7:bg-surface-muted', '8:p-card-sm'],
    );
  });

  void it('ghost-negative-margin: a ghost control pulled sideways by class or style; inset, vertical, faced and toggle controls pass', async () => {
    const fs = await findings('ghost-negative-margin.tsx', { rules: ['ghost-negative-margin'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '3:warning:marginInlineStart: -12',
        '8:warning:-ms-16',
        '9:warning:-mr-12',
        '10:warning:-ml-10 compact:-ml-8',
        '11:warning:-ms-4 -me-4',
        '12:warning:ms-[-12px]',
        "13:warning:marginLeft: '-1rem'",
        '40:warning:-mx-8',
        '41:warning:-mx-6',
      ],
    );
    const insets = fs.map((f) => /inset="(\w+)"/.exec(f.fix)?.[1]);
    assert.deepEqual(insets, [
      'start',
      'start',
      'end',
      'start',
      'both',
      'start',
      'start',
      'both',
      'both',
    ]);
  });

  void it('inline-svg: a hand-written svg in a Caustic file, once per outer svg; suppressed illustrations and plain files pass', async () => {
    const rule = 'inline-svg';
    const r = await run(
      [join(fixtures, 'inline-svg.tsx')],
      { cwd: fixtures, advisory: true },
      catalog,
    );
    assert.deepEqual(
      r.findings.map((f) => `${f.rule}:${f.line}:${f.severity}:${f.snippet}`),
      [
        `${rule}:7:warning:<svg viewBox="0 0 16 16" aria-hidden="true">`,
        `${rule}:10:warning:<svg width="24" height="24">`,
      ],
    );
    assert.equal(r.summary.suppressed, 1);
    assert.deepEqual(await findings('inline-svg-no-caustic.tsx'), []);
  });

  void it('inline-svg: a chart is told from its code or its marker and passes; every kind of hand-drawn icon is reported', async () => {
    const only = { rules: ['inline-svg'] };
    assert.deepEqual(await findings('inline-svg-charts.tsx', only), []);
    const icons = readFileSync(join(fixtures, 'inline-svg-icons.tsx'), 'utf8').split('\n');
    const drawn = icons.flatMap((line, i) => (line.includes('<svg') ? [i + 1] : []));
    assert.ok(drawn.length > 0);
    const reported = await findings('inline-svg-icons.tsx', only);
    assert.deepEqual(
      reported.map((f) => f.line),
      drawn,
    );
    assert.match(reported[0]?.fix ?? '', /role="graphics-document"/);
  });

  void it('icon-role-mismatch: an icon that does not fit the text role beside it; silent when the size or the role cannot be known', async () => {
    const rule = 'icon-role-mismatch';
    const fs = (await findings('icon-role-mismatch.tsx')).filter((f) => f.rule === rule);
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '8:warning:size-icon-xs',
        '11:warning:size-16',
        '15:warning:size={20}',
        '18:warning:[&_svg]:size-icon-md',
        '24:warning:size-icon-lg',
        '32:warning:size-icon-only-body',
        // A square slot beside a title and its description passes; beside one line it is a label.
        '111:warning:size-icon-xl',
      ],
    );
    assert.match(fs[1]?.fix ?? '', /size-icon-prose/);
  });

  void it('css-component-override: selectors on [data-slot] or .cs-* that restyle or use !important; --cs-* theme rules pass', async () => {
    const rule = 'css-component-override';
    const fs = await findings('css-component-override.css');
    assert.deepEqual(
      fs.map((f) => `${f.rule}:${f.line}:${f.severity}:${f.snippet}`),
      [
        `${rule}:1:warning:.toolbar [data-slot="button"]`,
        `${rule}:4:warning:.cs-caption`,
        `${rule}:5:warning:.panel [data-slot=card]`,
        `${rule}:9:warning:.inspector [data-slot='input']`,
        `${rule}:21:warning:.sidebar [data-slot="nav-list"]`,
        // An ending or a piece of a slot reaches the parts of Caustic too; a piece only the app uses passes, and so does
        // a rule that only marks the drag region of a desktop window.
        `${rule}:42:warning:[data-slot$="-orb"]`,
        `${rule}:45:warning:.app [data-slot*="nav-list"]`,
      ],
    );
    assert.match(fs[2]?.message ?? '', /!important/);
    assert.doesNotMatch(fs[0]?.message ?? '', /!important/);
  });

  void it('css-component-override: a class variant that selects a Caustic part, once per part of a class string', async () => {
    const fs = await findings('css-component-override.tsx', { rules: ['css-component-override'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '3:warning:[&_[data-slot=table-cell]]:text-body [&_[data-slot=table-cell]:last-child]:pe-0',
        '9:warning:[&>[data-slot=menu-icon]]:mt-2 hover:[&>[data-slot=menu-icon]_svg]:size-14',
        '10:warning:*:data-[slot=card-header]:items-start',
        '10:warning:[&_.cs-caption]:uppercase',
      ],
    );
  });

  void it('token-literal: exempts CSS grid track templates while still flagging padding, gaps and non-grid widths', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-check-grid-'));
    try {
      const file = join(dir, 'grid.tsx');
      writeFileSync(
        file,
        [
          'export function Layout() {',
          '  return (',
          '    <div className="grid grid-cols-[15rem_1fr] grid-rows-[48px_1fr] min-[900px]:grid-cols-[15.5rem_1fr] @min-[48rem]:grid-rows-[14rem_1fr] [grid-template-columns:14rem_1fr] max-w-page-narrow max-w-page-md max-w-page-lg max-w-page-xl h-shell-header-h top-shell-header-h w-shell-rail w-shell-sidebar-sm w-shell-sidebar-md w-shell-list w-shell-list-lg w-shell-inspector w-shell-toc">',
          '      <div className="p-[13px] gap-[18px] max-w-[54rem] text-[15px] rounded-[12px] bg-[#ff0000]" />',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
      );
      const r = await run(
        [file],
        { cwd: dir, rules: ['token-literal', 'token-unknown-class'] },
        catalog,
      );
      assert.deepEqual(
        r.findings.map((f) => `${f.rule}:${f.line}:${f.severity}:${f.snippet}`),
        [
          'token-literal:4:warning:p-[13px]',
          'token-literal:4:warning:gap-[18px]',
          'token-literal:4:warning:max-w-[54rem]',
          'token-literal:4:error:text-[15px]',
          'token-literal:4:error:rounded-[12px]',
          'token-literal:4:error:bg-[#ff0000]',
        ],
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('token-literal: numeric durations and delays are warnings that name the tokens', async () => {
    const fs = await findings('token-duration.tsx', { rules: ['token-literal'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      ['4:warning:duration-200', '4:warning:hover:delay-150'],
    );
    assert.equal(fs[0]?.message, '"duration-200" hard-codes 200ms.');
    assert.match(
      fs[0]?.fix ?? '',
      /duration-quick \(120\), swift \(180\), base \(220\), gentle \(280\), slow \(400\)/,
    );
  });

  void it('token-dark-variant', async () => {
    const fs = await findings('token-dark-variant.tsx');
    assert.deepEqual(pick(fs, 'token-dark-variant'), [
      '4:dark:bg-surface-raised',
      '4:hover:dark:text-text',
    ]);
    // A fill on Card overrides its variant, so the same line is also a class-variant-override.
    assert.deepEqual(pick(fs, 'class-variant-override'), [
      '4:bg-surface-muted dark:bg-surface-raised',
    ]);
    assert.equal(fs.length, 3);
  });

  void it('component-unknown: named imports the catalog does not export', async () => {
    const fs = await findings('component-unknown.tsx');
    assert.deepEqual(pick(fs, 'component-unknown'), ['1:Buton', '1:FancyCard']);
    assert.match(fs[0]?.fix ?? '', /Button/);
  });

  void it('prop-unknown: through aliases and Compound.Part, HTML and pass-through attributes allowed', async () => {
    const fs = await findings('prop-unknown.tsx');
    assert.deepEqual(pick(fs, 'prop-unknown'), [
      '5:colour="red"',
      '6:bogus="1"',
      '8:tonne="accent"',
    ]);
    const tonne = fs.find((f) => f.snippet.startsWith('tonne'));
    assert.ok(tonne);
    assert.match(tonne.fix, /Did you mean tone/);
  });

  void it('prop-invalid-value: string literals (and both branches of a conditional) outside the values', async () => {
    const fs = await findings('prop-invalid-value.tsx');
    assert.deepEqual(
      fs.filter((f) => f.rule === 'prop-invalid-value').map((f) => f.message.split(' is ')[0]),
      ['size="huge"', 'variant="solidd"', 'variant="loud"'],
    );
    const solidd = fs.find((f) => f.message.startsWith('variant="solidd"'));
    assert.ok(solidd);
    assert.match(solidd.fix, /variant="solid"/);
  });

  void it('prop-deprecated: a deprecated value is advised with its replacement; a removed 1.0 prop is unknown', async () => {
    const fs = await findings('prop-deprecated.tsx');
    assert.deepEqual(
      fs.map((f) => `${f.rule}:${f.severity}:${f.line}`),
      ['prop-unknown:error:4', 'prop-deprecated:advisory:10'],
    );
    assert.deepEqual(pick(fs, 'prop-deprecated'), ['10:variant="subtle"']);
    assert.match(fs[1]?.fix ?? '', /Use variant="soft"/);
  });

  void it('prop-missing-label: warning, labelled through props, text, <Field> and <label>', async () => {
    const fs = await findings('prop-missing-label.tsx');
    assert.deepEqual(pick(fs, 'prop-missing-label'), ['11:<IconButton>', '12:<Switch />']);
    assert.ok(fs.every((f) => f.severity === 'warning'));
  });

  void it('prop-missing-label: a raw button with only an icon, named through aria-label, title or text otherwise', async () => {
    const fs = await findings('prop-missing-label-icon.tsx', { rules: ['prop-missing-label'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.snippet}`),
      ['7:<button type="button" onClick={go}>', '8:<button type="button">', '9:<Button>'],
    );
    assert.match(fs[0]?.message ?? '', /only an icon/);
  });

  void it('motion-literal: arbitrary durations, delays and curves and inline styles; tokens and var() pass', async () => {
    const fs = await findings('motion-literal.tsx', { rules: ['motion-literal'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '5:warning:duration-[300ms]',
        '5:warning:delay-[0.2s]',
        '5:warning:ease-[cubic-bezier(0.4,0,0.2,1)]',
        '5:warning:animate-[spin_1s_linear_infinite]',
        '5:warning:[transition:opacity_200ms]',
        "6:warning:transition: 'opacity 200ms ease-out'",
        '6:warning:animationDuration: 400',
      ],
    );
    assert.equal(fs[0]?.message, '"duration-[300ms]" hard-codes 300ms.');
    assert.match(fs[0]?.fix ?? '', /var\(--cs-duration-base\)/);
  });

  void it('motion-overshoot: curves above 1 or below 0 outside ease-spring-soft', async () => {
    const fs = await findings('motion-overshoot.tsx', { rules: ['motion-overshoot'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.snippet}`),
      [
        '5:ease-[cubic-bezier(0.34,1.56,0.64,1)]',
        "6:transitionTimingFunction: 'cubic-bezier(0.5, -0.4, 0.5, 1.4)'",
        '7:ease-[linear(0,0.6,1.08,1)]',
      ],
    );
    assert.match(fs[0]?.fix ?? '', /ease-spring-soft/);
  });

  void it('a11y-click-on-static: onClick on a plain element without role, tabIndex or a key handler', async () => {
    const fs = await findings('a11y-click-on-static.tsx', { rules: ['a11y-click-on-static'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.snippet}`),
      [
        '4:<div onClick={go}>',
        '5:<span role="button" onClick={go}>',
        '6:<li tabIndex={0} onClick={go}>',
        '14:<div role="button" tabIndex={0} onClick={go}>',
        '15:<a onClick={go}>',
      ],
    );
    assert.match(fs[0]?.message ?? '', /no role and tabIndex/);
    assert.match(fs[1]?.message ?? '', /no tabIndex/);
    assert.match(fs[3]?.message ?? '', /cannot activate it/);
  });

  void it('a11y-tabindex-positive: numbers above 0, on elements and components', async () => {
    const fs = await findings('a11y-tabindex-positive.tsx', { rules: ['a11y-tabindex-positive'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.snippet}`),
      ['6:tabIndex={3}', '7:tabIndex={1}', '8:tabIndex="2"'],
    );
  });

  void it('a11y-img-alt: error for a missing alt; alt="", role=presentation and spread pass', async () => {
    const fs = await findings('a11y-img-alt.tsx', { rules: ['a11y-img-alt'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}`),
      ['4:error'],
    );
  });

  void it('a11y-aria-hidden-focusable: error on controls and focusable elements, not on tabIndex -1 or disabled', async () => {
    const fs = await findings('a11y-aria-hidden-focusable.tsx', {
      rules: ['a11y-aria-hidden-focusable'],
    });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}`),
      ['6:error', '7:error', '8:error', '9:error'],
    );
  });

  void it('compose-outside-parent: error in a complete tree, silent when the parent may be elsewhere', async () => {
    const fs = await findings('compose-outside-parent.tsx');
    assert.deepEqual(
      fs.filter((f) => f.rule === 'compose-outside-parent').map((f) => `${f.line}:${f.severity}`),
      ['10:error', '15:error'],
    );
  });

  void it('layout-hairline-padding: a line against its content, once per class string; rows, outlines, panes and unknown padding pass', async () => {
    const fs = await findings('layout-hairline-padding.tsx', {
      rules: ['layout-hairline-padding'],
    });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [7, 10, 13, 14, 15].map((line) => `${line}:advisory:border-t`),
    );
  });

  void it('typo-heading-balance: headings and title text; figures, codes and monograms pass', async () => {
    const fs = await findings('typo-heading-balance.tsx', { rules: ['typo-heading-balance'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '6:advisory:text-title-sm',
        '7:advisory:text-title',
        '8:advisory:text-title-sm',
        '9:advisory:text-title',
        '10:advisory:text-title',
      ],
    );
  });

  void it('compose-reinvented: raw controls in a file that uses Caustic, with real components to use', async () => {
    const fs = await findings('compose-reinvented.tsx');
    assert.deepEqual(
      fs.map((f) => f.line),
      [6, 7, 8, 10, 11],
    );
    assert.ok(fs.every((f) => f.rule === 'compose-reinvented' && f.severity === 'warning'));
    assert.match(fs[0]?.fix ?? '', /Button .*npx @caustic-ui\/cli show button/);
    assert.match(fs[4]?.fix ?? '', /Tabs/);
    assert.deepEqual(await findings('no-caustic.tsx'), []);
  });

  void it('layout-sibling-margin: flags sibling margins and space-x/y; allows 0, auto, negative bleeds, symmetric divider bands', async () => {
    const fs = await findings('layout-sibling-margin.tsx', { rules: ['layout-sibling-margin'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '7:warning:mt-16',
        '7:warning:mb-8',
        '7:warning:ml-4',
        '7:warning:mr-12',
        '7:warning:ms-8',
        '7:warning:me-8',
        '8:warning:space-x-8',
        '8:warning:space-y-16',
        '9:warning:mt-24',
        '10:warning:mt-24',
        '17:warning:[&>p]:mt-8',
      ],
    );
  });

  void it('layout-card-in-card: error when a Card or WellCard with a face nests inside another; a ghost Card passes', async () => {
    const fs = await findings('layout-card-in-card.tsx', { rules: ['layout-card-in-card'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '4:error:<Card variant="surface">',
        '12:error:<Card variant="surface">',
        '13:error:<WellCard>',
        '18:error:<Card variant="outline">',
        '19:error:<WellCard>',
      ],
    );
    assert.match(fs[0]?.message ?? '', /<Card> is nested inside <Card>/);
    assert.match(fs[2]?.message ?? '', /<WellCard> is nested inside <Card>/);
    assert.match(fs[3]?.message ?? '', /<Card> is nested inside <WellCard>/);
  });

  void it('variant-role-mismatch: warns on a filled container inside a surface, advises on outline; unset, runtime and page containers pass', async () => {
    const fs = await findings('variant-role-mismatch.tsx', { rules: ['variant-role-mismatch'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '6:warning:variant="surface"',
        '7:warning:variant="surface"',
        '8:advisory:variant="outline"',
        '9:advisory:variant="outline"',
        '10:advisory:variant="outline"',
      ],
    );
    // The advice for an outline names the roles of the component: a second button is not sent to "solid".
    assert.match(fs[4]?.message ?? '', /"solid" \(primary-action\), "soft" \(secondary-action\)/);
    assert.match(fs[4]?.fix ?? '', /\(Cancel, Back\) takes "soft"/);
    assert.match(fs[2]?.fix ?? '', /Otherwise leave variant unset/);
    assert.match(fs[0]?.message ?? '', /nested-container rests on "ghost"/);
  });

  void it('variant-drift: warns on the third variant of one component in a band; exclusive branches, nested bands and runtime values pass', async () => {
    const fs = await findings('variant-drift.tsx', { rules: ['variant-drift'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '9:warning:<Button variant="ghost">',
        '14:warning:<Input variant="ghost" aria-label="Note" />',
        // An action counts in its own row: a footer slot, a box and a child of a column are apart (lines 57-76).
        '77:warning:<Button>',
        '84:warning:<Button>',
        '90:warning:<Input variant="ghost" aria-label="Fields keep one role over all rows" />',
      ],
    );
    assert.match(fs[2]?.message ?? '', /in the same footer of <Dialog>/);
    assert.match(fs[0]?.message ?? '', /"solid", "soft", "ghost" in the same <footer>/);
  });

  void it('nested-outline: warns on two lines one level apart; a fill between them, another layer and runtime values pass', async () => {
    const fs = await findings('nested-outline.tsx', { rules: ['nested-outline'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}`),
      ['4:warning', '11:warning', '16:warning', '21:warning'],
    );
    assert.match(fs[0]?.message ?? '', /<Table> draws a line directly inside <Card>/);
  });

  void it('enclosure-depth: error from the third enclosure; ghost by nesting, content, one-sided boxes and a new layer pass', async () => {
    const fs = await findings('enclosure-depth.tsx', { rules: ['enclosure-depth'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}`),
      ['19:error', '24:error', '30:error'],
    );
    assert.match(fs[1]?.message ?? '', /inside <WellCardPanel> inside <WellCard>/);
  });

  void it('layout-section-gap: warns on stacked sections with no container gap', async () => {
    const fs = await findings('layout-section-gap.tsx', { rules: ['layout-section-gap'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      ['4:warning:<div className="grid">', '25:warning:<div>'],
    );
    assert.match(fs[0]?.message ?? '', /stacks 2 section parts/);
  });

  void it('typo-semibold-banned: flags heavy weights, and the emphasis weight outside body text', async () => {
    const fs = await findings('typo-semibold-banned.tsx', { rules: ['typo-semibold-banned'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '6:warning:font-semibold',
        '7:warning:hover:font-semibold',
        '13:warning:font-emphasis',
        '14:warning:font-emphasis',
        '15:warning:font-emphasis',
      ],
    );
  });

  void it('typo-raw-measure: flags raw max-w-[Nch] arbitrary measures', async () => {
    const fs = await findings('typo-raw-measure.tsx', { rules: ['typo-raw-measure'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      ['6:warning:max-w-[45ch]', '7:warning:max-w-[65ch]', '8:warning:max-w-[72.5ch]'],
    );
    assert.match(fs[0]?.fix ?? '', /max-w-measure-narrow/);
  });

  void it('geometry-depth-double: error when shadow-edge coexists with shadow-sm/md/lg in the same unprefixed state', async () => {
    const fs = await findings('geometry-depth-double.tsx', { rules: ['geometry-depth-double'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '6:error:shadow-edge shadow-md',
        '7:error:shadow-edge-strong shadow-lg',
        '8:error:shadow-edge shadow-sm',
      ],
    );
  });

  void it('compose-multi-primary: warns on 2+ non-danger solid Buttons in the same band; handles conditionals, mutually exclusive siblings, and nested scopes', async () => {
    const fs = await findings('compose-multi-primary.tsx', { rules: ['compose-multi-primary'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '9:warning:<Button>',
        '15:warning:<Button variant="solid" tone="info">',
        '20:warning:<Button variant="solid">',
        '24:warning:<Button>',
        '30:warning:<Button>',
        // Sibling conditionals on one value with different literals render one branch at a time (#150): lines 66-72
        // pass. The same literal twice and two different values still compete.
        '76:warning:<Button>',
        '80:warning:<Button>',
        // Branches that can never render together pass (lines 89-108): `===` with `!==` on the same literal,
        // `ready` with `!ready`, ternaries that return null on either side, and `a && x === 'a'` with `x === 'b'`.
        // Still competing: the same condition twice, `!== 'a'` with `!== 'b'`, `!== 'a'` with `=== 'b'`,
        // `a, b, a` (two can render) and conditions that call a function.
        '111:warning:<Button>',
        '115:warning:<Button>',
        '119:warning:<Button>',
        '124:warning:<Button>',
        '128:warning:<Button>',
        // `a || b` excludes a sibling only when both sides do: `source || previewing` with `confirm` passes (line 139),
        // and so does its negation; `a || b` with `b`, and a choice with a part that is not understood, still compete.
        '147:warning:<Button>',
        '151:warning:<Button>',
        // A list whose items are solid either way still competes; one that picks passes (the line before it).
        '161:warning:<Button key={i.id}>',
      ],
    );
    assert.match(fs.find((f) => f.line === 124)?.message ?? '', /actions \(2\)/);
  });

  void it('multi-primary-competition: advisory on 2+ simultaneous solid CTAs in one render scope; overlays, exclusive branches and lower rungs pass; destructive solid still competes', async () => {
    const fs = await findings('multi-primary-competition.tsx', {
      rules: ['multi-primary-competition'],
    });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '9:advisory:<IconButton variant="solid" aria-label="Add">',
        '13:advisory:<Button>',
        '15:advisory:<Button tone="danger">',
        // `Steps` passes: `step === 'a'` and `step !== 'a'` never render together. `NotExclusive` can show both.
        '46:advisory:<Button>',
        // A list that picks which item is solid passes (`PicksOne`); one solid button in every row competes.
        '67:advisory:<Button>',
      ],
    );
  });

  void it('space-role-misuse: warns on an inset role in a gap and a gap role in a padding; one-side paddings and roles of the right kind pass', async () => {
    const fs = await findings('space-role-misuse.tsx', { rules: ['space-role-misuse'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '5:warning:gap-dialog',
        '6:warning:gap-x-card',
        '6:warning:p-cards',
        '7:warning:px-fields',
        '7:warning:py-blocks',
        '8:warning:md:gap-popover',
      ],
    );
    assert.match(fs[0]?.message ?? '', /inset role dialog in a gap/);
    assert.match(fs[2]?.message ?? '', /gap role cards in a padding/);
  });

  void it('space-raw-step: advisory on raw gap and padding steps; candidates are roles of the fitting kind with the same default, offered as candidates only', async () => {
    const fs = await findings('space-raw-step.tsx', { rules: ['space-raw-step'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      [
        '5:advisory:gap-24',
        '5:advisory:p-16',
        '6:advisory:gap-x-12',
        '6:advisory:px-24',
        '7:advisory:pt-48',
        '7:advisory:md:gap-8',
        '11:advisory:px-16',
        '11:advisory:py-8',
        '12:advisory:pt-8',
        '12:advisory:pb-12',
        '12:advisory:ps-16',
        '12:advisory:pe-16',
        '12:advisory:pl-16',
      ],
    );
    // Candidates come from the role table: every role of the fitting kind whose default equals the step, and no other.
    // A two-axis role is a candidate by the size of the axis (px, ps, pe or py, pt, pb), never for p-, pl- or pr-.
    for (const f of fs) {
      const px = Number(/-(\d+)$/.exec(f.snippet)?.[1]);
      const prefix = prefixOf(f.snippet);
      const kind = prefix.startsWith('gap') ? 'gap' : /^p[xy]?$/.test(prefix) ? 'inset' : undefined;
      const expected = SPACE_ROLES.filter((role) => {
        const scale = SPACE_ROLE_SCALE[role];
        const size =
          scale.y === undefined || ['px', 'ps', 'pe'].includes(prefix)
            ? scale.default
            : ['py', 'pt', 'pb'].includes(prefix)
              ? scale.y.default
              : undefined;
        // anchor-popup places a floating box, so it is no answer for a gap or a padding of the same size.
        return (
          role !== 'anchor-popup' &&
          size === px &&
          (kind === undefined || scale.kind !== (kind === 'gap' ? 'inset' : 'gap'))
        );
      }).map((role) => `${prefix}-${role}`);
      assert.deepEqual(candidates(f), expected, f.snippet);
      if (expected.length > 0) assert.match(f.fix, /the same size is not a reason to pick it/);
    }
    assert.ok(candidates(fs[0]).length > 0, 'gap-24 has candidates');
    assert.ok(!candidates(fs[1]).includes('p-cell'), 'p-16 is not the 8/16 cell inset');
    assert.ok(candidates(fs[6]).includes('px-cell'), 'px-16 can be a cell');
    assert.ok(candidates(fs[7]).includes('py-cell'), 'py-8 can be a cell');
    assert.ok(candidates(fs[7]).includes('py-code-body'), 'py-8 can be a code body');
    assert.ok(candidates(fs[8]).includes('pt-cell'), 'pt-8 can be a cell');
    assert.ok(candidates(fs[9]).includes('pb-bar'), 'pb-12 can be a bar');
    assert.ok(candidates(fs[10]).includes('ps-cell'), 'ps-16 can be a cell');
    assert.ok(!candidates(fs[12]).includes('pl-cell'), 'pl-cell does not exist');
    const none = await findings('no-caustic.tsx', {
      rules: ['space-raw-step', 'space-role-misuse'],
    });
    assert.deepEqual(none, []);
  });

  void it('space-surface-inset: warns when the padding is not the stated inset in every density; p-surface, a role of the same sizes and parts that pad themselves pass', async () => {
    const fs = await findings('space-surface-inset.tsx', { rules: ['space-surface-inset'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
      ['9:warning:surface-inset-24 p-24', '10:warning:surface-inset-24 p-card-sm'],
    );
    // The raw step has the right size by default and stays behind only in compact density.
    assert.match(fs[0]?.message ?? '', /\(compact inset 16px, padding 24px\)/);
    assert.match(fs[1]?.message ?? '', /default inset 24px, padding 16px/);
  });

  void it('geometry-boundary-double: advisory on a surface or wash fill with a 4-side border in the same state', async () => {
    const fs = await findings('geometry-boundary-double.tsx', {
      rules: ['geometry-boundary-double'],
    });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}`),
      ['6:advisory', '7:advisory', '8:advisory', '14:advisory'],
    );
  });

  void it('fold-threshold: advises on a fold around short written-out content; data, long text and unknown parts pass', async () => {
    const fs = await findings('fold-threshold.tsx', { rules: ['fold-threshold'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}`),
      ['16:advisory', '17:advisory', '24:advisory', '30:advisory'],
    );
    assert.match(fs[1]?.message ?? '', /folds 3 items/);
    assert.match(fs[3]?.message ?? '', /folds 2 sections/);
  });

  void it('signal-budget: advises on the third signal of one group; actions, exclusive states, grids, lists and an overflow cluster pass', async () => {
    const fs = await findings('signal-budget.tsx', { rules: ['signal-budget'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}`),
      ['9:advisory', '15:advisory'],
    );
  });

  void it('type-role-count: warns on the fifth text role of a region; nested regions, exclusive sides, code and runtime classes pass', async () => {
    const fs = await findings('type-role-count.tsx', { rules: ['type-role-count'] });
    assert.deepEqual(
      fs.map((f) => `${f.line}:${f.severity}`),
      ['11:warning'],
    );
    assert.match(fs[0]?.message ?? '', /<section> shows 5 text roles/);
  });

  void it('rules about an element and the one around it: each reports its fault and passes the intended case beside it', async () => {
    const cases: Readonly<Record<string, readonly string[]>> = {
      'raised-active-row': ['7:warning', '8:warning', '9:warning'],
      'hairline-asymmetry': ['24:warning', '28:warning'],
      'layout-tier-jump': ['42:warning'],
      'control-size-mixed': ['70:warning'],
      'typo-multiline-centered': ['82:advisory'],
      'typo-mono-prose': ['94:advisory', '95:advisory'],
      'geometry-nested-radius': ['106:warning'],
      'layout-nested-scroll': ['118:warning', '119:warning'],
    };
    const fs = await findings('layout-around.tsx', { rules: Object.keys(cases) });
    const got = Object.fromEntries(
      Object.keys(cases).map((rule) => [
        rule,
        fs.filter((f) => f.rule === rule).map((f) => `${f.line}:${f.severity}`),
      ]),
    );
    assert.deepEqual(got, cases);
  });

  void it('every rule has a case in this file (G-3)', () => {
    const own = readFileSync(fileURLToPath(import.meta.url), 'utf8');
    // A rule may wait for a case only with a reason. Remove the entry when the case lands.
    const waiting: Readonly<Record<string, string>> = {};
    const missing = rules
      .map((r) => r.id)
      .filter((id) => !own.includes(`'${id}'`) && !(id in waiting));
    assert.deepEqual(
      missing,
      [],
      `rules without a failing and passing case here: ${missing.join(', ')}`,
    );
  });

  void it('suppression needs a reason and the matching rule', async () => {
    const r = await run([join(fixtures, 'suppression.tsx')], { cwd: fixtures }, catalog);
    assert.deepEqual(
      r.findings.map((f) => `${f.line}:${f.snippet}`),
      ['9:w-[391px]', '11:w-[392px]'],
    );
    assert.match(r.findings[0]?.message ?? '', /no reason/);
    assert.equal(r.summary.suppressed, 1);
  });

  void it('--rules runs a subset; an unknown rule is an input error', async () => {
    const fs = await findings('token-literal.tsx', { rules: ['token-dark-variant'] });
    assert.equal(fs.length, 0);
    await assert.rejects(
      run([join(fixtures, 'clean.tsx')], { cwd: fixtures, rules: ['nope'] }, catalog),
      /unknown rule nope/,
    );
  });

  void it('.caustic/config.json ignoreRules and ignoreFiles', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-check-'));
    try {
      mkdirSync(join(dir, '.caustic'));
      mkdirSync(join(dir, 'src/legacy'), { recursive: true });
      writeFileSync(
        join(dir, 'src/a.tsx'),
        `export const A = () => <div className="dark:bg-surface-muted w-[37px]" />;\n`,
      );
      writeFileSync(
        join(dir, 'src/legacy/b.tsx'),
        `export const B = () => <div className="w-[37px]" />;\n`,
      );
      writeFileSync(
        join(dir, '.caustic/config.json'),
        JSON.stringify({ ignoreRules: ['token-dark-variant'], ignoreFiles: ['src/legacy/**'] }),
      );
      const r = await run(['src'], { cwd: dir }, catalog);
      assert.deepEqual(
        r.findings.map((f) => `${f.file}:${f.rule}`),
        ['src/a.tsx:token-literal'],
      );
      writeFileSync(join(dir, '.caustic/config.json'), '{ nope');
      await assert.rejects(run(['src'], { cwd: dir }, catalog), /not valid JSON/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('every rule has its section in packages/catalog/skills/caustic/reference/check.md', () => {
    const doc = readFileSync(
      join(here, '../../../catalog/skills/caustic/reference/check.md'),
      'utf8',
    );
    const marked: string[] = [...doc.matchAll(/<!-- rule:([a-z0-9-]+) -->/g)].map(
      (m) => m[1] ?? '',
    );
    assert.deepEqual(marked.toSorted(), rules.map((r) => r.id).toSorted());
    for (const r of rules) assert.ok(doc.includes(`<a id="${r.id}"></a>`), r.id);
  });

  void it('globs', () => {
    assert.ok(globToRegExp('src/legacy/**').test('src/legacy/x/y.tsx'));
    assert.ok(globToRegExp('*.stories.tsx').test('src/a/b.stories.tsx'));
    assert.ok(!globToRegExp('src/*.tsx').test('src/a/b.tsx'));
  });

  void it('exit codes and output streams', async () => {
    const cli = join(here, 'cli.ts');
    const exec = (...args: string[]) =>
      spawnSync(process.execPath, ['--import', 'tsx', cli, ...args], {
        cwd: fixtures,
        encoding: 'utf8',
      });
    const bad = exec('token-literal.tsx');
    assert.equal(bad.status, 1);
    assert.equal(bad.stdout, '');
    assert.match(bad.stderr, /^token-literal\.tsx\n {2}line 5: \[token-literal\] bg-\[#ff0000\]\n/);
    assert.match(bad.stderr, /→ /);
    assert.match(bad.stderr, /\d+ errors, \d+ warnings in 1 file\n$/);
    const warnOnly = exec('compose-reinvented.tsx');
    assert.equal(warnOnly.status, 0);
    const json = exec('--json', 'token-dark-variant.tsx');
    const parsed = JSON.parse(json.stdout);
    assert.deepEqual(Object.keys(parsed.findings[0]).toSorted(), [
      'column',
      'docs',
      'file',
      'fix',
      'line',
      'message',
      'rule',
      'severity',
      'snippet',
    ]);
    assert.equal(parsed.summary.errors, 2);
    const gh = exec('--github', 'token-dark-variant.tsx');
    assert.match(
      gh.stdout,
      /^::error file=token-dark-variant\.tsx,line=4,col=\d+::\[token-dark-variant\] /m,
    );
    assert.equal(exec('missing.tsx').status, 2);
    const list = exec('--list-rules', '--json');
    assert.equal(list.status, 0);
    assert.equal(JSON.parse(list.stdout).rules.length, rules.length);
  });

  void it('check() returns the exit code', async (t) => {
    // Silence the findings; the mock is restored when the test ends.
    t.mock.method(process.stderr, 'write', () => true);
    assert.equal(await check([join(fixtures, 'clean.tsx')], { cwd: fixtures }, catalog), 0);
    assert.equal(await check([join(fixtures, 'token-literal.tsx')], { cwd: fixtures }, catalog), 1);
    assert.equal(await check([], { cwd: fixtures }, catalog), 2);
  });

  void it('catches AST indirect const/map/style bypasses and self-closing / .map() multi-primary', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-ast-bypass-'));
    try {
      const file = join(dir, 'Bypass.tsx');
      writeFileSync(
        file,
        [
          "import { Button, SectionHeader } from '@caustic-ui/react';",
          "const indirectCls = 'bg-blue-500 mt-16 font-semibold';",
          "const TONE_MAP: Record<string, string> = { info: 'gap-6 text-stat' };",
          "const badStyle = { color: '#ff0000', padding: 13 };",
          'export function Bypass({ items }: { items: string[] }) {',
          '  return (',
          '    <div>',
          '      <div className={indirectCls} style={badStyle} />',
          "      <div className={TONE_MAP['info']} />",
          '      <SectionHeader title="Queue" action={<><Button>One</Button><Button>Two</Button></>} />',
          '      <section>{items.map((x) => <Button key={x}>{x}</Button>)}</section>',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
      );
      const r = await run([file], { cwd: dir, advisory: true }, catalog);
      const rulesFound = new Set(r.findings.map((f) => f.rule));
      for (const expected of [
        'token-unknown-class',
        'layout-sibling-margin',
        'typo-semibold-banned',
        'token-literal',
        'layout-polar-ladder',
        'typo-stat-tabular',
        'compose-multi-primary',
      ] as const) {
        assert.ok(rulesFound.has(expected), `missing ${expected} in ${[...rulesFound].join(',')}`);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('catches ported gateway language rules, Card Soup, decorative Button tone, NavList mixed leading, raw img, CSS grids, and version mismatch', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-gov-'));
    try {
      mkdirSync(join(dir, 'node_modules/@caustic-ui/react'), { recursive: true });
      writeFileSync(
        join(dir, 'node_modules/@caustic-ui/react/package.json'),
        JSON.stringify({ name: '@caustic-ui/react', version: '99.0.0' }),
      );
      writeFileSync(
        join(dir, 'styles.css'),
        '.lk-grid-5 { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); }\n@media (min-width: 768px) { .x { color: #123456; } }\n',
      );
      const file = join(dir, 'Screen.tsx');
      writeFileSync(
        file,
        [
          "import { Button, Card, CardBody, NavList, NavListGroup, NavListItem } from '@caustic-ui/react';",
          'export function Screen() {',
          '  return (',
          '    <div className="gap-24 p-12 disabled:opacity-50">',
          '      <div className="border-t">Hairline</div>',
          '      <h2 className="text-title">Heading</h2>',
          '      <span className="uppercase">Kicker</span>',
          '      <ul className="rounded-full box-content [&_[data-slot=label]]:text-text"><li>a</li></ul>',
          '      <NavList aria-label="Main">',
          '        <NavListGroup>',
          '          <NavListItem status="review">One</NavListItem>',
          '          <NavListItem>Two</NavListItem>',
          '        </NavListGroup>',
          '      </NavList>',
          '      <Button tone="info">Save</Button>',
          '      <Card><CardBody><img src="/a.png" alt="a" /></CardBody></Card>',
          '      <Card><CardBody>2</CardBody></Card>',
          '      <Card><CardBody>3</CardBody></Card>',
          '      <Card><CardBody>4</CardBody></Card>',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
      );
      const r = await run([dir], { cwd: dir, advisory: true }, catalog);
      const rulesFound = new Set(r.findings.map((f) => f.rule));
      for (const expected of [
        'cli-version-mismatch',
        'css-custom-layout',
        'layout-proximity',
        'layout-hairline-padding',
        'color-disabled-opacity',
        'typo-heading-balance',
        'typo-kicker-tracking',
        'geometry-container-full-radius',
        'geometry-slot-override',
        'navlist-mixed-leading',
        'compose-decorative-button-tone',
        'media-unconstrained-img',
        'layout-card-soup',
      ] as const) {
        assert.ok(rulesFound.has(expected), `missing ${expected} in ${[...rulesFound].join(',')}`);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
  void it('ignoreFiles suppresses matching files even when passed via a symlinked directory', async () => {
    const root = mkdtempSync(join(tmpdir(), 'caustic-sym-'));
    const realDir = join(root, 'real');
    const linkDir = join(root, 'link');
    try {
      mkdirSync(join(realDir, 'src'), { recursive: true });
      mkdirSync(join(realDir, '.caustic'), { recursive: true });
      symlinkSync(realDir, linkDir);
      writeFileSync(
        join(realDir, '.caustic/config.json'),
        JSON.stringify({ ignoreFiles: ['src/Ignored.tsx'] }),
      );
      writeFileSync(
        join(realDir, 'src/Ignored.tsx'),
        'export const Ignored = () => <div className="bg-[#ff0000]">bad</div>;\n',
      );
      const r = await run(
        [join(linkDir, 'src/Ignored.tsx')],
        { cwd: realDir, rules: ['token-literal'] },
        catalog,
      );
      assert.equal(r.summary.files, 0);
      assert.equal(r.findings.length, 0);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  void it('every runtime export of @caustic-ui/react is in the catalog or NON_COMPONENT_EXPORTS', async () => {
    const reactEntry = pathToFileURL(join(here, '../../../react/src/index.ts')).href;
    const reactPkg: Record<string, unknown> = await import(reactEntry);
    const catalogExports = new Set<string>();
    for (const comp of Object.values(catalog.components)) {
      catalogExports.add(comp.name);
      for (const exp of comp.exports ?? []) catalogExports.add(exp);
    }
    const uncovered = Object.keys(reactPkg).filter(
      (name) => !catalogExports.has(name) && !NON_COMPONENT_EXPORTS.has(name),
    );
    assert.deepEqual(uncovered, []);
    const staleAllowlist = [...NON_COMPONENT_EXPORTS].filter(
      (name) => !(name in reactPkg) || catalogExports.has(name),
    );
    assert.deepEqual(staleAllowlist, []);
  });

  void it('skips caustic.json copied dir unless a file inside it is explicitly targeted', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-copydir-'));
    try {
      mkdirSync(join(dir, 'src/caustic/components/button'), { recursive: true });
      writeFileSync(
        join(dir, 'caustic.json'),
        JSON.stringify({
          formatVersion: 1,
          registry: 'https://caustic-ui.github.io/caustic/registry',
          dir: 'src/caustic',
          alias: '@/caustic',
          css: 'src/index.css',
          installed: {},
        }),
      );
      writeFileSync(
        join(dir, 'src/caustic/components/button/button.tsx'),
        'export const Copied = () => <div className="bg-[#ff0000]">bad</div>;\n',
      );
      writeFileSync(
        join(dir, 'src/App.tsx'),
        'export const App = () => <div className="bg-surface text-text">ok</div>;\n',
      );
      const scannedDir = await run(['src'], { cwd: dir, rules: ['token-literal'] }, catalog);
      assert.equal(scannedDir.summary.files, 1);
      assert.equal(scannedDir.findings.length, 0);

      const scannedFile = await run(
        ['src/caustic/components/button/button.tsx'],
        { cwd: dir, rules: ['token-literal'] },
        catalog,
      );
      assert.equal(scannedFile.summary.files, 1);
      assert.equal(scannedFile.findings.length, 1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('handles CSS false positives, mask-image, Allman :root, floating Dialog scopes, img height, and banned weights', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-wave31-'));
    try {
      writeFileSync(
        join(dir, 'caustic-copy.css'),
        '/* Caustic foundation 2.0.0 — tokens. Generated; edit packages/tokens/src/tokens.mjs, then run pnpm tokens. */\n.a { color: #ff0000; }\n',
      );
      writeFileSync(
        join(dir, 'app.css'),
        [
          ':root',
          '{',
          '  --custom: #abcdef;',
          '}',
          '#dead { mask-image: url(#clip0); }',
          '.fade { -webkit-mask: linear-gradient(#000, transparent); mask-image: linear-gradient(rgb(0 0 0 / 0.5), #000 24px); }',
          '.scrim { background: linear-gradient(#000, transparent); }',
          '.split { grid-template-columns: minmax(0, 1fr) 240px; }',
          '.auto { grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); }',
        ].join('\n'),
      );
      writeFileSync(
        join(dir, 'Screen.tsx'),
        [
          "import { Button, Dialog } from '@caustic-ui/react';",
          'export function Screen() {',
          '  return (',
          '    <section>',
          '      <Button>Primary</Button>',
          '      <Dialog open trigger={<Button variant="outline">Open</Button>}>',
          '        <Button>Confirm inside Dialog</Button>',
          '      </Dialog>',
          '      <div className="[mask-image:linear-gradient(black,transparent)]" style={{ maskImage: "linear-gradient(to bottom, black, transparent)" }} />',
          '      <img src="/a.png" width={120} height={40} alt="a" />',
          '      <span className="font-bold">Bold</span>',
          '    </section>',
          '  );',
          '}',
        ].join('\n'),
      );
      const r = await run(
        [dir],
        {
          cwd: dir,
          rules: [
            'css-custom-layout',
            'token-literal',
            'compose-multi-primary',
            'media-unconstrained-img',
            'typo-semibold-banned',
          ],
        },
        catalog,
      );
      assert.deepEqual(
        r.findings.map((f) => `${f.file}:${f.rule}:${f.snippet}`),
        [
          // The colours of a mask are opacity (.fade); the same gradient as a background is a colour (.scrim).
          'app.css:token-literal:#000',
          'Screen.tsx:typo-semibold-banned:font-bold',
        ],
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('loadTheme resolves tailwindcss fallback and evicts rejected cache entries', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-theme-fallback-'));
    const stylesPath = join(dir, 'styles.css');
    try {
      await assert.rejects(() => loadTheme(stylesPath));
      writeFileSync(stylesPath, '@import "tailwindcss";\n@theme { --color-brand: #112233; }\n');
      const theme = await loadTheme(stylesPath);
      assert.equal(theme.verdict('bg-brand'), null);
      assert.ok(theme.verdict('bg-nope'));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('handles single-line multi-decl CSS, nested :root, descendant [data-theme], grid !important/named-lines/repeat, var(--cs-), and multiline selectors', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-css-fixes-'));
    try {
      writeFileSync(
        join(dir, 'app.css'),
        [
          '@layer base {',
          '  :root {',
          '    --token-a: #111111;',
          '  }',
          '  .card { color: #222222; }',
          '}',
          '[data-theme="dark"] { --token-b: #333333; }',
          '[data-theme="dark"] .card { color: #444444; }',
          '.inline-multi { margin: 0; color: #555555; }',
          '.mixed-var { border-color: color-mix(in srgb, var(--cs-color-accent), #666666); }',
          '.ok-var { color: var(--cs-color-text); }',
          'a:hover #cafe,',
          '.link { color: inherit; }',
          '.multi-line-val {',
          '  background:',
          '    linear-gradient(#777777, #888888);',
          '}',
          '.ok-grid-important { grid-template-columns: 1fr 1fr !important; }',
          '.ok-grid-named { grid-template-columns: [side-a] 240px [side-b main-a] 1fr [main-b]; }',
          '.bad-grid-repeat { grid-template-columns: 240px repeat(3, 1fr); }',
        ].join('\n'),
      );
      const r = await run(
        [dir],
        { cwd: dir, rules: ['token-literal', 'css-custom-layout'] },
        catalog,
      );
      assert.deepEqual(
        r.findings.map((f) => `${f.rule}:${f.snippet}`),
        [
          'token-literal:#222222',
          'token-literal:#444444',
          'token-literal:#555555',
          'token-literal:#666666',
          'token-literal:#777777',
          'css-custom-layout:grid-template-columns: 240px repeat(3, 1fr)',
        ],
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('covers class modifiers, leading !, floating/map/if-else/SectionHeader primary scopes, tv(), img auto, namespace JSX, disabled={false}, html tags, and copiedDir globs', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-check-fixes-'));
    try {
      mkdirSync(join(dir, 'src/caustic/components/button'), { recursive: true });
      mkdirSync(join(dir, 'src/generated'), { recursive: true });
      writeFileSync(
        join(dir, 'caustic.json'),
        JSON.stringify({
          formatVersion: 1,
          registry: 'https://caustic-ui.github.io/caustic/registry',
          dir: 'src/caustic/',
          alias: '@/caustic/',
          css: 'src/index.css',
          installed: {},
        }),
      );
      writeFileSync(
        join(dir, 'src/caustic/components/button/button.tsx'),
        'export const CopiedBtn = () => <div className="bg-[#123456]">bad</div>;\n',
      );
      writeFileSync(
        join(dir, 'src/generated/Gen.tsx'),
        'export const Gen = () => <div className="bg-[#123456]">ignored</div>;\n',
      );
      writeFileSync(join(dir, '.caustic/config.json').replace('.caustic/config.json', 'noop'), '');
      mkdirSync(join(dir, '.caustic'), { recursive: true });
      writeFileSync(
        join(dir, '.caustic/config.json'),
        JSON.stringify({ ignoreFiles: ['src/generated/'] }),
      );
      writeFileSync(
        join(dir, 'src/Screen.tsx'),
        [
          "import * as C from '@caustic-ui/react';",
          "import { Badge, Button, Card, Dialog, Input, SectionHeader, Tooltip } from '@caustic-ui/react';",
          "import { tv } from 'tailwind-variants';",
          "const cardTv = tv({ base: 'bg-[#112233]', slots: { label: 'font-bold' }, variants: { s: { sm: 'dark:bg-surface' } }, compoundVariants: [{ className: 'text-[15px]' }] });",
          'export function Screen({ items, cond }: { items: string[]; cond: boolean }) {',
          '  return (',
          '    <div>',
          '      <div className="bg-[#ff0000]/50 text-[14px]/6 !dark:bg-surface !hover:bg-[#abcdef]" />',
          '      <Dialog open trigger={<Button>Open</Button>} />',
          '      <section><Tooltip content="tip"><Button>One</Button></Tooltip><Button>Two</Button></section>',
          '      <section>{items.map((x) => { if (cond) { return <Button key={x}>MapBtn</Button>; } else { return null; } })}</section>',
          '      <SectionHeader title="T" action={<><Button>A</Button><Button>B</Button></>}>Body</SectionHeader>',
          '      <img src="/a.png" alt="a" className="h-auto aspect-auto max-h-none size-auto" />',
          '      <C.NonExistent />',
          '      <C.Card><C.Card.Header /></C.Card>',
          '      <button disabled={false} aria-hidden="true">Bad</button>',
          '      <Card href="/bad" />',
          '      <Badge disabled>Bad</Badge>',
          '      <Input aria-label="Search" placeholder="Find" type="email" />',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
      );

      assert.equal(globToRegExp('src/generated/').test('src/generated/Gen.tsx'), true);

      const r = await run(
        ['src'],
        {
          cwd: dir,
          rules: [
            'token-literal',
            'token-dark-variant',
            'typo-semibold-banned',
            'compose-multi-primary',
            'media-unconstrained-img',
            'component-unknown',
            'a11y-aria-hidden-focusable',
            'prop-unknown',
          ],
        },
        catalog,
      );
      const summary = r.findings.map((f) => `${f.rule}:${f.snippet}`);
      assert.ok(summary.includes('token-literal:bg-[#ff0000]/50'), summary.join('\n'));
      assert.ok(summary.includes('token-literal:text-[14px]/6'), summary.join('\n'));
      assert.ok(summary.includes('token-dark-variant:!dark:bg-surface'), summary.join('\n'));
      assert.ok(summary.includes('token-literal:!hover:bg-[#abcdef]'), summary.join('\n'));
      assert.ok(summary.includes('token-literal:bg-[#112233]'), summary.join('\n'));
      assert.ok(summary.includes('typo-semibold-banned:font-bold'), summary.join('\n'));
      assert.ok(summary.includes('token-dark-variant:dark:bg-surface'), summary.join('\n'));
      assert.ok(summary.includes('token-literal:text-[15px]'), summary.join('\n'));
      assert.ok(
        summary.includes(
          'media-unconstrained-img:<img src="/a.png" alt="a" className="h-auto aspect-auto max-h-none size-auto" />',
        ),
        summary.join('\n'),
      );
      assert.ok(summary.includes('component-unknown:C.NonExistent'), summary.join('\n'));
      assert.ok(!summary.some((s) => s.includes('C.Card.Header')), summary.join('\n'));
      assert.ok(
        summary.includes('a11y-aria-hidden-focusable:<button disabled={false} aria-hidden="true">'),
        summary.join('\n'),
      );
      assert.ok(summary.includes('prop-unknown:href="/bad"'), summary.join('\n'));
      assert.ok(summary.includes('prop-unknown:disabled'), summary.join('\n'));
      assert.ok(
        !summary.some((s) => s.includes('placeholder="Find"') || s.includes('type="email"')),
        summary.join('\n'),
      );
      assert.equal(summary.filter((s) => s.startsWith('compose-multi-primary:')).length, 3);

      // Explicitly passing a directory inside copiedDir checks its files
      const explicitDirRun = await run(
        ['src/caustic/components/button'],
        { cwd: dir, rules: ['token-literal'] },
        catalog,
      );
      assert.equal(explicitDirRun.summary.files, 1);
      assert.equal(explicitDirRun.findings.length, 1);

      // copiedRootDir rejects dir: '.' or '../'
      writeFileSync(
        join(dir, 'caustic.json'),
        JSON.stringify({
          formatVersion: 1,
          registry: 'https://caustic-ui.github.io/caustic/registry',
          dir: '..',
          alias: '',
          css: 'src/index.css',
          installed: {},
        }),
      );
      const parentDirRun = await run(['src'], { cwd: dir, rules: ['token-literal'] }, catalog);
      assert.ok(parentDirRun.summary.files >= 2);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('typo-placeholder-token: flags non-placeholder placeholder:text-* and passes text-placeholder / text-disabled', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-placeholder-'));
    try {
      const file = join(dir, 'Input.tsx');
      writeFileSync(
        file,
        [
          'export function Inputs() {',
          '  return (',
          '    <div>',
          '      <input className="placeholder:text-gray-400" />',
          '      <input className="placeholder:text-text-secondary" />',
          '      <input className="placeholder:text-text-placeholder disabled:placeholder:text-text-disabled placeholder:text-small" />',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
      );
      const r = await run([file], { cwd: dir, rules: ['typo-placeholder-token'] }, catalog);
      assert.deepEqual(
        r.findings.map((f) => `${f.line}:${f.severity}:${f.snippet}`),
        ['4:warning:placeholder:text-gray-400', '5:warning:placeholder:text-text-secondary'],
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('suggests neutral semantic tokens instead of bg-linear-0 for slate/gray/zinc/neutral/stone/black', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-neutral-suggest-'));
    try {
      const file = join(dir, 'Neutral.tsx');
      writeFileSync(
        file,
        [
          'export function Neutral() {',
          '  return (',
          '    <div className="bg-slate-500 text-slate-500 border-slate-300 ring-gray-400 divide-zinc-200" />',
          '  );',
          '}',
        ].join('\n'),
      );
      const r = await run([file], { cwd: dir, rules: ['token-unknown-class'] }, catalog);
      const bySnippet = new Map(r.findings.map((f) => [f.snippet, f.fix]));
      assert.match(bySnippet.get('bg-slate-500') ?? '', /bg-bg, bg-surface, bg-bg-sunken/);
      assert.doesNotMatch(bySnippet.get('bg-slate-500') ?? '', /bg-linear-0/);
      assert.match(
        bySnippet.get('text-slate-500') ?? '',
        /text-text, text-text-secondary, text-text-tertiary/,
      );
      assert.match(
        bySnippet.get('border-slate-300') ?? '',
        /border-border, border-border-subtle, border-border-strong/,
      );
      assert.match(bySnippet.get('ring-gray-400') ?? '', /ring-border|border-border/);
      assert.match(bySnippet.get('divide-zinc-200') ?? '', /divide-border|border-border/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('supports MAP.key, as const, satisfies, style spreads, conditional disabled opacity, and 1-hop local barrels', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-ast-h17-'));
    try {
      mkdirSync(join(dir, 'src/components/ui'), { recursive: true });
      writeFileSync(
        join(dir, 'caustic.json'),
        JSON.stringify({
          formatVersion: 1,
          registry: 'https://caustic-ui.github.io/caustic/registry',
          dir: 'src/components/ui',
          alias: '@/components/ui',
          css: 'src/index.css',
          installed: {},
        }),
      );
      writeFileSync(
        join(dir, 'src/components/ui/index.ts'),
        "export { Card, CardBody } from '@caustic-ui/react';\n",
      );
      writeFileSync(
        join(dir, 'src/local-barrel.ts'),
        "export { Button } from '@caustic-ui/react';\n",
      );
      writeFileSync(
        join(dir, 'src/Screen.tsx'),
        [
          "import { Card, CardBody } from '@/components/ui';",
          "import { Button } from './local-barrel';",
          "import { missing } from './does-not-exist';",
          "const CLS = 'bg-blue-500' as const;",
          "const MAP = { bad: 'bg-red-500 mt-16', ok: 'bg-surface' } as const;",
          "const baseStyle = { color: '#ff0000' } satisfies Record<string, string>;",
          'const imgStyle = { height: 120 } as const;',
          'export function Screen({ disabled }: { disabled?: boolean }) {',
          '  return (',
          '    <Card>',
          '      <CardBody className={MAP.bad} style={{ ...baseStyle }}>',
          '        <div className={CLS} />',
          '        <div className={cn("flex", disabled && "opacity-42")} />',
          '        <div className="before:absolute mt-8" />',
          '        <button type="button">Raw</button>',
          '        <Button>One</Button>',
          '        <img src="/a.png" alt="ok" style={imgStyle} />',
          '      </CardBody>',
          '    </Card>',
          '  );',
          '}',
          'void missing;',
        ].join('\n'),
      );
      const r = await run(
        ['src/Screen.tsx'],
        {
          cwd: dir,
          rules: [
            'token-unknown-class',
            'token-literal',
            'layout-sibling-margin',
            'color-disabled-opacity',
            'compose-reinvented',
            'media-unconstrained-img',
          ],
        },
        catalog,
      );
      const items = r.findings.map((f) => `${f.rule}:${f.snippet}`);
      assert.ok(items.includes('token-unknown-class:bg-blue-500'), items.join('\n'));
      assert.ok(items.includes('token-unknown-class:bg-red-500'), items.join('\n'));
      assert.ok(items.includes('layout-sibling-margin:mt-16'), items.join('\n'));
      assert.ok(items.includes('layout-sibling-margin:mt-8'), items.join('\n'));
      assert.ok(items.includes("token-literal:color: '#ff0000'"), items.join('\n'));
      assert.ok(items.includes('color-disabled-opacity:opacity-42'), items.join('\n'));
      assert.ok(items.includes('compose-reinvented:<button type="button">'), items.join('\n'));
      assert.ok(!items.some((s) => s.startsWith('media-unconstrained-img:')), items.join('\n'));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  void it('catches IconButton decorative tone, Input aria-hidden, shadow-md fix, shipped styles.css, and transitive/copied/catalog version mismatches', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'caustic-h15-h18-'));
    const prevCatalogEnv = process.env.CAUSTIC_CATALOG;
    try {
      mkdirSync(join(dir, 'node_modules/@caustic-ui/react/node_modules/@caustic-ui/tokens'), {
        recursive: true,
      });
      writeFileSync(
        join(dir, 'node_modules/@caustic-ui/react/package.json'),
        JSON.stringify({ name: '@caustic-ui/react', version: catalog.version }),
      );
      writeFileSync(
        join(dir, 'node_modules/@caustic-ui/react/node_modules/@caustic-ui/tokens/package.json'),
        JSON.stringify({ name: '@caustic-ui/tokens', version: '98.0.0' }),
      );
      writeFileSync(
        join(dir, 'styles.css'),
        "/* Caustic React — stylesheet entry. Apps import this once.\n   The foundation goes into Tailwind's base layer so utilities always win over its resets. */\n.x { color: #ff0000; grid-template-columns: repeat(4, 1fr); }\n",
      );
      writeFileSync(
        join(dir, 'Screen.tsx'),
        [
          "import { IconButton, Input } from '@caustic-ui/react';",
          'export function Screen() {',
          '  return (',
          '    <div>',
          '      <IconButton label="Info" tone="info" />',
          '      <Input aria-label="Name" aria-hidden />',
          '      <div className="shadow-[0_1px_2px_rgba(0,0,0,0.2)]" />',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
      );
      const r = await run(
        ['styles.css', 'Screen.tsx'],
        {
          cwd: dir,
          rules: [
            'cli-version-mismatch',
            'css-custom-layout',
            'token-literal',
            'compose-decorative-button-tone',
            'a11y-aria-hidden-focusable',
          ],
        },
        catalog,
      );
      assert.ok(
        r.findings.some(
          (f) =>
            f.rule === 'cli-version-mismatch' && f.snippet.includes('@caustic-ui/tokens@98.0.0'),
        ),
        JSON.stringify(r.findings),
      );
      assert.ok(
        r.findings.some(
          (f) =>
            f.rule === 'compose-decorative-button-tone' &&
            f.message.includes('<IconButton tone="info">'),
        ),
        JSON.stringify(r.findings),
      );
      assert.ok(
        r.findings.some(
          (f) => f.rule === 'a11y-aria-hidden-focusable' && f.snippet.includes('<Input'),
        ),
        JSON.stringify(r.findings),
      );
      const shadowFinding = r.findings.find(
        (f) => f.rule === 'token-literal' && f.snippet.startsWith('shadow-['),
      );
      assert.ok(shadowFinding);
      assert.match(shadowFinding.fix, /shadow-md/);
      assert.ok(!r.findings.some((f) => f.file === 'styles.css'), JSON.stringify(r.findings));

      // Copied registry install mismatch via caustic.json#installed + CAUSTIC_CATALOG split-brain
      rmSync(join(dir, 'node_modules'), { recursive: true, force: true });
      writeFileSync(
        join(dir, 'caustic.json'),
        JSON.stringify({
          formatVersion: 1,
          registry: 'https://caustic-ui.github.io/caustic/registry',
          dir: 'src/caustic',
          alias: '@/caustic',
          css: 'src/index.css',
          installed: {
            button: { version: '97.0.0', files: { 'components/button/button.tsx': 'abc' } },
          },
        }),
      );
      process.env.CAUSTIC_CATALOG = join(dir, 'custom-catalog.json');
      const mismatchedCatalog = { ...catalog, version: '96.0.0' };
      const r2 = await run(
        ['Screen.tsx'],
        { cwd: dir, rules: ['cli-version-mismatch'] },
        mismatchedCatalog,
      );
      assert.ok(
        r2.findings.some(
          (f) =>
            f.rule === 'cli-version-mismatch' &&
            f.file === 'caustic.json' &&
            f.snippet.includes('button@97.0.0'),
        ),
        JSON.stringify(r2.findings),
      );
      assert.ok(
        r2.findings.some(
          (f) => f.rule === 'cli-version-mismatch' && f.snippet.includes('CAUSTIC_CATALOG@96.0.0'),
        ),
        JSON.stringify(r2.findings),
      );
    } finally {
      if (prevCatalogEnv === undefined) delete process.env.CAUSTIC_CATALOG;
      else process.env.CAUSTIC_CATALOG = prevCatalogEnv;
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
