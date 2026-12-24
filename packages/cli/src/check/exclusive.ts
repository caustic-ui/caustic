// Which sibling JSX branches can render at the same time.
//
// Each sibling gets a guard: the conditions that must all hold for it to render (`{a && b && <X/>}`,
// `{a ? <X/> : null}`, `{a ? null : <X/>}`). A condition can be a choice (`{(a || b) && <X/>}`). Two guards exclude each other when one condition in the first contradicts
// one in the second (`step === 'a'` with `step === 'b'`, `step === 'a'` with `step !== 'a'`, `ready` with `!ready`).
// The siblings that can render together are the ones whose guards are pairwise compatible, so the count for a set of
// siblings is the heaviest such group. A condition the analysis does not understand is dropped, which only makes a
// guard weaker and the count higher (it never hides a real competition). A guard whose expression could have side
// effects (calls, assignments, `await`, `new`, increments) is dropped entirely.
import ts from 'typescript';

type Atom =
  | { kind: 'eq'; key: string; value: string; strict: boolean }
  | { kind: 'neq'; key: string; value: string; strict: boolean }
  | { kind: 'truthy'; key: string }
  | { kind: 'falsy'; key: string };

/** Alternatives of which at least one holds: `a || b`, or `!(a && b)`. */
type AnyOf = { kind: 'any'; of: readonly Guard[] };

export type Guard = readonly (Atom | AnyOf)[];

const unwrap = (e: ts.Expression): ts.Expression => {
  let cur = e;
  while (
    ts.isParenthesizedExpression(cur) ||
    ts.isAsExpression(cur) ||
    ts.isSatisfiesExpression(cur) ||
    ts.isNonNullExpression(cur)
  )
    cur = cur.expression;
  return cur;
};

const literalOf = (e: ts.Expression): string | undefined => {
  const x = unwrap(e);
  if (ts.isStringLiteral(x) || ts.isNoSubstitutionTemplateLiteral(x)) return `s:${x.text}`;
  if (ts.isNumericLiteral(x)) return `n:${x.text}`;
  if (x.kind === ts.SyntaxKind.TrueKeyword) return 'b:true';
  if (x.kind === ts.SyntaxKind.FalseKeyword) return 'b:false';
  if (x.kind === ts.SyntaxKind.NullKeyword) return 'null';
  return undefined;
};

/** A plain read (`step`, `phase.kind`, `state?.mode`, `this.props.open`, `item['kind']`): reading it twice gives the
 *  same value, so two conditions on it can be compared. */
const keyOf = (e: ts.Expression): string | undefined => {
  const x = unwrap(e);
  if (ts.isIdentifier(x)) return x.text === 'undefined' ? undefined : x.text;
  if (x.kind === ts.SyntaxKind.ThisKeyword) return 'this';
  if (ts.isPropertyAccessExpression(x)) {
    const base = keyOf(x.expression);
    return base === undefined ? undefined : `${base}.${x.name.text}`;
  }
  if (ts.isElementAccessExpression(x)) {
    const base = keyOf(x.expression);
    const arg = literalOf(x.argumentExpression);
    return base === undefined || arg === undefined ? undefined : `${base}[${arg}]`;
  }
  return undefined;
};

const SIDE_EFFECT_OPERATORS = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.EqualsToken,
  ts.SyntaxKind.PlusEqualsToken,
  ts.SyntaxKind.MinusEqualsToken,
  ts.SyntaxKind.AsteriskEqualsToken,
  ts.SyntaxKind.SlashEqualsToken,
  ts.SyntaxKind.PercentEqualsToken,
  ts.SyntaxKind.AsteriskAsteriskEqualsToken,
  ts.SyntaxKind.LessThanLessThanEqualsToken,
  ts.SyntaxKind.GreaterThanGreaterThanEqualsToken,
  ts.SyntaxKind.GreaterThanGreaterThanGreaterThanEqualsToken,
  ts.SyntaxKind.AmpersandEqualsToken,
  ts.SyntaxKind.BarEqualsToken,
  ts.SyntaxKind.CaretEqualsToken,
  ts.SyntaxKind.AmpersandAmpersandEqualsToken,
  ts.SyntaxKind.BarBarEqualsToken,
  ts.SyntaxKind.QuestionQuestionEqualsToken,
]);

const hasSideEffects = (node: ts.Node): boolean => {
  if (
    ts.isCallExpression(node) ||
    ts.isNewExpression(node) ||
    ts.isTaggedTemplateExpression(node) ||
    ts.isAwaitExpression(node) ||
    ts.isYieldExpression(node) ||
    ts.isDeleteExpression(node) ||
    ts.isPostfixUnaryExpression(node) ||
    (ts.isPrefixUnaryExpression(node) &&
      (node.operator === ts.SyntaxKind.PlusPlusToken ||
        node.operator === ts.SyntaxKind.MinusMinusToken)) ||
    (ts.isBinaryExpression(node) && SIDE_EFFECT_OPERATORS.has(node.operatorToken.kind))
  )
    return true;
  return ts.forEachChild(node, hasSideEffects) ?? false;
};

const NEGATED_KIND = { eq: 'neq', neq: 'eq', truthy: 'falsy', falsy: 'truthy' } as const;

const negateAtom = (a: Atom): Atom =>
  a.kind === 'eq' || a.kind === 'neq'
    ? { ...a, kind: NEGATED_KIND[a.kind] }
    : { kind: NEGATED_KIND[a.kind], key: a.key };

/** The single condition `e` states, or undefined when it is not one the analysis understands. */
const atomOf = (e: ts.Expression): Atom | undefined => {
  const x = unwrap(e);
  if (ts.isPrefixUnaryExpression(x) && x.operator === ts.SyntaxKind.ExclamationToken) {
    const inner = atomOf(x.operand);
    return inner && negateAtom(inner);
  }
  if (ts.isBinaryExpression(x)) {
    const op = x.operatorToken.kind;
    const strict =
      op === ts.SyntaxKind.EqualsEqualsEqualsToken ||
      op === ts.SyntaxKind.ExclamationEqualsEqualsToken;
    const positive =
      op === ts.SyntaxKind.EqualsEqualsEqualsToken || op === ts.SyntaxKind.EqualsEqualsToken;
    const negative =
      op === ts.SyntaxKind.ExclamationEqualsEqualsToken ||
      op === ts.SyntaxKind.ExclamationEqualsToken;
    if (!positive && !negative) return undefined;
    const rightLit = literalOf(x.right);
    const leftLit = literalOf(x.left);
    const key =
      rightLit !== undefined ? keyOf(x.left) : leftLit !== undefined ? keyOf(x.right) : undefined;
    const value = rightLit ?? leftLit;
    if (key === undefined || value === undefined) return undefined;
    return { kind: positive ? 'eq' : 'neq', key, value, strict };
  }
  const key = keyOf(x);
  return key === undefined ? undefined : { kind: 'truthy', key };
};

/**
 * What holds when `e` is true, or when it is false (`holds` false). Parts it does not understand are left out of a
 * conjunction; a choice with such a part says nothing, because that part may be the one that holds.
 */
const conditionsOf = (e: ts.Expression, holds = true): Guard => {
  const x = unwrap(e);
  if (ts.isPrefixUnaryExpression(x) && x.operator === ts.SyntaxKind.ExclamationToken)
    return conditionsOf(x.operand, !holds);
  const op = ts.isBinaryExpression(x) ? x.operatorToken.kind : undefined;
  const and = op === ts.SyntaxKind.AmpersandAmpersandToken;
  if (ts.isBinaryExpression(x) && (and || op === ts.SyntaxKind.BarBarToken)) {
    const sides = [conditionsOf(x.left, holds), conditionsOf(x.right, holds)];
    if (and === holds) return sides.flat();
    return sides.every((side) => side.length > 0) ? [{ kind: 'any', of: sides }] : [];
  }
  const atom = atomOf(x);
  if (!atom) return [];
  return [holds ? atom : negateAtom(atom)];
};

/** Whether a branch draws nothing: `null`, `false` or `undefined`. */
export const isEmptyBranch = (e: ts.Expression): boolean => {
  const x = unwrap(e);
  return (
    x.kind === ts.SyntaxKind.NullKeyword ||
    x.kind === ts.SyntaxKind.FalseKeyword ||
    (ts.isIdentifier(x) && x.text === 'undefined')
  );
};

/** The guard of one sibling and the part that renders when it holds. A sibling without a guard renders always. */
export const guardOf = (child: ts.Node): { guard: Guard; target: ts.Node } => {
  const expr = ts.isJsxExpression(child)
    ? child.expression
    : ts.isExpression(child)
      ? child
      : undefined;
  if (!expr) return { guard: [], target: child };
  const x = unwrap(expr);
  let cond: ts.Expression | undefined;
  let target: ts.Node = child;
  let negated = false;
  if (ts.isBinaryExpression(x) && x.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) {
    cond = x.left;
    target = x.right;
  } else if (ts.isConditionalExpression(x) && isEmptyBranch(x.whenFalse)) {
    cond = x.condition;
    target = x.whenTrue;
  } else if (ts.isConditionalExpression(x) && isEmptyBranch(x.whenTrue)) {
    cond = x.condition;
    target = x.whenFalse;
    negated = true;
  }
  if (!cond || hasSideEffects(cond)) return { guard: [], target };
  // `a ? null : X` renders X when `a` is false.
  return { guard: conditionsOf(cond, !negated), target };
};

const atomsExclude = (a: Atom, b: Atom): boolean => {
  if (a.key !== b.key) return false;
  if (a.kind === 'truthy' && b.kind === 'falsy') return true;
  if (a.kind === 'falsy' && b.kind === 'truthy') return true;
  if (a.kind === 'eq' && b.kind === 'eq')
    // Loose `==` can match values of another type, so only strict comparisons or the same literal type exclude.
    return a.value !== b.value && ((a.strict && b.strict) || a.value[0] === b.value[0]);
  if ((a.kind === 'eq' && b.kind === 'neq') || (a.kind === 'neq' && b.kind === 'eq'))
    return a.value === b.value && a.strict === b.strict;
  return false;
};

/** A choice excludes a guard when every one of its alternatives does. */
const guardsExclude = (a: Guard, b: Guard): boolean =>
  a.some((x) =>
    x.kind === 'any'
      ? x.of.every((alternative) => guardsExclude(alternative, b))
      : b.some((y) =>
          y.kind === 'any'
            ? y.of.every((alternative) => guardsExclude([x], alternative))
            : atomsExclude(x, y),
        ),
  );

/** Whether two guards can hold at the same time. */
export const guardsCompatible = (a: Guard, b: Guard): boolean => !guardsExclude(a, b);

/**
 * Every condition on the way from `node` up to `stop` (not included). A branch of a ternary also gets a condition of its
 * own, so its two sides exclude each other even when the test is not understood; the returns of one callback do too.
 */
export const pathGuard = (node: ts.Node, stop?: ts.Node): Guard => {
  const atoms: (Atom | AnyOf)[] = [];
  let prev = node;
  for (let n: ts.Node | undefined = node.parent; n && n !== stop; prev = n, n = n.parent) {
    if (
      ts.isBinaryExpression(n) &&
      n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken &&
      n.right === prev &&
      !hasSideEffects(n.left)
    )
      atoms.push(...conditionsOf(n.left));
    if (ts.isConditionalExpression(n) && n.condition !== prev) {
      const taken = n.whenTrue === prev;
      atoms.push({
        kind: 'eq',
        key: `?${n.pos}`,
        value: taken ? 'b:true' : 'b:false',
        strict: true,
      });
      if (!hasSideEffects(n.condition)) atoms.push(...conditionsOf(n.condition, taken));
    }
    if (ts.isReturnStatement(n)) {
      let fn: ts.Node = n.parent;
      while (!ts.isFunctionLike(fn) && !ts.isSourceFile(fn)) fn = fn.parent;
      atoms.push({ kind: 'eq', key: `return ${fn.pos}`, value: `n:${n.pos}`, strict: true });
    }
  }
  return atoms;
};

/** Above this many conditional siblings the search is skipped and every sibling counts (the safe direction). */
const EXACT_LIMIT = 20;

/**
 * The heaviest group of siblings whose guards can all hold at once.
 * Returns the indexes of the chosen items; items with weight 0 are never chosen.
 */
export const heaviestCompatible = (
  items: readonly { guard: Guard; weight: number }[],
): number[] => {
  const always: number[] = [];
  const conditional: number[] = [];
  items.forEach((item, i) => {
    if (item.weight <= 0) return;
    (item.guard.length === 0 ? always : conditional).push(i);
  });
  if (conditional.length > EXACT_LIMIT) return [...always, ...conditional];
  const weightOf = (i: number): number => items[i]?.weight ?? 0;
  const guardAt = (i: number): Guard => items[i]?.guard ?? [];
  let best: number[] = [];
  let bestWeight = 0;
  const suffix: number[] = [];
  for (let k = conditional.length - 1, sum = 0; k >= 0; k--) {
    sum += weightOf(conditional[k] ?? -1);
    suffix[k] = sum;
  }
  const search = (k: number, chosen: number[], weight: number): void => {
    if (weight > bestWeight) {
      best = [...chosen];
      bestWeight = weight;
    }
    if (k >= conditional.length || weight + (suffix[k] ?? 0) <= bestWeight) return;
    const i = conditional[k] ?? -1;
    if (chosen.every((j) => !guardsExclude(guardAt(i), guardAt(j)))) {
      chosen.push(i);
      search(k + 1, chosen, weight + weightOf(i));
      chosen.pop();
    }
    search(k + 1, chosen, weight);
  };
  search(0, [], 0);
  return [...always, ...best].toSorted((a, b) => a - b);
};
