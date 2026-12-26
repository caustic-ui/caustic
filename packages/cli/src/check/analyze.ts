// Per-file analysis: parses consumer code with the TypeScript compiler API (no type checker, no rendering) and runs the
// rules over className strings, style objects, @caustic-ui/react imports and the JSX that uses them.
import ts from 'typescript';
import {
  BANNED_WEIGHT_UTILS,
  CONTAINER_FULL_RADIUS_TAGS,
  DECORATIVE_BUTTON_TONES,
  EMPHASIS_HEADING_TAGS,
  EMPHASIS_WEIGHT_UTIL,
  FLOATING_SHADOW_RE,
  HAIRLINE_LENGTHS,
  HEADING_BALANCE_UTILS,
  HEADING_ROLE_RE,
  KICKER_TRACKING_UTILS,
  LEGACY_SPACE_RE,
  MEASURE_CH,
  OFF_POLAR_SIDE_SPACING_RE,
  OFF_POLAR_SPACING_RE,
  RAW_MEASURE_RE,
  RESTING_EDGE_RE,
  SPACE_CANONICAL_PX,
  SPACE_ROLES,
  STAT_TABULAR_UTILS,
  gapPx,
  hasTopPadding,
  isDisabledOpacityClass,
  isFourSideBorderClass,
  isPlaceholderNonTokenClass,
  isSlotOverrideClass,
  isSurfaceOrWashBgClass,
  surfaceInsetPx,
  surfacePadMismatch,
  uniformPadPx,
  type Catalog,
  type CatalogComponent,
  type CatalogPart,
  type CatalogProp,
} from '@caustic-ui/catalog';
import {
  arbitraryValue,
  isMaskProperty,
  literalsIn,
  LENGTH_PROPS,
  looksLikeUtility,
  NON_COLOR_PROPS,
  splitVariants,
} from './classes.ts';
import { htmlAttributes, isPassThrough } from './html.ts';
import type { RawFinding, RuleId, Severity } from './rules.ts';
import { ruleById } from './rules.ts';
import { closest, defined, oneLine } from './text.ts';
import { guardOf, heaviestCompatible, isEmptyBranch } from './exclusive.ts';
import {
  bleedsByOwnPadding,
  insetFor,
  negativeMarginSide,
  negativeMarginStyleSide,
} from './ghost.ts';
import { chartReader } from './chart-svg.ts';
import { iconRoleMismatch } from './icon-role.ts';
import { spaceRawStep, spaceRoleMisuse } from './space.ts';
import { internalVariant, type SlotTest } from './css.ts';
import { checkEmphasis } from './emphasis.ts';
import { checkComposition } from './composition.ts';
import type { Theme } from './theme.ts';
import { run } from '../run.ts';

export type BarrelResolution = {
  named: ReadonlyMap<string, string>;
  star: boolean;
  namespaces: ReadonlySet<string>;
  wrappers: ReadonlySet<string>;
};

export type BarrelResolver = (fromFile: string, specifier: string) => BarrelResolution | undefined;

/** Unwraps TS type-level and grouping wrappers (`as`, `satisfies`, `!`, `(...)`) from an expression. */
export function unwrapExpr(node: ts.Expression): ts.Expression;
export function unwrapExpr(node: ts.Expression | undefined): ts.Expression | undefined;
export function unwrapExpr(node: ts.Expression | undefined): ts.Expression | undefined {
  let cur = node;
  while (
    cur &&
    (ts.isParenthesizedExpression(cur) ||
      ts.isAsExpression(cur) ||
      ts.isSatisfiesExpression(cur) ||
      ts.isNonNullExpression(cur))
  ) {
    cur = cur.expression;
  }
  return cur;
}

function accessKeyOf(
  e: ts.ElementAccessExpression | ts.PropertyAccessExpression,
): string | undefined {
  if (ts.isPropertyAccessExpression(e)) return e.name.text;
  const arg = unwrapExpr(e.argumentExpression);
  return ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg) ? arg.text : undefined;
}

const PACKAGE = '@caustic-ui/react';
// Where a literal length replaces a token (type, line height, tracking, radius, shadow): an error, not a layout warning.
const TOKENISED_ROOT =
  /^-?(text|leading|tracking|rounded(-[a-z]{1,2})?|shadow|inset-shadow|drop-shadow|text-shadow)$/;
const TOKENISED_PROPERTY =
  /^(font-size|line-height|letter-spacing|border(-[a-z]+)*-radius|box-shadow|text-shadow)$/;
const TOKENISED_STYLE =
  /^(fontSize|lineHeight|letterSpacing|border(\w*)Radius|boxShadow|textShadow)$/;
const CLASS_FNS = new Set([
  'cn',
  'clsx',
  'cx',
  'classnames',
  'classNames',
  'twMerge',
  'twJoin',
  'cva',
  'tv',
]);
// Exports of @caustic-ui/react that are not components (utilities, motion helpers, context, and hooks); the catalog lists components only.
export const NON_COMPONENT_EXPORTS: Set<string> = new Set([
  'cn',
  'ToneScopeContext',
  'useToneScope',
  'PortalContainerContext',
  'usePortalContainer',
  'ColorTrackSlider',
  'useControllableState',
  'useScrub',
  'scrubValue',
  'motionReducedOf',
  'isMotionReduced',
  'useMotionReduced',
  'MotionRoot',
  'cssBezier',
  'PRESETS',
  'Presence',
  'Collapse',
  'SwapFade',
  'PresenceList',
  'PresenceItem',
  'ScreenSwap',
  'ROW_ENTER',
  'playRowPresence',
  'flipFrom',
  'useScreenEnter',
  'fadeIn',
  'playRowEnter',
  'handoffHeight',
  'handoffHeightOf',
  'HeightGlide',
  'useChangedSinceMount',
  'flipDeltaOf',
  'useFlipList',
  'useHeightRatchet',
  'variantsOf',
  'surfaceVariantsOf',
  'surfaceItemVariantsOf',
  'EASE',
  'DUR',
  'SHIFT',
  'ENTER_BLUR',
  'SPRING',
]);

// ---- design grammar helpers ----
const SEMANTIC_MARGIN_VALUE =
  /^(?:px|xs|sm|md|lg|xl|2xl|3xl|4xl|5xl|card|card-sm|panel|section|section-lg|page)$/;
const SEMANTIC_SPACE_VALUE = /^(?:px|xs|sm|md|lg|xl|2xl|3xl|4xl|5xl)$/;
const PRIMARY_SCOPE_INTRINSIC = new Set(['section', 'header', 'footer']);
const MAX_CLASS_BRANCHES = 32;

// token-literal: a stacking order other than these is a literal where a layer token (--cs-z-*) exists.
const PLAIN_Z_INDEX = new Set([0, 1, -1]);
const Z_INDEX_FIX =
  'Use the layer token for the job: z-(--cs-z-sticky), z-(--cs-z-chrome), z-(--cs-z-popover), z-(--cs-z-dialog), z-(--cs-z-toast), or zIndex: "var(--cs-z-popover)" in style. Only 0, 1 and -1 may be literal.';
/** The integer in `z-[60]`, `-z-[5]`, or `z-[ -2 ]`; undefined for any other utility (tokens, var() references). */
function zIndexLiteral(utility: string): number | undefined {
  const m = utility.match(/^(-?)z-\[\s*(-?\d+)\s*\]$/);
  if (!m) return undefined;
  const n = Number(m[2]);
  return m[1] ? -n : n;
}

// class-variant-override: what a variant owns (fill, depth, ring, edge, radius, inner space) and what only places it.
const VARIANT_OWNED_RE =
  /^(?:bg-|shadow(?:-|$)|(?:inset-)?ring(?:-|$)|border(?:-|$)|rounded(?:-|$)|p[xytrblse]?-)/;
const NOT_VARIANT_OWNED_RE =
  /^(?:bg-(?:fixed|local|scroll|clip-|origin-|repeat|no-repeat|blend-|center|top|bottom|left|right|cover|contain|auto|size-|position-|none)|border-(?:solid|dashed|dotted|double|hidden|none|collapse|separate|spacing))/;
/** Tags of inline text, where text-title* also sizes figures, codes and glyphs. */
const INLINE_TEXT_TAGS = new Set([
  'span',
  'strong',
  'b',
  'em',
  'code',
  'kbd',
  'time',
  'data',
  'output',
]);
/** The variant of a component that has no padding of its own, so padding on it restyles nothing. */
const WITHOUT_PADDING: ReadonlyMap<string, string> = new Map([
  ['Textarea', 'bare'],
  ['PickerTrigger', 'bare'],
  ['Card', 'ghost'],
]);
const PSEUDO_ELEMENT_VARIANTS = new Set([
  'before',
  'after',
  'placeholder',
  'file',
  'marker',
  'selection',
  'first-letter',
  'first-line',
  'backdrop',
]);
/** A class that restyles what the component's variant prop owns, on the element itself and not only on focus. */
function isVariantOwnedClass(t: ClassToken): boolean {
  if (!VARIANT_OWNED_RE.test(t.utility) || NOT_VARIANT_OWNED_RE.test(t.utility)) return false;
  return !t.variants.some(
    (v) =>
      v.includes('focus') ||
      PSEUDO_ELEMENT_VARIANTS.has(v) ||
      v.startsWith('*') ||
      /^\[&[_>+~]/.test(v),
  );
}

type ClassToken = { cls: string; at: number; variants: string[]; utility: string };

/** Space roles (gap-header-body, mt-sections) are spacing too, whichever utility carries them. */
const SPACE_ROLE_VALUES: ReadonlySet<string> = new Set(SPACE_ROLES);

function isPositiveSpaceValue(value: string, allowSurface: boolean): boolean {
  if (value === '0' || value === 'auto' || value === 'reverse') return false;
  if (/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) return Number(value) > 0;
  if ((allowSurface ? SEMANTIC_MARGIN_VALUE : SEMANTIC_SPACE_VALUE).test(value)) return true;
  if (SPACE_ROLE_VALUES.has(value)) return true;
  if (/^\[.+\]$/.test(value)) {
    const inner = value.slice(1, -1).trim();
    if (inner.startsWith('-') || /^0(?:[a-z%]+)?$/i.test(inner)) return false;
    return true;
  }
  if (/^\(--.+\)$/.test(value)) return true;
  return false;
}

function mergeClassBranches(a: ClassToken[][], b: ClassToken[][]): ClassToken[][] {
  if (b.length === 1 && (b[0]?.length ?? 0) === 0) return a;
  if (a.length === 1 && (a[0]?.length ?? 0) === 0) return b;
  const out: ClassToken[][] = [];
  for (const left of a) {
    for (const right of b) {
      out.push([...left, ...right]);
      if (out.length >= MAX_CLASS_BRANCHES) return out;
    }
  }
  return out;
}

function parseClassTokens(
  s: string,
  base: number,
  wholeStart: boolean,
  wholeEnd: boolean,
): ClassToken[] {
  const out: ClassToken[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index === 0 && !wholeStart) continue;
    if (m.index + m[0].length === s.length && !wholeEnd) continue;
    const cls = m[0];
    if (!cls || cls.length > 200) continue;
    const { variants, utility } = splitVariants(cls);
    out.push({ cls, at: base + m.index, variants, utility });
  }
  return out;
}

// ---- motion helpers ----
const MOTION_STYLE_TIME = /^(transition|animation)(Duration|Delay)?$/;
const MOTION_STYLE_CURVE = /^(transition|animation)TimingFunction$/;
const MOTION_STYLE_NUMERIC = /^(transition|animation)(Duration|Delay)$/;
const MOTION_TOKEN_FIX =
  'Use a duration token (duration-quick, swift, base, gentle, slow, or the pair ease-spring duration-spring) and an easing token (ease-standard, ease-out, ease-in-out, ease-drawer). In style, reference var(--cs-duration-base) or var(--cs-ease-standard).';
const OVERSHOOT_FIX =
  'Nothing passes its target. Only a directly manipulated input (a slider thumb) may overshoot, through ease-spring-soft. Elsewhere use ease-standard, ease-out or ease-in-out, or the pair ease-spring duration-spring for a spring.';
/** Literal times and easing curves in a CSS value, ignoring var() references. */
function motionOf(value: string): { times: string[]; curves: string[]; overshoot: string[] } {
  const v = value.replace(/var\([^)]*\)/g, ' ').replace(/_/g, ' ');
  const times = [...v.matchAll(/(^|[^\w.#-])(\d*\.?\d+)(ms|s)\b/g)]
    .filter((m) => Number(m[2]) !== 0)
    .map((m) => `${m[2]}${m[3]}`);
  const curves: string[] = [];
  const overshoot: string[] = [];
  for (const m of v.matchAll(/cubic-bezier\(([^)]*)\)/g)) {
    const nums = (m[1] ?? '')
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number);
    const y = [nums[1], nums[3]].filter((n): n is number => n !== undefined && !Number.isNaN(n));
    (y.some((n) => n > 1 || n < 0) ? overshoot : curves).push(m[0].replace(/\s+/g, ' '));
  }
  for (const m of v.matchAll(/linear\(([^)]*)\)/g)) {
    const stops = (m[1] ?? '').split(',').map((x) => Number(x.trim().split(/\s+/)[0]));
    if (stops.some((n) => !Number.isNaN(n) && (n > 1 || n < 0))) overshoot.push('linear(…)');
  }
  return { times, curves, overshoot };
}

// ---- accessibility helpers ----
// Elements with no interactive role of their own: an onClick here needs a role and a tabIndex (or a real control).
const STATIC_TAGS = new Set([
  'div',
  'span',
  'p',
  'li',
  'ul',
  'ol',
  'section',
  'article',
  'header',
  'footer',
  'main',
  'aside',
  'td',
  'th',
  'tr',
  'dd',
  'dt',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
]);
// Items of composite widgets (listbox, menu, tablist, tree, grid): the container owns focus and keys (roving tabIndex or aria-activedescendant).
const COMPOSITE_ITEM_ROLES = new Set([
  'option',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'tab',
  'treeitem',
  'gridcell',
  'row',
]);
// Icon libraries: a child imported from one of these carries no text of its own.
const ICON_MODULE =
  /(^|[/@-])(icons?|lucide-react|heroicons|phosphor-react|react-icons)(\/|$)|@phosphor-icons|@tabler\/icons|@radix-ui\/react-icons/;
const NAME_ATTR = /^(aria-label|aria-labelledby|title|label)$/;

const isTrue = (a: ts.JsxAttribute | undefined): boolean => {
  if (!a) return false;
  const i = a.initializer;
  if (!i) return true;
  if (ts.isStringLiteral(i)) return i.text === 'true';
  return ts.isJsxExpression(i) && i.expression?.kind === ts.SyntaxKind.TrueKeyword;
};
const numberOf = (a: ts.JsxAttribute | undefined): number | undefined => {
  const i = a?.initializer;
  if (!i) return undefined;
  if (ts.isStringLiteral(i))
    return i.text.trim() !== '' && !Number.isNaN(Number(i.text)) ? Number(i.text) : undefined;
  if (!ts.isJsxExpression(i) || !i.expression) return undefined;
  const e = i.expression;
  if (ts.isNumericLiteral(e)) return Number(e.text);
  if (
    ts.isPrefixUnaryExpression(e) &&
    e.operator === ts.SyntaxKind.MinusToken &&
    ts.isNumericLiteral(e.operand)
  )
    return -Number(e.operand.text);
  return undefined;
};
/** An inline handler that only stops propagation or the default action: a wrapper, not a control. */
const isGuardHandler = (a: ts.JsxAttribute): boolean => {
  const init = a.initializer;
  const e = init && ts.isJsxExpression(init) ? init.expression : undefined;
  if (!e || !(ts.isArrowFunction(e) || ts.isFunctionExpression(e))) return false;
  let body: ts.Node = e.body;
  if (ts.isBlock(body)) {
    const only = body.statements.length === 1 ? body.statements[0] : undefined;
    if (!only || !ts.isExpressionStatement(only)) return false;
    body = only.expression;
  }
  return (
    ts.isCallExpression(body) &&
    ts.isPropertyAccessExpression(body.expression) &&
    /^(stopPropagation|preventDefault)$/.test(body.expression.name.text)
  );
};

// ---- catalog index ----

export type CatalogIndex = {
  byExport: Map<string, CatalogComponent>;
  partByExport: Map<string, CatalogPart>;
  byName: Map<string, CatalogComponent>;
  allExports: Set<string>;
  cardExports: Set<string>;
  primaryScopeExports: Set<string>;
  floatingScopeExports: Set<string>;
  nonCardStructureExports: Set<string>;
  /** Exports (components and parts) whose props include a `variant` axis. */
  variantExports: Set<string>;
};

const CONTROL_EL_OVERRIDE: Record<string, string> = {
  'app-tile': 'button',
  combobox: 'input',
  input: 'input',
  'number-field': 'input',
  'number-stepper': 'input',
  'tag-input': 'input',
  textarea: 'textarea',
};

const FLOATING_SCOPE_IDS = new Set([
  'dialog',
  'sheet',
  'popover',
  'side-panel',
  'command-palette',
  'floating-bar',
  'menu',
  'toast',
]);
/** Non-floating panel scopes that still isolate primary-CTA budgets for compose-multi-primary. */
const PANEL_SCOPE_IDS = new Set(['side-panel']);

function isNonCardStructureComponent(comp: CatalogComponent): boolean {
  if (comp.category === 'structure') return comp.id !== 'alert';
  if (comp.category === 'list') return comp.id !== 'nav-list';
  if (comp.category === 'data') return comp.id === 'table';
  if (comp.category === 'navigation') return comp.parts.some((p) => p.name.endsWith('Content'));
  return false;
}

export function indexCatalog(catalog: Catalog): CatalogIndex {
  const byExport = new Map<string, CatalogComponent>();
  const partByExport = new Map<string, CatalogPart>();
  const byName = new Map<string, CatalogComponent>();
  const cardExports = new Set<string>();
  const primaryScopeExports = new Set<string>();
  const floatingScopeExports = new Set<string>();
  const nonCardStructureExports = new Set<string>();
  const variantExports = new Set<string>();
  for (const comp of Object.values(catalog.components)) {
    for (const [exp, props] of Object.entries(comp.exportProps ?? {}))
      if (props.variant?.values?.length) variantExports.add(exp);
    byName.set(comp.name, comp);
    for (const e of [comp.name, ...(comp.exports ?? [])]) {
      if (!byExport.has(e)) byExport.set(e, comp);
      if (e.endsWith('Header') || e.endsWith('Footer')) primaryScopeExports.add(e);
    }
    if ((comp.flags?.floating && FLOATING_SCOPE_IDS.has(comp.id)) || PANEL_SCOPE_IDS.has(comp.id)) {
      floatingScopeExports.add(comp.name);
    }
    for (const p of comp.parts ?? []) partByExport.set(p.name, p);
    if (
      comp.category === 'card' &&
      (comp.parts.length > 1 || comp.id === 'card' || comp.id.endsWith('-card'))
    )
      cardExports.add(comp.name);
    if (isNonCardStructureComponent(comp)) nonCardStructureExports.add(comp.name);
  }
  return {
    byExport,
    partByExport,
    byName,
    allExports: new Set(byExport.keys()),
    cardExports,
    primaryScopeExports,
    floatingScopeExports,
    nonCardStructureExports,
    variantExports,
  };
}

// Raw elements a Caustic component covers, by component name (looked up in the catalog before suggesting).
const INPUT_TYPES: Record<string, string[]> = {
  checkbox: ['Checkbox'],
  radio: ['RadioGroup'],
  range: ['Slider'],
  number: ['NumberField', 'Input'],
  text: ['Input'],
  email: ['Input'],
  search: ['Input'],
  password: ['Input'],
  url: ['Input'],
  tel: ['Input'],
};
const RAW_TAGS: Record<string, string[]> = {
  button: ['Button', 'IconButton', 'TextLink'],
  select: ['Select'],
  textarea: ['Textarea'],
  dialog: ['Dialog'],
  progress: ['Progress'],
  meter: ['Progress'],
};
const RAW_ROLES: Record<string, string[]> = {
  tab: ['Tabs'],
  switch: ['Switch'],
  dialog: ['Dialog'],
  menu: ['Menu'],
  tooltip: ['Tooltip'],
};

// Deprecation marks on a catalog prop: `deprecated: true` for the prop, and deprecated values either as
// `deprecatedValues: string[]` or as `deprecated: string[]`; `replacement` / `replacements[value]` name the current form.
type Deprecatable = CatalogProp & {
  deprecated?: boolean | string[];
  deprecatedValues?: string[];
  replacement?: string;
  replacements?: Record<string, string>;
};
const deprecatedValues = (def: Deprecatable | undefined) =>
  new Set([
    ...(def?.deprecatedValues ?? []),
    ...(Array.isArray(def?.deprecated) ? def.deprecated : []),
  ]);
/** The current form: an explicit `replacement`, else the "Deprecated: use …" sentence of the description. */
const replacementOf = (def: Deprecatable) =>
  def.replacement ?? def.description?.match(/^deprecated[:.]?\s*use\s+([^.]+)/i)?.[1]?.trim();

type Opening = ts.JsxOpeningElement | ts.JsxSelfClosingElement;
const isIntrinsic = (tag: ts.JsxTagNameExpression) =>
  ts.isIdentifier(tag) && /^[a-z]/.test(tag.text);
const elementOf = (o: Opening): ts.Node => (ts.isJsxOpeningElement(o) ? o.parent : o);
const attrsOf = (o: Opening) => o.attributes.properties;
/** The first line of a source text. */
const firstLine = (s: string): string => s.split('\n')[0] ?? s;
/** Name of the component a function defines (function X, const X = () =>, const X = memo(() =>)), else undefined. */
const definedName = (fn: ts.Node): string | undefined => {
  if (ts.isFunctionDeclaration(fn)) return fn.name?.text;
  if (!ts.isArrowFunction(fn) && !ts.isFunctionExpression(fn)) return undefined;
  let p: ts.Node = fn.parent;
  while (ts.isCallExpression(p) || ts.isParenthesizedExpression(p)) p = p.parent;
  if (p !== fn.parent && !ts.isVariableDeclaration(p)) return undefined; // a callback (map, render prop): keep walking
  return ts.isVariableDeclaration(p) && ts.isIdentifier(p.name) ? p.name.text : undefined;
};
const stringValues = (a: ts.JsxAttribute): { value: string; node: ts.Node }[] => {
  const init = a.initializer;
  if (!init) return [];
  if (ts.isStringLiteral(init)) return [{ value: init.text, node: init }];
  if (!ts.isJsxExpression(init) || !init.expression) return [];
  const out: { value: string; node: ts.Node }[] = [];
  const v = (e: ts.Expression) => {
    if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e))
      out.push({ value: e.text, node: e });
    else if (ts.isConditionalExpression(e)) {
      v(e.whenTrue);
      v(e.whenFalse);
    } else if (ts.isParenthesizedExpression(e)) v(e.expression);
  };
  v(init.expression);
  return out;
};
type Step = 'yes' | 'unknown' | 'nested' | 'skip';
type Ctx = 'yes' | 'no' | 'unknown';

const OVERLAY_MODAL_TAGS = new Set([
  'Dialog',
  'AlertDialog',
  'Drawer',
  'Sheet',
  'Popover',
  'DropdownMenu',
  'CommandDialog',
  'CommandPalette',
  'Modal',
  'Menu',
  'SidePanel',
  'FloatingBar',
  'Toast',
]);
const OVERLAY_PART_SUFFIX_RE = /^(?:Content|Body|Footer|Header|Portal|Overlay|Root|Panel|Dialog)$/;

const isComponentHoc = (call: ts.CallExpression): boolean => {
  const callee = unwrapExpr(call.expression);
  const hocName = ts.isIdentifier(callee)
    ? callee.text
    : ts.isPropertyAccessExpression(callee)
      ? callee.name.text
      : undefined;
  return hocName === 'memo' || hocName === 'forwardRef';
};

const componentOwnerNode = (n: ts.Node): ts.Node => {
  let p = n.parent;
  while (
    ts.isParenthesizedExpression(p) ||
    ts.isAsExpression(p) ||
    ts.isSatisfiesExpression(p) ||
    (ts.isCallExpression(p) && isComponentHoc(p))
  ) {
    p = p.parent;
  }
  return p;
};

type PrimaryCount = { maxCount: number; buttons: Opening[] };
const EMPTY_PRIMARY: PrimaryCount = { maxCount: 0, buttons: [] };
const pickMaxPrimary = (a: PrimaryCount, b: PrimaryCount): PrimaryCount =>
  a.maxCount >= b.maxCount ? a : b;
/** Primary buttons a set of siblings can show at the same time (see `heaviestCompatible`). */
const concurrentPrimary = (
  children: readonly ts.Node[],
  count: (child: ts.Node) => PrimaryCount,
): PrimaryCount => {
  const items = children.map((child) => ({ guard: guardOf(child).guard, count: count(child) }));
  const chosen = heaviestCompatible(
    items.map((item) => ({ guard: item.guard, weight: item.count.maxCount })),
  );
  let maxCount = 0;
  const buttons: Opening[] = [];
  for (const i of chosen) {
    const item = items[i];
    if (!item) continue;
    maxCount += item.count.maxCount;
    buttons.push(...item.count.buttons);
  }
  return { maxCount, buttons };
};

type FnLike =
  | ts.FunctionDeclaration
  | ts.ArrowFunction
  | ts.FunctionExpression
  | ts.MethodDeclaration;

type ScopeBindings = {
  vars: Map<string, ts.Expression[]>;
  helpers: Map<string, FnLike>;
  parent?: ScopeBindings;
};

const collectScopeBindings = (fn: FnLike, parent?: ScopeBindings): ScopeBindings => {
  const vars = new Map<string, ts.Expression[]>();
  const helpers = new Map<string, FnLike>();
  const addVar = (name: string, expr: ts.Expression) => {
    const list = vars.get(name) ?? [];
    list.push(expr);
    vars.set(name, list);
  };
  const walk = (n: ts.Node) => {
    if (ts.isFunctionDeclaration(n) && n.name) {
      helpers.set(n.name.text, n);
      return;
    }
    if (ts.isArrowFunction(n) || ts.isFunctionExpression(n)) return;
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer) {
      const init = unwrapExpr(n.initializer);
      if (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) {
        helpers.set(n.name.text, init);
        return;
      }
      addVar(n.name.text, n.initializer);
    } else if (
      ts.isBinaryExpression(n) &&
      n.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isIdentifier(n.left)
    ) {
      addVar(n.left.text, n.right);
    }
    ts.forEachChild(n, walk);
  };
  if (fn.body) walk(fn.body);
  return parent ? { vars, helpers, parent } : { vars, helpers };
};

const componentFnName = (n: FnLike): string | undefined => {
  if (ts.isFunctionDeclaration(n)) return n.name?.text;
  if (ts.isMethodDeclaration(n)) {
    return ts.isClassDeclaration(n.parent) && n.parent.name ? n.parent.name.text : 'render';
  }
  const owner = componentOwnerNode(n);
  return ts.isVariableDeclaration(owner) && ts.isIdentifier(owner.name)
    ? owner.name.text
    : undefined;
};

const isDefaultExported = (n: ts.Node): boolean => {
  if (ts.isFunctionDeclaration(n)) {
    const mods = ts.getModifiers(n);
    return Boolean(mods?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword));
  }
  const owner = componentOwnerNode(n);
  return ts.isExportAssignment(owner) && !owner.isExportEquals;
};

/**
 * A top line that needs no top padding: a row of a fixed height that centres its content, the outline of a box (the line
 * goes on along another side), or the edge of a pane that fills the space left and scrolls its own content.
 */
const isRowOrPaneEdge = (branch: ClassToken[]): boolean => {
  const has = (re: RegExp) => branch.some((t) => t.variants.length === 0 && re.test(t.utility));
  return (
    (has(/^h-(?!auto$|full$|fit$|min$|max$)/) && has(/^(?:place-)?items-center$/)) ||
    has(/^border-[selrx]$/) ||
    (has(/^flex-1$/) && has(/^min-h-0$/))
  );
};

/** `copied` matches the module specifiers of components copied into the app by `caustic add` (see check/index.ts). */
export function analyzeFile(
  fileName: string,
  text: string,
  idx: CatalogIndex,
  theme: Theme | undefined,
  enabled: Set<RuleId>,
  isCausticSlot: SlotTest,
  copied?: RegExp,
  resolveBarrel?: BarrelResolver,
): RawFinding[] {
  const kind = /\.[jt]sx$/.test(fileName)
    ? ts.ScriptKind.TSX
    : /\.jsx?$|\.[mc]js$/.test(fileName)
      ? ts.ScriptKind.JSX
      : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(
    fileName,
    text,
    ts.ScriptTarget.Latest,
    true,
    kind === ts.ScriptKind.JSX ? ts.ScriptKind.TSX : kind,
  );
  const findings: RawFinding[] = [];
  const pos = (p: number) => {
    const lc = sf.getLineAndCharacterOfPosition(p);
    return { line: lc.line + 1, column: lc.character + 1 };
  };
  const report = (
    rule: RuleId,
    at: number,
    snippet: string,
    message: string,
    fix: string,
    severity?: Severity,
  ) => {
    if (!enabled.has(rule)) return;
    findings.push({
      rule,
      severity: severity ?? defined(ruleById.get(rule), 'a known rule id').severity,
      ...pos(at),
      snippet: oneLine(snippet),
      message,
      fix,
    });
  };

  // ---- imports from @caustic-ui/react ----
  const locals = new Map<string, string>(); // local name → export name
  const namespaces = new Set<string>();
  const barrelNamespaces = new Map<string, ReadonlyMap<string, string>>();
  let usesCaustic = false;
  const iconLocals = new Set<string>(); // local names imported from an icon library
  const reportUnknownImport = (imported: string, node: ts.Node) => {
    if (idx.allExports.has(imported) || NON_COMPONENT_EXPORTS.has(imported)) return;
    const near = closest(imported, idx.allExports, 3);
    const fix = near.length
      ? `Did you mean ${near.join(', ')}? Run \`${run('find "<need>"')}\` to pick a component.`
      : `Run \`${run('list')}\` or \`${run('find "<need>"')}\` to pick a component that exists.`;
    // Lower-case names may be utilities (cardVariants …) the catalog does not list: advisory only.
    report(
      'component-unknown',
      node.getStart(),
      node.getText(),
      `"${imported}" is not exported by @caustic-ui/react.`,
      fix,
      /^[A-Z]/.test(imported) ? undefined : 'advisory',
    );
  };
  for (const st of sf.statements) {
    if (
      ts.isImportDeclaration(st) &&
      ts.isStringLiteral(st.moduleSpecifier) &&
      ICON_MODULE.test(st.moduleSpecifier.text) &&
      st.importClause &&
      !st.importClause.isTypeOnly
    ) {
      const ic = st.importClause;
      if (ic.name) iconLocals.add(ic.name.text);
      if (ic.namedBindings && ts.isNamedImports(ic.namedBindings))
        for (const el of ic.namedBindings.elements)
          if (!el.isTypeOnly) iconLocals.add(el.name.text);
    }
    if (!ts.isImportDeclaration(st) || !ts.isStringLiteral(st.moduleSpecifier)) continue;
    const clause = st.importClause;
    if (!clause || clause.isTypeOnly) continue;
    const spec = st.moduleSpecifier.text;
    const isDirect = spec === PACKAGE || Boolean(copied?.test(spec));
    if (isDirect) {
      if (clause.namedBindings && ts.isNamespaceImport(clause.namedBindings)) {
        namespaces.add(clause.namedBindings.name.text);
        usesCaustic = true;
      }
      if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        for (const el of clause.namedBindings.elements) {
          if (el.isTypeOnly) continue;
          usesCaustic = true;
          const imported = (el.propertyName ?? el.name).text;
          locals.set(el.name.text, imported);
          reportUnknownImport(imported, el);
        }
      }
      continue;
    }
    const barrel = resolveBarrel?.(fileName, spec);
    if (!barrel) continue;
    if (clause.name) {
      const def = barrel.named.get('default');
      if (def) {
        locals.set(clause.name.text, def);
        usesCaustic = true;
        reportUnknownImport(def, clause.name);
      } else if (barrel.wrappers.has('default')) {
        usesCaustic = true;
      }
    }
    if (clause.namedBindings && ts.isNamespaceImport(clause.namedBindings)) {
      if (barrel.star) {
        namespaces.add(clause.namedBindings.name.text);
        usesCaustic = true;
      } else if (barrel.named.size > 0 || barrel.wrappers.size > 0) {
        barrelNamespaces.set(clause.namedBindings.name.text, barrel.named);
        usesCaustic = true;
      }
    }
    if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
      for (const el of clause.namedBindings.elements) {
        if (el.isTypeOnly) continue;
        const imported = (el.propertyName ?? el.name).text;
        const mapped = barrel.named.get(imported);
        if (mapped) {
          locals.set(el.name.text, mapped);
          usesCaustic = true;
          reportUnknownImport(mapped, el);
        } else if (
          barrel.star &&
          (idx.allExports.has(imported) || NON_COMPONENT_EXPORTS.has(imported))
        ) {
          locals.set(el.name.text, imported);
          usesCaustic = true;
        } else if (barrel.namespaces.has(imported)) {
          namespaces.add(el.name.text);
          usesCaustic = true;
        } else if (barrel.wrappers.has(imported)) {
          usesCaustic = true;
        }
      }
    }
  }

  const resolveTag = (tag: ts.JsxTagNameExpression): string | undefined => {
    if (ts.isIdentifier(tag)) return locals.get(tag.text);
    if (ts.isPropertyAccessExpression(tag)) {
      if (ts.isIdentifier(tag.expression)) {
        const left = tag.expression.text,
          right = tag.name.text;
        if (namespaces.has(left)) return right;
        const barrelNs = barrelNamespaces.get(left)?.get(right);
        if (barrelNs) return barrelNs;
        const base = locals.get(left);
        if (base && idx.allExports.has(base + right)) return base + right; // Card.Header → CardHeader
      } else if (
        ts.isPropertyAccessExpression(tag.expression) &&
        ts.isIdentifier(tag.expression.expression)
      ) {
        const nsName = tag.expression.expression.text;
        if (namespaces.has(nsName)) {
          const base = tag.expression.name.text,
            right = tag.name.text;
          if (idx.allExports.has(base + right)) return base + right; // C.Card.Header → CardHeader
          return `${base}.${right}`;
        }
        const barrelBase = barrelNamespaces.get(nsName)?.get(tag.expression.name.text);
        if (barrelBase && idx.allExports.has(barrelBase + tag.name.text)) {
          return barrelBase + tag.name.text;
        }
      }
    }
    return undefined;
  };
  const isNamespaceTag = (tag: ts.JsxTagNameExpression): boolean =>
    ts.isPropertyAccessExpression(tag) &&
    ((ts.isIdentifier(tag.expression) && namespaces.has(tag.expression.text)) ||
      (ts.isPropertyAccessExpression(tag.expression) &&
        ts.isIdentifier(tag.expression.expression) &&
        namespaces.has(tag.expression.expression.text)));
  const tagText = (tag: ts.JsxTagNameExpression) => tag.getText(sf);

  // ---- local components & const bindings (for walking up and resolving indirect class/style refs) ----
  const localFns = new Map<string, ts.Node>();
  const usagesOf = new Map<string, ts.Node[]>();
  const constExprs = new Map<string, ts.Expression>();
  const constCounts = new Map<string, number>();
  const scan = (n: ts.Node) => {
    if (ts.isFunctionDeclaration(n) && n.name) localFns.set(n.name.text, n);
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer) {
      if (ts.isVariableDeclarationList(n.parent) && n.parent.flags & ts.NodeFlags.Const) {
        const name = n.name.text;
        const nextCount = (constCounts.get(name) ?? 0) + 1;
        constCounts.set(name, nextCount);
        if (nextCount === 1) constExprs.set(name, unwrapExpr(n.initializer));
        else constExprs.delete(name);
      }
      let init: ts.Node = unwrapExpr(n.initializer);
      while (ts.isCallExpression(init) && init.arguments[0]) init = init.arguments[0]; // memo(forwardRef(fn))
      if (ts.isArrowFunction(init) || ts.isFunctionExpression(init))
        localFns.set(n.name.text, init);
    }
    if (
      (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) &&
      ts.isIdentifier(n.tagName)
    ) {
      const list = usagesOf.get(n.tagName.text) ?? [];
      list.push(elementOf(n));
      usagesOf.set(n.tagName.text, list);
    }
    ts.forEachChild(n, scan);
  };
  scan(sf);

  const rendersMatching = (fn: ts.Node, match: (exp: string | undefined) => boolean): boolean => {
    let found = false;
    const v = (n: ts.Node) => {
      if (found) return;
      if (
        (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) &&
        match(resolveTag(n.tagName))
      ) {
        found = true;
        return;
      }
      ts.forEachChild(n, v);
    };
    v(fn);
    return found;
  };

  /**
   * Walks from a JSX element up its tree (through children, prop slots, callbacks such as map, and the in-file usages
   * of the local component that returns it) and asks `test` about each enclosing element.
   * 'yes' when a matching ancestor exists; 'no' when the tree is complete and has none; 'unknown' when the tree leaves
   * the file (an exported component returning it at its root, a variable, an imported wrapper component).
   */
  const contextOf = (
    start: ts.Node,
    test: (o: Opening) => Step,
    entryNested: Ctx,
    depth = 0,
    nestedIn = false,
    seen = new Set<string>(),
  ): Ctx => {
    let unknown = false,
      nested = nestedIn;
    let prev: ts.Node = start;
    for (let n: ts.Node | undefined = start.parent; n; prev = n, n = n.parent) {
      let o: Opening | undefined;
      if (ts.isJsxElement(n) && prev !== n.openingElement) o = n.openingElement;
      else if (ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) o = n; // reached through a prop slot
      if (o) {
        const r = test(o);
        if (r === 'yes') return 'yes';
        if (r === 'unknown') unknown = true;
        if (r === 'nested') nested = true;
        continue;
      }
      if (ts.isFunctionDeclaration(n) || ts.isArrowFunction(n) || ts.isFunctionExpression(n)) {
        const name = definedName(n);
        if (name === undefined) continue;
        if (!/^[A-Z]/.test(name) || unknown) return 'unknown';
        const uses: ts.Node[] = seen.has(name) ? [] : (usagesOf.get(name) ?? []);
        if (!uses.length || depth >= 3) return nested ? entryNested : 'unknown';
        const next = new Set(seen).add(name);
        const results = uses.map((u) => contextOf(u, test, entryNested, depth + 1, nested, next));
        if (results.includes('yes')) return 'yes';
        return results.every((r) => r === 'no') ? 'no' : 'unknown';
      }
      if (ts.isVariableDeclaration(n) || ts.isSourceFile(n) || ts.isClassDeclaration(n))
        return 'unknown';
    }
    return 'unknown';
  };

  /**
   * Test for compose-outside-parent: inside any export of the part's own component ('yes'). Another Caustic component
   * in between may compose the part on purpose (MessageCode in AgentRequestProse), so it makes the answer 'unknown';
   * plain elements and fragments are transparent.
   */
  const parentTest =
    (comp: CatalogComponent, allowed: Set<string>) =>
    (o: Opening): Step => {
      const tag = o.tagName;
      if (isIntrinsic(tag)) return 'nested';
      const exp = resolveTag(tag);
      if (exp) return allowed.has(exp) ? 'yes' : 'unknown';
      const name = tagText(tag);
      if (name === 'Fragment' || name === 'React.Fragment') return 'skip';
      const local = ts.isIdentifier(tag) ? localFns.get(tag.text) : undefined;
      if (local) return rendersMatching(local, (e) => !!e && allowed.has(e)) ? 'yes' : 'nested';
      return 'unknown'; // a component from another file may render the parent
    };

  // ---- class strings ----
  const isDisabledCondition = (expr: ts.Expression): boolean => {
    const t = expr.getText(sf).trim();
    return /disabled/i.test(t) && !t.startsWith('!');
  };
  const isNegatedDisabledCondition = (expr: ts.Expression): boolean =>
    /^!.*disabled/i.test(expr.getText(sf).trim());
  const lookupObjectProps = (
    expr: ts.Expression,
    key: string | undefined,
    seenIds: Set<string>,
  ): { props: ts.Expression[]; nextSeen: Set<string> } | undefined => {
    const target = unwrapExpr(expr);
    if (!ts.isIdentifier(target) || seenIds.has(target.text)) return undefined;
    const resolved = constExprs.get(target.text);
    if (!resolved || !ts.isObjectLiteralExpression(resolved)) return undefined;
    const nextSeen = new Set(seenIds).add(target.text);
    const named: ts.Expression[] = [];
    const all: ts.Expression[] = [];
    for (const prop of resolved.properties) {
      if (!ts.isPropertyAssignment(prop)) continue;
      all.push(prop.initializer);
      if (key !== undefined) {
        const propKey =
          ts.isIdentifier(prop.name) ||
          ts.isStringLiteral(prop.name) ||
          ts.isNoSubstitutionTemplateLiteral(prop.name)
            ? prop.name.text
            : undefined;
        if (propKey === key) named.push(prop.initializer);
      }
    }
    return { props: named.length ? named : all, nextSeen };
  };
  const seenStrings = new Set<ts.Node>();
  const seenDisabledStrings = new Set<ts.Node>();
  /**
   * token-literal: a literal colour is an error. A literal length is a warning (page layout widths and grid tracks are
   * legitimate in a consumer's screen), except where tokens cover it: type, radius and shadow stay errors.
   */
  const reportLiterals = (
    lits: string[],
    tokenised: boolean,
    at: number,
    snippet: string,
    lead: string,
    fix: string,
  ) => {
    const lengths = lits.filter((l) => /\d(px|rem)$/.test(l));
    const colours = lits.filter((l) => !lengths.includes(l));
    if (colours.length)
      report('token-literal', at, snippet, `${lead} the colour ${colours.join(', ')}.`, fix);
    if (lengths.length)
      report(
        'token-literal',
        at,
        snippet,
        `${lead} ${lengths.join(', ')}${tokenised ? ' where a token exists' : ''}.`,
        fix,
        tokenised ? 'error' : 'warning',
      );
  };
  const reportMotion = (at: number, snippet: string, subject: string, value: string) => {
    const m = motionOf(value);
    const lits = [...m.times, ...m.curves];
    if (lits.length)
      report(
        'motion-literal',
        at,
        snippet,
        `${subject} hard-codes ${lits.join(', ')}.`,
        MOTION_TOKEN_FIX,
      );
    if (m.overshoot.length)
      report(
        'motion-overshoot',
        at,
        snippet,
        `${subject} uses an easing that overshoots its target (${m.overshoot.join(', ')}).`,
        OVERSHOOT_FIX,
      );
  };
  const checkMotionClass = (
    cls: string,
    utility: string,
    arb: { value: string; property?: string } | undefined,
    at: number,
  ) => {
    if (!arb) return;
    const root = arb.property ? undefined : utility.slice(0, utility.indexOf('-['));
    if (
      arb.property
        ? /^(transition|animation)(-duration|-delay|-timing-function)?$/.test(arb.property)
        : ['duration', 'delay', 'ease', 'animate'].includes(root ?? '')
    ) {
      reportMotion(at, cls, `"${cls}"`, arb.value);
    }
  };
  const checkSpaceRoles = (cls: string, utility: string, at: number) => {
    const misuse = spaceRoleMisuse(utility);
    if (misuse) {
      const { role, family } = misuse;
      report(
        'space-role-misuse',
        at,
        cls,
        family === 'gap'
          ? `"${cls}" puts the inset role ${role} in a gap: ${role} pads a box, it does not space siblings.`
          : `"${cls}" puts the gap role ${role} in a padding: ${role} spaces siblings, it does not pad a box.`,
        family === 'gap'
          ? `Keep ${role} for the padding of its box (p-${role}) and space the children with the gap role that names their relationship (gap-fields, gap-blocks, gap-cards). \`npx @caustic-ui/cli grammar\` lists every role and its kind.`
          : `Keep ${role} for the gap between siblings (gap-${role}) and pad the box with the inset role that names it (p-card, p-dialog, p-popover). \`npx @caustic-ui/cli grammar\` lists every role and its kind.`,
      );
    }
    const raw = spaceRawStep(utility);
    if (raw) {
      const prefix = utility.slice(0, utility.lastIndexOf('-'));
      const roleKind =
        raw.family === 'gap' ? 'gap' : raw.family === 'inset' ? 'inset' : 'gap or inset';
      const candidates = raw.roles.map((role) => `${prefix}-${role}`).join(', ');
      report(
        'space-raw-step',
        at,
        cls,
        `"${cls}" is a raw spacing step; it keeps its size in every theme and density and does not say what the space is for.`,
        raw.roles.length > 0
          ? `Name the relationship this space shows and use the role for it. ${roleKind[0]?.toUpperCase() ?? ''}${roleKind.slice(1)} roles with the same default size: ${candidates}. Take one only if it names this relationship; the same size is not a reason to pick it. \`npx @caustic-ui/cli grammar\` lists every role.`
          : `Name the relationship this space shows and use the role for it; no ${roleKind} role has this default size, so the size changes with the role. \`npx @caustic-ui/cli grammar\` lists every role.`,
      );
    }
  };
  const checkClassToken = (
    cls: string,
    at: number,
    inDisabledCtx = false,
    disabledOnly = false,
  ) => {
    if (!cls || cls.length > 200) return;
    const { variants, utility } = splitVariants(cls);
    if (disabledOnly) {
      if (inDisabledCtx && isDisabledOpacityClass(utility, [...variants, 'disabled'])) {
        report(
          'color-disabled-opacity',
          at,
          cls,
          `"${cls}" fades disabled UI with opacity instead of disabled semantic tokens.`,
          'Use disabled color tokens (bg-surface-muted, text-text-disabled, border-border-subtle) instead of opacity-*.',
        );
      }
      return;
    }
    if (variants.includes('dark')) {
      report(
        'token-dark-variant',
        at,
        cls,
        `"${cls}" uses the dark: variant.`,
        `Drop the dark: variant${variants.length > 1 || utility ? ` and keep "${[...variants.filter((v) => v !== 'dark'), utility].join(':')}"` : ''}; the semantic tokens switch with the theme.`,
      );
    }
    const arb = arbitraryValue(utility);
    if (arb && !arb.property?.startsWith('--')) {
      const root = arb.property ? '' : utility.slice(0, utility.indexOf('-['));
      const isGridTrack = arb.property
        ? /^grid-template-(columns|rows)$/.test(arb.property)
        : root === 'grid-cols' || root === 'grid-rows';
      if (!isGridTrack) {
        const textual =
          ['content', 'font', 'grid-areas', 'animate', 'transition'].includes(root) ||
          (arb.property &&
            /^(content|font-family|grid-template-areas|grid-area|transition-property|will-change|(?:-webkit-)?mask-image)$/.test(
              arb.property,
            ));
        const lits = literalsIn(arb.value, {
          namedColors: !textual,
          mask: isMaskProperty(arb.property ?? root),
        });
        const tokenised = arb.property
          ? TOKENISED_PROPERTY.test(arb.property)
          : TOKENISED_ROOT.test(root);
        reportLiterals(
          lits,
          tokenised,
          at,
          cls,
          `"${cls}" hard-codes`,
          'Use a token utility (bg-surface, text-small font-medium, rounded-md, shadow-md …) or var(--cs-*) inside the brackets. Only the hairlines 0.5px, 1px, 1.5px and 2px may be literal.',
        );
      }
    }
    checkMotionClass(cls, utility, arb, at);
    const z = zIndexLiteral(utility);
    if (z !== undefined && !PLAIN_Z_INDEX.has(z))
      report('token-literal', at, cls, `"${cls}" hard-codes the stacking order ${z}.`, Z_INDEX_FIX);
    if (BANNED_WEIGHT_UTILS.has(utility)) {
      report(
        'typo-semibold-banned',
        at,
        cls,
        `"${cls}" uses ${utility}, which is disallowed in Caustic typography.`,
        'Use font-medium (500) for labels, font-normal (400) for headings, body copy, and stats, or font-emphasis for emphasised words inside body text.',
      );
    }
    if (RAW_MEASURE_RE.test(utility)) {
      const measures = Object.entries(MEASURE_CH)
        .map(([k, v]) => `max-w-${k} (${v})`)
        .join(', ');
      report(
        'typo-raw-measure',
        at,
        cls,
        `"${cls}" uses a raw character-width measure.`,
        `Use a semantic measure token: ${measures}.`,
      );
    }
    if (isPlaceholderNonTokenClass(cls)) {
      report(
        'typo-placeholder-token',
        at,
        cls,
        `"${cls}" uses a non-placeholder colour token for placeholder text.`,
        'Use placeholder:text-text-placeholder (or placeholder:text-text-disabled when disabled).',
      );
    }
    if (LEGACY_SPACE_RE.test(utility)) {
      report(
        'layout-polar-ladder',
        at,
        cls,
        `"${cls}" uses a deprecated legacy spacing shim.`,
        `Use canonical Polar spacing utilities (${SPACE_CANONICAL_PX.join(', ')}) or short semantic tokens (gap-sm, p-card).`,
      );
    }
    const offPolar = (OFF_POLAR_SPACING_RE.exec(utility) ??
      OFF_POLAR_SIDE_SPACING_RE.exec(utility))?.[1];
    if (offPolar !== undefined) {
      const px = Number(offPolar);
      const up = SPACE_CANONICAL_PX.find((step) => step > px);
      const down = SPACE_CANONICAL_PX.toReversed().find((step) => step < px);
      report(
        'layout-polar-ladder',
        at,
        cls,
        `"${cls}" uses an off-Polar intermediate spacing step.`,
        `Snap to the Polar canonical ladder: ${SPACE_CANONICAL_PX.join(', ')}. ${px} sits between ${down} and ${up}: round up to ${up}, or down to ${down} when the box has a fixed height or must not grow.`,
      );
    }
    if (usesCaustic) checkSpaceRoles(cls, utility, at);
    if (utility === 'box-content') {
      report(
        'geometry-slot-override',
        at,
        cls,
        '"box-content" breaks Caustic border-box layout geometry.',
        'Keep border-box sizing (the global reset) and size with token utilities.',
      );
    } else if (isSlotOverrideClass(utility, variants)) {
      report(
        'geometry-slot-override',
        at,
        cls,
        `"${cls}" imposes an unconditional high-specificity descendant text-text override.`,
        'Let child slots own their own ink hierarchy instead of forcing text-text from an ancestor selector.',
      );
    }
    if (isDisabledOpacityClass(utility, inDisabledCtx ? [...variants, 'disabled'] : variants)) {
      report(
        'color-disabled-opacity',
        at,
        cls,
        `"${cls}" fades disabled UI with opacity instead of disabled semantic tokens.`,
        'Use disabled color tokens (bg-surface-muted, text-text-disabled, border-border-subtle) instead of opacity-*.',
      );
    }
    const timing = utility.match(/^(duration|delay)-(\d+)$/);
    if (timing)
      report(
        'token-literal',
        at,
        cls,
        `"${cls}" hard-codes ${timing[2]}ms.`,
        'use duration-quick (120), swift (180), base (220), gentle (280), slow (400) or a spring pair (ease-spring duration-spring)',
        'warning',
      );
    if (theme && enabled.has('token-unknown-class') && looksLikeUtility(cls, theme.vocabulary)) {
      const v = theme.verdict(cls);
      if (v) {
        const near = theme.suggest(cls);
        if (v.kind === 'variant') {
          report(
            'token-unknown-class',
            at,
            cls,
            `"${cls}": the Caustic theme has no ${v.variant ? `"${v.variant}:"` : 'such'} variant.`,
            (near.length ? `Nearest variants: ${near.join(', ')}. ` : '') +
              (/^(sm|md|lg|xl|\d?xl|min|max)(-|$)/.test(v.variant ?? '')
                ? 'The theme has no viewport breakpoints; use Caustic layout primitives (AutoGrid, BentoGrid, SplitLayout, Switcher, PageContainer) or container queries (@container on a parent, then @min-[30rem]:).'
                : 'Use a variant the theme defines (hover:, focus-visible:, data-[state=open]:, aria-selected:, group-hover: …).'),
          );
        } else {
          report(
            'token-unknown-class',
            at,
            cls,
            `"${cls}" is not a utility of the Caustic theme.`,
            near.length
              ? `Nearest token utilities: ${near.join(', ')}.`
              : `Run \`${run('tokens')}\` for the token utilities.`,
          );
        }
      }
    }
  };
  const tokensOf = (
    s: string,
    base: number,
    wholeStart: boolean,
    wholeEnd: boolean,
    inDisabledCtx = false,
    disabledOnly = false,
  ) => {
    const re = /\S+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(s))) {
      if (m.index === 0 && !wholeStart) continue; // glued to a ${…} before it
      if (m.index + m[0].length === s.length && !wholeEnd) continue; // glued to a ${…} after it
      checkClassToken(m[0], base + m.index, inDisabledCtx, disabledOnly);
    }
  };
  /**
   * css-component-override in classes: a variant that selects a Caustic part (`[&_[data-slot=table-cell]]:px-0`). Only a class
   * list can hold such a variant, so every string of the file is read, also one that is exported or passed on. The classes
   * of one string that restyle the same part are one finding.
   */
  const checkInternalVariants = (
    s: string,
    base: number,
    wholeStart: boolean,
    wholeEnd: boolean,
  ) => {
    if (!enabled.has('css-component-override') || !/data-\[?slot|\.cs-/.test(s)) return;
    const parts = new Map<string, { at: number; selector: string; classes: string[] }>();
    for (const t of parseClassTokens(s, base, wholeStart, wholeEnd)) {
      const selector = internalVariant(t.variants, t.utility, isCausticSlot);
      if (selector === undefined) continue;
      const part = /slot[~|^$*]?=["']?([\w-]+)/.exec(selector)?.[1] ?? selector;
      const hit = parts.get(part) ?? { at: t.at, selector, classes: [] };
      hit.classes.push(t.cls);
      parts.set(part, hit);
    }
    for (const { at, selector, classes } of parts.values())
      report(
        'css-component-override',
        at,
        classes.join(' '),
        `The variant "${selector}" reaches into Caustic component internals.`,
        'Use a component prop (variant, tone, size, radius) or the className of the part itself. If the component has neither, the look is not its API: ask for it upstream instead of selecting the part.',
      );
  };
  const visitClassExpr = (
    e: ts.Node | undefined,
    inFn: boolean,
    seenIds: Set<string> = new Set(),
    inDisabledCtx = false,
  ): void => {
    if (!e) return;
    if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) {
      const alreadySeen = seenStrings.has(e);
      if (alreadySeen && (!inDisabledCtx || seenDisabledStrings.has(e))) return;
      seenStrings.add(e);
      if (inDisabledCtx) seenDisabledStrings.add(e);
      tokensOf(e.text, e.getStart() + 1, true, true, inDisabledCtx, alreadySeen);
    } else if (ts.isTemplateExpression(e)) {
      const alreadySeen = seenStrings.has(e);
      if (alreadySeen && (!inDisabledCtx || seenDisabledStrings.has(e))) return;
      seenStrings.add(e);
      if (inDisabledCtx) seenDisabledStrings.add(e);
      tokensOf(e.head.text, e.head.getStart() + 1, true, false, inDisabledCtx, alreadySeen);
      e.templateSpans.forEach((span, i) => {
        visitClassExpr(span.expression, inFn, seenIds, inDisabledCtx);
        const last = i === e.templateSpans.length - 1;
        tokensOf(
          span.literal.text,
          span.literal.getStart() + 1,
          false,
          last,
          inDisabledCtx,
          alreadySeen,
        );
      });
    } else if (
      ts.isJsxExpression(e) ||
      ts.isParenthesizedExpression(e) ||
      ts.isAsExpression(e) ||
      ts.isSatisfiesExpression(e) ||
      ts.isNonNullExpression(e)
    ) {
      visitClassExpr(e.expression, inFn, seenIds, inDisabledCtx);
    } else if (ts.isIdentifier(e) && !seenIds.has(e.text)) {
      const resolved = constExprs.get(e.text);
      if (resolved) visitClassExpr(resolved, inFn, new Set(seenIds).add(e.text), inDisabledCtx);
    } else if (ts.isElementAccessExpression(e) || ts.isPropertyAccessExpression(e)) {
      const hit = lookupObjectProps(e.expression, accessKeyOf(e), seenIds);
      if (hit) {
        for (const propInit of hit.props)
          visitClassExpr(propInit, inFn, hit.nextSeen, inDisabledCtx);
      }
    } else if (ts.isConditionalExpression(e)) {
      visitClassExpr(e.whenTrue, inFn, seenIds, inDisabledCtx || isDisabledCondition(e.condition));
      visitClassExpr(
        e.whenFalse,
        inFn,
        seenIds,
        inDisabledCtx || isNegatedDisabledCondition(e.condition),
      );
    } else if (ts.isBinaryExpression(e)) {
      const op = e.operatorToken.kind;
      if (op === ts.SyntaxKind.AmpersandAmpersandToken)
        visitClassExpr(e.right, inFn, seenIds, inDisabledCtx || isDisabledCondition(e.left));
      else if (
        op === ts.SyntaxKind.BarBarToken ||
        op === ts.SyntaxKind.QuestionQuestionToken ||
        op === ts.SyntaxKind.PlusToken
      ) {
        visitClassExpr(e.left, inFn, seenIds, inDisabledCtx);
        visitClassExpr(e.right, inFn, seenIds, inDisabledCtx);
      }
    } else if (ts.isArrayLiteralExpression(e)) {
      e.elements.forEach((x) => visitClassExpr(x, inFn, seenIds, inDisabledCtx));
    } else if (
      ts.isCallExpression(e) &&
      ts.isIdentifier(e.expression) &&
      CLASS_FNS.has(e.expression.text)
    ) {
      visitClassCall(e, e.expression.text, inDisabledCtx);
    } else if (ts.isObjectLiteralExpression(e) && inFn) {
      // cn({ 'bg-x': cond }): the keys are classes.
      for (const p of e.properties)
        if (
          ts.isPropertyAssignment(p) &&
          (ts.isStringLiteral(p.name) || ts.isNoSubstitutionTemplateLiteral(p.name))
        )
          visitClassExpr(
            p.name,
            inFn,
            seenIds,
            inDisabledCtx || isDisabledCondition(p.initializer),
          );
    }
  };
  const visitVariantConfig = (
    cfgExpr: ts.Expression | undefined,
    isTv: boolean,
    inDisabledCtx = false,
  ) => {
    const cfg = cfgExpr ? unwrapExpr(cfgExpr) : undefined;
    if (!cfg || !ts.isObjectLiteralExpression(cfg)) return;
    for (const p of cfg.properties) {
      if (!ts.isPropertyAssignment(p)) continue;
      const key =
        ts.isIdentifier(p.name) || ts.isStringLiteral(p.name) ? p.name.text : p.name.getText(sf);
      if (isTv && key === 'base') {
        visitClassExpr(p.initializer, true, new Set(), inDisabledCtx);
      } else if (isTv && key === 'slots') {
        const slotsObj = unwrapExpr(p.initializer);
        if (ts.isObjectLiteralExpression(slotsObj)) {
          for (const s of slotsObj.properties)
            if (ts.isPropertyAssignment(s))
              visitClassExpr(s.initializer, true, new Set(), inDisabledCtx);
        }
      } else if (key === 'variants') {
        const variantsObj = unwrapExpr(p.initializer);
        if (ts.isObjectLiteralExpression(variantsObj)) {
          for (const ax of variantsObj.properties) {
            if (!ts.isPropertyAssignment(ax)) continue;
            const axObj = unwrapExpr(ax.initializer);
            if (!ts.isObjectLiteralExpression(axObj)) continue;
            const axKey =
              ts.isIdentifier(ax.name) || ts.isStringLiteral(ax.name)
                ? ax.name.text
                : ax.name.getText(sf);
            for (const v of axObj.properties) {
              if (!ts.isPropertyAssignment(v)) continue;
              const vKey =
                ts.isIdentifier(v.name) || ts.isStringLiteral(v.name)
                  ? v.name.text
                  : v.name.getText(sf);
              const vDisabled = inDisabledCtx || (/disabled/i.test(axKey) && vKey !== 'false');
              const vInit = unwrapExpr(v.initializer);
              if (isTv && ts.isObjectLiteralExpression(vInit)) {
                for (const slotProp of vInit.properties)
                  if (ts.isPropertyAssignment(slotProp))
                    visitClassExpr(slotProp.initializer, true, new Set(), vDisabled);
              } else {
                visitClassExpr(v.initializer, true, new Set(), vDisabled);
              }
            }
          }
        }
      } else if (key === 'compoundVariants' || (isTv && key === 'compoundSlots')) {
        const arr = unwrapExpr(p.initializer);
        if (ts.isArrayLiteralExpression(arr)) {
          for (const el of arr.elements) {
            const elObj = unwrapExpr(el);
            if (ts.isObjectLiteralExpression(elObj))
              for (const q of elObj.properties)
                if (
                  ts.isPropertyAssignment(q) &&
                  ['className', 'class'].includes(q.name.getText(sf))
                )
                  visitClassExpr(q.initializer, true, new Set(), inDisabledCtx);
          }
        }
      }
    }
  };
  const visitClassCall = (call: ts.CallExpression, fn: string, inDisabledCtx = false) => {
    if (fn === 'cva') {
      visitClassExpr(call.arguments[0], true, new Set(), inDisabledCtx);
      visitVariantConfig(call.arguments[1], false, inDisabledCtx);
      return;
    }
    if (fn === 'tv') {
      const first = call.arguments[0];
      const unwrappedFirst = first ? unwrapExpr(first) : undefined;
      if (unwrappedFirst && ts.isObjectLiteralExpression(unwrappedFirst)) {
        visitVariantConfig(unwrappedFirst, true, inDisabledCtx);
      } else {
        visitClassExpr(first, true, new Set(), inDisabledCtx);
        visitVariantConfig(call.arguments[1], true, inDisabledCtx);
      }
      return;
    }
    for (const a of call.arguments) visitClassExpr(a, true, new Set(), inDisabledCtx);
  };

  // ---- per-element class branches (layout-sibling-margin, geometry-depth-double, ported language rules) ----
  const collectClassBranches = (
    e: ts.Node | undefined,
    inFn: boolean,
    seenIds: Set<string> = new Set(),
  ): ClassToken[][] => {
    if (!e) return [[]];
    if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e))
      return [parseClassTokens(e.text, e.getStart() + 1, true, true)];
    if (ts.isTemplateExpression(e)) {
      let acc: ClassToken[][] = [parseClassTokens(e.head.text, e.head.getStart() + 1, true, false)];
      e.templateSpans.forEach((span, i) => {
        acc = mergeClassBranches(acc, collectClassBranches(span.expression, inFn, seenIds));
        const last = i === e.templateSpans.length - 1;
        acc = mergeClassBranches(acc, [
          parseClassTokens(span.literal.text, span.literal.getStart() + 1, false, last),
        ]);
      });
      return acc;
    }
    if (
      ts.isJsxExpression(e) ||
      ts.isParenthesizedExpression(e) ||
      ts.isAsExpression(e) ||
      ts.isSatisfiesExpression(e) ||
      ts.isNonNullExpression(e)
    ) {
      return collectClassBranches(e.expression, inFn, seenIds);
    }
    if (ts.isIdentifier(e) && !seenIds.has(e.text)) {
      const resolved = constExprs.get(e.text);
      if (resolved) return collectClassBranches(resolved, inFn, new Set(seenIds).add(e.text));
      return [[]];
    }
    if (ts.isElementAccessExpression(e) || ts.isPropertyAccessExpression(e)) {
      const hit = lookupObjectProps(e.expression, accessKeyOf(e), seenIds);
      if (hit) {
        const alts: ClassToken[][] = [];
        for (const propInit of hit.props)
          alts.push(...collectClassBranches(propInit, inFn, hit.nextSeen));
        return alts.length ? alts.slice(0, MAX_CLASS_BRANCHES) : [[]];
      }
      return [[]];
    }
    if (ts.isConditionalExpression(e)) {
      return [
        ...collectClassBranches(e.whenTrue, inFn, seenIds),
        ...collectClassBranches(e.whenFalse, inFn, seenIds),
      ].slice(0, MAX_CLASS_BRANCHES);
    }
    if (ts.isBinaryExpression(e)) {
      const op = e.operatorToken.kind;
      if (op === ts.SyntaxKind.AmpersandAmpersandToken)
        return collectClassBranches(e.right, inFn, seenIds);
      if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken) {
        return [
          ...collectClassBranches(e.left, inFn, seenIds),
          ...collectClassBranches(e.right, inFn, seenIds),
        ].slice(0, MAX_CLASS_BRANCHES);
      }
      if (op === ts.SyntaxKind.PlusToken) {
        return mergeClassBranches(
          collectClassBranches(e.left, inFn, seenIds),
          collectClassBranches(e.right, inFn, seenIds),
        );
      }
      return [[]];
    }
    if (ts.isArrayLiteralExpression(e)) {
      let acc: ClassToken[][] = [[]];
      for (const el of e.elements)
        acc = mergeClassBranches(acc, collectClassBranches(el, inFn, seenIds));
      return acc;
    }
    if (
      ts.isCallExpression(e) &&
      ts.isIdentifier(e.expression) &&
      CLASS_FNS.has(e.expression.text) &&
      e.expression.text !== 'cva' &&
      e.expression.text !== 'tv'
    ) {
      let acc: ClassToken[][] = [[]];
      for (const arg of e.arguments)
        acc = mergeClassBranches(acc, collectClassBranches(arg, true, seenIds));
      return acc;
    }
    if (ts.isObjectLiteralExpression(e) && inFn) {
      const alts: ClassToken[][] = [];
      for (const p of e.properties) {
        if (
          ts.isPropertyAssignment(p) &&
          (ts.isStringLiteral(p.name) || ts.isNoSubstitutionTemplateLiteral(p.name))
        ) {
          alts.push(parseClassTokens(p.name.text, p.name.getStart() + 1, true, true));
        }
      }
      return alts.length ? alts.slice(0, MAX_CLASS_BRANCHES) : [[]];
    }
    return [[]];
  };

  /** Whether every part of a class list can be read in this file, so that a class it does not have is really missing. */
  const classesComplete = (e: ts.Node | undefined, seenIds: Set<string> = new Set()): boolean => {
    if (!e) return true;
    if (ts.isStringLiteralLike(e)) return true;
    if (ts.isTemplateExpression(e))
      return e.templateSpans.every((span) => classesComplete(span.expression, seenIds));
    if (
      ts.isJsxExpression(e) ||
      ts.isParenthesizedExpression(e) ||
      ts.isAsExpression(e) ||
      ts.isSatisfiesExpression(e) ||
      ts.isNonNullExpression(e)
    )
      return classesComplete(e.expression, seenIds);
    if (ts.isIdentifier(e)) {
      if (e.text === 'undefined') return true;
      const resolved = seenIds.has(e.text) ? undefined : constExprs.get(e.text);
      return resolved !== undefined && classesComplete(resolved, new Set(seenIds).add(e.text));
    }
    if (ts.isElementAccessExpression(e) || ts.isPropertyAccessExpression(e)) {
      const hit = lookupObjectProps(e.expression, accessKeyOf(e), seenIds);
      return !!hit?.props.length && hit.props.every((x) => classesComplete(x, hit.nextSeen));
    }
    if (ts.isConditionalExpression(e))
      return classesComplete(e.whenTrue, seenIds) && classesComplete(e.whenFalse, seenIds);
    if (ts.isBinaryExpression(e))
      return (
        (e.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ||
          classesComplete(e.left, seenIds)) &&
        classesComplete(e.right, seenIds)
      );
    if (ts.isArrayLiteralExpression(e)) return e.elements.every((x) => classesComplete(x, seenIds));
    if (ts.isCallExpression(e))
      return (
        ts.isIdentifier(e.expression) &&
        CLASS_FNS.has(e.expression.text) &&
        e.arguments.every((x) => classesComplete(x, seenIds))
      );
    return (
      ts.isObjectLiteralExpression(e) ||
      e.kind === ts.SyntaxKind.NullKeyword ||
      e.kind === ts.SyntaxKind.FalseKeyword
    );
  };
  /**
   * A title size on something that is no heading: a square of a fixed size (a monogram), or inline text such as a figure or
   * a code. Balancing changes nothing in an inline box. A span in a heading, with a block display, or with a written-out
   * phrase still counts as one.
   */
  const isFigure = (owner: { tag?: string | undefined; o: Opening }, branch: ClassToken[]) => {
    const has = (re: RegExp) => branch.some((t) => t.variants.length === 0 && re.test(t.utility));
    if (has(/^size-/)) return true;
    if (owner.tag === undefined || !INLINE_TEXT_TAGS.has(owner.tag)) return false;
    if (has(/^(?:block|inline-block|flex|inline-flex|grid|inline-grid)$/)) return false;
    const el = elementOf(owner.o);
    if (ts.isJsxElement(el)) {
      if (el.children.some((c) => ts.isJsxText(c) && /\S\s+\S/.test(c.text))) return false;
    }
    for (let n: ts.Node | undefined = el.parent; n; n = n.parent)
      if (ts.isJsxElement(n) && /^h[1-6]$/.test(tagText(n.openingElement.tagName))) return false;
    return true;
  };
  // A class string shared through a const, or read again in another branch, is one place: it is reported once per rule.
  const reportedAt = new Set<string>();
  const reportOnce = (...args: Parameters<typeof report>) => {
    const key = `${args[0]}:${args[1]}`;
    if (reportedAt.has(key)) return;
    reportedAt.add(key);
    report(...args);
  };
  const checkElementClasses = (
    init: ts.JsxAttributeValue,
    owner: { tag?: string | undefined; exp?: string | undefined; o: Opening },
  ) => {
    const needMargin = usesCaustic && enabled.has('layout-sibling-margin');
    const needDepth = enabled.has('geometry-depth-double');
    const needBoundaryDouble = enabled.has('geometry-boundary-double');
    const needProx = enabled.has('layout-proximity');
    const needSurfaceInset = usesCaustic && enabled.has('space-surface-inset');
    const needHairline = enabled.has('layout-hairline-padding');
    const needFullRadius = enabled.has('geometry-container-full-radius');
    const needHeadingBal = enabled.has('typo-heading-balance');
    const needKicker = enabled.has('typo-kicker-tracking');
    const needStat = enabled.has('typo-stat-tabular');
    const needEmphasis = usesCaustic && enabled.has('typo-semibold-banned');
    if (
      !needMargin &&
      !needDepth &&
      !needBoundaryDouble &&
      !needProx &&
      !needSurfaceInset &&
      !needHairline &&
      !needFullRadius &&
      !needHeadingBal &&
      !needKicker &&
      !needStat &&
      !needEmphasis
    )
      return;
    const branches = collectClassBranches(init, false);

    if (needMargin) {
      const reported = new Set<string>();
      for (const branch of branches) {
        if (
          branch.some(
            (t) => t.variants.length === 0 && (t.utility === 'absolute' || t.utility === 'fixed'),
          )
        )
          continue;
        const hasTopBorder = branch.some(
          (t) =>
            t.variants.length === 0 &&
            (t.utility === 'border-t' || t.utility.startsWith('border-t-')),
        );
        for (const t of branch) {
          const key = `${t.at}:${t.cls}`;
          if (reported.has(key)) continue;
          if (t.variants.some((v) => v === 'before' || v === 'after')) continue;
          if (t.utility.startsWith('-')) continue;
          // A margin put on a Caustic part from outside is css-component-override, not the space of this element's siblings.
          if (internalVariant(t.variants, t.utility, isCausticSlot) !== undefined) continue;
          const spaceMatch = t.utility.match(/^space-[xy]-(.+)$/);
          if (spaceMatch) {
            const val = spaceMatch[1] ?? '';
            if (isPositiveSpaceValue(val, false)) {
              reported.add(key);
              reportOnce(
                'layout-sibling-margin',
                t.at,
                t.cls,
                `"${t.cls}" spaces siblings with space-x/y instead of parent gap.`,
                'Move sibling spacing to parent flex/grid gap-* (m-0 resets, *-auto alignment, negative optical bleeds, and symmetric border-t + pt-X + mt-X divider bands are allowed).',
              );
            }
            continue;
          }
          const marginMatch = t.utility.match(/^m([trblxyse])?-(.+)$/);
          if (!marginMatch) continue;
          const axis = marginMatch[1];
          const val = marginMatch[2] ?? '';
          if (!isPositiveSpaceValue(val, true)) continue;
          if (
            axis === 't' &&
            t.variants.length === 0 &&
            hasTopBorder &&
            branch.some(
              (u) =>
                u.variants.length === 0 && (u.utility === `pt-${val}` || u.utility === `py-${val}`),
            )
          ) {
            continue;
          }
          reported.add(key);
          reportOnce(
            'layout-sibling-margin',
            t.at,
            t.cls,
            `"${t.cls}" uses a positive sibling margin instead of parent gap.`,
            'Move sibling spacing to parent flex/grid gap-* (m-0 resets, *-auto alignment, negative optical bleeds, and symmetric border-t + pt-X + mt-X divider bands are allowed).',
          );
        }
      }
    }

    if (needDepth) {
      for (const branch of branches) {
        const unprefixed = branch.filter((t) => t.variants.length === 0);
        const edge = unprefixed.find((t) => RESTING_EDGE_RE.test(t.utility));
        const elevation = unprefixed.find((t) => FLOATING_SHADOW_RE.test(t.utility));
        if (edge && elevation) {
          reportOnce(
            'geometry-depth-double',
            elevation.at,
            `${edge.cls} ${elevation.cls}`,
            `Resting edge ("${edge.cls}") and floating shadow ("${elevation.cls}") coexist in the same unprefixed state.`,
            'Use at most one depth cue per state: shadow-edge (or shadow-edge-strong) for resting surfaces, or shadow-sm / shadow-md / shadow-lg for floating surfaces.',
          );
          break;
        }
      }
    }

    if (needBoundaryDouble) {
      for (const branch of branches) {
        const unprefixed = branch.filter((t) => t.variants.length === 0);
        const surface = unprefixed.find((t) => isSurfaceOrWashBgClass(t.utility));
        const borderCue = unprefixed.find((t) => isFourSideBorderClass(t.utility));
        const borderReset = unprefixed.findLast(
          (t) => t.utility === 'border-0' || t.utility === 'border-none',
        );
        // The bento tray (M3) is a recessed fill with its own hairline, so the two are one look there.
        const tray =
          surface?.utility === 'bg-bg-sunken' &&
          unprefixed.some((t) => t.utility === 'border-tray-edge');
        if (surface && borderCue && !tray && !(borderReset && borderReset.at > borderCue.at)) {
          reportOnce(
            'geometry-boundary-double',
            Math.max(surface.at, borderCue.at),
            `${surface.cls} ${borderCue.cls}`,
            `BL1 / GL3 (Single Depth / Boundary Escalation): resting container combines matte surface/wash fill ("${surface.cls}") with a 4-side border ("${borderCue.cls}"). Resting containers should use either a matte surface fill OR a hairline divider, not both simultaneously.`,
            'Drop the 4-side border utility so the matte surface or wash fill carries the boundary alone, or remove the surface fill and use a single-edge hairline divider such as border-t.',
          );
          break;
        }
      }
    }

    if (needProx) {
      for (const branch of branches) {
        const rest = branch.filter((t) => t.variants.length === 0);
        let maxGap: { px: number; t: ClassToken } | null = null;
        let minPad: { px: number; t: ClassToken } | null = null;
        const negBleeds = new Set<number>();
        const surfaceInset = surfaceInsetPx(rest.map((t) => t.utility));
        for (const t of rest) {
          const bleed = t.utility.match(/^-m-(\d+)$/);
          if (bleed) negBleeds.add(Number(bleed[1]));
          const g = gapPx(t.utility, surfaceInset);
          if (g !== null && (maxGap === null || g > maxGap.px)) maxGap = { px: g, t };
          const p = uniformPadPx(t.utility, surfaceInset);
          if (p !== null && p > 0 && (minPad === null || p < minPad.px)) minPad = { px: p, t };
        }
        if (maxGap && minPad && maxGap.px > minPad.px && !negBleeds.has(minPad.px)) {
          reportOnce(
            'layout-proximity',
            maxGap.t.at,
            `${maxGap.t.cls} ${minPad.t.cls}`,
            `Container gap (${maxGap.t.cls}, ${maxGap.px}px) exceeds its padding (${minPad.t.cls}, ${minPad.px}px), inverting Gestalt proximity.`,
            'Keep inner gap <= container padding (Law of Proximity / Containment).',
          );
          break;
        }
      }
    }

    if (needSurfaceInset) {
      for (const branch of branches) {
        const rest = branch.filter((t) => t.variants.length === 0);
        const mismatch = surfacePadMismatch(rest.map((t) => t.utility));
        const stated = rest.findLast((t) => t.utility.startsWith('surface-inset-'));
        if (!mismatch || !stated) continue;
        const sizes = mismatch.at
          .map((m) => `${m.density} inset ${m.insetPx}px, padding ${m.padPx}px`)
          .join('; ');
        reportOnce(
          'space-surface-inset',
          stated.at,
          `${stated.cls} ${mismatch.pad}`,
          `"${stated.cls}" does not match its padding "${mismatch.pad}" (${sizes}), so the space between its parts is a share of an inset it does not have.`,
          'Pad the surface with p-surface, or with the inset role that has the same size in every density (p-card for 24, p-card-sm or p-popover for 16).',
        );
        break;
      }
    }

    // The cells of a table row hold its padding, and a class list with a part this file does not state may hold it too.
    if (needHairline && owner.exp !== 'Separator' && owner.tag !== 'tr' && classesComplete(init)) {
      for (const branch of branches) {
        const bareBorderT = branch.find((t) => t.utility === 'border-t' && t.variants.length === 0);
        if (!bareBorderT) continue;
        const isHairlinePrimitive = branch.some(
          (t) => t.utility === 'h-px' || t.utility === 'h-0' || t.utility === 'h-[1px]',
        );
        const hasPad = branch.some((t) => hasTopPadding(t.utility));
        if (!isHairlinePrimitive && !hasPad && !isRowOrPaneEdge(branch)) {
          reportOnce(
            'layout-hairline-padding',
            bareBorderT.at,
            bareBorderT.cls,
            '"border-t" hairline divider has no pt-*, py-*, or p-* padding on the element.',
            'Pair border-t with pt-*, py-*, or p-* padding so content breathes below the hairline.',
          );
          break;
        }
      }
    }

    if (
      needFullRadius &&
      ((owner.tag && CONTAINER_FULL_RADIUS_TAGS.has(owner.tag)) ||
        (owner.exp && idx.cardExports.has(owner.exp)))
    ) {
      for (const branch of branches) {
        const full = branch.find(
          (t) =>
            t.utility === 'rounded-full' &&
            !t.variants.some((v) => v === 'before' || v === 'after'),
        );
        if (full) {
          reportOnce(
            'geometry-container-full-radius',
            full.at,
            full.cls,
            `Container <${owner.exp ?? owner.tag}> uses rounded-full.`,
            'Reserve rounded-full for single-piece controls, pills, dots, and tracks; use rounded-md/lg/xl for containers.',
          );
          break;
        }
      }
    }

    if (needHeadingBal) {
      for (const branch of branches) {
        const heading = branch.find((t) => HEADING_ROLE_RE.test(t.utility));
        if (
          heading &&
          !branch.some((t) => HEADING_BALANCE_UTILS.has(t.utility)) &&
          !isFigure(owner, branch)
        ) {
          reportOnce(
            'typo-heading-balance',
            heading.at,
            heading.cls,
            `"${heading.cls}" heading omits text-balance, truncate, or whitespace-nowrap.`,
            'Add text-balance (or truncate / whitespace-nowrap for single-line headings).',
          );
          break;
        }
      }
    }

    if (needKicker) {
      for (const branch of branches) {
        const upper = branch.find((t) => t.utility === 'uppercase');
        if (upper && !branch.some((t) => KICKER_TRACKING_UTILS.has(t.utility))) {
          reportOnce(
            'typo-kicker-tracking',
            upper.at,
            upper.cls,
            '"uppercase" is used without tracking-kicker or cs-caption.',
            'Pair uppercase with tracking-kicker (or use cs-caption) so Latin kickers open up and Korean resets to 0em.',
          );
          break;
        }
      }
    }

    if (needEmphasis) {
      for (const branch of branches) {
        const strong = branch.find((t) => t.utility === EMPHASIS_WEIGHT_UTIL);
        if (!strong) continue;
        const heading = branch.find((t) => HEADING_ROLE_RE.test(t.utility));
        const control =
          (owner.tag !== undefined && EMPHASIS_HEADING_TAGS.has(owner.tag)) ||
          owner.exp === 'Button';
        if (!heading && !control) continue;
        reportOnce(
          'typo-semibold-banned',
          strong.at,
          strong.cls,
          `"${strong.cls}" sits on ${heading ? `a heading ("${heading.cls}")` : `<${owner.exp ?? owner.tag}>`}; the emphasis weight is for words inside body text.`,
          'Use font-normal (400) or font-medium (500). If a heading cannot show the difference with those, keep it and add "caustic-disable-next-line typo-semibold-banned: <reason>".',
        );
        break;
      }
    }

    if (needStat) {
      for (const branch of branches) {
        const stat = branch.find((t) => t.utility === 'text-stat');
        if (stat && !branch.some((t) => STAT_TABULAR_UTILS.has(t.utility))) {
          reportOnce(
            'typo-stat-tabular',
            stat.at,
            stat.cls,
            '"text-stat" is used without tabular-nums.',
            'Pair text-stat with tabular-nums so figures stay aligned without layout jitter.',
          );
          break;
        }
      }
    }
  };

  // ---- style objects ----
  const seenStyleObjects = new Set<ts.ObjectLiteralExpression>();
  const checkStyle = (obj: ts.ObjectLiteralExpression, seenIds: Set<string> = new Set()) => {
    for (const p of obj.properties) {
      if (ts.isSpreadAssignment(p)) {
        const target = unwrapExpr(p.expression);
        if (ts.isIdentifier(target) && !seenIds.has(target.text)) {
          const resolved = constExprs.get(target.text);
          if (
            resolved &&
            ts.isObjectLiteralExpression(resolved) &&
            !seenStyleObjects.has(resolved)
          ) {
            seenStyleObjects.add(resolved);
            checkStyle(resolved, new Set(seenIds).add(target.text));
          }
        }
        continue;
      }
      if (!ts.isPropertyAssignment(p)) continue;
      const key = ts.isIdentifier(p.name) || ts.isStringLiteral(p.name) ? p.name.text : undefined;
      if (!key || key.startsWith('--')) continue; // custom properties carry runtime data: allowed
      const v = unwrapExpr(p.initializer);
      if (key === 'zIndex' || key === 'z-index') {
        const z = ts.isNumericLiteral(v)
          ? Number(v.text)
          : ts.isPrefixUnaryExpression(v) &&
              v.operator === ts.SyntaxKind.MinusToken &&
              ts.isNumericLiteral(v.operand)
            ? -Number(v.operand.text)
            : (ts.isStringLiteral(v) || ts.isNoSubstitutionTemplateLiteral(v)) &&
                /^\s*-?\d+\s*$/.test(v.text)
              ? Number(v.text)
              : undefined;
        if (z !== undefined && !PLAIN_Z_INDEX.has(z))
          report(
            'token-literal',
            p.getStart(),
            p.getText(sf),
            `Inline style zIndex hard-codes the stacking order ${z}.`,
            Z_INDEX_FIX,
          );
        continue;
      }
      if (MOTION_STYLE_TIME.test(key) || MOTION_STYLE_CURVE.test(key)) {
        if (ts.isStringLiteral(v) || ts.isNoSubstitutionTemplateLiteral(v))
          reportMotion(p.getStart(), p.getText(sf), `Inline style ${key}`, v.text);
        else if (MOTION_STYLE_NUMERIC.test(key) && ts.isNumericLiteral(v) && Number(v.text) !== 0)
          report(
            'motion-literal',
            p.getStart(),
            p.getText(sf),
            `Inline style ${key} hard-codes ${v.text}ms.`,
            MOTION_TOKEN_FIX,
          );
        continue;
      }
      let lits: string[] = [];
      if (ts.isStringLiteral(v) || ts.isNoSubstitutionTemplateLiteral(v))
        lits = literalsIn(v.text, {
          namedColors: !NON_COLOR_PROPS.has(key),
          mask: isMaskProperty(key),
        });
      else if (ts.isTemplateExpression(v))
        lits = [v.head.text, ...v.templateSpans.map((s) => s.literal.text)].flatMap((t) =>
          literalsIn(t, { namedColors: false, mask: isMaskProperty(key) }),
        );
      else if (LENGTH_PROPS.has(key)) {
        const num = ts.isNumericLiteral(v)
          ? Number(v.text)
          : ts.isPrefixUnaryExpression(v) &&
              v.operator === ts.SyntaxKind.MinusToken &&
              ts.isNumericLiteral(v.operand)
            ? -Number(v.operand.text)
            : undefined;
        if (num !== undefined && num !== 0 && !HAIRLINE_LENGTHS.has(`${Math.abs(num)}px`))
          lits = [`${num}px`];
      }
      reportLiterals(
        lits,
        TOKENISED_STYLE.test(key),
        p.getStart(),
        p.getText(sf),
        `Inline style ${key} hard-codes`,
        'Use a token utility in className. Inline style may only set CSS custom properties (style={{ "--x": value }}) read back by a utility such as bg-(--x).',
      );
    }
  };

  // ---- JSX elements ----
  const attrNamed = (o: Opening, name: string) =>
    attrsOf(o).find(
      (a): a is ts.JsxAttribute => ts.isJsxAttribute(a) && a.name.getText(sf) === name,
    );
  const hasText = (n: ts.Node): boolean => {
    if (ts.isJsxText(n)) return n.text.trim().length > 0;
    if (ts.isJsxExpression(n)) {
      const e = n.expression;
      if (!e) return false;
      if (ts.isJsxElement(e) || ts.isJsxSelfClosingElement(e) || ts.isJsxFragment(e))
        return hasText(e);
      return true; // {label}, {t('save')}, {cond ? a : b}: assume text
    }
    if (ts.isJsxElement(n) || ts.isJsxFragment(n)) return n.children.some(hasText);
    return false;
  };
  const fieldComp = idx.byName.get('Field');
  const labelTest = (o: Opening): Step => {
    const tag = o.tagName;
    if (isIntrinsic(tag)) return ts.isIdentifier(tag) && tag.text === 'label' ? 'yes' : 'nested';
    const exp = resolveTag(tag);
    if (exp) return fieldComp && idx.byExport.get(exp) === fieldComp ? 'yes' : 'nested';
    const local = ts.isIdentifier(tag) ? localFns.get(tag.text) : undefined;
    if (local)
      return rendersMatching(local, (e) => !!e && !!fieldComp && idx.byExport.get(e) === fieldComp)
        ? 'yes'
        : 'nested';
    return tagText(tag).endsWith('Fragment') ? 'skip' : 'unknown';
  };

  const checkComponent = (o: Opening, exp: string, comp: CatalogComponent) => {
    // Every export's props (including events and documented HTML attributes) live on comp.exportProps.
    const props: Record<string, CatalogProp> = comp.exportProps?.[exp] ?? {};
    const part = idx.partByExport.get(exp);
    const hasSpread = attrsOf(o).some((a) => ts.isJsxSpreadAttribute(a));

    // prop-unknown / prop-invalid-value
    if (Object.keys(props).length) {
      const el = part?.el ?? CONTROL_EL_OVERRIDE[comp.id] ?? comp.el;
      const html = htmlAttributes(el);
      const known = new Set(Object.keys(props));
      for (const a of attrsOf(o)) {
        if (!ts.isJsxAttribute(a) || ts.isJsxNamespacedName(a.name)) continue;
        const name = a.name.text;
        if (!known.has(name) && !isPassThrough(name) && !html.has(name)) {
          const near = closest(name, known, 1);
          report(
            'prop-unknown',
            a.getStart(),
            a.getText(sf),
            `<${tagText(o.tagName)}> has no prop "${name}".`,
            (near.length ? `Did you mean ${near[0]}? ` : '') +
              `See \`${run(`show ${comp.id} --depth api`)}\` for its props.`,
          );
          continue;
        }
        const def: Deprecatable | undefined = props[name];
        if (def?.deprecated === true) {
          report(
            'prop-deprecated',
            a.getStart(),
            a.getText(sf),
            `<${tagText(o.tagName)}> ${name} is deprecated.`,
            `${replacementOf(def) ? `Use ${replacementOf(def)}. ` : ''}See \`${run(`show ${comp.id} --depth api`)}\` for the current name.`,
          );
        }
        const oldValues = deprecatedValues(def);
        const values = def?.values;
        for (const { value, node } of stringValues(a)) {
          if (oldValues.has(value)) {
            const use = def?.replacements?.[value];
            report(
              'prop-deprecated',
              node.getStart(),
              a.getText(sf),
              `${name}="${value}" is a deprecated value of <${tagText(o.tagName)}> ${name}.`,
              `${use ? `Use ${use}. ` : ''}Current values: ${(values ?? [])
                .filter((v) => !oldValues.has(v))
                .map((x) => `"${x}"`)
                .join(', ')}.`,
            );
            continue;
          }
          if (!values?.length || values.includes(value)) continue;
          const near = closest(value, values, 1);
          report(
            'prop-invalid-value',
            node.getStart(),
            a.getText(sf),
            `${name}="${value}" is not a value of <${tagText(o.tagName)}> ${name}.`,
            `${near.length ? `Use ${name}="${near[0]}". ` : ''}Values: ${values
              .filter((v) => !oldValues.has(v))
              .map((x) => `"${x}"`)
              .join(', ')}.`,
          );
        }
      }
    }

    // prop-missing-label (the component itself, not its parts)
    if (exp === comp.name && comp.labelRequired && !hasSpread) {
      // A labelling prop of any spelling counts (label, title, inputLabel, uploadLabel, labels={…}, question, legend …),
      // and an id may be the target of <label htmlFor>.
      const labelled = attrsOf(o).some(
        (a) =>
          ts.isJsxAttribute(a) &&
          /label|title|legend|question|heading|^id$/i.test(a.name.getText(sf)),
      );
      const hasTextChild = ts.isJsxOpeningElement(o) && o.parent.children.some(hasText);
      if (!labelled && !hasTextChild && contextOf(elementOf(o), labelTest, 'no') === 'no') {
        report(
          'prop-missing-label',
          o.getStart(),
          o.getText(sf),
          `<${tagText(o.tagName)}> has no accessible name.`,
          'Add aria-label (or label / aria-labelledby), visible text, or wrap it in <Field label="…">.',
        );
      }
    }

    // compose-outside-parent
    if (part?.parent) {
      const allowed = new Set([comp.name, ...(comp.exports ?? []).filter((e) => /^[A-Z]/.test(e))]);
      allowed.delete(exp);
      const importsParent = [...locals.values()].some((e) => allowed.has(e)) || namespaces.size > 0;
      const ctx = contextOf(
        elementOf(o),
        parentTest(comp, allowed),
        importsParent ? 'no' : 'unknown',
      );
      // Unknown context stays silent. The parent is then in another file, or a component in between may take the part; the
      // finding could name neither, so there is nothing to act on.
      if (ctx === 'no') {
        report(
          'compose-outside-parent',
          o.getStart(),
          firstLine(o.getText(sf)),
          `<${exp}> is rendered outside <${comp.name}>.`,
          `Render it inside <${comp.name}>${part.parent !== comp.name ? ` (in <${part.parent}>)` : ''}. See \`${run(`show ${comp.id}`)}\` for the parts.`,
        );
      }
    }

    // compose-decorative-button-tone
    if (
      (exp === 'Button' || exp === 'IconButton') &&
      enabled.has('compose-decorative-button-tone')
    ) {
      const toneAttr = attrNamed(o, 'tone');
      if (toneAttr) {
        for (const { value, node } of stringValues(toneAttr)) {
          if (DECORATIVE_BUTTON_TONES.has(value)) {
            report(
              'compose-decorative-button-tone',
              node.getStart(),
              firstLine(o.getText(sf)),
              `<${exp} tone="${value}"> uses a status color for an interactive button.`,
              'Keep buttons neutral ink (omit tone or tone="neutral") with variant="solid", "soft", or "ghost"; reserve tone="danger" for destructive actions and put status tones on Badge or Alert.',
            );
          }
        }
      }
    }

    // layout-card-in-card. A Card without a variant inside a surface is ghost (EL2): no fill, no line, no padding, so it groups
    // content without a second box.
    const variantAttr = attrNamed(o, 'variant');
    const ghostCard =
      exp === 'Card' &&
      (variantAttr
        ? stringValues(variantAttr).length > 0 &&
          stringValues(variantAttr).every((v) => v.value === 'ghost')
        : !o.attributes.properties.some(ts.isJsxSpreadAttribute));
    if (idx.cardExports.has(exp) && !ghostCard && enabled.has('layout-card-in-card')) {
      let enclosingCard: string | undefined;
      const cardAncestorTest = (ancestor: Opening): Step => {
        const aExp = resolveTag(ancestor.tagName);
        if (aExp && idx.cardExports.has(aExp)) {
          enclosingCard ??= aExp;
          return 'yes';
        }
        return 'nested';
      };
      if (contextOf(elementOf(o), cardAncestorTest, 'no') === 'yes') {
        report(
          'layout-card-in-card',
          o.getStart(),
          firstLine(o.getText(sf)),
          `<${exp}> is nested inside <${enclosingCard ?? 'Card'}> and draws a second box.`,
          'Leave variant unset on the inner Card (it is ghost there) and keep gap-sections above it, or separate the groups with a hairline divider (gap-divider border-t border-border-subtle pt-divider) or a recessed tray of sibling cards (bg-bg-sunken p-tray gap-bento-tiles).',
        );
      }
    }
  };

  const suggestNames = (names: string[]) =>
    names.map((n) => idx.byName.get(n)).filter((c): c is CatalogComponent => !!c);
  const checkRaw = (o: Opening) => {
    if (!usesCaustic || !ts.isIdentifier(o.tagName)) return;
    const tag = o.tagName.text;
    let names: string[] | undefined;
    let what = `<${tag}>`;
    if (tag === 'input') {
      const type = attrNamed(o, 'type');
      const t = type ? stringValues(type)[0]?.value : 'text';
      names = t !== undefined ? INPUT_TYPES[t] : undefined;
      if (type) what = `<input type="${t}">`;
    } else names = RAW_TAGS[tag];
    const role = attrNamed(o, 'role');
    const roleValue = role ? stringValues(role)[0]?.value : undefined;
    if (!names && roleValue && RAW_ROLES[roleValue]) {
      names = RAW_ROLES[roleValue];
      what = `<${tag} role="${roleValue}">`;
    }
    if (!names) return;
    const comps = suggestNames(names);
    if (!comps.length) return;
    const list = comps.map((c) => `${c.name} (\`${run(`show ${c.id}`)}\`)`).join(' or ');
    report(
      'compose-reinvented',
      o.getStart(),
      firstLine(o.getText(sf)),
      `Raw ${what} in a file that uses Caustic.`,
      `Use ${list}; it carries the tokens, states and accessibility.`,
    );
  };

  // ---- accessibility ----
  const isIconChild = (c: ts.Node): boolean => {
    if (ts.isJsxText(c)) return c.text.trim() === '';
    const o = ts.isJsxElement(c) ? c.openingElement : ts.isJsxSelfClosingElement(c) ? c : undefined;
    if (!o) return false;
    if (
      attrsOf(o).some(
        (a) =>
          ts.isJsxSpreadAttribute(a) ||
          (ts.isJsxAttribute(a) && NAME_ATTR.test(a.name.getText(sf))),
      )
    )
      return false;
    if (ts.isJsxElement(c) && c.children.some(hasText)) return false;
    return ts.isIdentifier(o.tagName)
      ? iconLocals.has(o.tagName.text) || o.tagName.text === 'svg'
      : false;
  };
  const checkA11y = (o: Opening) => {
    const tag = ts.isIdentifier(o.tagName) ? o.tagName.text : undefined;
    const intrinsic = isIntrinsic(o.tagName);
    const spread = attrsOf(o).some((a) => ts.isJsxSpreadAttribute(a));
    const tabIndex = attrNamed(o, 'tabIndex');
    const tabValue = numberOf(tabIndex);

    if (tabIndex && tabValue !== undefined && tabValue > 0) {
      report(
        'a11y-tabindex-positive',
        tabIndex.getStart(),
        tabIndex.getText(sf),
        `tabIndex=${tabValue} overrides the natural focus order.`,
        'Use tabIndex={0} to make an element focusable in document order, or tabIndex={-1} for focus set from code; reorder the markup to change the order.',
      );
    }

    const roleAttr = attrNamed(o, 'role');
    const role = roleAttr ? stringValues(roleAttr)[0]?.value : undefined;
    if (
      intrinsic &&
      tag === 'img' &&
      !attrNamed(o, 'alt') &&
      !spread &&
      role !== 'presentation' &&
      role !== 'none'
    ) {
      report(
        'a11y-img-alt',
        o.getStart(),
        firstLine(o.getText(sf)),
        '<img> has no alt attribute.',
        'Add alt="…" describing the image, or alt="" when it is decorative.',
      );
    }

    const onClick = attrNamed(o, 'onClick');
    // An <a> without href takes no focus, so it counts as a plain element too.
    const isStatic =
      tag !== undefined && (STATIC_TAGS.has(tag) || (tag === 'a' && !attrNamed(o, 'href')));
    if (
      intrinsic &&
      tag &&
      isStatic &&
      onClick &&
      !spread &&
      role !== 'presentation' &&
      role !== 'none' &&
      !(role !== undefined && COMPOSITE_ITEM_ROLES.has(role)) &&
      !isTrue(attrNamed(o, 'aria-hidden')) &&
      !isGuardHandler(onClick) &&
      !attrNamed(o, 'onKeyDown') &&
      !attrNamed(o, 'onKeyUp')
    ) {
      const missing = [!roleAttr ? 'role' : '', !tabIndex ? 'tabIndex' : ''].filter(Boolean);
      const message = missing.length
        ? `<${tag}> handles clicks but has no ${missing.join(' and ')}, so keyboard users cannot reach it.`
        : `<${tag}> handles clicks but has no onKeyDown handler, so keyboard users cannot activate it.`;
      report(
        'a11y-click-on-static',
        onClick.getStart(),
        firstLine(o.getText(sf)),
        message,
        'Use a Button (or a link with href) for the action. If it must stay a plain element, add role="button", tabIndex={0} and an onKeyDown handler for Enter and Space.',
      );
    }

    const hidden = attrNamed(o, 'aria-hidden');
    if (isTrue(hidden) && !spread && tabValue !== -1 && !isTrue(attrNamed(o, 'disabled'))) {
      const exp = intrinsic ? undefined : resolveTag(o.tagName);
      const comp = exp ? idx.byExport.get(exp) : undefined;
      const el = intrinsic
        ? tag
        : comp && exp === comp.name
          ? (CONTROL_EL_OVERRIDE[comp.id] ?? comp.el)
          : undefined;
      const type = attrNamed(o, 'type');
      const focusable =
        (tabValue !== undefined && tabValue >= 0) ||
        el === 'button' ||
        el === 'select' ||
        el === 'textarea' ||
        el === 'summary' ||
        (el === 'a' && !!attrNamed(o, 'href')) ||
        (el === 'input' && !(type && stringValues(type)[0]?.value === 'hidden'));
      if (focusable && hidden) {
        report(
          'a11y-aria-hidden-focusable',
          hidden.getStart(),
          firstLine(o.getText(sf)),
          `<${tagText(o.tagName)}> is focusable but has aria-hidden.`,
          'Remove aria-hidden, or take the element out of the tab order as well (tabIndex={-1} and disabled, or render it only when visible).',
        );
      }
    }

    // prop-missing-label for a raw button whose only content is an icon (Button and IconButton are covered through the catalog).
    if (
      intrinsic &&
      tag === 'button' &&
      ts.isJsxOpeningElement(o) &&
      !spread &&
      !attrsOf(o).some((a) => ts.isJsxAttribute(a) && NAME_ATTR.test(a.name.getText(sf)))
    ) {
      const kids = o.parent.children.filter((c) => !(ts.isJsxText(c) && c.text.trim() === ''));
      if (kids.length && kids.every(isIconChild)) {
        report(
          'prop-missing-label',
          o.getStart(),
          firstLine(o.getText(sf)),
          `<${tagText(o.tagName)}> contains only an icon and has no accessible name.`,
          'Add aria-label="…" (or title), or use <IconButton label="…">.',
        );
      }
    }
  };

  // ---- multi-primary emphasis budget (compose-multi-primary) ----
  const primaryScopeName = (o: Opening): string | undefined => {
    if (
      isIntrinsic(o.tagName) &&
      ts.isIdentifier(o.tagName) &&
      PRIMARY_SCOPE_INTRINSIC.has(o.tagName.text)
    )
      return o.tagName.text;
    const exp = resolveTag(o.tagName);
    if (exp && idx.primaryScopeExports.has(exp)) return exp;
    return undefined;
  };
  const floatingScopeName = (o: Opening): string | undefined => {
    const exp = resolveTag(o.tagName);
    if (exp && idx.floatingScopeExports.has(exp)) return exp;
    return undefined;
  };
  const isPrimarySolidButton = (o: Opening): boolean => {
    const tag = resolveTag(o.tagName);
    if (tag !== 'Button' && tag !== 'IconButton') return false;
    const hasSpread = attrsOf(o).some((a) => ts.isJsxSpreadAttribute(a));
    const variantAttr = attrNamed(o, 'variant');
    if (variantAttr) {
      const vals = stringValues(variantAttr);
      if (!vals.length || !vals.every((v) => v.value === 'solid')) return false;
    } else {
      // Button defaults to variant="solid"; IconButton defaults to variant="ghost".
      if (tag === 'IconButton' || hasSpread) return false;
    }
    const toneAttr = attrNamed(o, 'tone');
    if (toneAttr) {
      const vals = stringValues(toneAttr);
      if (vals.length > 0 && vals.every((v) => v.value === 'danger')) return false;
    }
    return true;
  };
  const combinePrimary = (items: PrimaryCount[]): PrimaryCount => {
    let maxCount = 0;
    const buttons: Opening[] = [];
    for (const item of items) {
      maxCount += item.maxCount;
      buttons.push(...item.buttons);
    }
    return { maxCount, buttons };
  };
  const countFloatingOuterTrigger = (o: Opening, scopeRoot: ts.Node): PrimaryCount => {
    const parts: PrimaryCount[] = [];
    for (const p of o.attributes.properties) {
      if (
        ts.isJsxAttribute(p) &&
        ts.isIdentifier(p.name) &&
        (p.name.text === 'trigger' || p.name.text === 'anchor')
      ) {
        parts.push(countPrimaryButtons(p, scopeRoot));
      }
    }
    return combinePrimary(parts);
  };
  const countFloatingInnerAttributes = (o: Opening, scopeRoot: ts.Node): PrimaryCount => {
    const parts: PrimaryCount[] = [];
    for (const p of o.attributes.properties) {
      if (
        !ts.isJsxAttribute(p) ||
        !ts.isIdentifier(p.name) ||
        (p.name.text !== 'trigger' && p.name.text !== 'anchor')
      ) {
        parts.push(countPrimaryButtons(p, scopeRoot));
      }
    }
    return combinePrimary(parts);
  };
  const collectReturnExprs = (node: ts.Node, out: ts.Expression[]): void => {
    if (ts.isReturnStatement(node)) {
      if (node.expression) out.push(node.expression);
      return;
    }
    if (
      ts.isFunctionDeclaration(node) ||
      ts.isFunctionExpression(node) ||
      ts.isArrowFunction(node)
    ) {
      return;
    }
    ts.forEachChild(node, (ch) => collectReturnExprs(ch, out));
  };
  /**
   * Whether every item a list callback draws has a primary button. `false` when an item can also be drawn without one
   * (`item.main ? <Button> : <Button variant="soft">`): the list then picks the item that gets it, and how many it picks is
   * in the data. An item that draws nothing on the other side does not count as a choice.
   */
  const everyItemPrimary = (n: ts.Node, hasPrimary: (n: ts.Node) => boolean): boolean => {
    const every = (branches: readonly ts.Expression[]) =>
      branches.filter((e) => !isEmptyBranch(e)).every((e) => everyItemPrimary(e, hasPrimary));
    if (ts.isBlock(n)) {
      const returned: ts.Expression[] = [];
      collectReturnExprs(n, returned);
      return every(returned);
    }
    if (ts.isConditionalExpression(n)) return every([n.whenTrue, n.whenFalse]);
    if (ts.isParenthesizedExpression(n)) return everyItemPrimary(n.expression, hasPrimary);
    if (!hasPrimary(n)) return false;
    if (ts.isJsxExpression(n)) return !!n.expression && everyItemPrimary(n.expression, hasPrimary);
    if (ts.isJsxFragment(n)) return n.children.some((c) => everyItemPrimary(c, hasPrimary));
    if (ts.isJsxElement(n) && n.children.some(hasPrimary))
      return n.children.some((c) => everyItemPrimary(c, hasPrimary));
    return true;
  };
  /** A list repeats the primary buttons of its item, so one per item is already two. */
  const perItem = (
    inner: PrimaryCount,
    body: ts.Node | undefined,
    hasPrimary: (n: ts.Node) => boolean,
  ): PrimaryCount =>
    inner.maxCount > 0 && body && everyItemPrimary(body, hasPrimary)
      ? { maxCount: Math.max(2, inner.maxCount), buttons: inner.buttons }
      : inner;
  // Siblings whose conditions exclude each other (`{step === 'a' && …}{step !== 'a' && …}`, `{ready && …}{!ready && …}`)
  // never render together, so a set of siblings counts by the largest group that can render at the same time.
  const countSiblings = (children: readonly ts.Node[], scopeRoot: ts.Node): PrimaryCount =>
    concurrentPrimary(children, (child) => countPrimaryButtons(child, scopeRoot));
  const countPrimaryButtons = (node: ts.Node, scopeRoot: ts.Node): PrimaryCount => {
    if (ts.isJsxElement(node)) {
      if (node !== scopeRoot && primaryScopeName(node.openingElement)) return EMPTY_PRIMARY;
      if (node !== scopeRoot && floatingScopeName(node.openingElement)) {
        return countFloatingOuterTrigger(node.openingElement, scopeRoot);
      }
      const parts: PrimaryCount[] = [];
      if (node !== scopeRoot && isPrimarySolidButton(node.openingElement))
        parts.push({ maxCount: 1, buttons: [node.openingElement] });
      if (node === scopeRoot && floatingScopeName(node.openingElement)) {
        parts.push(countFloatingInnerAttributes(node.openingElement, scopeRoot));
      } else {
        parts.push(countPrimaryButtons(node.openingElement.attributes, scopeRoot));
      }
      parts.push(countSiblings(node.children, scopeRoot));
      return combinePrimary(parts);
    }
    if (ts.isJsxSelfClosingElement(node)) {
      if (node !== scopeRoot && primaryScopeName(node)) return EMPTY_PRIMARY;
      if (node !== scopeRoot && floatingScopeName(node)) {
        return countFloatingOuterTrigger(node, scopeRoot);
      }
      const parts: PrimaryCount[] = [];
      if (node !== scopeRoot && isPrimarySolidButton(node))
        parts.push({ maxCount: 1, buttons: [node] });
      if (node === scopeRoot && floatingScopeName(node)) {
        parts.push(countFloatingInnerAttributes(node, scopeRoot));
      } else {
        parts.push(countPrimaryButtons(node.attributes, scopeRoot));
      }
      return combinePrimary(parts);
    }
    if (ts.isJsxFragment(node)) return countSiblings(node.children, scopeRoot);
    if (ts.isJsxExpression(node))
      return node.expression ? countPrimaryButtons(node.expression, scopeRoot) : EMPTY_PRIMARY;
    if (ts.isJsxAttributes(node))
      return combinePrimary(node.properties.map((p) => countPrimaryButtons(p, scopeRoot)));
    if (ts.isJsxAttribute(node))
      return node.initializer && ts.isJsxExpression(node.initializer)
        ? countPrimaryButtons(node.initializer, scopeRoot)
        : EMPTY_PRIMARY;
    if (
      ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node) ||
      ts.isNonNullExpression(node)
    )
      return countPrimaryButtons(node.expression, scopeRoot);
    if (ts.isConditionalExpression(node)) {
      const t = countPrimaryButtons(node.whenTrue, scopeRoot);
      const f = countPrimaryButtons(node.whenFalse, scopeRoot);
      return t.maxCount >= f.maxCount ? t : f;
    }
    if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      if (op === ts.SyntaxKind.AmpersandAmpersandToken)
        return countPrimaryButtons(node.right, scopeRoot);
      if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken) {
        const l = countPrimaryButtons(node.left, scopeRoot);
        const r = countPrimaryButtons(node.right, scopeRoot);
        return l.maxCount >= r.maxCount ? l : r;
      }
      return EMPTY_PRIMARY;
    }
    if (ts.isArrayLiteralExpression(node))
      return combinePrimary(node.elements.map((el) => countPrimaryButtons(el, scopeRoot)));
    if (ts.isCallExpression(node)) {
      if (
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === 'map' &&
        node.arguments[0] &&
        (ts.isArrowFunction(node.arguments[0]) || ts.isFunctionExpression(node.arguments[0]))
      ) {
        const { body } = node.arguments[0];
        const inner = countPrimaryButtons(body, scopeRoot);
        return perItem(inner, body, (n) => countPrimaryButtons(n, scopeRoot).maxCount > 0);
      }
      return EMPTY_PRIMARY;
    }
    if (ts.isBlock(node)) {
      const rets: ts.Expression[] = [];
      for (const st of node.statements) collectReturnExprs(st, rets);
      let best = EMPTY_PRIMARY;
      for (const expr of rets) {
        const res = countPrimaryButtons(expr, scopeRoot);
        if (res.maxCount > best.maxCount) best = res;
      }
      return best;
    }
    return EMPTY_PRIMARY;
  };
  const checkMultiPrimary = (el: ts.JsxElement | ts.JsxSelfClosingElement) => {
    if (!usesCaustic || !enabled.has('compose-multi-primary')) return;
    const open = ts.isJsxElement(el) ? el.openingElement : el;
    const scopeName = primaryScopeName(open) ?? floatingScopeName(open);
    if (!scopeName) return;
    const { maxCount, buttons } = countPrimaryButtons(el, el);
    if (maxCount < 2) return;
    const toReport = buttons.length >= 2 ? buttons.slice(1) : buttons;
    for (const extra of toReport) {
      report(
        'compose-multi-primary',
        extra.getStart(),
        firstLine(extra.getText(sf)),
        `Multiple primary solid <Button> actions (${maxCount}) inside the same <${scopeName}> scope.`,
        'Keep at most one non-danger solid <Button> per band (<section>, <header>, <footer>, <SectionHeader>, <CardHeader>, <CardFooter>, <DialogFooter>); step secondary actions down to variant="soft" or variant="ghost".',
      );
    }
  };

  // ---- component-scope multi-primary CTA competition (CG Emphasis Budget / multi-primary-competition) ----
  const isOverlayModalScope = (o: Opening): boolean => {
    const exp = resolveTag(o.tagName);
    if (exp) {
      if (idx.floatingScopeExports.has(exp) || OVERLAY_MODAL_TAGS.has(exp)) return true;
      const comp = idx.byExport.get(exp);
      if (comp && (idx.floatingScopeExports.has(comp.name) || OVERLAY_MODAL_TAGS.has(comp.name)))
        return true;
    }
    if (ts.isIdentifier(o.tagName)) {
      const name = o.tagName.text;
      if (OVERLAY_MODAL_TAGS.has(name)) return true;
      for (const prefix of OVERLAY_MODAL_TAGS) {
        if (name.startsWith(prefix) && OVERLAY_PART_SUFFIX_RE.test(name.slice(prefix.length)))
          return true;
      }
    } else if (ts.isPropertyAccessExpression(o.tagName)) {
      const rootName = ts.isIdentifier(o.tagName.expression)
        ? o.tagName.expression.text
        : undefined;
      const propName = o.tagName.name.text;
      if (rootName && OVERLAY_MODAL_TAGS.has(rootName) && propName !== 'Trigger') return true;
    }
    return false;
  };
  const isCompetitionSolidButton = (o: Opening, inAlertWithoutToneScope: boolean): boolean => {
    const tag = resolveTag(o.tagName);
    if (tag !== 'Button' && tag !== 'IconButton') return false;
    const hasSpread = attrsOf(o).some((a) => ts.isJsxSpreadAttribute(a));
    const variantAttr = attrNamed(o, 'variant');
    if (variantAttr) {
      const vals = stringValues(variantAttr);
      if (!vals.length || !vals.every((v) => v.value === 'solid')) return false;
    } else {
      // Button defaults to variant="solid" (except inside <Alert> without tone, which defaults to "soft");
      // IconButton defaults to variant="ghost".
      if (tag === 'IconButton' || hasSpread) return false;
      if (inAlertWithoutToneScope && !attrNamed(o, 'tone')) return false;
    }
    return true;
  };

  type PrimaryState = {
    inAlert: boolean;
    seenVars: Set<string>;
    seenFns: Set<string>;
  };

  const lookupVarExprs = (name: string, bindings: ScopeBindings): ts.Expression[] | undefined => {
    for (let cur: ScopeBindings | undefined = bindings; cur; cur = cur.parent) {
      const hit = cur.vars.get(name);
      if (hit) return hit;
    }
    const mod = constExprs.get(name);
    return mod ? [mod] : undefined;
  };
  const lookupHelperFn = (name: string, bindings: ScopeBindings): FnLike | undefined => {
    for (let cur: ScopeBindings | undefined = bindings; cur; cur = cur.parent) {
      const hit = cur.helpers.get(name);
      if (hit) return hit;
    }
    if (/^[A-Z]/.test(name)) return undefined;
    const mod = localFns.get(name);
    if (
      mod &&
      (ts.isFunctionDeclaration(mod) || ts.isArrowFunction(mod) || ts.isFunctionExpression(mod))
    ) {
      return mod;
    }
    return undefined;
  };
  const evalCompExpr = (
    node: ts.Node,
    state: PrimaryState,
    bindings: ScopeBindings,
  ): PrimaryCount => {
    const evalSiblings = (children: readonly ts.Node[], childState: PrimaryState): PrimaryCount =>
      concurrentPrimary(children, (child) => evalCompExpr(child, childState, bindings));

    if (ts.isJsxElement(node)) {
      const open = node.openingElement;
      if (isOverlayModalScope(open)) {
        const parts: PrimaryCount[] = [];
        for (const p of open.attributes.properties) {
          if (
            ts.isJsxAttribute(p) &&
            ts.isIdentifier(p.name) &&
            (p.name.text === 'trigger' || p.name.text === 'anchor')
          ) {
            parts.push(evalCompExpr(p, { ...state, inAlert: false }, bindings));
          }
        }
        return combinePrimary(parts);
      }
      const parts: PrimaryCount[] = [];
      if (isCompetitionSolidButton(open, state.inAlert)) {
        parts.push({ maxCount: 1, buttons: [open] });
      }
      const childState = resolveTag(open.tagName) === 'Alert' ? { ...state, inAlert: true } : state;
      parts.push(evalCompExpr(open.attributes, childState, bindings));
      parts.push(evalSiblings(node.children, childState));
      return combinePrimary(parts);
    }
    if (ts.isJsxSelfClosingElement(node)) {
      if (isOverlayModalScope(node)) {
        const parts: PrimaryCount[] = [];
        for (const p of node.attributes.properties) {
          if (
            ts.isJsxAttribute(p) &&
            ts.isIdentifier(p.name) &&
            (p.name.text === 'trigger' || p.name.text === 'anchor')
          ) {
            parts.push(evalCompExpr(p, { ...state, inAlert: false }, bindings));
          }
        }
        return combinePrimary(parts);
      }
      const parts: PrimaryCount[] = [];
      if (isCompetitionSolidButton(node, state.inAlert)) {
        parts.push({ maxCount: 1, buttons: [node] });
      }
      const childState = resolveTag(node.tagName) === 'Alert' ? { ...state, inAlert: true } : state;
      parts.push(evalCompExpr(node.attributes, childState, bindings));
      return combinePrimary(parts);
    }
    if (ts.isJsxFragment(node)) return evalSiblings(node.children, state);
    if (ts.isJsxExpression(node))
      return node.expression ? evalCompExpr(node.expression, state, bindings) : EMPTY_PRIMARY;
    if (ts.isJsxAttributes(node))
      return combinePrimary(node.properties.map((p) => evalCompExpr(p, state, bindings)));
    if (ts.isJsxAttribute(node))
      return node.initializer && ts.isJsxExpression(node.initializer)
        ? evalCompExpr(node.initializer, state, bindings)
        : EMPTY_PRIMARY;
    if (
      ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node) ||
      ts.isNonNullExpression(node)
    ) {
      return evalCompExpr(node.expression, state, bindings);
    }
    if (ts.isConditionalExpression(node)) {
      return pickMaxPrimary(
        evalCompExpr(node.whenTrue, state, bindings),
        evalCompExpr(node.whenFalse, state, bindings),
      );
    }
    if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      if (op === ts.SyntaxKind.AmpersandAmpersandToken)
        return evalCompExpr(node.right, state, bindings);
      if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken) {
        return pickMaxPrimary(
          evalCompExpr(node.left, state, bindings),
          evalCompExpr(node.right, state, bindings),
        );
      }
      return EMPTY_PRIMARY;
    }
    if (ts.isArrayLiteralExpression(node)) return evalSiblings(node.elements, state);
    if (ts.isIdentifier(node) && !state.seenVars.has(node.text)) {
      const exprs = lookupVarExprs(node.text, bindings);
      if (exprs) {
        const nextSeen = new Set(state.seenVars).add(node.text);
        let best = EMPTY_PRIMARY;
        for (const expr of exprs) {
          best = pickMaxPrimary(
            best,
            evalCompExpr(expr, { ...state, seenVars: nextSeen }, bindings),
          );
        }
        return best;
      }
      return EMPTY_PRIMARY;
    }
    if (ts.isCallExpression(node)) {
      const callee = unwrapExpr(node.expression);
      // Array.map / Array.flatMap
      if (
        ts.isPropertyAccessExpression(callee) &&
        (callee.name.text === 'map' || callee.name.text === 'flatMap') &&
        node.arguments[0]
      ) {
        const rawArg = unwrapExpr(node.arguments[0]);
        const cbFn: FnLike | undefined =
          ts.isArrowFunction(rawArg) || ts.isFunctionExpression(rawArg)
            ? rawArg
            : ts.isIdentifier(rawArg) && !state.seenFns.has(rawArg.text)
              ? lookupHelperFn(rawArg.text, bindings)
              : undefined;
        if (cbFn) {
          const nextSeenFns = ts.isIdentifier(rawArg)
            ? new Set(state.seenFns).add(rawArg.text)
            : state.seenFns;
          const itemState = { ...state, seenFns: nextSeenFns };
          const inner = evalFnBody(cbFn, itemState, bindings);
          const itemBindings = collectScopeBindings(cbFn, bindings);
          return perItem(
            inner,
            cbFn.body,
            (n) => evalCompExpr(n, itemState, itemBindings).maxCount > 0,
          );
        }
        return EMPTY_PRIMARY;
      }
      // IIFE (() => ...)()
      if (ts.isArrowFunction(callee) || ts.isFunctionExpression(callee)) {
        return evalFnBody(callee, state, bindings);
      }
      // useMemo(() => ..., deps)
      const isUseMemo =
        (ts.isIdentifier(callee) && callee.text === 'useMemo') ||
        (ts.isPropertyAccessExpression(callee) && callee.name.text === 'useMemo');
      if (isUseMemo && node.arguments[0]) {
        const memoArg = unwrapExpr(node.arguments[0]);
        if (ts.isArrowFunction(memoArg) || ts.isFunctionExpression(memoArg)) {
          return evalFnBody(memoArg, state, bindings);
        }
      }
      // Local render helper call: renderActions()
      if (ts.isIdentifier(callee) && !state.seenFns.has(callee.text)) {
        const helper = lookupHelperFn(callee.text, bindings);
        if (helper) {
          return evalFnBody(
            helper,
            { ...state, seenFns: new Set(state.seenFns).add(callee.text) },
            bindings,
          );
        }
      }
      return EMPTY_PRIMARY;
    }
    return EMPTY_PRIMARY;
  };
  const evalFnBody = (
    fn: FnLike,
    state: PrimaryState,
    parentBindings?: ScopeBindings,
  ): PrimaryCount => {
    if (!fn.body) return EMPTY_PRIMARY;
    const bindings = collectScopeBindings(fn, parentBindings);
    if (!ts.isBlock(fn.body)) return evalCompExpr(fn.body, state, bindings);
    const rets: ts.Expression[] = [];
    for (const st of fn.body.statements) collectReturnExprs(st, rets);
    let best = EMPTY_PRIMARY;
    for (const expr of rets) {
      best = pickMaxPrimary(best, evalCompExpr(expr, state, bindings));
    }
    return best;
  };

  const checkComponentPrimaryCompetition = () => {
    if (!usesCaustic || !enabled.has('multi-primary-competition')) return;
    const calledNames = new Set<string>();
    const componentFns: { fn: FnLike; name: string | undefined; isTopLowercase: boolean }[] = [];
    const seenFns = new Set<ts.Node>();
    const isTopLevelStmt = (n: ts.Node): boolean => {
      if (ts.isFunctionDeclaration(n)) return n.parent === sf;
      const owner = componentOwnerNode(n);
      return (
        ts.isVariableDeclaration(owner) &&
        ts.isVariableDeclarationList(owner.parent) &&
        ts.isVariableStatement(owner.parent.parent) &&
        owner.parent.parent.parent === sf
      );
    };
    const collectFns = (n: ts.Node) => {
      if (ts.isCallExpression(n)) {
        if (ts.isIdentifier(n.expression)) calledNames.add(n.expression.text);
        if (
          ts.isPropertyAccessExpression(n.expression) &&
          (n.expression.name.text === 'map' || n.expression.name.text === 'flatMap') &&
          n.arguments[0] &&
          ts.isIdentifier(n.arguments[0])
        ) {
          calledNames.add(n.arguments[0].text);
        }
      }
      if (
        (ts.isFunctionDeclaration(n) ||
          ts.isArrowFunction(n) ||
          ts.isFunctionExpression(n) ||
          (ts.isMethodDeclaration(n) && n.name.getText(sf) === 'render')) &&
        !seenFns.has(n)
      ) {
        const name = componentFnName(n);
        const pascal = name !== undefined && /^[A-Z]/.test(name);
        const defExport = isDefaultExported(n);
        const topLower = !pascal && !defExport && isTopLevelStmt(n);
        if (pascal || defExport || topLower) {
          seenFns.add(n);
          componentFns.push({ fn: n, name, isTopLowercase: topLower });
        }
      }
      ts.forEachChild(n, collectFns);
    };
    collectFns(sf);

    for (const { fn, name, isTopLowercase } of componentFns) {
      if (isTopLowercase && name && calledNames.has(name)) continue;
      const { maxCount, buttons } = evalFnBody(fn, {
        inAlert: false,
        seenVars: new Set(),
        seenFns: new Set(),
      });
      if (maxCount < 2) continue;
      const scopeDesc = name ? `component "${name}"` : 'component render scope';
      const toReport = buttons.length >= 2 ? buttons.slice(1) : buttons;
      for (const extra of toReport) {
        report(
          'multi-primary-competition',
          extra.getStart(),
          firstLine(extra.getText(sf)),
          `CG Emphasis Budget: ${scopeDesc} renders ${maxCount} simultaneous solid CTA buttons (<Button variant="solid"> / <IconButton variant="solid">); step secondary or destructive triggers down to variant="soft" or variant="ghost".`,
          'Keep at most one solid primary CTA per render scope and step secondary or destructive triggers down to variant="soft" or variant="ghost".',
        );
      }
    }
  };

  // ---- Card Soup, NavList mixed leading, and unconstrained <img> ----
  let cardCount = 0;
  let firstCardNode: Opening | undefined;
  let hasNonCardStructure = false;
  let numberedTitleCount = 0;
  const checkCardSoup = () => {
    if (!usesCaustic || !enabled.has('layout-card-soup') || !firstCardNode) return;
    if ((cardCount >= 4 && !hasNonCardStructure) || numberedTitleCount >= 3) {
      report(
        'layout-card-soup',
        firstCardNode.getStart(),
        firstLine(firstCardNode.getText(sf)),
        `File renders ${cardCount} <Card>/<WellCard> containers${numberedTitleCount >= 3 ? ` with ${numberedTitleCount} numbered titles` : ' without Table/List/SectionHeader variety'} (Card Soup).`,
        'Default to M1 Unframed layout (bg-bg + <SectionHeader> + gap-24/gap-48) or <Table>/<List>/<SettingsList>; reserve <Card> for discrete summary tiles or grouped settings.',
      );
    }
  };

  const collectNavItems = (node: ts.Node, out: Opening[]) => {
    if (ts.isJsxElement(node)) {
      const exp = resolveTag(node.openingElement.tagName);
      if (exp === 'NavListItem') {
        out.push(node.openingElement);
        return;
      }
      if (exp === 'NavListGroup') return;
      for (const ch of node.children) collectNavItems(ch, out);
    } else if (ts.isJsxSelfClosingElement(node)) {
      if (resolveTag(node.tagName) === 'NavListItem') out.push(node);
    } else if (ts.isJsxFragment(node)) {
      for (const ch of node.children) collectNavItems(ch, out);
    } else if (ts.isJsxExpression(node) && node.expression) {
      collectNavItems(node.expression, out);
    } else if (ts.isArrayLiteralExpression(node)) {
      for (const el of node.elements) collectNavItems(el, out);
    } else if (ts.isCallExpression(node)) {
      for (const arg of node.arguments)
        if (ts.isArrowFunction(arg) || ts.isFunctionExpression(arg)) collectNavItems(arg.body, out);
    } else if (ts.isBlock(node)) {
      for (const st of node.statements)
        if (ts.isReturnStatement(st) && st.expression) collectNavItems(st.expression, out);
    }
  };

  /** Section parts whose stacking spacing belongs to the parent container. */
  const SECTION_GAP_PARTS = new Set(['SettingsList']);
  const checkSectionGap = (el: ts.JsxElement) => {
    if (!usesCaustic || !enabled.has('layout-section-gap')) return;
    const open = el.openingElement;
    if (!isIntrinsic(open.tagName)) return;
    if (attrsOf(open).some((a) => ts.isJsxSpreadAttribute(a))) return;
    let classes = '';
    const cls = attrNamed(open, 'className');
    if (cls) {
      const init = cls.initializer;
      const literal =
        init && ts.isStringLiteral(init)
          ? init
          : init && ts.isJsxExpression(init) && init.expression
            ? init.expression
            : undefined;
      if (!literal || !(ts.isStringLiteral(literal) || ts.isNoSubstitutionTemplateLiteral(literal)))
        return; // a dynamic class list: the gap may come from anywhere
      classes = literal.text;
    }
    if (/(^|\s)(gap|gap-x|gap-y|space-y)-/.test(classes)) return;
    let sections = 0;
    for (const ch of el.children) {
      const o = ts.isJsxElement(ch)
        ? ch.openingElement
        : ts.isJsxSelfClosingElement(ch)
          ? ch
          : undefined;
      if (!o) continue;
      const exp = resolveTag(o.tagName);
      if (exp && (SECTION_GAP_PARTS.has(exp) || idx.cardExports.has(exp))) sections++;
    }
    if (sections < 2) return;
    report(
      'layout-section-gap',
      open.getStart(),
      firstLine(open.getText(sf)),
      `<${open.tagName.getText(sf)}> stacks ${sections} section parts (SettingsList, Card) with no gap-* or space-y-* on the container, so they touch at 0px.`,
      'Set the spacing on the container: gap-16 / gap-24 on a flex-col or grid parent. Sections never carry their own outer margin.',
    );
  };

  const checkNavListGroup = (el: ts.JsxElement) => {
    if (!usesCaustic || !enabled.has('navlist-mixed-leading')) return;
    const exp = resolveTag(el.openingElement.tagName);
    if (exp !== 'NavListGroup' && exp !== 'NavList') return;
    const items: Opening[] = [];
    for (const ch of el.children) collectNavItems(ch, items);
    if (items.length < 2) return;
    const hasLeadAttr = (o: Opening) =>
      Boolean(attrNamed(o, 'status') || attrNamed(o, 'icon') || attrNamed(o, 'leading'));
    const withLead = items.filter(hasLeadAttr);
    const withoutLead = items.filter((o) => !hasLeadAttr(o));
    if (withLead.length > 0 && withoutLead.length > 0 && withoutLead[0]) {
      report(
        'navlist-mixed-leading',
        withoutLead[0].getStart(),
        firstLine(withoutLead[0].getText(sf)),
        `<${exp}> mixes NavListItem rows with status/icon/leading and rows without a leading slot, misaligning label start positions.`,
        'Give every sibling NavListItem in the same group an icon/status/leading slot or omit leading marks across the group.',
      );
    }
  };

  const aspectAncestorTest = (ancestor: Opening): Step => {
    const exp = resolveTag(ancestor.tagName);
    if (exp === 'AspectFrame') return 'yes';
    return 'nested';
  };
  const styleHasHeightBound = (
    obj: ts.ObjectLiteralExpression,
    seenIds: Set<string> = new Set(),
  ): boolean => {
    for (const p of obj.properties) {
      if (ts.isPropertyAssignment(p)) {
        const key = ts.isIdentifier(p.name) || ts.isStringLiteral(p.name) ? p.name.text : undefined;
        if (key && /^(height|maxHeight|aspectRatio)$/.test(key)) return true;
      } else if (ts.isSpreadAssignment(p)) {
        const target = unwrapExpr(p.expression);
        if (ts.isIdentifier(target) && !seenIds.has(target.text)) {
          const resolved = constExprs.get(target.text);
          if (
            resolved &&
            ts.isObjectLiteralExpression(resolved) &&
            styleHasHeightBound(resolved, new Set(seenIds).add(target.text))
          ) {
            return true;
          }
        }
      }
    }
    return false;
  };
  const checkUnconstrainedImg = (o: Opening) => {
    if (!usesCaustic || !enabled.has('media-unconstrained-img')) return;
    if (!isIntrinsic(o.tagName) || !ts.isIdentifier(o.tagName) || o.tagName.text !== 'img') return;
    if (attrsOf(o).some((a) => ts.isJsxSpreadAttribute(a))) return;
    if (attrNamed(o, 'height')) return;
    if (contextOf(elementOf(o), aspectAncestorTest, 'no') === 'yes') return;
    const clsAttr = attrNamed(o, 'className');
    if (clsAttr) {
      const nonBounding = new Set(['h-auto', 'aspect-auto', 'max-h-none', 'size-auto']);
      const branches = collectClassBranches(clsAttr.initializer, false);
      if (
        branches.some((b) =>
          b.some(
            (t) => /^(?:aspect-|h-|max-h-|size-)/.test(t.utility) && !nonBounding.has(t.utility),
          ),
        )
      )
        return;
    }
    const styleAttr = attrNamed(o, 'style');
    if (
      styleAttr?.initializer &&
      ts.isJsxExpression(styleAttr.initializer) &&
      styleAttr.initializer.expression
    ) {
      const styleExpr = unwrapExpr(styleAttr.initializer.expression);
      const resolvedStyle = ts.isIdentifier(styleExpr) ? constExprs.get(styleExpr.text) : styleExpr;
      if (
        resolvedStyle &&
        ts.isObjectLiteralExpression(resolvedStyle) &&
        styleHasHeightBound(resolvedStyle)
      ) {
        return;
      }
    }
    report(
      'media-unconstrained-img',
      o.getStart(),
      firstLine(o.getText(sf)),
      '<img> has no <AspectFrame> wrapper or height/aspect constraint, which can distort card grids.',
      'Wrap preview images in <AspectFrame ratio="16/9"> (or 4/3) or constrain with aspect-*/h-*/max-h-*.',
    );
  };

  // ---- class-variant-override ----
  // A class string shared through a const is reported once, at the const, not once per element that uses it.
  const variantOverrideAt = new Set<number>();
  const checkVariantOverride = (init: ts.JsxAttributeValue, o: Opening, exp: string) => {
    if (!enabled.has('class-variant-override') || !idx.variantExports.has(exp)) return;
    const variantAttr = attrNamed(o, 'variant');
    const looks = variantAttr ? stringValues(variantAttr).map((v) => v.value) : [];
    // One option of several on a tray is a surface and the others are not: a variant that depends on the option counts.
    const unpadded = WITHOUT_PADDING.get(exp);
    const padsItself = unpadded !== undefined && looks.includes(unpadded);
    const seen = new Set<number>();
    const owned: ClassToken[] = [];
    for (const branch of collectClassBranches(init, false))
      for (const t of branch)
        if (padsItself && /^p[xytrblse]?-/.test(t.utility)) continue;
        else if (!seen.has(t.at) && isVariantOwnedClass(t)) {
          seen.add(t.at);
          owned.push(t);
        }
    const first = owned.toSorted((a, b) => a.at - b.at)[0];
    if (!first || variantOverrideAt.has(first.at)) return;
    variantOverrideAt.add(first.at);
    const classes = owned
      .toSorted((a, b) => a.at - b.at)
      .map((t) => t.cls)
      .join(' ');
    report(
      'class-variant-override',
      first.at,
      classes,
      `<${tagText(o.tagName)}> has a variant prop, and className restyles what it owns (${classes}).`,
      `Choose the look with the variant, tone, size or radius prop (\`${run(`show ${idx.byExport.get(exp)?.id ?? '<id>'} --depth api`)}\`) and keep className for placement (w-*, self-*, col-span-*, order-*).`,
    );
  };

  // ---- ghost-negative-margin ----
  /** Button with a literal ghost variant, or IconButton with ghost or no variant. A toggle rests on a visible well. */
  const isGhostControl = (o: Opening): boolean => {
    const tag = resolveTag(o.tagName);
    if (tag !== 'Button' && tag !== 'IconButton') return false;
    if (attrNamed(o, 'pressed') || attrNamed(o, 'defaultPressed')) return false;
    const variantAttr = attrNamed(o, 'variant');
    if (variantAttr) {
      const vals = stringValues(variantAttr);
      return vals.length > 0 && vals.every((v) => v.value === 'ghost');
    }
    return tag === 'IconButton' && !attrsOf(o).some((a) => ts.isJsxSpreadAttribute(a));
  };
  const checkGhostMargin = (o: Opening) => {
    if (!enabled.has('ghost-negative-margin') || !isGhostControl(o)) return;
    const moved = new Map<number, { text: string; side: 'start' | 'end' | 'both' }>();
    const clsAttr = attrNamed(o, 'className');
    if (clsAttr)
      for (const branch of collectClassBranches(clsAttr.initializer, false))
        for (const t of branch) {
          if (t.variants.some((v) => v === 'before' || v === 'after')) continue;
          const side = negativeMarginSide(t.utility);
          if (side && bleedsByOwnPadding(t, branch)) continue;
          if (side) moved.set(t.at, { text: t.cls, side });
        }
    const styleInit = attrNamed(o, 'style')?.initializer;
    if (styleInit && ts.isJsxExpression(styleInit) && styleInit.expression) {
      const expr = unwrapExpr(styleInit.expression);
      const obj = ts.isIdentifier(expr) ? constExprs.get(expr.text) : expr;
      if (obj && ts.isObjectLiteralExpression(obj))
        for (const p of obj.properties) {
          if (!ts.isPropertyAssignment(p) || !ts.isIdentifier(p.name)) continue;
          const v = unwrapExpr(p.initializer);
          const styleValue =
            ts.isStringLiteral(v) || ts.isNoSubstitutionTemplateLiteral(v) ? v.text : v.getText(sf);
          const side = negativeMarginStyleSide(p.name.text, styleValue);
          if (side) moved.set(p.getStart(), { text: oneLine(p.getText(sf)), side });
        }
    }
    const items = [...moved].toSorted(([a], [b]) => a - b);
    const first = items[0];
    if (!first) return;
    const classes = items.map(([, m]) => m.text).join(' ');
    const inset = insetFor(items.map(([, m]) => m.side));
    report(
      'ghost-negative-margin',
      first[0],
      classes,
      `<${tagText(o.tagName)}> is a ghost control moved by hand with a negative margin (${classes}).`,
      `Remove the margin and set inset="${inset}": the label or glyph takes the edge of the parent, and the distance is the padding of the control at its size and density.`,
    );
  };

  // ---- inline-svg ----
  const isChart = chartReader(sf);
  const checkInlineSvg = (o: Opening) => {
    if (!usesCaustic || !enabled.has('inline-svg')) return;
    if (!ts.isIdentifier(o.tagName) || o.tagName.text !== 'svg') return;
    for (let n: ts.Node | undefined = elementOf(o).parent; n; n = n.parent)
      if (ts.isJsxElement(n) && tagText(n.openingElement.tagName) === 'svg') return;
    if (isChart(o)) return;
    report(
      'inline-svg',
      o.getStart(),
      firstLine(o.getText(sf)),
      'A hand-drawn <svg> sits in a file that uses Caustic components, and nothing in it is calculated from data as in a chart.',
      `Use a glyph from @caustic-ui/react/icons (\`${run('icons "<need>"')}\`). If it is a chart, add role="graphics-document" and an aria-label. For an illustration, keep the <svg> and add "caustic-disable-next-line inline-svg: <reason>" above it.`,
    );
  };

  // ---- icon-role-mismatch ----
  const isIconElement = (o: Opening) =>
    ts.isIdentifier(o.tagName) && iconLocals.has(o.tagName.text);
  const checkIconRole = (o: Opening) => {
    if (!usesCaustic || !enabled.has('icon-role-mismatch') || !isIconElement(o)) return;
    const hit = iconRoleMismatch(o, isIconElement);
    if (!hit) return;
    report(
      'icon-role-mismatch',
      hit.at,
      hit.snippet,
      `"${hit.snippet}" sizes an icon beside text-${hit.role}, which takes ${hit.expected}.`,
      `Use size-${hit.expected}, so the icon follows the text role when the type scale changes. If the icon is the face of an object, give it a tile.`,
    );
  };

  // ---- walk ----
  const visit = (n: ts.Node) => {
    if (ts.isStringLiteralLike(n)) checkInternalVariants(n.text, n.getStart() + 1, true, true);
    else if (ts.isTemplateExpression(n)) {
      checkInternalVariants(n.head.text, n.head.getStart() + 1, true, false);
      n.templateSpans.forEach(({ literal }, i) => {
        const last = i === n.templateSpans.length - 1;
        checkInternalVariants(literal.text, literal.getStart() + 1, false, last);
      });
    }
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const tagName = ts.isIdentifier(n.tagName) ? n.tagName.text : undefined;
      const exp = resolveTag(n.tagName);
      if (exp && idx.cardExports.has(exp)) {
        cardCount++;
        firstCardNode ??= n;
      }
      if (exp && idx.nonCardStructureExports.has(exp)) hasNonCardStructure = true;
      checkIconRole(n);
      if (
        (exp === 'CardTitle' || (tagName && /^h[1-4]$/.test(tagName))) &&
        ts.isJsxOpeningElement(n)
      ) {
        const textContent = n.parent.children
          .filter(ts.isJsxText)
          .map((t) => t.text.trim())
          .join(' ');
        if (/^\d+\.\s+\S/.test(textContent)) numberedTitleCount++;
      }
      for (const a of attrsOf(n)) {
        if (!ts.isJsxAttribute(a) || !ts.isIdentifier(a.name)) continue;
        const attrName = a.name.text;
        if (/^(className|class)$|ClassName$/.test(attrName) && a.initializer) {
          visitClassExpr(a.initializer, false);
          checkElementClasses(a.initializer, {
            tag: isIntrinsic(n.tagName) ? tagName : undefined,
            exp,
            o: n,
          });
          if (exp && /^(className|class)$/.test(attrName))
            checkVariantOverride(a.initializer, n, exp);
        }
        if (
          attrName === 'style' &&
          a.initializer &&
          ts.isJsxExpression(a.initializer) &&
          a.initializer.expression
        ) {
          const expr = unwrapExpr(a.initializer.expression);
          if (ts.isObjectLiteralExpression(expr) && !seenStyleObjects.has(expr)) {
            seenStyleObjects.add(expr);
            checkStyle(expr);
          } else if (ts.isIdentifier(expr)) {
            const resolved = constExprs.get(expr.text);
            if (
              resolved &&
              ts.isObjectLiteralExpression(resolved) &&
              !seenStyleObjects.has(resolved)
            ) {
              seenStyleObjects.add(resolved);
              checkStyle(resolved);
            }
          }
        }
      }
      checkA11y(n);
      checkUnconstrainedImg(n);
      checkInlineSvg(n);
      checkGhostMargin(n);
      if (isIntrinsic(n.tagName)) checkRaw(n);
      else if (exp) {
        const comp = idx.byExport.get(exp);
        if (comp) checkComponent(n, exp, comp);
        else if (isNamespaceTag(n.tagName) && !NON_COMPONENT_EXPORTS.has(exp)) {
          const near = closest(exp.replace('.', ''), idx.allExports, 3);
          const fix = near.length
            ? `Did you mean ${near.join(', ')}? Run \`${run('find "<need>"')}\` to pick a component.`
            : `Run \`${run('list')}\` or \`${run('find "<need>"')}\` to pick a component that exists.`;
          report(
            'component-unknown',
            n.tagName.getStart(),
            tagText(n.tagName),
            `"${exp}" is not exported by @caustic-ui/react.`,
            fix,
            /^[A-Z]/.test(exp) ? undefined : 'advisory',
          );
        }
      }
    }
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && CLASS_FNS.has(n.expression.text))
      visitClassCall(n, n.expression.text);
    if (ts.isJsxElement(n)) {
      checkMultiPrimary(n);
      checkNavListGroup(n);
      checkSectionGap(n);
    } else if (ts.isJsxSelfClosingElement(n)) {
      checkMultiPrimary(n);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  checkCardSoup();
  checkComponentPrimaryCompetition();
  if (usesCaustic)
    checkEmphasis({
      sf,
      resolveTag,
      classBranches: (init) =>
        collectClassBranches(init, false).map((branch) =>
          branch.filter((t) => t.variants.length === 0).map((t) => t.utility),
        ),
      usagesOf: (name) => usagesOf.get(name) ?? [],
      componentName: definedName,
      isBand: (exp) => idx.primaryScopeExports.has(exp),
      isFloating: (exp) => idx.floatingScopeExports.has(exp),
      report,
    });
  if (usesCaustic)
    checkComposition({
      sf,
      resolveTag,
      isIcon: isIconElement,
      isFloating: (exp) => idx.floatingScopeExports.has(exp) || exp === 'AlertDialog',
      defaultSizeOf: (exp) => {
        const size = idx.byExport.get(exp)?.exportProps?.[exp]?.size?.default;
        return typeof size === 'string' ? size : undefined;
      },
      report: (rule, at, snippet, message, fix) =>
        report(rule, at, firstLine(snippet), message, fix),
    });
  return findings;
}

/** Extracts Caustic re-exports and local wrappers from a barrel/wrapper source file (pure AST, no I/O). */
export function inspectBarrelSource(
  filePath: string,
  text: string,
  idx: CatalogIndex,
  copied?: RegExp,
  resolveNested?: (specifier: string) => BarrelResolution | undefined,
): BarrelResolution | undefined {
  const kind = /\.[jt]sx$/.test(filePath)
    ? ts.ScriptKind.TSX
    : /\.jsx?$|\.[mc]js$/.test(filePath)
      ? ts.ScriptKind.JSX
      : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(
    filePath,
    text,
    ts.ScriptTarget.Latest,
    true,
    kind === ts.ScriptKind.JSX ? ts.ScriptKind.TSX : kind,
  );
  const named = new Map<string, string>();
  const namespaces = new Set<string>();
  const wrappers = new Set<string>();
  let star = false;
  let fileUsesCaustic = false;
  const localImports = new Map<string, string>();
  const localNamespaceImports = new Set<string>();

  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st) && ts.isStringLiteral(st.moduleSpecifier)) {
      const clause = st.importClause;
      if (!clause || clause.isTypeOnly) continue;
      const spec = st.moduleSpecifier.text;
      if (spec === PACKAGE || copied?.test(spec)) {
        fileUsesCaustic = true;
        if (clause.namedBindings && ts.isNamespaceImport(clause.namedBindings)) {
          localNamespaceImports.add(clause.namedBindings.name.text);
        } else if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
          for (const el of clause.namedBindings.elements) {
            if (!el.isTypeOnly) localImports.set(el.name.text, (el.propertyName ?? el.name).text);
          }
        }
      } else if (resolveNested) {
        const sub = resolveNested(spec);
        if (sub) {
          if (clause.name) {
            const def = sub.named.get('default');
            if (def) {
              localImports.set(clause.name.text, def);
              fileUsesCaustic = true;
            } else if (sub.wrappers.has('default')) {
              fileUsesCaustic = true;
            }
          }
          if (clause.namedBindings && ts.isNamespaceImport(clause.namedBindings)) {
            if (sub.star) {
              localNamespaceImports.add(clause.namedBindings.name.text);
              fileUsesCaustic = true;
            } else if (sub.named.size > 0 || sub.wrappers.size > 0) {
              fileUsesCaustic = true;
            }
          }
          if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
            for (const el of clause.namedBindings.elements) {
              if (el.isTypeOnly) continue;
              const orig = (el.propertyName ?? el.name).text;
              const mapped = sub.named.get(orig);
              if (mapped) {
                localImports.set(el.name.text, mapped);
                fileUsesCaustic = true;
              } else if (
                sub.star &&
                (idx.allExports.has(orig) || NON_COMPONENT_EXPORTS.has(orig))
              ) {
                localImports.set(el.name.text, orig);
                fileUsesCaustic = true;
              } else if (sub.namespaces.has(orig)) {
                localNamespaceImports.add(el.name.text);
                fileUsesCaustic = true;
              } else if (sub.wrappers.has(orig)) {
                fileUsesCaustic = true;
              }
            }
          }
        }
      }
      continue;
    }

    if (ts.isExportDeclaration(st) && !st.isTypeOnly) {
      if (st.moduleSpecifier && ts.isStringLiteral(st.moduleSpecifier)) {
        const spec = st.moduleSpecifier.text;
        if (spec === PACKAGE || copied?.test(spec)) {
          fileUsesCaustic = true;
          if (!st.exportClause) {
            star = true;
          } else if (ts.isNamespaceExport(st.exportClause)) {
            namespaces.add(st.exportClause.name.text);
          } else if (ts.isNamedExports(st.exportClause)) {
            for (const el of st.exportClause.elements) {
              if (!el.isTypeOnly) named.set(el.name.text, (el.propertyName ?? el.name).text);
            }
          }
        } else if (resolveNested) {
          const sub = resolveNested(spec);
          if (sub) {
            if (!st.exportClause) {
              if (sub.star) star = true;
              for (const [k, v] of sub.named) named.set(k, v);
              for (const ns of sub.namespaces) namespaces.add(ns);
              for (const w of sub.wrappers) wrappers.add(w);
            } else if (ts.isNamespaceExport(st.exportClause)) {
              if (sub.star) namespaces.add(st.exportClause.name.text);
              else if (sub.named.size > 0 || sub.wrappers.size > 0) {
                wrappers.add(st.exportClause.name.text);
              }
            } else if (ts.isNamedExports(st.exportClause)) {
              for (const el of st.exportClause.elements) {
                if (el.isTypeOnly) continue;
                const orig = (el.propertyName ?? el.name).text;
                const mapped = sub.named.get(orig);
                if (mapped) named.set(el.name.text, mapped);
                else if (
                  sub.star &&
                  (idx.allExports.has(orig) || NON_COMPONENT_EXPORTS.has(orig))
                ) {
                  named.set(el.name.text, orig);
                } else if (sub.namespaces.has(orig)) {
                  namespaces.add(el.name.text);
                } else if (sub.wrappers.has(orig)) {
                  wrappers.add(el.name.text);
                }
              }
            }
          }
        }
      } else if (!st.moduleSpecifier && st.exportClause && ts.isNamedExports(st.exportClause)) {
        for (const el of st.exportClause.elements) {
          if (el.isTypeOnly) continue;
          const localName = (el.propertyName ?? el.name).text;
          const mapped = localImports.get(localName);
          if (mapped) named.set(el.name.text, mapped);
          else if (localNamespaceImports.has(localName)) namespaces.add(el.name.text);
          else if (fileUsesCaustic) wrappers.add(el.name.text);
        }
      }
      continue;
    }

    if (ts.isExportAssignment(st) && !st.isExportEquals) {
      const expr = unwrapExpr(st.expression);
      const mapped = ts.isIdentifier(expr) ? localImports.get(expr.text) : undefined;
      if (mapped) named.set('default', mapped);
      else if (fileUsesCaustic) wrappers.add('default');
      continue;
    }

    const mods = ts.canHaveModifiers(st) ? ts.getModifiers(st) : undefined;
    if (!mods?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    const isDefault = mods.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword);
    if (ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) {
      if (fileUsesCaustic) {
        if (st.name) wrappers.add(st.name.text);
        if (isDefault) wrappers.add('default');
      }
    } else if (ts.isVariableStatement(st)) {
      for (const decl of st.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name)) continue;
        const init = decl.initializer ? unwrapExpr(decl.initializer) : undefined;
        const mapped = init && ts.isIdentifier(init) ? localImports.get(init.text) : undefined;
        if (mapped) named.set(decl.name.text, mapped);
        else if (fileUsesCaustic) wrappers.add(decl.name.text);
      }
    }
  }

  if (!star && named.size === 0 && namespaces.size === 0 && wrappers.size === 0) return undefined;
  return { named, star, namespaces, wrappers };
}
