// icon-role-mismatch: an icon beside text whose size is not the one of that text's role (SZ3). The rule reads only what
// one file states: the icon's own size, and the text role on the row or on the text next to it. Anything it cannot read
// for certain (a conditional or built class list, a component's text, an inherited role from another file, a size per
// breakpoint) makes it silent, so a finding is always two stated facts that disagree.
import ts from 'typescript';
import { TEXT_ICON_PAIR, THEME_TOKEN_DEFAULT, THEME_TOKENS } from '@caustic-ui/catalog';
import { splitVariants } from './classes.ts';

type Opening = ts.JsxOpeningElement | ts.JsxSelfClosingElement;
type Token = { variants: string[]; utility: string; cls: string };
/** The stated size of an icon: its px in the default theme and the text that states it. */
type IconSize = { px: number; text: string; at: number };
type Known<T> = { known: true; value: T } | { known: false };

export type IconRoleFinding = {
  at: number;
  snippet: string;
  role: string;
  expected: string;
};

const UNKNOWN: { known: false } = { known: false };
const known = <T>(value: T): Known<T> => ({ known: true, value });

/** Class functions whose string arguments are the whole class list. */
const JOIN_FNS = new Set(['cn', 'clsx', 'cx', 'classnames', 'classNames', 'twMerge', 'twJoin']);
const SIZE_UTILITY = /^(size|w|h)-(.+)$/;
const SVG_CHILD = /^\[&(?:_|>)svg\]$/;
const HAS_BACKGROUND = /^(?:bg-|glass)/;

const openingOf = (n: ts.Node): Opening | undefined =>
  ts.isJsxElement(n) ? n.openingElement : ts.isJsxSelfClosingElement(n) ? n : undefined;
const isIntrinsic = (o: Opening): boolean =>
  ts.isIdentifier(o.tagName) && /^[a-z]/.test(o.tagName.text);

/** The text of a class expression, or undefined when any part of it is not a plain string. */
function classText(e: ts.Expression | undefined): string | undefined {
  if (e === undefined) return undefined;
  if (ts.isParenthesizedExpression(e)) return classText(e.expression);
  if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return e.text;
  if (ts.isCallExpression(e) && ts.isIdentifier(e.expression) && JOIN_FNS.has(e.expression.text)) {
    const parts = e.arguments.map((a) => classText(a));
    return parts.every((p) => p !== undefined) ? parts.join(' ') : undefined;
  }
  return undefined;
}

const attribute = (o: Opening, name: string): ts.JsxAttribute | undefined =>
  o.attributes.properties.find(
    (a): a is ts.JsxAttribute =>
      ts.isJsxAttribute(a) && ts.isIdentifier(a.name) && a.name.text === name,
  );

/** The classes an element states. Unknown with a spread or a class list that is not a plain string. */
function classesOf(o: Opening): Known<Token[]> {
  if (o.attributes.properties.some((a) => ts.isJsxSpreadAttribute(a))) return UNKNOWN;
  const init = attribute(o, 'className')?.initializer;
  if (init === undefined) return known([]);
  const text = ts.isStringLiteral(init)
    ? init.text
    : ts.isJsxExpression(init)
      ? classText(init.expression)
      : undefined;
  if (text === undefined) return UNKNOWN;
  return known(
    text
      .split(/\s+/)
      .filter(Boolean)
      .map((cls) => {
        const { variants, utility } = splitVariants(cls);
        return { cls, variants, utility };
      }),
  );
}

/** px of a size name: an icon token by its default, a number by itself. */
function sizePx(name: string): number | undefined {
  if (/^\d+$/.test(name)) return Number(name);
  const token = THEME_TOKENS.find((t) => t === name);
  return token?.startsWith('icon-') ? Number.parseFloat(THEME_TOKEN_DEFAULT[token]) : undefined;
}

/** The size a class list gives an icon: on the icon itself, or on its svg children. Undefined when it states none. */
function sizeFrom(tokens: Token[], ofChildren: boolean, at: number): Known<IconSize | undefined> {
  let found: IconSize | undefined;
  for (const t of tokens) {
    const m = SIZE_UTILITY.exec(t.utility);
    const child = t.variants.some((v) => SVG_CHILD.test(v));
    if (!m || child !== ofChildren) continue;
    // A size for one state or breakpoint: the icon has more than one size.
    if (t.variants.length > (ofChildren ? 1 : 0)) return UNKNOWN;
    const px = sizePx(m[2] ?? '');
    if (px === undefined || (found !== undefined && found.px !== px)) return UNKNOWN;
    found = { px, text: t.cls, at };
  }
  return known(found);
}

/** `size={14}` or `size="14"` on the icon. */
function sizeProp(o: Opening): Known<IconSize | undefined> {
  const attr = attribute(o, 'size');
  if (attr === undefined) return known(undefined);
  const init = attr.initializer;
  const value =
    init && ts.isStringLiteral(init)
      ? init.text
      : init && ts.isJsxExpression(init) && init.expression && ts.isNumericLiteral(init.expression)
        ? init.expression.text
        : '';
  return /^\d+$/.test(value)
    ? known({ px: Number(value), text: attr.getText(), at: attr.getStart() })
    : UNKNOWN;
}

/** The type role a class list sets, `undefined` when it sets none. */
function roleFrom(tokens: Token[]): Known<string | undefined> {
  let role: string | undefined;
  for (const t of tokens) {
    const name = /^text-(.+)$/.exec(t.utility)?.[1];
    if (name === undefined) continue;
    const isRole = name in TEXT_ICON_PAIR;
    // An arbitrary size, or a role that changes with a state or breakpoint.
    if (/^[[(]/.test(name) || (isRole && t.variants.length > 0)) return UNKNOWN;
    if (isRole) role = name;
  }
  return known(role);
}

/** The JSX element an element sits in, through `cond && <X/>`, `cond ? <X/> : null` and fragments. */
function jsxParent(n: ts.Node): ts.JsxElement | undefined {
  let p: ts.Node = n.parent;
  while (
    ts.isJsxExpression(p) ||
    ts.isParenthesizedExpression(p) ||
    ts.isConditionalExpression(p) ||
    ts.isJsxFragment(p) ||
    (ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken)
  )
    p = p.parent;
  return ts.isJsxElement(p) ? p : undefined;
}

/** The role text takes from an element or the nearest element around it in this file. */
function inheritedRole(from: ts.JsxElement): Known<string> {
  for (let el: ts.JsxElement | undefined = from; el; el = jsxParent(el)) {
    if (!isIntrinsic(el.openingElement)) return UNKNOWN;
    const classes = classesOf(el.openingElement);
    if (!classes.known) return UNKNOWN;
    const role = roleFrom(classes.value);
    if (!role.known) return UNKNOWN;
    if (role.value !== undefined) return known(role.value);
  }
  return UNKNOWN;
}

/** Children that draw something: no blank text, no comments. */
const drawn = (el: ts.JsxElement): ts.JsxChild[] =>
  el.children.filter((c) =>
    ts.isJsxText(c) ? c.text.trim() !== '' : !(ts.isJsxExpression(c) && c.expression === undefined),
  );

const isPlainText = (c: ts.JsxChild): boolean =>
  ts.isJsxText(c) ||
  (ts.isJsxExpression(c) &&
    c.expression !== undefined &&
    (ts.isStringLiteral(c.expression) ||
      ts.isNoSubstitutionTemplateLiteral(c.expression) ||
      ts.isTemplateExpression(c.expression)));

/** The role of the first text in a child of the row; unknown for a component or an expression that may be anything. */
function textRole(c: ts.JsxChild, row: ts.JsxElement): Known<string> {
  if (isPlainText(c)) return inheritedRole(row);
  if (!ts.isJsxElement(c) || !isIntrinsic(c.openingElement)) return UNKNOWN;
  const first = drawn(c)[0];
  if (first === undefined) return UNKNOWN;
  if (isPlainText(first) || ts.isJsxExpression(first)) return inheritedRole(c);
  return textRole(first, c);
}

/** Whether children sit side by side: a flex row or plain inline flow. Columns and grids put the icon elsewhere. */
function isRow(tokens: Token[]): boolean {
  return !tokens.some((t) => /^(?:inline-)?grid$|^flex-col|^block$/.test(t.utility));
}

/** The finding for one icon element, or undefined when it fits or cannot be known. */
export function iconRoleMismatch(
  icon: Opening,
  isIcon: (o: Opening) => boolean,
): IconRoleFinding | undefined {
  const own = classesOf(icon);
  if (!own.known) return undefined;
  const byClass = sizeFrom(own.value, false, icon.getStart());
  if (!byClass.known) return undefined;
  const byProp = sizeProp(icon);
  if (!byProp.known) return undefined;
  let size = byClass.value ?? byProp.value;

  let node: ts.Node = ts.isJsxOpeningElement(icon) ? icon.parent : icon;
  for (let depth = 0; depth < 3; depth++) {
    const row = jsxParent(node);
    // A component sizes the icons in its slots itself.
    if (!row || !isIntrinsic(row.openingElement)) return undefined;
    const classes = classesOf(row.openingElement);
    if (!classes.known) return undefined;
    if (size === undefined) {
      const byRow = sizeFrom(classes.value, true, row.openingElement.getStart());
      if (!byRow.known) return undefined;
      size = byRow.value;
    }
    const children = drawn(row);
    if (children.length === 1) {
      // A box around the icon alone. One with a background is the face of an object and sizes its glyph itself.
      if (classes.value.some((t) => HAS_BACKGROUND.test(t.utility))) return undefined;
      node = row;
      continue;
    }
    if (size === undefined || !isRow(classes.value)) return undefined;
    const holder = children.findIndex((c) => c.pos <= node.pos && c.end >= node.end);
    const notIcon = (c: ts.JsxChild | undefined): c is ts.JsxChild => {
      const o = c && openingOf(c);
      return c !== undefined && !(o && isIcon(o));
    };
    const beside = [children[holder + 1], children[holder - 1]].find(notIcon);
    if (beside === undefined) return undefined;
    const role = textRole(beside, row);
    if (!role.known) return undefined;
    const fits = (r: string): boolean => {
      const step = TEXT_ICON_PAIR[r];
      return step !== undefined && Number.parseFloat(THEME_TOKEN_DEFAULT[step]) === size?.px;
    };
    // With more than one text in the row, an icon that fits any of them passes: which one is its label is a judgement.
    const roles = children.map((c) => textRole(c, row)).flatMap((r) => (r.known ? [r.value] : []));
    if (roles.some(fits)) return undefined;
    return { at: size.at, snippet: size.text, role: role.value, expected: `icon-${role.value}` };
  }
  return undefined;
}
