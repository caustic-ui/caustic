// Gateway self-test: the pure rules, each proven on a passing and a failing synthetic snippet. No browser, and no
// component file is touched: every snippet is written to a temp file in a mkdtempSync directory, read back, and handed
// to the rule with a file name and text.
// Colour language rules (checks/color-language.ts) come first; then the G2 rules (checks/g2-static.ts):
// tone, shadow-prop, font-mono, middle-dot, P2 spectrum and literal-color.
// Usage: pnpm check:selftest   (tsx packages/gateway/src/selftest.ts). Exit 1 when a case is wrong.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import {
  CHECK_RULE_IDS,
  CLAUSE_CHECKS,
  SPACE_ROLE_ORDER,
  SPACE_ROLE_SCALE,
  SPACE_ROLES,
  SURFACE_RATIO_INSET,
  SURFACE_RATIOS,
  spaceRoleAliasProblems,
  spaceRoleNameProblems,
  spaceRoleOrderProblems,
  spaceRoleRatioProblems,
  surfaceRatioSpace,
  type SpaceRoleSpecLike,
  componentNameProblems,
  designGrammar,
  emphasisTableProblems,
  jobsByComponent,
  loadCatalog,
  unitProblems,
  type UnitArchetype,
} from '@caustic-ui/catalog';
import { twCompiler } from './tw.ts';
import { RULES as EMPHASIS_RULES } from './checks/emphasis-language.ts';
import {
  checkComponent,
  RULES as COLOR_RULES,
  slotContrast,
  type ColorConfig,
  type RuleId,
  type Source,
} from './checks/color-language.ts';
import {
  checkComponent as checkSpatial,
  RULES as SPATIAL_RULES,
  type RuleId as SpatialRuleId,
  type SpatialConfig,
} from './checks/spatial-language.ts';
import {
  checkComponent as checkTypography,
  RULES as TYPOGRAPHY_RULES,
  type RuleId as TypographyRuleId,
  type TypographyConfig,
} from './checks/typography-language.ts';
import {
  checkComponent as checkGeometry,
  RULES as GEOMETRY_RULES,
  type GeometryConfig,
  type RuleId as GeometryRuleId,
} from './checks/geometry-language.ts';
import {
  spaceRoleUtilityClashes,
  toneStateHits,
  undefinedCssVars,
} from './checks/g0-foundation.ts';
import {
  fontMonoHits,
  literalColorHits,
  middleDotHits,
  principleHits,
  scanSource,
  shadowPropHits,
  staleIdHits,
  loadPrinciples,
  toneHits,
  type Hit,
} from './checks/g2-static.ts';

// ── Colour language rule cases ──
const cfg: ColorConfig = {
  migrated: [],
  slotOnlyBlocking: [],
  contrastBlocking: false,
  literalColorAllow: { colourMath: ['color-picker'], contentFixtures: ['theme-gallery'] },
  designOverContrast: {},
  designAllow: {},
};
const known = new Set([
  'danger-soft',
  'danger-solid',
  'danger-text',
  'danger-on',
  'ink-solid',
  'ink-hover',
  'ink-on',
  'fill-hover',
  'fill-pressed',
  'fill-selected',
  'accent-soft',
  'accent-fill',
  'surface-base',
  'surface-inverse',
  'surface-muted',
  'danger-wash',
  'danger-wash-hover',
  'danger-wash-pressed',
  'danger-solid-hover',
  'danger-solid-pressed',
  'danger-edge',
  'text-primary',
  'text-disabled',
  'focus-ring',
  'border-default',
]);
const v = (body: string): Source[] => [
  {
    rel: 'x/x.variants.ts',
    text: `import { cva } from 'class-variance-authority';\n${body}\n`,
    fixture: false,
  },
];
const fx = (body: string): Source[] => [{ rel: 'x/x.fixture.tsx', text: body, fixture: true }];
interface RuleCase {
  rule: RuleId;
  name: string;
  id?: string;
  src?: Source[];
  css?: string;
  hit: boolean;
}
const css = (text: string, on: string, soft: string, graphic: string) =>
  `:root {\n  --cs-color-surface: oklch(1 0 0);\n  --cs-danger-text: ${text};\n  --cs-danger-wash: ${soft};\n  --cs-danger-solid: oklch(0.54 0.13 25);\n  --cs-danger-on: ${on};\n  --cs-danger-graphic: ${graphic};\n}\n`;
const ruleCases: RuleCase[] = [
  {
    rule: 'color.slot-only',
    hit: false,
    name: 'slot tokens only',
    src: v(
      "export const x = cva('bg-danger-wash text-danger-text hover:bg-danger-wash shadow-[inset_0_0_0_1px_var(--cs-danger-border)]');",
    ),
  },
  {
    rule: 'color.slot-only',
    hit: true,
    name: 'legacy alias material-rim',
    src: v("export const x = cva('bg-transparent hover:bg-material-rim');"),
  },
  {
    rule: 'color.slot-only',
    hit: false,
    name: 'interaction fill is a live token',
    src: v("export const x = cva('bg-transparent hover:bg-fill-pressed text-text-disabled');"),
  },
  {
    rule: 'color.slot-only',
    hit: true,
    name: 'ramp step read directly',
    src: v("export const x = cva('shadow-[inset_0_0_0_1px_var(--cs-danger-light-7)]');"),
  },
  {
    rule: 'color.disabled-colour',
    hit: false,
    name: 'disabled as colour',
    src: v(
      "export const x = cva('disabled:bg-surface-muted disabled:text-text-disabled data-[disabled]:pointer-events-none');",
    ),
  },
  {
    rule: 'color.disabled-colour',
    hit: true,
    name: 'disabled:opacity-42',
    src: v("export const x = cva('disabled:pointer-events-none disabled:opacity-42');"),
  },
  {
    rule: 'color.disabled-colour',
    hit: true,
    name: 'cn(disabled && opacity)',
    src: [
      {
        rel: 'x/x.tsx',
        text: "import { cn } from '../../lib/cn.ts';\nexport const X = ({ disabled }: { disabled?: boolean }) => <div className={cn('flex', disabled && 'opacity-42')} />;\n",
        fixture: false,
      },
    ],
  },
  {
    rule: 'color.emphasis-steady',
    hit: false,
    name: 'soft hover stays soft',
    src: v(
      "export const x = cva('', { variants: { tone: { danger: 'bg-danger-wash hover:bg-danger-wash active:bg-danger-wash', ghost: 'bg-transparent hover:bg-fill-hover' } } });",
    ),
  },
  {
    rule: 'color.emphasis-steady',
    hit: true,
    name: 'danger soft -> solid on hover',
    src: v(
      "export const x = cva('', { variants: { tone: { danger: 'bg-danger-wash text-danger-text hover:bg-danger-solid hover:text-danger-on' } } });",
    ),
  },
  {
    rule: 'color.emphasis-steady',
    hit: true,
    name: 'pressed chip turns ink',
    src: v(
      "export const x = cva('aria-pressed:bg-surface-inverse', { variants: { tone: { danger: 'bg-danger-wash text-danger-text' } } });",
    ),
  },
  {
    rule: 'color.emphasis-steady',
    hit: true,
    name: 'toned compound takes the neutral overlay through a constant (#152)',
    src: v(
      "const OVERLAY = 'hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]';\nexport const x = cva('', { variants: { tone: { neutral: '', danger: '' }, variant: { soft: '' } }, compoundVariants: [{ variant: 'soft', tone: 'danger', className: `bg-danger-wash text-danger-text ${OVERLAY}` }] });",
    ),
  },
  {
    rule: 'color.emphasis-steady',
    hit: true,
    name: 'toned ghost takes the neutral hover plate (#152)',
    src: v(
      "export const x = cva('', { variants: { tone: { neutral: '', danger: '' }, variant: { ghost: '' } }, compoundVariants: [{ variant: 'ghost', tone: 'danger', className: 'bg-transparent text-danger-text hover:bg-fill-hover active:bg-fill-pressed' }] });",
    ),
  },
  {
    rule: 'color.emphasis-steady',
    hit: true,
    name: 'a danger row (boolean danger axis) takes the neutral overlay (#152)',
    src: v(
      "const HOVER_IMAGE = 'hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]';\nexport const x = cva('', { variants: { danger: { true: 'text-danger-text', false: 'text-text' }, variant: { soft: '', ghost: '' } }, compoundVariants: [{ variant: 'soft', danger: false, className: `bg-surface ${HOVER_IMAGE}` }, { variant: 'soft', danger: true, className: `bg-danger-wash ${HOVER_IMAGE}` }] });",
    ),
  },
  {
    rule: 'color.emphasis-steady',
    hit: false,
    name: 'toned faces take their own state faces, neutral keeps the neutral fills (#152)',
    src: v(
      "const OVERLAY = 'hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]';\nexport const x = cva('aria-pressed:not-disabled:hover:bg-[image:linear-gradient(var(--cs-color-fill-hover),var(--cs-color-fill-hover))]', { variants: { tone: { neutral: '', danger: '' }, variant: { solid: '', soft: '', outline: '', ghost: '' } }, compoundVariants: [{ variant: 'soft', tone: 'neutral', className: `bg-surface-muted ${OVERLAY}` }, { variant: 'solid', tone: 'danger', className: 'bg-danger-solid hover:bg-danger-solid-hover active:bg-danger-solid-pressed' }, { variant: 'soft', tone: 'danger', className: 'bg-danger-wash hover:bg-danger-wash-hover active:bg-danger-wash-pressed' }, { variant: 'outline', tone: 'danger', className: 'bg-surface-muted hover:bg-danger-wash-hover active:bg-danger-wash-pressed' }, { variant: 'ghost', tone: 'danger', className: 'bg-transparent hover:bg-danger-wash-hover active:bg-danger-wash-pressed' }] });",
    ),
  },
  {
    rule: 'color.selection-not-focus',
    hit: false,
    name: 'selection edge + focus on focus only',
    src: v(
      "export const x = cva('aria-checked:shadow-[inset_0_0_0_1px_var(--cs-selection-edge)] focus-visible:shadow-focus aria-checked:focus-visible:shadow-focus');",
    ),
  },
  {
    rule: 'color.selection-not-focus',
    hit: true,
    name: 'selected drawn with focus-field',
    src: v(
      "export const x = cva('data-[state=checked]:bg-surface-muted data-[state=checked]:shadow-[var(--cs-focus-field)]');",
    ),
  },
  {
    rule: 'color.invalid-with-focus',
    hit: false,
    name: 'invalid edge + focus ring together',
    src: v(
      "export const x = cva('focus-within:shadow-[var(--cs-focus-field)] data-[invalid]:shadow-[inset_0_0_0_1px_var(--cs-danger-border-strong)] data-[invalid]:focus-within:shadow-[inset_0_0_0_1px_var(--cs-danger-border-strong),var(--cs-focus)]');",
    ),
  },
  {
    rule: 'color.invalid-with-focus',
    hit: false,
    name: 'danger-edge invalid edge and inset-ring-0 clear',
    src: v(
      "export const x = cva('data-[invalid]:inset-ring-0 focus-within:shadow-[var(--cs-focus-field)] data-[invalid]:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge)] data-[invalid]:focus-within:shadow-[inset_0_0_0_1px_var(--cs-color-danger-edge),var(--cs-focus-field)]');",
    ),
  },
  {
    rule: 'color.invalid-with-focus',
    hit: true,
    name: 'invalid erases focus',
    src: v(
      "export const x = cva('focus-within:shadow-[var(--cs-focus-field)] data-[invalid]:shadow-[inset_0_0_0_1px_var(--cs-danger-border-strong)] data-[invalid]:focus-within:shadow-[inset_0_0_0_1px_var(--cs-danger-border-strong)]');",
    ),
  },
  {
    rule: 'color.invalid-with-focus',
    hit: true,
    name: 'invalid and focus fight over box-shadow',
    src: v(
      "export const x = cva('focus-visible:shadow-[var(--cs-focus-field)] data-[invalid]:shadow-[inset_0_0_0_1px_var(--cs-danger-border-strong)]');",
    ),
  },
  {
    rule: 'color.invalid-with-focus',
    hit: true,
    name: 'invalid edge is not danger border-strong',
    src: v("export const x = cva('data-[invalid]:border-danger-solid');"),
  },
  {
    rule: 'color.literal-color',
    hit: false,
    name: 'colour math on the allowlist',
    id: 'color-picker',
    src: [
      {
        rel: 'x/x.tsx',
        text: 'export const ramp = (h: number) => `hsl(${h} 100% 50%)`;\n',
        fixture: false,
      },
    ],
  },
  {
    rule: 'color.literal-color',
    hit: false,
    name: 'content fixture on the allowlist',
    id: 'theme-gallery',
    src: fx("export const themes = ['#f7f8fa', '#0e7f93'];\n"),
  },
  {
    rule: 'color.literal-color',
    hit: true,
    name: 'template literal colour in code',
    src: [
      {
        rel: 'x/x.tsx',
        text: 'export const tint = (l: number) => `oklch(${l} 0 0)`;\n',
        fixture: false,
      },
    ],
  },
  {
    rule: 'color.literal-color',
    hit: true,
    name: 'literal stage colour in a fixture',
    src: fx('export default <div className="bg-[oklch(0.2_0.01_260/0.1)] p-4" />;\n'),
  },
  {
    rule: 'color.slot-contrast',
    hit: false,
    name: 'slot pairs meet their floors',
    css: css(
      'oklch(0.45 0.13 25)',
      'oklch(0.995 0 0)',
      'oklch(0.905 0.051 25)',
      'oklch(0.618 0.13 25)',
    ),
  },
  {
    rule: 'color.slot-contrast',
    hit: true,
    name: 'text on soft-hover below 4.5',
    css: css(
      'oklch(0.62 0.13 25)',
      'oklch(0.995 0 0)',
      'oklch(0.905 0.051 25)',
      'oklch(0.618 0.13 25)',
    ),
  },
];
let ruleFailed = 0;
for (const k of ruleCases) {
  const hits =
    k.css !== undefined
      ? slotContrast(k.css).hits.filter((h) => h.expected !== undefined)
      : checkComponent(k.id ?? 'x', k.src ?? [], cfg, known);
  const mine = hits.filter((h) => h.rule === k.rule);
  const ok = k.hit ? mine.length > 0 : mine.length === 0;
  if (!ok) ruleFailed++;
  console.log(
    `${ok ? (k.hit ? 'CATCH' : 'PASS ') : 'MISS '} ${k.rule} ${k.name}${ok ? '' : `: expected ${k.hit ? 'a hit' : 'no hit'}, got ${mine.map((h) => `${h.where} ${h.message}`).join(' | ') || 'nothing'}`}`,
  );
}
console.log(`\n${ruleCases.length - ruleFailed}/${ruleCases.length} colour rule cases correct\n`);

// ── G2 rule cases: synthetic snippets, a passing and a failing case for each rule ──
// `check` is the finding name the case looks for. Snippets use the ids and files named here; 'x' is in no allowlist,
// 'button' is in tone.allow, 'dialog' in shadow.floating, 'avatar' has a kind=agent scope, 'code-diff' is in fontMono.allow.
interface SnippetCase {
  check: string;
  name: string;
  id: string;
  file: string;
  text: string;
  hit: boolean;
  run: (id: string, rel: string, text: string) => Hit[];
}
const snippetCases: SnippetCase[] = [
  {
    check: 'tone',
    name: 'plain props, no tone',
    id: 'x',
    file: 'x/x.tsx',
    hit: false,
    text: 'interface XProps { label: string }\nexport const X = ({ label }: XProps) => <span data-slot="x">{label}</span>;\n',
    run: toneHits,
  },
  {
    check: 'tone',
    name: 'tone in a props type',
    id: 'x',
    file: 'x/x.tsx',
    hit: true,
    text: "export interface XProps { tone?: 'a' | 'b' }\n",
    run: toneHits,
  },
  {
    check: 'tone',
    name: 'tone axis in cva',
    id: 'x',
    file: 'x/x.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('x', { variants: { tone: { a: 'bg-a', b: 'bg-b' } } });\n",
    run: toneHits,
  },
  {
    check: 'tone',
    name: 'tone key in a compound variant',
    id: 'x',
    file: 'x/x.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('x', { compoundVariants: [{ tone: 'a', className: 'bg-a' }] });\n",
    run: toneHits,
  },
  {
    check: 'tone',
    name: 'tone destructured from the props',
    id: 'x',
    file: 'x/x.tsx',
    hit: true,
    text: 'interface XProps { label: string }\nexport const X = ({ tone, label }: XProps) => <span data-slot="x">{label}{tone}</span>;\n',
    run: toneHits,
  },
  {
    check: 'tone',
    name: 'tone on the component part in a fixture',
    id: 'x',
    file: 'x/x.fixture.tsx',
    hit: true,
    text: 'export default <XItem tone="a" />;\n',
    run: toneHits,
  },
  {
    check: 'tone',
    name: 'tone on another component',
    id: 'x',
    file: 'x/x.fixture.tsx',
    hit: false,
    text: 'export default <Button tone="a" />;\n',
    run: toneHits,
  },
  {
    check: 'tone',
    name: 'tone on an allowed component',
    id: 'button',
    file: 'button/button.tsx',
    hit: false,
    text: "export interface ButtonProps { tone?: 'a' | 'b' }\n",
    run: toneHits,
  },
  {
    check: 'shadow-prop',
    name: 'plain props, no shadow',
    id: 'x',
    file: 'x/x.tsx',
    hit: false,
    text: 'export interface XProps { label: string }\n',
    run: shadowPropHits,
  },
  {
    check: 'shadow-prop',
    name: 'shadow prop in a props type',
    id: 'x',
    file: 'x/x.tsx',
    hit: true,
    text: 'export interface XProps { shadow?: boolean }\n',
    run: shadowPropHits,
  },
  {
    check: 'shadow-prop',
    name: 'shadow axis in cva',
    id: 'x',
    file: 'x/x.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('x', { variants: { shadow: { on: 'bg-a' } } });\n",
    run: shadowPropHits,
  },
  {
    check: 'shadow-prop',
    name: 'shadow on the component part',
    id: 'x',
    file: 'x/x.tsx',
    hit: true,
    text: 'export const X = () => <XItem shadow />;\n',
    run: shadowPropHits,
  },
  {
    check: 'shadow-prop',
    name: 'shadow prop on a floating component',
    id: 'dialog',
    file: 'dialog/dialog.tsx',
    hit: false,
    text: 'export interface DialogProps { shadow?: boolean }\n',
    run: shadowPropHits,
  },
  {
    check: 'shadow-surface-default',
    name: 'shadow.surface component defaulting to shadow="none" passes',
    id: 'card',
    file: 'card/card.variants.ts',
    hit: false,
    text: "import { cva } from 'class-variance-authority';\nexport const cardVariants = cva('bg-surface', { variants: { shadow: { none: '', sm: 'shadow-sm' } }, defaultVariants: { shadow: 'none' } });\n",
    run: shadowPropHits,
  },
  {
    check: 'shadow-surface-default',
    name: 'shadow.surface component defaulting to non-none shadow is caught',
    id: 'card',
    file: 'card/card.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const cardVariants = cva('bg-surface', { variants: { shadow: { none: '', md: 'shadow-md' } }, defaultVariants: { shadow: 'md' } });\n",
    run: shadowPropHits,
  },
  {
    check: 'shadow-surface-default',
    name: 'agentRequestReviewVariants floating overlay exception passes',
    id: 'agent-request',
    file: 'agent-request/agent-request.variants.ts',
    hit: false,
    text: "import { cva } from 'class-variance-authority';\nexport const agentRequestReviewVariants = cva('grid', { variants: { shadow: { none: '', lg: 'shadow-lg' } }, defaultVariants: { shadow: 'lg' } });\n",
    run: shadowPropHits,
  },
  {
    check: 'font-mono',
    name: 'no monospace class',
    id: 'x',
    file: 'x/x.variants.ts',
    hit: false,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('text-ui text-text-primary');\n",
    run: fontMonoHits,
  },
  {
    check: 'font-mono',
    name: 'font-mono in cn()',
    id: 'x',
    file: 'x/x.tsx',
    hit: true,
    text: "import { cn } from '../../lib/cn.ts';\nexport const X = () => <span className={cn('font-mono text-ui')} />;\n",
    run: fontMonoHits,
  },
  {
    check: 'font-mono',
    name: 'font-mono behind a variant',
    id: 'x',
    file: 'x/x.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('text-ui hover:font-mono');\n",
    run: fontMonoHits,
  },
  {
    check: 'font-mono',
    name: 'font-mono on a code component',
    id: 'code-diff',
    file: 'code-diff/code-diff.tsx',
    hit: false,
    text: "import { cn } from '../../lib/cn.ts';\nexport const X = () => <span className={cn('font-mono')} />;\n",
    run: fontMonoHits,
  },
  {
    check: 'font-mono',
    name: 'text-mono without font-mono',
    id: 'x',
    file: 'x/x.tsx',
    hit: false,
    text: "import { cn } from '../../lib/cn.ts';\nexport const X = () => <span className={cn('text-mono')} />;\n",
    run: fontMonoHits,
  },
  {
    check: 'middle-dot',
    name: 'comma between parts',
    id: 'x',
    file: 'x/x.fixture.tsx',
    hit: false,
    text: 'export default <span>2 min, ready</span>;\n',
    run: (_id, rel, text) => middleDotHits(rel, text),
  },
  {
    check: 'middle-dot',
    name: 'middle dot in JSX text',
    id: 'x',
    file: 'x/x.fixture.tsx',
    hit: true,
    text: 'export default <span>Ready · 2 min</span>;\n',
    run: (_id, rel, text) => middleDotHits(rel, text),
  },
  {
    check: 'middle-dot',
    name: 'middle dot in a string literal',
    id: 'x',
    file: 'x/x.tsx',
    hit: true,
    text: "export const label = 'Ready · 2 min';\n",
    run: (_id, rel, text) => middleDotHits(rel, text),
  },
  {
    check: 'middle-dot',
    name: 'middle dot in a template chunk',
    id: 'x',
    file: 'x/x.tsx',
    hit: true,
    text: 'export const label = (n: number) => `${n} · min`;\n',
    run: (_id, rel, text) => middleDotHits(rel, text),
  },
  {
    check: 'P2 spectrum',
    name: 'agent utility in the agent variant',
    id: 'avatar',
    file: 'avatar/avatar.tsx',
    hit: false,
    text: "import { cva } from 'class-variance-authority';\nexport const avatarVariants = cva('size-8', { variants: { kind: { agent: 'shimmer bg-surface-inverse', user: 'bg-surface-raised' } } });\n",
    run: principleHits,
  },
  {
    check: 'P2 spectrum',
    name: 'agent utility in a component not listed',
    id: 'x',
    file: 'x/x.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('shimmer bg-surface-inverse');\n",
    run: principleHits,
  },
  {
    check: 'P2 spectrum',
    name: 'agent utility in another variant',
    id: 'avatar',
    file: 'avatar/avatar.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const avatarVariants = cva('', { variants: { kind: { user: 'shimmer' } } });\n",
    run: principleHits,
  },
  {
    check: 'principles-id',
    name: 'every listed id has a folder',
    id: 'x',
    file: 'principles.json',
    hit: false,
    text: '',
    run: () => staleIdHits(loadPrinciples(), () => true),
  },
  {
    check: 'principles-id',
    name: 'a listed id without a folder',
    id: 'x',
    file: 'principles.json',
    hit: true,
    text: '',
    run: () => staleIdHits(loadPrinciples(), (id) => id !== 'nav-list'),
  },
  {
    check: 'P3 flat',
    name: 'inset-ring is an edge, not a highlight',
    id: 'x',
    file: 'x/x.variants.ts',
    hit: false,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('inset-ring inset-ring-border');\n",
    run: principleHits,
  },
  {
    check: 'P3 flat',
    name: 'inset-shadow highlight on a control',
    id: 'x',
    file: 'x/x.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('inset-shadow-sm');\n",
    run: principleHits,
  },
  {
    check: 'P3 flat',
    name: 'gradient fill on a control',
    id: 'x',
    file: 'x/x.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('bg-linear-to-b from-surface to-surface-muted');\n",
    run: principleHits,
  },
  {
    check: 'dynamic-class',
    name: 'template of module constants',
    id: 'x',
    file: 'x/x.variants.ts',
    hit: false,
    text: "import { cva } from 'class-variance-authority';\nconst A = 'bg-surface';\nconst B = [A, 'p-8'].join(' ');\nexport const xVariants = cva('x', { variants: { v: { a: `${B} text-text` } } });\n",
    run: (_id, rel, text) => scanSource(rel, text).hits,
  },
  {
    check: 'dynamic-class',
    name: 'template of a runtime value',
    id: 'x',
    file: 'x/x.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = (c: string) => cva(`bg-${c}`);\n",
    run: (_id, rel, text) => scanSource(rel, text).hits,
  },
  {
    check: 'inline-style',
    name: 'cssVars spread and the caller style',
    id: 'x',
    file: 'x/x.tsx',
    hit: false,
    text: "export const X = ({ style }: { style?: object }) => <div style={{ ...style, ...cssVars({ '--a': '1' }) }} />;\n",
    run: (_id, rel, text) => scanSource(rel, text).hits,
  },
  {
    check: 'inline-style',
    name: 'a real style property',
    id: 'x',
    file: 'x/x.tsx',
    hit: true,
    text: 'export const X = () => <div style={{ width: 4 }} />;\n',
    run: (_id, rel, text) => scanSource(rel, text).hits,
  },
  {
    check: 'literal-color',
    name: 'classes only',
    id: 'x',
    file: 'x/x.tsx',
    hit: false,
    text: 'export const X = () => <span className="bg-surface-raised text-text-primary" />;\n',
    run: (_id, rel, text) => literalColorHits(rel, text),
  },
  {
    check: 'P4 voices',
    name: 'text-code with font-mono in same literal',
    id: 'code-diff',
    file: 'code-diff/code-diff.variants.ts',
    hit: false,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('font-mono text-code');\n",
    run: principleHits,
  },
  {
    check: 'P4 voices',
    name: 'text-code-sm inherits font-mono from cva base',
    id: 'copy-line',
    file: 'copy-line/copy-line.variants.ts',
    hit: false,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('font-mono', { variants: { size: { sm: 'text-code-sm' } } });\n",
    run: principleHits,
  },
  {
    check: 'P4 voices',
    name: 'text-code without font-mono',
    id: 'code-diff',
    file: 'code-diff/code-diff.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('text-code');\n",
    run: principleHits,
  },
  {
    check: 'P4 voices',
    name: 'text-code-sm without font-mono',
    id: 'code-diff',
    file: 'code-diff/code-diff.variants.ts',
    hit: true,
    text: "import { cva } from 'class-variance-authority';\nexport const xVariants = cva('text-code-sm');\n",
    run: principleHits,
  },
  {
    check: 'literal-color',
    name: 'literal colour in a string',
    id: 'x',
    file: 'x/x.tsx',
    hit: true,
    text: "export const tint = 'oklch(0.5 0.1 250)';\n",
    run: (_id, rel, text) => literalColorHits(rel, text),
  },
];

// ── Spatial (space rules), Typography (type rules), Geometry (geometry rules) rule cases ──
const spatialCfg: SpatialConfig = {
  migrated: ['x', 'card'],
  opticalBleedAllow: { timeline: ['ms-4'] },
  designAllow: {},
};
const typographyCfg: TypographyConfig = {
  migrated: ['x'],
  designAllow: {},
};
const geometryCfg: GeometryConfig = {
  migrated: ['x', 'card', 'button'],
  singlePieceFullAllow: ['button', 'badge', 'avatar'],
  designAllow: {},
};

const tsx = (body: string): Source[] => [{ rel: 'x/x.tsx', text: body, fixture: false }];

interface SpatialCase {
  rule: SpatialRuleId;
  name: string;
  id?: string;
  src: Source[];
  hit: boolean;
}
const spatialCases: SpatialCase[] = [
  {
    rule: 'space.sibling-margin',
    hit: false,
    name: 'm-0 reset, auto alignment, negative bleed, and parent gap',
    src: v("export const x = cva('m-0 mx-0 mt-auto ms-auto -mx-16 -mb-16 flex gap-12');"),
  },
  {
    rule: 'space.sibling-margin',
    hit: false,
    name: 'first:mt-0 zero reset and pseudo after:ms-2 caret',
    src: v("export const x = cva('first:mt-0 after:ms-2 absolute bottom-full mb-12');"),
  },
  {
    rule: 'space.sibling-margin',
    hit: false,
    name: 'opticalBleedAllow token passes for timeline',
    id: 'timeline',
    src: v("export const x = cva('ms-4');"),
  },
  {
    rule: 'space.sibling-margin',
    hit: true,
    name: 'positive flow margin mt-4',
    src: v("export const x = cva('mt-4 flex');"),
  },
  {
    rule: 'space.sibling-margin',
    hit: true,
    name: 'space-y-8 sibling utility',
    src: v("export const x = cva('space-y-8');"),
  },
  {
    rule: 'space.legacy-space',
    hit: false,
    name: 'short semantic spacing tokens',
    src: v("export const x = cva('gap-md p-card px-page');"),
  },
  {
    rule: 'space.legacy-space',
    hit: true,
    name: 'legacy doubled gap-gap-md',
    src: v("export const x = cva('gap-gap-md');"),
  },
  {
    rule: 'space.legacy-space',
    hit: true,
    name: 'legacy p-pad-card and inset-regular',
    src: v("export const x = cva('p-pad-card inset-regular');"),
  },
  {
    rule: 'space.polar-ladder',
    hit: false,
    name: 'Polar canonical spacing',
    src: v("export const x = cva('gap-12 p-16 px-24 py-8');"),
  },
  {
    rule: 'space.polar-ladder',
    hit: false,
    name: '20 and 28 are canonical steps',
    src: v("export const x = cva('gap-20 p-28 px-20 py-28');"),
  },
  {
    rule: 'space.polar-ladder',
    hit: true,
    name: 'off-Polar gap-6',
    src: v("export const x = cva('gap-6');"),
  },
  {
    rule: 'space.polar-ladder',
    hit: true,
    name: 'off-Polar px-14',
    src: v("export const x = cva('px-14 py-10');"),
  },
  {
    rule: 'space.proximity',
    hit: false,
    name: 'container gap <= padding',
    src: v(
      "export const cardVariants = cva('flex flex-col', { variants: { size: { md: 'gap-16 p-24' } } });",
    ),
  },
  {
    rule: 'space.proximity',
    hit: false,
    name: 'scroll-bleed -m-4 paired with p-4 is exempt',
    src: v("export const x = cva('-m-4 grid gap-12 p-4');"),
  },
  {
    rule: 'space.proximity',
    hit: true,
    name: 'container gap-24 exceeds p-12',
    src: v(
      "export const cardVariants = cva('flex flex-col', { variants: { size: { md: 'gap-24 p-12' } } });",
    ),
  },
  {
    rule: 'space.proximity',
    hit: false,
    name: 'gap-blocks follows the inset of its surface: 8 in a 12px surface',
    src: v(
      "export const cardVariants = cva('flex flex-col', { variants: { size: { xs: 'surface-inset-12 gap-blocks p-12' } } });",
    ),
  },
  {
    rule: 'space.proximity',
    hit: true,
    name: 'gap-blocks without a stated inset is 16 and exceeds p-12',
    src: v(
      "export const cardVariants = cva('flex flex-col', { variants: { size: { xs: 'gap-blocks p-12' } } });",
    ),
  },
  {
    rule: 'space.proximity',
    hit: true,
    name: 'gap-blocks in a 32px surface is 24 and exceeds p-16',
    src: v(
      "export const cardVariants = cva('flex flex-col', { variants: { size: { lg: 'surface-inset-32 gap-blocks p-16' } } });",
    ),
  },
  {
    rule: 'space.surface-inset',
    hit: false,
    name: 'p-surface, or a role with the sizes of the stated inset',
    src: v(
      "export const x = cva('flex', { variants: { size: { xs: 'surface-inset-12 p-surface', sm: 'surface-inset-16 p-popover', md: 'surface-inset-24 p-card' } } });",
    ),
  },
  {
    rule: 'space.surface-inset',
    hit: false,
    name: 'no padding of its own, p-0 and p-px: the parts pad themselves',
    src: v(
      "export const x = cva('flex', { variants: { flush: { a: 'surface-inset-24', b: 'surface-inset-24 p-px', c: 'surface-inset-24 p-0' } } });",
    ),
  },
  {
    rule: 'space.surface-inset',
    hit: true,
    name: 'another inset than the padding (24 beside p-card-sm)',
    src: v("export const x = cva('surface-inset-24 grid gap-blocks p-card-sm');"),
  },
  {
    rule: 'space.surface-inset',
    hit: true,
    name: 'a raw padding of the same size stays behind in compact density (24 beside p-24)',
    src: v("export const x = cva('surface-inset-24 grid gap-blocks p-24');"),
  },
  {
    rule: 'space.surface-inset',
    hit: true,
    name: 'a part padded with the raw size of the stated inset',
    src: v("export const x = cva('surface-inset-16 flex');\nexport const y = cva('px-16');"),
  },
  {
    rule: 'space.size-ladder',
    hit: false,
    name: 'density steps beside a role keep their order',
    src: v(
      "export const x = cva('', { variants: { size: { sm: 'px-step-8', md: 'px-tooltip', lg: 'px-16' } } });",
    ),
  },
  {
    rule: 'space.size-ladder',
    hit: true,
    name: 'a raw step meets the narrowed role (sm 8, md 12 become 8 and 8)',
    src: v("export const x = cva('', { variants: { size: { sm: 'px-8', md: 'px-tooltip' } } });"),
  },
  {
    rule: 'space.size-ladder',
    hit: true,
    name: 'the same in compound variants',
    src: v(
      "export const x = cva('', { variants: { size: { sm: '', md: '' } }, compoundVariants: [{ open: true, size: 'sm', className: 'px-12' }, { open: true, size: 'md', className: 'px-bubble' }] });",
    ),
  },
  {
    rule: 'space.size-ladder',
    hit: true,
    name: 'the same in group-data size classes, where the plain class is md',
    src: v("export const x = cva('p-card group-data-[size=sm]/well:p-16');"),
  },
  {
    rule: 'space.hairline-rule',
    hit: false,
    name: 'border-t paired with pt-12',
    src: v("export const x = cva('border-t border-border-subtle pt-12');"),
  },
  {
    rule: 'space.hairline-rule',
    hit: false,
    name: 'child selector [&>*+*]:border-t is not bare border-t',
    src: v("export const x = cva('[&>*+*]:border-t [&>*+*]:border-border-subtle');"),
  },
  {
    rule: 'space.hairline-rule',
    hit: true,
    name: 'bare border-t without pt/py/p padding',
    src: v("export const x = cva('flex border-t border-border-subtle');"),
  },
];

interface TypographyCase {
  rule: TypographyRuleId;
  name: string;
  id?: string;
  src: Source[];
  hit: boolean;
}
const typographyCases: TypographyCase[] = [
  {
    rule: 'type.no-semibold-arbitrary',
    hit: false,
    name: 'font-medium and CSS var text size',
    src: v("export const x = cva('font-medium text-body text-(--cs-text-body) leading-none');"),
  },
  {
    rule: 'type.no-semibold-arbitrary',
    hit: true,
    name: 'font-semibold disallowed',
    src: v("export const x = cva('text-title-sm font-semibold');"),
  },
  {
    rule: 'type.no-semibold-arbitrary',
    hit: true,
    name: 'font-bold disallowed',
    src: v("export const x = cva('text-title-sm font-bold');"),
  },
  {
    rule: 'type.no-semibold-arbitrary',
    hit: false,
    name: 'font-emphasis on words inside body text',
    src: v("export const x = cva('font-emphasis text-text');"),
  },
  {
    rule: 'type.emphasis-heading',
    hit: false,
    name: 'font-emphasis beside a body role',
    src: v("export const x = cva('text-body font-emphasis text-text');"),
  },
  {
    rule: 'type.emphasis-heading',
    hit: true,
    name: 'font-emphasis on a heading role',
    src: v("export const x = cva('text-title-sm text-balance font-emphasis');"),
  },
  {
    rule: 'type.no-semibold-arbitrary',
    hit: true,
    name: 'arbitrary text-[15px] disallowed',
    src: v("export const x = cva('text-[15px]');"),
  },
  {
    rule: 'type.no-semibold-arbitrary',
    hit: true,
    name: 'arbitrary leading-[22px] disallowed',
    src: v("export const x = cva('leading-[22px]');"),
  },
  {
    rule: 'type.heading-balance',
    hit: false,
    name: 'heading with text-balance in cva base',
    src: v(
      "export const x = cva('text-balance', { variants: { size: { lg: 'text-title-lg' } } });",
    ),
  },
  {
    rule: 'type.heading-balance',
    hit: false,
    name: 'single-line heading with truncate',
    src: v("export const x = cva('text-title truncate');"),
  },
  {
    rule: 'type.heading-balance',
    hit: true,
    name: 'heading text-display without balance or truncate',
    src: v("export const x = cva('text-display text-text');"),
  },
  {
    rule: 'type.semantic-measure',
    hit: false,
    name: 'semantic measure token max-w-measure-body',
    src: v("export const x = cva('max-w-measure-body text-pretty');"),
  },
  {
    rule: 'type.semantic-measure',
    hit: true,
    name: 'raw max-w-[60ch] disallowed',
    src: v("export const x = cva('max-w-[60ch]');"),
  },
  {
    rule: 'type.kicker-tracking',
    hit: false,
    name: 'uppercase paired with tracking-kicker',
    src: v("export const x = cva('text-caption uppercase tracking-kicker');"),
  },
  {
    rule: 'type.kicker-tracking',
    hit: true,
    name: 'uppercase without tracking-kicker or cs-caption',
    src: v("export const x = cva('text-caption uppercase text-text-tertiary');"),
  },
  {
    rule: 'type.stat-tabular-nums',
    hit: false,
    name: 'text-stat paired with tabular-nums',
    src: v("export const x = cva('text-stat tabular-nums');"),
  },
  {
    rule: 'type.stat-tabular-nums',
    hit: true,
    name: 'text-stat without tabular-nums',
    src: v("export const x = cva('text-stat text-text');"),
  },
  {
    rule: 'type.placeholder-token',
    hit: false,
    name: 'placeholder uses text-placeholder or text-disabled',
    src: v(
      "export const x = cva('placeholder:text-text-placeholder disabled:placeholder:text-text-disabled');",
    ),
  },
  {
    rule: 'type.placeholder-token',
    hit: true,
    name: 'placeholder:text-text-tertiary disallowed',
    src: v("export const x = cva('placeholder:text-text-tertiary');"),
  },
  {
    rule: 'type.placeholder-token',
    hit: true,
    name: 'placeholder:text-text-secondary disallowed',
    src: v("export const x = cva('placeholder:text-text-secondary');"),
  },
];

interface GeometryCase {
  rule: GeometryRuleId;
  name: string;
  id?: string;
  src: Source[];
  hit: boolean;
}
const geometryCases: GeometryCase[] = [
  {
    rule: 'geometry.single-depth-cue',
    hit: false,
    name: 'single depth cue at rest; hover/focus state ignored',
    src: v("export const x = cva('shadow-edge hover:shadow-sm focus-visible:shadow-focus');"),
  },
  {
    rule: 'geometry.single-depth-cue',
    hit: true,
    name: 'shadow-edge and shadow-md coexist at rest',
    src: v("export const x = cva('bg-surface shadow-edge shadow-md');"),
  },
  {
    rule: 'geometry.single-depth-cue',
    hit: true,
    name: 'inset-ring and shadow-sm coexist at rest',
    src: v("export const x = cva('inset-ring inset-ring-border shadow-sm');"),
  },
  {
    rule: 'geometry.container-no-full-radius',
    hit: false,
    name: 'single-piece button allows rounded-full',
    id: 'button',
    src: v("export const buttonVariants = cva('inline-flex rounded-full h-field-md');"),
  },
  {
    rule: 'geometry.container-no-full-radius',
    hit: false,
    name: 'small indicator dot inside container component is allowed',
    id: 'card',
    src: v("export const cardDotVariants = cva('size-radio-dot rounded-full bg-current');"),
  },
  {
    rule: 'geometry.container-no-full-radius',
    hit: true,
    name: 'multi-child <ul> container cannot use rounded-full',
    id: 'button',
    src: tsx('export const X = () => <ul className="flex gap-8 rounded-full"><li /></ul>;\n'),
  },
  {
    rule: 'geometry.container-no-full-radius',
    hit: true,
    name: 'container component outside singlePieceFullAllow cannot use rounded-full',
    id: 'card',
    src: v("export const cardVariants = cva('flex flex-col rounded-full bg-surface p-24');"),
  },
  {
    rule: 'geometry.no-box-content-specificity',
    hit: false,
    name: 'disabled descendant text-text-disabled is allowed',
    src: v("export const x = cva('data-[disabled]:[&_[data-slot=chip]]:text-text-disabled');"),
  },
  {
    rule: 'geometry.no-box-content-specificity',
    hit: true,
    name: 'box-content is disallowed',
    src: v("export const x = cva('box-content p-12');"),
  },
  {
    rule: 'geometry.no-box-content-specificity',
    hit: true,
    name: 'invasive [&_[data-slot=card-body]]:text-text override is disallowed',
    src: v("export const x = cva('[&_[data-slot=card-body]]:text-text');"),
  },
  {
    rule: 'geometry.size-family-coupling',
    hit: false,
    name: 'monotonic size ladder passes',
    src: v(
      "export const btnVariants = cva('', { variants: { size: { xs: 'h-field-xs text-small', sm: 'h-field-sm text-body', md: 'h-field-md text-body', lg: 'h-field-lg text-prose' } } });",
    ),
  },
  {
    rule: 'geometry.size-family-coupling',
    hit: true,
    name: 'inverted text scale in variants.size',
    src: v(
      "export const otpVariants = cva('', { variants: { size: { xs: 'text-code', sm: 'text-code-sm', md: 'text-title-lg' } } });",
    ),
  },
  {
    rule: 'geometry.size-family-coupling',
    hit: true,
    name: 'flat text role across 3+ size steps',
    src: v(
      "export const flatVariants = cva('', { variants: { size: { xs: 'h-field-xs text-body', sm: 'h-field-sm text-body', md: 'h-field-md text-body', lg: 'h-field-lg text-body' } } });",
    ),
  },
];

let langFailed = 0;
for (const k of spatialCases) {
  const mine = checkSpatial(k.id ?? 'x', k.src, spatialCfg).filter((h) => h.rule === k.rule);
  const ok = k.hit ? mine.length > 0 : mine.length === 0;
  if (!ok) langFailed++;
  console.log(
    `${ok ? (k.hit ? 'CATCH' : 'PASS ') : 'MISS '} ${k.rule} ${k.name}${ok ? '' : `: expected ${k.hit ? 'a hit' : 'no hit'}, got ${mine.map((h) => `${h.where} ${h.message}`).join(' | ') || 'nothing'}`}`,
  );
}
for (const k of typographyCases) {
  const mine = checkTypography(k.id ?? 'x', k.src, typographyCfg).filter((h) => h.rule === k.rule);
  const ok = k.hit ? mine.length > 0 : mine.length === 0;
  if (!ok) langFailed++;
  console.log(
    `${ok ? (k.hit ? 'CATCH' : 'PASS ') : 'MISS '} ${k.rule} ${k.name}${ok ? '' : `: expected ${k.hit ? 'a hit' : 'no hit'}, got ${mine.map((h) => `${h.where} ${h.message}`).join(' | ') || 'nothing'}`}`,
  );
}
for (const k of geometryCases) {
  const mine = checkGeometry(k.id ?? 'x', k.src, geometryCfg).filter((h) => h.rule === k.rule);
  const ok = k.hit ? mine.length > 0 : mine.length === 0;
  if (!ok) langFailed++;
  console.log(
    `${ok ? (k.hit ? 'CATCH' : 'PASS ') : 'MISS '} ${k.rule} ${k.name}${ok ? '' : `: expected ${k.hit ? 'a hit' : 'no hit'}, got ${mine.map((h) => `${h.where} ${h.message}`).join(' | ') || 'nothing'}`}`,
  );
}
const totalLangCases = spatialCases.length + typographyCases.length + geometryCases.length;
console.log(
  `\n${totalLangCases - langFailed}/${totalLangCases} space, type and geometry rule cases correct\n`,
);

const dir = mkdtempSync(join(tmpdir(), 'caustic-selftest-'));
let snippetFailed = 0;
try {
  for (const k of snippetCases) {
    const path = join(dir, k.file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, k.text);
    const mine = k.run(k.id, k.file, readFileSync(path, 'utf8')).filter((h) => h.check === k.check);
    const ok = k.hit ? mine.length > 0 : mine.length === 0;
    if (!ok) snippetFailed++;
    console.log(
      `${ok ? (k.hit ? 'CATCH' : 'PASS ') : 'MISS '} ${k.check} ${k.name}${ok ? '' : `: expected ${k.hit ? 'a hit' : 'no hit'}, got ${mine.map((h) => `${h.where} ${h.message}`).join(' | ') || 'nothing'}`}`,
    );
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(
  `\n${snippetCases.length - snippetFailed}/${snippetCases.length} G2 rule cases correct`,
);

// ── G0-C1: tone state faces keep their tone (#152) ──
// The pass case is the shipped light danger wash. The fail case is today's gray overlay: the hover and pressed of a toned
// face were the neutral fill composited over the page (gray-light-950 5% and 8% over bg), so they carry no chroma.
const toneStateCases: {
  name: string;
  hit: boolean;
  report: unknown;
  themeTokens?: readonly string[];
}[] = [
  {
    name: 'wash moved toward its ink keeps hue and chroma',
    hit: false,
    report: {
      toneStates: [
        {
          theme: 'light',
          face: 'danger-wash',
          oklch: {
            face: [0.95, 0.02, 33],
            hover: [0.9285, 0.0258, 33],
            pressed: [0.9156, 0.0292, 33],
          },
        },
      ],
    },
  },
  {
    name: 'gray overlay on a toned face (fill-hover over bg)',
    hit: true,
    report: {
      toneStates: [
        {
          theme: 'light',
          face: 'danger-wash',
          oklch: { face: [0.95, 0.02, 33], hover: [0.9415, 0, 0], pressed: [0.9207, 0, 0] },
        },
      ],
    },
  },
  {
    name: 'hover too close to the face to be seen',
    hit: true,
    report: {
      toneStates: [
        {
          theme: 'dark',
          face: 'success-solid',
          oklch: {
            face: [0.74, 0.135, 150],
            hover: [0.735, 0.134, 150],
            pressed: [0.7, 0.13, 150],
          },
        },
      ],
    },
  },
  { name: 'missing measurements', hit: true, report: {} },
  {
    name: 'a category face without state faces (it falls back to the gray overlay)',
    hit: true,
    themeTokens: ['danger-wash', 'category-blue-face'],
    report: {
      toneStates: [
        {
          theme: 'light',
          face: 'danger-wash',
          oklch: {
            face: [0.95, 0.02, 33],
            hover: [0.9285, 0.0258, 33],
            pressed: [0.9156, 0.0292, 33],
          },
        },
      ],
    },
  },
];
let toneStateFailed = 0;
for (const k of toneStateCases) {
  const hits = toneStateHits(k.report, k.themeTokens);
  const ok = k.hit ? hits.length > 0 : hits.length === 0;
  if (!ok) toneStateFailed++;
  console.log(
    `${ok ? (k.hit ? 'CATCH' : 'PASS ') : 'MISS '} G0-C1 ${k.name}${ok ? '' : `: expected ${k.hit ? 'a hit' : 'no hit'}, got ${hits.map((h) => h.message).join(' | ') || 'nothing'}`}`,
  );
}
console.log(
  `\n${toneStateCases.length - toneStateFailed}/${toneStateCases.length} G0 tone state cases correct\n`,
);

// ── G-4: gateway rule names never collide with each other, with grammar clause numbers, or with `caustic check` rules ──
const gatewayNames = [
  COLOR_RULES,
  SPATIAL_RULES,
  TYPOGRAPHY_RULES,
  GEOMETRY_RULES,
  EMPHASIS_RULES,
].flatMap((r) => Object.values(r));
const clauseLike = /^(?:BL|SL|SZ|TL|GL|PL|EL|AL|DL|IL)\d+$/;
const checkRuleIds = new Set<string>(CHECK_RULE_IDS);
const nameProblems = [
  ...gatewayNames.filter((n, i) => gatewayNames.indexOf(n) !== i).map((n) => `${n}: used twice`),
  ...gatewayNames.filter((n) => clauseLike.test(n)).map((n) => `${n}: reads as a grammar clause`),
  ...gatewayNames
    .filter((n) => checkRuleIds.has(n))
    .map((n) => `${n}: same as a caustic check rule`),
];
for (const p of nameProblems) console.log(`MISS G-4 ${p}`);
console.log(
  `${nameProblems.length === 0 ? 'PASS ' : 'MISS '} G-4 ${gatewayNames.length} gateway rule names are unique`,
);

// ── G-1 (gateway half): every gate a grammar clause names is a real gateway rule ──
const gatewaySet = new Set(gatewayNames);
const unknownGates = Object.entries(CLAUSE_CHECKS).flatMap(([clause, check]) =>
  'gates' in check
    ? (check.gates ?? []).filter((g) => !gatewaySet.has(g)).map((g) => `${clause}: ${g}`)
    : [],
);
for (const u of unknownGates) console.log(`MISS G-1 unknown gateway rule ${u}`);
console.log(
  `${unknownGates.length === 0 ? 'PASS ' : 'MISS '} G-1 clause gates name real gateway rules`,
);

// ── G0-S2: a space role named like a utility suffix (grid -> inline-grid) is caught; today's roles are clean ──
const tw = await twCompiler();
const twBuild = (names: string[]) => tw.build(names);
const clashCaught = spaceRoleUtilityClashes(['grid', 'block'], twBuild).length >= 2;
const clashClean = spaceRoleUtilityClashes(SPACE_ROLES, twBuild);
for (const cl of clashClean) console.log(`MISS G0-S2 ${cl}`);
console.log(
  `${clashCaught ? 'CATCH' : 'MISS '} G0-S2 role grid/block clashes with inline-grid/inline-block`,
);
console.log(
  `${clashClean.length === 0 ? 'PASS ' : 'MISS '} G0-S2 ${SPACE_ROLES.length} space roles clash with no utility`,
);
const roleClashFailed = !clashCaught || clashClean.length > 0;

// ── One side of a two-axis role wins over its axis and over all sides, whatever the order in the class list ──
const twoAxisRoles = SPACE_ROLES.filter((role) => SPACE_ROLE_SCALE[role].y !== undefined);
const sideOrderCss = twBuild([
  ...twoAxisRoles.flatMap((role) =>
    ['pe', 'ps', 'pb', 'pt', 'py', 'px', 'p'].map((p) => `${p}-${role}`),
  ),
  'p-24',
  'px-24',
  'py-24',
]);
const cssAt = (name: string) => sideOrderCss.indexOf(`.${name} {`);
const sideOrderMisses = twoAxisRoles.flatMap((role) =>
  ['pt', 'pb', 'ps', 'pe'].flatMap((side) =>
    [`p-${role}`, `px-${role}`, `py-${role}`, 'p-24', 'px-24', 'py-24']
      .filter((wide) => cssAt(wide) < 0 || cssAt(`${side}-${role}`) < cssAt(wide))
      .map((wide) => `${side}-${role} must come after ${wide}`),
  ),
);
for (const m of sideOrderMisses) console.log(`MISS two-axis sides: ${m}`);
console.log(
  `${sideOrderMisses.length === 0 ? 'PASS ' : 'MISS '} one side of ${twoAxisRoles.join(', ')} comes after p-, px- and py- in the CSS`,
);

// ── G0-S3: a custom property nobody declares is caught; a declared one, a fallback and a Radix variable pass ──
const cssVarCase = undefinedCssVars(
  [
    {
      rel: 'x.ts',
      text: "'[--b:var(--spacing-bezel)] p-[var(--spacing-tray)] m-[var(--b)] w-[var(--own,4px)] h-[var(--radix-popover-trigger-width)]'",
    },
  ],
  [':root { --spacing-tray: 4px; }'],
);
const cssVarFailed = cssVarCase.join() !== 'x.ts: --spacing-bezel';
console.log(`${cssVarFailed ? 'MISS ' : 'CATCH'} G0-S3 only the undeclared --spacing-bezel`);

// ── G-8 to G-11: the space role gates of `pnpm ir`, each caught on a bad table and clean on today's roles ──
// G-6 (archetype space roles) and G-12 (archetype text) are gates of `pnpm catalog`; G-5, the last cases, compares the role table with the component defaults.
// Today's roles as a source table, read back from the generated scale: an alias or a ratio carries nothing else.
const isRatioRole = (r: string): r is keyof typeof SURFACE_RATIOS =>
  Object.hasOwn(SURFACE_RATIOS, r);
const ratioSpace = (role: string, inset: number): number => {
  if (!isRatioRole(role)) throw new Error(`${role} is not a ratio space role`);
  return surfaceRatioSpace(role, inset);
};
const liveRoles: Record<string, SpaceRoleSpecLike> = Object.fromEntries(
  Object.entries(SPACE_ROLE_SCALE).map(([role, r]): [string, SpaceRoleSpecLike] => [
    role,
    r.alias !== undefined
      ? { kind: r.kind, alias: r.alias }
      : r.ratio !== undefined
        ? { kind: r.kind, ratio: r.ratio }
        : r.y !== undefined
          ? { kind: r.kind, x: r, y: r.y }
          : r,
  ]),
);
const values = (compact: number, def: number, spacious: number) => ({
  compact,
  default: def,
  spacious,
});
const ARCHETYPES = designGrammar.domains.composition.archetypes;
/** The space and emphasis problems of a set, without what the text of an archetype may get wrong. */
const unitGate = (archetypes: readonly UnitArchetype[]): string[] =>
  unitProblems({ archetypes, jobs: jobsByComponent(loadCatalog()) });
/** The G-6 problems of the first module that holds no other, with the box around it changed. */
const withOuterBox = (change: Pick<UnitArchetype['layout'], 'pad' | 'border'>): string[] =>
  ARCHETYPES.flatMap((a): UnitArchetype[] =>
    a.unit === 'module' ? [{ ...a, mixes: [], layout: { ...a.layout, ...change } }] : [],
  )
    .slice(0, 1)
    .flatMap((a) => unitGate([a]).filter((p) => p.includes(': pad is ')));
const gateCases: { gate: string; name: string; problems: string[]; expect: 'catch' | 'pass' }[] = [
  {
    gate: 'G-9',
    name: `${SPACE_ROLES.length} live role names follow the word grammar`,
    problems: spaceRoleNameProblems(liveRoles, SPACE_ROLE_SCALE),
    expect: 'pass',
  },
  {
    gate: 'G-9',
    name: 'a word off the list (glyph)',
    problems: spaceRoleNameProblems({ glyph: { kind: 'gap', ...values(4, 8, 8) } }, {}),
    expect: 'catch',
  },
  {
    gate: 'G-9',
    name: 'A-B against reading order (text-icon)',
    problems: spaceRoleNameProblems({ 'text-icon': { kind: 'gap', ...values(4, 8, 8) } }, {}),
    expect: 'catch',
  },
  {
    gate: 'G-9',
    name: 'a modifier off the list (card-lg)',
    problems: spaceRoleNameProblems({ 'card-lg': { kind: 'inset', ...values(16, 32, 32) } }, {}),
    expect: 'catch',
  },
  {
    gate: 'G-9',
    name: 'a plural used as an inset (cards)',
    problems: spaceRoleNameProblems({ cards: { kind: 'inset', ...values(12, 16, 32) } }, {}),
    expect: 'catch',
  },
  {
    gate: 'G-9',
    name: 'a kind word in front of the thing (inset-nav-column)',
    problems: spaceRoleNameProblems(
      { 'inset-nav-column': { kind: 'inset', ...values(4, 8, 8) } },
      {},
    ),
    expect: 'catch',
  },
  {
    gate: 'G-9',
    name: 'a kind word in front of the thing (inset-code-block)',
    problems: spaceRoleNameProblems(
      { 'inset-code-block': { kind: 'inset', ...values(4, 8, 8) } },
      {},
    ),
    expect: 'catch',
  },
  {
    gate: 'G-9',
    name: 'a kind word in front of the thing (offset-floating)',
    problems: spaceRoleNameProblems({ 'offset-floating': { kind: 'gap', ...values(4, 8, 8) } }, {}),
    expect: 'catch',
  },
  {
    gate: 'G-9',
    name: 'the inside of a code body used as a gap between code and body (code-body)',
    problems: spaceRoleNameProblems({ 'code-body': { kind: 'gap', ...values(4, 8, 8) } }, {}),
    expect: 'catch',
  },
  {
    gate: 'G-9',
    name: 'a modifier with the same value as its base (icon-text-sm)',
    problems: spaceRoleNameProblems(
      { 'icon-text-sm': { kind: 'gap', ...values(4, 8, 8) } },
      { 'icon-text': values(4, 8, 8), 'icon-text-sm': values(4, 8, 8) },
    ),
    expect: 'catch',
  },
  {
    gate: 'G-10',
    name: 'live aliases carry no value',
    problems: spaceRoleAliasProblems(liveRoles),
    expect: 'pass',
  },
  {
    gate: 'G-10',
    name: 'an alias with its own value',
    problems: spaceRoleAliasProblems({
      'icon-text': { kind: 'gap', ...values(4, 8, 8) },
      buttons: { kind: 'gap', alias: 'icon-text', default: 8 },
    }),
    expect: 'catch',
  },
  {
    gate: 'G-10',
    name: 'an alias to a missing role',
    problems: spaceRoleAliasProblems({ buttons: { kind: 'gap', alias: 'glyph' } }),
    expect: 'catch',
  },
  {
    gate: 'G-11',
    name: 'the generated ratios reproduce the surface ratio table',
    problems: spaceRoleRatioProblems(liveRoles, SPACE_ROLE_SCALE, ratioSpace, SURFACE_RATIO_INSET),
    expect: 'pass',
  },
  {
    gate: 'G-11',
    name: 'a ratio that rounds half down (body-footer at 12 gives 4)',
    problems: spaceRoleRatioProblems(
      liveRoles,
      SPACE_ROLE_SCALE,
      (role, inset) =>
        Math.round(((isRatioRole(role) ? SURFACE_RATIOS[role] : 0) * inset) / 8) * 8 - 4,
      SURFACE_RATIO_INSET,
    ),
    expect: 'catch',
  },
  {
    gate: 'G-11',
    name: 'a ratio role with a value of its own',
    problems: spaceRoleRatioProblems(
      { ...liveRoles, blocks: { kind: 'gap', ratio: 0.7, default: 16 } },
      SPACE_ROLE_SCALE,
      ratioSpace,
      SURFACE_RATIO_INSET,
    ),
    expect: 'catch',
  },
  {
    gate: 'G-8',
    name: 'live roles keep their order',
    problems: spaceRoleOrderProblems(SPACE_ROLE_SCALE, ratioSpace),
    expect: 'pass',
  },
  {
    gate: 'G-8',
    name: 'sections 24 under 1.75 x blocks 16',
    problems: spaceRoleOrderProblems(
      { ...SPACE_ROLE_SCALE, sections: values(24, 24, 48) },
      ratioSpace,
      SPACE_ROLE_ORDER,
    ),
    expect: 'catch',
  },
  {
    gate: 'G-8',
    name: 'header-body under blocks at the same inset',
    problems: spaceRoleOrderProblems(SPACE_ROLE_SCALE, (role, inset) =>
      role === 'header-body' ? ratioSpace('body-footer', inset) : ratioSpace(role, inset),
    ),
    expect: 'catch',
  },
  {
    gate: 'G-6',
    name: `${ARCHETYPES.length} core archetypes take the space role of each relationship`,
    problems: unitGate(ARCHETYPES),
    expect: 'pass',
  },
  {
    gate: 'G-6',
    name: 'a region padded with the inset of a chip',
    problems: withOuterBox({ pad: 'chip', border: 'none' }),
    expect: 'catch',
  },
  {
    gate: 'G-6',
    name: 'a tray padded like a card',
    problems: withOuterBox({ pad: 'card', border: 'concentric-tray' }),
    expect: 'catch',
  },
  {
    gate: 'G-6',
    name: 'a bar inset on a region without a rule',
    problems: withOuterBox({ pad: 'bar', border: 'none' }),
    expect: 'catch',
  },
  {
    gate: 'G-6',
    name: 'the same bar inset on a ruled band',
    problems: withOuterBox({ pad: 'bar', border: 'divider-bottom' }),
    expect: 'pass',
  },
  {
    gate: 'G-12',
    name: 'an archetype text that names a component',
    problems: componentNameProblems(
      'archetype x',
      { reason: 'AppShell sidebars stack below this viewport width.' },
      ['AppShell'],
    ),
    expect: 'catch',
  },
  {
    gate: 'G-12',
    name: 'the same word as plain language (a card, cards)',
    problems: componentNameProblems('archetype x', { reason: 'A card beside two cards.' }, [
      'Card',
    ]),
    expect: 'pass',
  },
  {
    gate: 'G-5',
    name: 'a default that is not the rung of its role',
    problems: emphasisTableProblems(
      { Input: { values: ['soft', 'outline'], default: 'outline' } },
      { Input: { roles: ['field'] } },
      {},
    ),
    expect: 'catch',
  },
  {
    gate: 'G-5',
    name: 'a variant prop with no role and no reason',
    problems: emphasisTableProblems({ Panel: { values: ['soft'], default: 'soft' } }, {}, {}),
    expect: 'catch',
  },
  {
    gate: 'G-5',
    name: 'defaults on the rung of their role, a named value and an exempt export',
    problems: emphasisTableProblems(
      {
        Input: { values: ['soft', 'outline'], default: 'soft' },
        Card: { values: ['surface', 'ghost'], default: 'surface' },
        Tabs: { values: ['underline'], default: 'underline' },
      },
      {
        Input: { roles: ['field'] },
        Card: { roles: ['section-container'], values: { soft: 'surface' }, nests: true },
      },
      { Tabs: 'The underline marks the current tab.' },
    ),
    expect: 'pass',
  },
];
let gateFailed = false;
for (const { gate, name, problems, expect } of gateCases) {
  const ok = expect === 'catch' ? problems.length > 0 : problems.length === 0;
  if (!ok) gateFailed = true;
  if (expect === 'pass') for (const p of problems) console.log(`MISS ${gate} ${p}`);
  console.log(`${ok ? (expect === 'catch' ? 'CATCH' : 'PASS ') : 'MISS '} ${gate} ${name}`);
}

process.exit(
  ruleFailed ||
    langFailed ||
    snippetFailed ||
    toneStateFailed ||
    nameProblems.length ||
    unknownGates.length ||
    roleClashFailed ||
    sideOrderMisses.length ||
    cssVarFailed ||
    gateFailed
    ? 1
    : 0,
);
