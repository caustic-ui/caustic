// Reading JSX for the rules that compare facts one file states: the classes of an element, its parent, its drawn children.
// What cannot be read for certain (a spread, a class list that is not a plain string) is `UNKNOWN`, and a rule that meets
// it stays silent.
import ts from 'typescript';
import { splitVariants } from './classes.ts';
import { pathGuard, type Guard } from './exclusive.ts';
import type { RuleId } from './rules.ts';

export type Opening = ts.JsxOpeningElement | ts.JsxSelfClosingElement;
export type Token = { variants: string[]; utility: string; cls: string };
export type Known<T> = { known: true; value: T } | { known: false };

export const UNKNOWN: { known: false } = { known: false };
export const known = <T>(value: T): Known<T> => ({ known: true, value });

/** Class functions whose string arguments are the whole class list. */
const JOIN_FNS = new Set(['cn', 'clsx', 'cx', 'classnames', 'classNames', 'twMerge', 'twJoin']);

export const openingOf = (n: ts.Node): Opening | undefined =>
  ts.isJsxElement(n) ? n.openingElement : ts.isJsxSelfClosingElement(n) ? n : undefined;
export const isIntrinsic = (o: Opening): boolean =>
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

export const attribute = (o: Opening, name: string): ts.JsxAttribute | undefined =>
  o.attributes.properties.find(
    (a): a is ts.JsxAttribute =>
      ts.isJsxAttribute(a) && ts.isIdentifier(a.name) && a.name.text === name,
  );

/** The classes an element states. Unknown with a spread or a class list that is not a plain string. */
export function classesOf(o: Opening): Known<Token[]> {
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

/** The JSX element an element sits in, through `cond && <X/>`, `cond ? <X/> : null` and fragments. */
export function jsxParent(n: ts.Node): ts.JsxElement | undefined {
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

/** Children that draw something: no blank text, no comments. */
export const drawn = (el: ts.JsxElement): ts.JsxChild[] =>
  el.children.filter((c) =>
    ts.isJsxText(c) ? c.text.trim() !== '' : !(ts.isJsxExpression(c) && c.expression === undefined),
  );

/** One element directly inside a container, with the conditions under which it renders. */
export type Child = { node: ts.JsxElement | ts.JsxSelfClosingElement; o: Opening; guard: Guard };

/**
 * The elements directly inside an element or a fragment, through fragments, `cond && <X/>` and ternaries. `complete` is
 * false when something else may render there too: a list from data, a variable, a call.
 */
export function childElements(container: ts.JsxElement | ts.JsxFragment): {
  items: Child[];
  complete: boolean;
} {
  const items: Child[] = [];
  let complete = true;
  const read = (n: ts.Node): void => {
    if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) {
      const o = ts.isJsxElement(n) ? n.openingElement : n;
      items.push({ node: n, o, guard: pathGuard(n, container) });
    } else if (ts.isJsxFragment(n)) n.children.forEach(read);
    else if (ts.isJsxExpression(n)) {
      if (n.expression) read(n.expression);
    } else if (ts.isParenthesizedExpression(n)) read(n.expression);
    else if (ts.isConditionalExpression(n)) {
      read(n.whenTrue);
      read(n.whenFalse);
    } else if (
      ts.isBinaryExpression(n) &&
      n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
    )
      read(n.right);
    else if (!ts.isJsxText(n) && !isNothing(n)) complete = false;
  };
  container.children.forEach(read);
  return { items, complete };
}

/** A literal that draws nothing (`null`, `false`, `undefined`) or plain text. */
const isNothing = (n: ts.Node): boolean =>
  n.kind === ts.SyntaxKind.NullKeyword ||
  n.kind === ts.SyntaxKind.FalseKeyword ||
  (ts.isIdentifier(n) && n.text === 'undefined') ||
  ts.isStringLiteralLike(n);

/** The utilities that hold in every state and at every width. */
export const plainUtilities = (tokens: readonly Token[]): string[] =>
  tokens.filter((t) => t.variants.length === 0).map((t) => t.utility);

export const hasSpread = (o: Opening): boolean =>
  o.attributes.properties.some((a) => ts.isJsxSpreadAttribute(a));

/** A function that turns one finding into a report, as analyzeFile gives it. */
export type Report = (
  rule: RuleId,
  at: number,
  snippet: string,
  message: string,
  fix: string,
) => void;

/** What the composition rules need from the file under analysis. */
export interface JsxHost {
  sf: ts.SourceFile;
  /** The Caustic export a tag names, if any. */
  resolveTag: (tag: ts.JsxTagNameExpression) => string | undefined;
  isIcon: (o: Opening) => boolean;
  isFloating: (exp: string) => boolean;
  /** The size an export takes when none is set. */
  defaultSizeOf: (exp: string) => string | undefined;
  report: Report;
}
