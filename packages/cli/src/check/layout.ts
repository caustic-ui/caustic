// The grammar clauses about an element and the one around it that had no check: raised-active-row (BL1), hairline-asymmetry
// (BL3), layout-tier-jump (SL2), control-size-mixed (SZ1), typo-multiline-centered (SZ2), typo-mono-prose (TL4),
// geometry-nested-radius (GL2) and layout-nested-scroll (PL4). Each rule compares two facts the file states, so a class list
// the code builds, a spread or a component from another file between the two makes it silent.
import ts from 'typescript';
import {
  CONCENTRIC_INNER_RADIUS,
  SURFACE_RATIOS,
  isFourSideBorderClass,
  spacePxByDensity,
  surfaceInsetPx,
  uniformPadPx,
} from '@caustic-ui/catalog';
import { guardsCompatible } from './exclusive.ts';
import {
  attribute,
  childElements,
  classesOf,
  drawn,
  hasSpread,
  isIntrinsic,
  jsxParent,
  plainUtilities,
  type Child,
  type JsxHost,
  type Opening,
} from './jsx.ts';

const tagOf = (o: Opening, host: JsxHost): string => o.tagName.getText(host.sf);
/** The utilities an element states for every state and width, or undefined when its class list is not plain text. */
function stated(o: Opening): string[] | undefined {
  const classes = classesOf(o);
  return classes.known ? plainUtilities(classes.value) : undefined;
}
/** Plain elements that can be a box around content. */
const BOX_TAGS = new Set(
  'div section article aside main nav header footer form fieldset figure ul ol li dl'.split(' '),
);
const isBox = (o: Opening, host: JsxHost): boolean =>
  isIntrinsic(o) && BOX_TAGS.has(tagOf(o, host));

/** Children under each other at every width: a flex column, or a grid that never names columns. */
function isStack(o: Opening): boolean {
  const classes = classesOf(o);
  if (!classes.known) return false;
  if (
    classes.value.some((t) => /^(?:grid-cols-|grid-flow-col|auto-cols-|flex-row)/.test(t.utility))
  )
    return false;
  const utilities = plainUtilities(classes.value);
  return utilities.includes('flex-col') || utilities.includes('grid');
}
/** Children beside each other: a flex row. */
const isRow = (utilities: readonly string[]): boolean =>
  utilities.some((u) => u === 'flex' || u === 'inline-flex') &&
  !utilities.some((u) => u.startsWith('flex-col'));

const verticalGap = (utilities: readonly string[]): string | undefined =>
  utilities.findLast((u) => u.startsWith('gap-y-')) ??
  utilities.findLast((u) => /^gap-(?!x-)/.test(u));

// ---- raised-active-row (BL1) ----

const RAISED = /^bg-surface(?:-raised)?$/;
const SELECTED_VARIANT =
  /^(?:aria-(?:current|selected)|aria-\[(?:current|selected)(?:=.*)?\]|data-(?:active|selected|current)|data-\[(?:active|selected|current|state=(?:active|selected))(?:=.*)?\])$/;
const SELECTED_ATTRIBUTE =
  /^(?:aria-current|aria-selected|data-active|data-selected|data-current)$/;
const NAVIGATION_TAGS = new Set(['nav', 'aside', 'ul', 'ol']);
const NAVIGATION_ROLES = /^(?:navigation|tree|menu|listbox)$/;
/** A thumb on a sunken track is a raised surface by design. */
const TRACK_ROLES = /^(?:tab|tablist|radio|radiogroup|toolbar)$/;

const roleOf = (o: Opening): string => {
  const init = attribute(o, 'role')?.initializer;
  return init && ts.isStringLiteral(init) ? init.text : '';
};

/** Whether an element is a row of a navigation or a list in this file. */
function isNavigationRow(o: Opening, host: JsxHost): boolean {
  if (TRACK_ROLES.test(roleOf(o))) return false;
  let found = false;
  for (let n: ts.Node | undefined = o.parent; n; n = n.parent) {
    if (!ts.isJsxElement(n) || n.openingElement === o) continue;
    const at = n.openingElement;
    if (TRACK_ROLES.test(roleOf(at))) return false;
    const exp = host.resolveTag(at.tagName);
    if (exp === 'NavList' || exp === 'AppShellSidebar') found = true;
    if (
      isIntrinsic(at) &&
      (NAVIGATION_TAGS.has(tagOf(at, host)) || NAVIGATION_ROLES.test(roleOf(at)))
    )
      found = true;
  }
  return found;
}

/** The condition that marks the row as selected: `true` for a fixed attribute, or the text of the test it depends on. */
function selectedWhen(o: Opening, host: JsxHost): string | undefined {
  for (const a of o.attributes.properties) {
    if (!ts.isJsxAttribute(a) || !SELECTED_ATTRIBUTE.test(a.name.getText(host.sf))) continue;
    const init = a.initializer;
    if (!init) return 'true';
    if (ts.isStringLiteral(init)) return /^(?:|false)$/.test(init.text) ? undefined : 'true';
    if (!ts.isJsxExpression(init) || !init.expression) return undefined;
    let e: ts.Expression = init.expression;
    if (e.kind === ts.SyntaxKind.FalseKeyword) return undefined;
    if (e.kind === ts.SyntaxKind.TrueKeyword || ts.isStringLiteral(e)) return 'true';
    if (ts.isConditionalExpression(e) || ts.isBinaryExpression(e)) {
      const shown = ts.isConditionalExpression(e) ? e.condition : undefined;
      if (shown) e = shown;
      else if (ts.isBinaryExpression(e) && /^(?:&&|\|\|)$/.test(e.operatorToken.getText(host.sf)))
        e = e.left;
    }
    return e.getText(host.sf);
  }
  return undefined;
}

const holdsRaised = (text: string): boolean => text.split(/\s+/).some((c) => RAISED.test(c));

/** A raised fill in the class text that applies when `when` holds. */
function raisedWhen(o: Opening, when: string, host: JsxHost): ts.Node | undefined {
  const init = attribute(o, 'className')?.initializer;
  if (!init) return undefined;
  let hit: ts.Node | undefined;
  const read = (n: ts.Node, applies: boolean): void => {
    if (hit) return;
    if (ts.isStringLiteralLike(n)) {
      if (applies && holdsRaised(n.text)) hit = n;
      return;
    }
    if (ts.isConditionalExpression(n)) {
      read(n.whenTrue, n.condition.getText(host.sf) === when);
      return;
    }
    if (
      ts.isBinaryExpression(n) &&
      n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
    ) {
      read(n.right, n.left.getText(host.sf) === when);
      return;
    }
    ts.forEachChild(n, (child) => read(child, applies));
  };
  read(init, when === 'true');
  return hit;
}

function checkRaisedRow(o: Opening, host: JsxHost): void {
  const classes = classesOf(o);
  const variant = classes.known
    ? classes.value.find(
        (t) => RAISED.test(t.utility) && t.variants.some((v) => SELECTED_VARIANT.test(v)),
      )
    : undefined;
  const when = variant ? undefined : selectedWhen(o, host);
  const hit = variant ? o : when === undefined ? undefined : raisedWhen(o, when, host);
  if (!hit || !isNavigationRow(o, host)) return;
  host.report(
    'raised-active-row',
    hit.getStart(host.sf),
    variant?.cls ?? hit.getText(host.sf),
    `The selected row <${tagOf(o, host)}> lies on a raised surface (${variant?.cls ?? 'bg-surface'}).`,
    'Use bg-fill-selected for the selected row in light and dark, or NavList with NavListItem current, which does.',
  );
}

// ---- hairline-asymmetry (BL3) ----

/** The role or step a gap or a top padding names. */
const stepOf = (utility: string): string => utility.replace(/^(?:gap(?:-y)?|p[ty])-/, '');
const isRatio = (utility: string): boolean => Object.hasOwn(SURFACE_RATIOS, stepOf(utility));

/** The surface inset stated on an element or the nearest one around it in this file. */
function insetAround(el: ts.JsxElement): number | undefined {
  for (let at: ts.JsxElement | undefined = el; at; at = jsxParent(at)) {
    const inset = surfaceInsetPx(stated(at.openingElement) ?? []);
    if (inset !== undefined) return inset;
  }
  return undefined;
}

function checkHairline(
  parent: ts.JsxElement,
  own: readonly string[],
  items: Child[],
  host: JsxHost,
): void {
  const gap = isStack(parent.openingElement) ? verticalGap(own) : undefined;
  if (gap === undefined) return;
  const inset = insetAround(parent);
  const first = drawn(parent)[0];
  for (const { node, o } of items) {
    const utilities = stated(o);
    if (!utilities?.includes('border-t') || !first || node.pos <= first.end - 1) continue;
    if (utilities.some((u) => /^-?m[ty]?-(?!0$)/.test(u))) continue;
    const pad =
      utilities.findLast((u) => u.startsWith('pt-')) ??
      utilities.findLast((u) => u.startsWith('py-'));
    if (pad === undefined) continue;
    if (stepOf(gap) === stepOf(pad)) continue;
    // A ratio role is a share of an inset. Unless this file states the inset, its size is not known here.
    if (inset === undefined && (isRatio(gap) || isRatio(pad))) continue;
    const above = spacePxByDensity(gap, inset)?.default;
    const below = spacePxByDensity(pad, inset)?.default;
    if (above === undefined || below === undefined || above === below || above === 0) continue;
    host.report(
      'hairline-asymmetry',
      o.getStart(host.sf),
      o.getText(host.sf),
      `The rule has ${above}px above it (${gap} on <${tagOf(parent.openingElement, host)}>) and ${below}px below it (${pad}).`,
      'Give both sides the same space: gap-divider on the parent and border-t pt-divider here.',
    );
  }
}

// ---- layout-tier-jump (SL2) ----

const RAW_GAP = /^gap(?:-y)?-(\d+)$/;
/** SL2: every step up in the hierarchy at least doubles the space. */
const MIN_JUMP = 2;

function checkTierJump(
  parent: ts.JsxElement,
  own: readonly string[],
  items: Child[],
  host: JsxHost,
): void {
  const outerGap = isStack(parent.openingElement) ? verticalGap(own) : undefined;
  const outer = Number(RAW_GAP.exec(outerGap ?? '')?.[1]);
  if (!(outer > 0) || drawn(parent).length < 2) return;
  for (const { node, o } of items) {
    if (!isBox(o, host) || !ts.isJsxElement(node) || drawn(node).length < 2) continue;
    const utilities = stated(o);
    const innerGap = utilities && isStack(o) ? verticalGap(utilities) : undefined;
    const inner = Number(RAW_GAP.exec(innerGap ?? '')?.[1]);
    // With the same gap the wrapper adds no level: its children continue the stack around it.
    if (inner === outer) continue;
    // A box with a fill, a line or padding has its own boundary, so space alone does not carry the hierarchy there.
    if (
      !(inner > 0) ||
      outer >= inner * MIN_JUMP ||
      utilities?.some((u) => /^(?:bg-|border|shadow-|p[xy]?-)/.test(u))
    )
      continue;
    host.report(
      'layout-tier-jump',
      o.getStart(host.sf),
      o.getText(host.sf),
      `${outerGap} around a group with ${innerGap}: the outer space is less than twice the inner one, so the group does not read as one.`,
      'Name both by their relationship (gap-sections around gap-blocks, gap-blocks around gap-title-desc), or make the outer step at least twice the inner one.',
    );
  }
}

// ---- control-size-mixed (SZ1) ----

const BUTTONS = new Set(['Button', 'IconButton']);
const FIELDS = new Set([
  'Input',
  'Select',
  'Combobox',
  'NumberField',
  'NumberStepper',
  'DatePicker',
  'PickerTrigger',
  'SegmentedControl',
]);

/** The size a control states, or its default; undefined when the code decides it. */
function sizeOf(o: Opening, exp: string, host: JsxHost): string | undefined {
  if (hasSpread(o)) return undefined;
  const attr = attribute(o, 'size');
  if (!attr)
    return attribute(o, 'pressed') || attribute(o, 'defaultPressed')
      ? undefined
      : host.defaultSizeOf(exp);
  const init = attr.initializer;
  const value = init && ts.isJsxExpression(init) ? init.expression : init;
  return value && ts.isStringLiteral(value) ? value.text : undefined;
}

function checkControlSizes(own: readonly string[], items: Child[], host: JsxHost): void {
  if (!isRow(own)) return;
  const controls = items.flatMap((c) => {
    const exp = host.resolveTag(c.o.tagName);
    if (exp === undefined || !(BUTTONS.has(exp) || FIELDS.has(exp))) return [];
    const size = sizeOf(c.o, exp, host);
    return size === undefined ? [] : [{ ...c, exp, size }];
  });
  for (const field of controls.filter((c) => FIELDS.has(c.exp))) {
    const button = controls.find(
      (c) => BUTTONS.has(c.exp) && c.size !== field.size && guardsCompatible(c.guard, field.guard),
    );
    if (!button) continue;
    host.report(
      'control-size-mixed',
      button.o.getStart(host.sf),
      button.o.getText(host.sf),
      `<${button.exp}> has size ${button.size} beside <${field.exp}> with size ${field.size}, so they differ in height on one line.`,
      `Give both the same size (size="${field.size}").`,
    );
    return;
  }
}

// ---- typo-multiline-centered (SZ2) ----

/** Classes that say the text may take more than one line. */
const WRAPS = /^(?:text-pretty|line-clamp-(?:[2-9]|\d\d)|max-w-measure-.+)$/;
const ONE_LINE = /^(?:truncate|whitespace-nowrap|line-clamp-1)$/;

function checkCentred(own: readonly string[], items: Child[], host: JsxHost): void {
  if (!isRow(own) || !own.includes('items-center')) return;
  const isMark = ({ node, o }: Child): boolean => {
    if (host.isIcon(o)) return true;
    if (!isIntrinsic(o) || !ts.isJsxElement(node)) return false;
    const inside = childElements(node);
    const only = inside.items[0];
    // A tile with a background is an object of its own; beside it, centred text is common and right.
    return (
      drawn(node).length === 1 &&
      only !== undefined &&
      host.isIcon(only.o) &&
      stated(o)?.some((u) => u.startsWith('bg-')) === false
    );
  };
  if (!items.some(isMark)) return;
  for (const { node, o } of items) {
    if (!isIntrinsic(o) || !ts.isJsxElement(node)) continue;
    const utilities = stated(o);
    const wraps = utilities?.find((u) => WRAPS.test(u));
    if (wraps === undefined || utilities?.some((u) => ONE_LINE.test(u))) continue;
    // Only a text: an element that holds other blocks is a stack beside an icon.
    if (childElements(node).items.some((c) => isBox(c.o, host) || tagOf(c.o, host) === 'p'))
      continue;
    host.report(
      'typo-multiline-centered',
      o.getStart(host.sf),
      o.getText(host.sf),
      `This text may wrap (${wraps}), and items-center puts the icon between its lines when it does.`,
      'Use items-start on the row and put the icon in a box one line high (inline-flex h-lh items-center), or keep the text on one line with truncate.',
    );
    return;
  }
}

// ---- typo-mono-prose (TL4) ----

const CODE_TAGS = new Set(['code', 'pre', 'kbd', 'samp']);
/** Words in sentence case: a label or a sentence, not a command, a path or an identifier. */
const WORDS = /^[A-Z][a-z]+(?:,? [A-Za-z][a-z]*)+[.!?]?$/;

function checkMono(o: Opening, host: JsxHost): void {
  const utilities = stated(o);
  if (!utilities?.includes('font-mono') || !isIntrinsic(o) || CODE_TAGS.has(tagOf(o, host))) return;
  for (let at = jsxParent(ts.isJsxOpeningElement(o) ? o.parent : o); at; at = jsxParent(at))
    if (CODE_TAGS.has(tagOf(at.openingElement, host))) return;
  const stat = utilities.includes('text-stat');
  const kids = ts.isJsxOpeningElement(o) ? drawn(o.parent) : [];
  const only = kids[0];
  const text =
    kids.length === 1 && only && ts.isJsxText(only) ? only.text.replace(/\s+/g, ' ').trim() : '';
  if (!stat && !WORDS.test(text)) return;
  host.report(
    'typo-mono-prose',
    o.getStart(host.sf),
    o.getText(host.sf),
    stat
      ? 'A stat is set in the code font (font-mono).'
      : `"${text}" is plain text set in the code font (font-mono).`,
    stat
      ? 'Remove font-mono and use tabular-nums, which keeps the digits in columns in the interface font.'
      : 'Remove font-mono. Keep it for code, diffs, commands and literal identifiers.',
  );
}

// ---- geometry-nested-radius (GL2) ----

const RADIUS = /^rounded-(xs|sm|md|lg|xl)$/;
const RADIUS_ORDER = ['none', 'xs', 'sm', 'md', 'lg', 'xl'];
const radiusOf = (utilities: readonly string[]): string | undefined =>
  RADIUS.exec(utilities.findLast((u) => /^rounded(?:-|$)/.test(u)) ?? '')?.[1];

function checkNestedRadius(own: readonly string[], items: Child[], host: JsxHost): void {
  const outer = radiusOf(own);
  const pad = own.findLast((u) => u.startsWith('p-'));
  const inner = outer === undefined ? undefined : CONCENTRIC_INNER_RADIUS[outer];
  if (outer === undefined || inner === undefined || inner === outer || pad === undefined) return;
  if (!((uniformPadPx(pad, surfaceInsetPx(own)) ?? 0) > 1)) return;
  for (const { o } of items) {
    const utilities = isBox(o, host) ? stated(o) : undefined;
    const radius = utilities && radiusOf(utilities);
    if (!utilities || radius === undefined) continue;
    const face = utilities.some((u) => /^bg-(?!transparent)/.test(u) || isFourSideBorderClass(u));
    if (!face || utilities.some((u) => u.startsWith('size-'))) continue;
    if (RADIUS_ORDER.indexOf(radius) < RADIUS_ORDER.indexOf(outer)) continue;
    host.report(
      'geometry-nested-radius',
      o.getStart(host.sf),
      o.getText(host.sf),
      `rounded-${radius} inside rounded-${outer} with ${pad} between them: the corners do not share a centre.`,
      `Step the inner radius down once: rounded-${inner}.`,
    );
  }
}

// ---- layout-nested-scroll (PL4) ----

const SCROLLS = /^overflow-(?:y-)?(?:auto|scroll)$/;
const FILLS = /^(?:h-full|size-full|max-h-full|h-dvh|h-screen|flex-1)$/;
const LAYER = /^(?:absolute|fixed)$/;

function checkNestedScroll(o: Opening, exp: string | undefined, host: JsxHost): void {
  const scrolls = (at: Opening, name: string | undefined): boolean =>
    name === 'ScrollArea' || (isIntrinsic(at) && stated(at)?.some((u) => SCROLLS.test(u)) === true);
  const utilities = stated(o);
  if (!utilities || !scrolls(o, exp)) return;
  // An inner region with a height of its own scrolls on its own. One that fills the outer one makes two bars for one edge.
  if (!utilities.some((u) => FILLS.test(u)) || utilities.some((u) => LAYER.test(u))) return;
  for (let at = jsxParent(ts.isJsxOpeningElement(o) ? o.parent : o); at; at = jsxParent(at)) {
    const around = at.openingElement;
    const name = host.resolveTag(around.tagName);
    if (scrolls(around, name)) {
      host.report(
        'layout-nested-scroll',
        o.getStart(host.sf),
        o.getText(host.sf),
        `<${tagOf(o, host)}> scrolls and fills <${tagOf(around, host)}>, which scrolls too, so one region has two scroll bars.`,
        'Keep one scroll owner: remove the overflow class from the outer element (give it min-h-0 instead) or from this one.',
      );
      return;
    }
    // A component may bring its own scroll region, and a layer starts a new one.
    if (!isIntrinsic(around) || !classesOf(around).known) return;
    if (stated(around)?.some((u) => LAYER.test(u))) return;
  }
}

/** The rules on one element, and on an element with its children. */
export function checkLayout(o: Opening, exp: string | undefined, host: JsxHost): void {
  checkRaisedRow(o, host);
  checkMono(o, host);
  checkNestedScroll(o, exp, host);
  const own = isIntrinsic(o) ? stated(o) : undefined;
  if (!own || !ts.isJsxOpeningElement(o)) return;
  const { items } = childElements(o.parent);
  checkHairline(o.parent, own, items, host);
  checkTierJump(o.parent, own, items, host);
  checkControlSizes(own, items, host);
  checkCentred(own, items, host);
  checkNestedRadius(own, items, host);
}
