// The disclosure law (DL1, DL3): fold-threshold, a fold around content that is short enough to stay open, and signal-budget,
// several decorative signals side by side. Both count only what the file writes out. A list from data, a component from
// another file or a value the code decides at runtime makes a rule silent.
import ts from 'typescript';
import { FOLD_ITEM_LIMIT, FOLD_LINE_LIMIT, MEASURE_CH } from '@caustic-ui/catalog';
import { heaviestCompatible } from './exclusive.ts';
import {
  attribute,
  childElements,
  classesOf,
  hasSpread,
  isIntrinsic,
  jsxParent,
  openingOf,
  plainUtilities,
  type JsxHost,
  type Opening,
} from './jsx.ts';

/** Characters in the lines DL1 calls short, at the body measure. */
const SHORT_TEXT = FOLD_LINE_LIMIT * Number.parseInt(MEASURE_CH['measure-body'], 10);

/** One written-out piece of content: the items it lists and the characters of text outside them. */
type Weight = { items: number; chars: number };
const NOTHING: Weight = { items: 0, chars: 0 };
const ONE_ITEM: Weight = { items: 1, chars: 0 };

/** Exports that are one row or one field. */
const ITEM_EXPORTS = new Set([
  'ListRow',
  'ListDescriptionRow',
  'SettingsRow',
  'SystemRow',
  'NavListItem',
  'NavListSubItem',
  'Field',
  'Checkbox',
  'Switch',
  'RadioGroupItem',
  'Input',
  'NumberField',
  'NumberStepper',
  'Select',
  'Combobox',
  'DatePicker',
]);
/** Exports that hold rows, fields or text and add nothing to read themselves. */
const HOLDER_EXPORTS = new Set([
  'List',
  'ListGroup',
  'ListDescription',
  'SettingsList',
  'NavList',
  'NavListGroup',
  'RadioGroup',
  'TextLink',
  'Caption',
]);
const MARK_EXPORTS = new Set(['Badge', 'Kbd', 'Separator']);
const HOLDER_TAGS = new Set(
  'div span p ul ol dl form fieldset section strong em b i a code small br'.split(' '),
);

/** What a node adds to the content, or undefined when the file does not say. */
function weigh(n: ts.Node, host: JsxHost): Weight | undefined {
  if (ts.isJsxText(n)) return { items: 0, chars: n.text.replace(/\s+/g, ' ').trim().length };
  if (ts.isStringLiteralLike(n)) return { items: 0, chars: n.text.trim().length };
  if (
    n.kind === ts.SyntaxKind.NullKeyword ||
    n.kind === ts.SyntaxKind.FalseKeyword ||
    (ts.isIdentifier(n) && n.text === 'undefined')
  )
    return NOTHING;
  if (ts.isJsxExpression(n)) return n.expression ? weigh(n.expression, host) : NOTHING;
  if (ts.isParenthesizedExpression(n)) return weigh(n.expression, host);
  if (ts.isBinaryExpression(n))
    return n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
      ? weigh(n.right, host)
      : undefined;
  if (ts.isConditionalExpression(n)) {
    const a = weigh(n.whenTrue, host);
    const b = weigh(n.whenFalse, host);
    return a && b
      ? { items: Math.max(a.items, b.items), chars: Math.max(a.chars, b.chars) }
      : undefined;
  }
  if (ts.isJsxFragment(n)) return weighAll(n.children, host);
  const o = openingOf(n);
  if (!o || attribute(o, 'children') || hasSpread(o)) return undefined;
  if (host.isIcon(o)) return NOTHING;
  const inside = ts.isJsxElement(n) ? weighAll(n.children, host) : NOTHING;
  if (!inside) return undefined;
  const exp = host.resolveTag(o.tagName);
  if (exp !== undefined) {
    if (MARK_EXPORTS.has(exp)) return NOTHING;
    if (HOLDER_EXPORTS.has(exp)) return inside;
    return ITEM_EXPORTS.has(exp) && isShort(inside) ? ONE_ITEM : undefined;
  }
  if (!ts.isIdentifier(o.tagName)) return undefined;
  if (o.tagName.text === 'li') return isShort(inside) ? ONE_ITEM : undefined;
  return HOLDER_TAGS.has(o.tagName.text) ? inside : undefined;
}

function weighAll(nodes: readonly ts.Node[], host: JsxHost): Weight | undefined {
  let sum = NOTHING;
  for (const n of nodes) {
    const w = weigh(n, host);
    if (!w) return undefined;
    sum = { items: sum.items + w.items, chars: sum.chars + w.chars };
  }
  return sum;
}

const isShort = (w: Weight): boolean => w.items <= FOLD_ITEM_LIMIT && w.chars <= SHORT_TEXT;
const isEmpty = (w: Weight): boolean => w.items === 0 && w.chars === 0;

const describe = (w: Weight): string =>
  w.items > 0 ? `${w.items} item${w.items === 1 ? '' : 's'}` : `${w.chars} characters of text`;

/** The body of one AccordionItem, or undefined when the item is not a trigger and a content. */
function itemBody(item: ts.JsxElement, host: JsxHost): ts.JsxElement | undefined {
  const { items, complete } = childElements(item);
  const bodies = items.filter((c) => host.resolveTag(c.o.tagName) === 'AccordionContent');
  const body = bodies[0]?.node;
  return complete && bodies.length === 1 && body && ts.isJsxElement(body) ? body : undefined;
}

export function checkFoldThreshold(o: Opening, exp: string | undefined, host: JsxHost): void {
  if (!ts.isJsxOpeningElement(o)) return;
  const fix =
    'Show it on the page under a plain heading, and keep the fold for content that is long. If a fold must stay because the content is rarely needed, suppress the line with that reason.';
  if (exp === 'Disclosure') {
    const body = weighAll(o.parent.children, host);
    if (!body || isEmpty(body) || !isShort(body)) return;
    host.report(
      'fold-threshold',
      o.getStart(host.sf),
      o.getText(host.sf),
      `<Disclosure> folds ${describe(body)}, which is short enough to stay open.`,
      fix,
    );
    return;
  }
  if (exp !== 'Accordion') return;
  // Many short sections save the reader time, so an accordion counts as a whole: few sections, and every one short.
  const { items, complete } = childElements(o.parent);
  if (!complete || items.length === 0 || items.length > FOLD_ITEM_LIMIT) return;
  for (const { node, o: item } of items) {
    if (host.resolveTag(item.tagName) !== 'AccordionItem' || !ts.isJsxElement(node)) return;
    const body = itemBody(node, host);
    const weight = body && weighAll(body.children, host);
    if (!weight || isEmpty(weight) || !isShort(weight)) return;
  }
  host.report(
    'fold-threshold',
    o.getStart(host.sf),
    o.getText(host.sf),
    `<Accordion> folds ${items.length} section${items.length === 1 ? '' : 's'}, each short enough to stay open.`,
    fix,
  );
}

/** From this number on a group is reported. Two may be a state and a kind; the reviewer decides about those. */
const SIGNALS_REPORTED = 3;
/** Props that make a chip a control: it filters, toggles or removes, so it is not a signal. */
const CHIP_CONTROL =
  /^(?:onClick|onPressedChange|onRemove|pressed|defaultPressed|removeLabel|role|tabIndex)$/;

/** A badge, a chip that does nothing, or a small filled dot. */
function isSignal(node: ts.Node, o: Opening, host: JsxHost): boolean {
  if (hasSpread(o)) return false;
  const exp = host.resolveTag(o.tagName);
  if (exp === 'Badge') return true;
  if (exp === 'Chip')
    return !o.attributes.properties.some(
      (a) => ts.isJsxAttribute(a) && ts.isIdentifier(a.name) && CHIP_CONTROL.test(a.name.text),
    );
  if (exp !== undefined || !isIntrinsic(o)) return false;
  if (ts.isJsxElement(node) && node.children.some((c) => c.getText(host.sf).trim() !== ''))
    return false;
  const classes = classesOf(o);
  if (!classes.known) return false;
  const utilities = plainUtilities(classes.value);
  return (
    utilities.includes('rounded-full') &&
    utilities.some((u) => /^size-(?:4|6|8|10|12)$/.test(u)) &&
    utilities.some((u) => u.startsWith('bg-'))
  );
}

export function checkSignalBudget(group: ts.JsxElement | ts.JsxFragment, host: JsxHost): void {
  if (ts.isJsxElement(group)) {
    // A grid of badges is a set to look through, not one group with too many marks.
    const classes = classesOf(group.openingElement);
    if (classes.known && classes.value.some((t) => /^(?:inline-)?grid$/.test(t.utility))) return;
  }
  // A fragment inside another container is read with that container.
  else if (jsxParent(group)) return;
  const signals = childElements(group).items.filter((c) => isSignal(c.node, c.o, host));
  if (signals.length < SIGNALS_REPORTED) return;
  const together = heaviestCompatible(signals.map((s) => ({ guard: s.guard, weight: 1 })));
  const at = signals[together[SIGNALS_REPORTED - 1] ?? -1];
  if (together.length < SIGNALS_REPORTED || !at) return;
  host.report(
    'signal-budget',
    at.o.getStart(host.sf),
    at.o.getText(host.sf),
    `This group shows ${together.length} decorative signals (badges, chips, dots) at the same time.`,
    'Keep the one that changes what the reader does next. Put the others into <OverflowCluster items={…}>, or write them as plain text.',
  );
}
