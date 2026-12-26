// inline-svg: tells a chart drawn by hand from an icon drawn by hand. The code says which one it is: a chart computes the
// place, size or outline of its shapes from data, an icon states them or takes them from a table of paths. Everything here
// follows names inside one file; what comes from another file and is not a hook counts as constant.
import ts from 'typescript';
import { attribute, hasSpread, isIntrinsic, openingOf, type Opening } from './jsx.ts';

/** Where a shape is and how large. */
const PLACE = new Set('x y x1 x2 y1 y2 cx cy dx dy r rx ry width height'.split(' '));
/** The outline of a shape as one string. An icon looks its outlines up, so here a value has to be calculated. */
const OUTLINE = new Set(['d', 'points']);
/** How much of a line is drawn: the value of a gauge. */
const DASH = new Set(['strokeDasharray', 'strokeDashoffset']);
/** What an svg defines for its shapes to use. It is not drawn by itself. */
const DEFINITIONS = new Set(
  'defs clipPath mask pattern marker symbol filter linearGradient radialGradient'.split(' '),
);
const ITERATORS = new Set(['map', 'flatMap', 'forEach', 'reduce', 'filter', 'toSorted', 'sort']);

/** The largest side of an icon: as rendered, and as a viewBox, which only sets the grid it is drawn on. */
const ICON_RENDERED = 48;
const ICON_GRID = 64;
/** A smaller viewBox is a unit square, as in `-1 -1 2 2`. */
const ICON_GRID_MIN = 8;
const ICON_RATIO = 1.5;

type Fn = ts.FunctionDeclaration | ts.ArrowFunction | ts.FunctionExpression;
type Binding =
  | { kind: 'const'; init: ts.Expression }
  | { kind: 'fn'; fn: Fn }
  | { kind: 'param'; fn: ts.SignatureDeclaration; first: boolean; fallback?: ts.Expression }
  /** Changes at run time: `let`, a loop variable, the result of a hook. */
  | { kind: 'state' }
  | { kind: 'import' };
type Declared = { binding: Binding; scope: ts.Node };
/**
 * `icon`: as small as one. `unknown`: the file does not say, and an icon could have it. `large`: square like an icon or an
 * illustration, but larger than an icon. `wide`: no icon has this shape.
 */
type Extent = 'icon' | 'unknown' | 'large' | 'wide';
/** One side of a viewBox: how it is written, and its length when the file states it. */
type Side = { text: string; px: number | undefined };

/** `[]`, `{}`, `new Map()`: starts empty and is filled later, so a `const` of it is not constant. */
const startsEmpty = (e: ts.Expression): boolean =>
  (ts.isArrayLiteralExpression(e) && e.elements.length === 0) ||
  (ts.isObjectLiteralExpression(e) && e.properties.length === 0) ||
  (ts.isNewExpression(e) && !e.arguments?.length);

const isFn = (n: ts.Expression): n is ts.ArrowFunction | ts.FunctionExpression =>
  ts.isArrowFunction(n) || ts.isFunctionExpression(n);

function bare(e: ts.Expression): ts.Expression {
  let at = e;
  while (
    ts.isParenthesizedExpression(at) ||
    ts.isAsExpression(at) ||
    ts.isSatisfiesExpression(at) ||
    ts.isNonNullExpression(at)
  )
    at = at.expression;
  return at;
}

const isScope = (n: ts.Node): boolean =>
  ts.isSourceFile(n) ||
  ts.isBlock(n) ||
  ts.isFunctionLike(n) ||
  ts.isForStatement(n) ||
  ts.isForOfStatement(n) ||
  ts.isForInStatement(n);

function scopeOf(n: ts.Node): ts.Node {
  let at = n.parent;
  while (!isScope(at)) at = at.parent;
  return at;
}

const isHookCall = (e: ts.Expression): boolean => {
  if (!ts.isCallExpression(e)) return false;
  const callee = bare(e.expression);
  const name = ts.isPropertyAccessExpression(callee)
    ? callee.name.text
    : ts.isIdentifier(callee)
      ? callee.text
      : '';
  // useMemo only keeps a value: it is read like the function it is given.
  return /^use(?:[A-Z]|$)/.test(name) && name !== 'useMemo';
};

const namesIn = (name: ts.BindingName): ts.Identifier[] =>
  ts.isIdentifier(name)
    ? [name]
    : name.elements.flatMap((el) => (ts.isOmittedExpression(el) ? [] : namesIn(el.name)));

/** The default of a destructured name: `{ size = 24 }`. */
function fallbackOf(id: ts.Identifier): ts.Expression | undefined {
  const at = id.parent;
  return ts.isBindingElement(at) || ts.isParameter(at) ? at.initializer : undefined;
}

/** The names a file declares, so an expression can be followed to where its values come from. */
class Names {
  private readonly declared = new Map<string, Declared[]>();
  /** Names used or typed as a list anywhere in the file. */
  private readonly lists = new Set<string>();

  constructor(sf: ts.SourceFile) {
    const visit = (n: ts.Node): void => {
      this.read(n);
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }

  private add(name: string, binding: Binding, scope: ts.Node): void {
    this.declared.set(name, [...(this.declared.get(name) ?? []), { binding, scope }]);
  }

  private read(n: ts.Node): void {
    if (ts.isImportClause(n) || ts.isImportSpecifier(n) || ts.isNamespaceImport(n)) {
      if (n.name) this.add(n.name.text, { kind: 'import' }, n.getSourceFile());
    } else if (ts.isFunctionDeclaration(n)) {
      if (n.name) this.add(n.name.text, { kind: 'fn', fn: n }, scopeOf(n));
    } else if (ts.isParameter(n)) {
      this.readParameter(n);
    } else if (ts.isVariableDeclaration(n)) {
      this.readVariable(n);
    } else if (ts.isPropertyAccessExpression(n) && ITERATORS.has(n.name.text)) {
      const name = lastName(n.expression);
      if (name !== undefined) this.lists.add(name);
    }
    if (
      (ts.isParameter(n) || ts.isVariableDeclaration(n) || ts.isPropertySignature(n)) &&
      ts.isIdentifier(n.name) &&
      isListType(n.type)
    )
      this.lists.add(n.name.text);
  }

  private readParameter(n: ts.ParameterDeclaration): void {
    const fn = n.parent;
    for (const id of namesIn(n.name)) {
      const fallback = fallbackOf(id);
      this.add(
        id.text,
        {
          kind: 'param',
          fn,
          first: fn.parameters[0] === n,
          ...(fallback === undefined ? {} : { fallback }),
        },
        fn,
      );
    }
  }

  private readVariable(n: ts.VariableDeclaration): void {
    const init = n.initializer === undefined ? undefined : bare(n.initializer);
    const isConst =
      ts.isVariableDeclarationList(n.parent) && (n.parent.flags & ts.NodeFlags.Const) !== 0;
    const binding: Binding =
      init === undefined ||
      !isConst ||
      ts.isAwaitExpression(init) ||
      isHookCall(init) ||
      startsEmpty(init)
        ? { kind: 'state' }
        : isFn(init)
          ? { kind: 'fn', fn: init }
          : { kind: 'const', init };
    for (const id of namesIn(n.name)) this.add(id.text, binding, scopeOf(n));
  }

  /** The binding a name has where it is used: the one of the innermost scope around it. */
  of(id: ts.Identifier): Declared | undefined {
    const all = this.declared.get(id.text);
    if (!all) return undefined;
    for (let at: ts.Node = id; ; at = at.parent) {
      const hit = all.findLast((d) => d.scope === at);
      if (hit) return hit;
      if (ts.isSourceFile(at)) return undefined;
    }
  }

  isList(name: string): boolean {
    return this.lists.has(name);
  }
}

const isListType = (t: ts.TypeNode | undefined): boolean =>
  t !== undefined &&
  (ts.isArrayTypeNode(t) ||
    (ts.isTypeOperatorNode(t) && isListType(t.type)) ||
    (ts.isTypeReferenceNode(t) &&
      ts.isIdentifier(t.typeName) &&
      /^(?:Readonly)?Array$/.test(t.typeName.text)));

function lastName(e: ts.Expression): string | undefined {
  const at = bare(e);
  if (ts.isIdentifier(at)) return at.text;
  return ts.isPropertyAccessExpression(at) ? at.name.text : undefined;
}

/** The list a callback runs over: `rows` in `rows.map(fn)`, the first argument in `Array.from(rows, fn)`. */
function sourceOf(call: ts.CallExpression): ts.Expression | undefined {
  const callee = bare(call.expression);
  if (!ts.isPropertyAccessExpression(callee)) return undefined;
  if (ITERATORS.has(callee.name.text)) return callee.expression;
  return callee.name.text === 'from' && callee.expression.getText() === 'Array'
    ? call.arguments[0]
    : undefined;
}

/** The list whose items a function gets, when it is written as the callback of a loop. */
function loopSource(fn: ts.Node): ts.Expression | undefined {
  const call = fn.parent;
  return ts.isCallExpression(call) && call.arguments.some((a) => a === fn)
    ? sourceOf(call)
    : undefined;
}

/** `[0, 1, 2]`: numbers that only count. */
const isCount = (e: ts.ArrayLiteralExpression): boolean =>
  e.elements.every((el, i) => ts.isNumericLiteral(el) && Number(el.text) === i);

/** A conversion that keeps the value: `String(x)`. */
const isConversion = (e: ts.CallExpression): boolean =>
  ts.isIdentifier(e.expression) && /^(?:String|Number)$/.test(e.expression.text);

const ARITHMETIC = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.PlusToken,
  ts.SyntaxKind.MinusToken,
  ts.SyntaxKind.AsteriskToken,
  ts.SyntaxKind.SlashToken,
  ts.SyntaxKind.PercentToken,
  ts.SyntaxKind.AsteriskAsteriskToken,
]);

/** The expressions a value can be, without the conditions that choose between them. */
function outcomes(e: ts.Expression): ts.Expression[] {
  const at = bare(e);
  if (ts.isConditionalExpression(at)) return [...outcomes(at.whenTrue), ...outcomes(at.whenFalse)];
  if (ts.isBinaryExpression(at)) {
    const op = at.operatorToken.kind;
    if (op === ts.SyntaxKind.AmpersandAmpersandToken) return outcomes(at.right);
    if (op === ts.SyntaxKind.QuestionQuestionToken || op === ts.SyntaxKind.BarBarToken)
      return [...outcomes(at.left), ...outcomes(at.right)];
  }
  return [at];
}

function extentOfSides(w: number, h: number, max: number, min = 0): Extent {
  if (Math.max(w, h) > Math.min(w, h) * ICON_RATIO) return 'wide';
  return Math.max(w, h) <= max && Math.min(w, h) >= min ? 'icon' : 'large';
}

const differ = (a: string | undefined, b: string | undefined): boolean =>
  a !== undefined && b !== undefined && a !== b;

class SvgReader {
  private readonly names: Names;
  private readonly svg: Opening;
  private readonly children: readonly ts.JsxChild[];
  private readonly extent: Extent;
  /** The inputs that only set the size of the drawing or the weight of its lines. */
  private readonly sizing: ReadonlySet<string>;

  constructor(names: Names, svg: Opening) {
    this.names = names;
    this.svg = svg;
    this.children = ts.isJsxOpeningElement(svg) ? svg.parent.children : [];
    this.extent = this.extentOf(svg);
    const own = ['width', 'height', 'viewBox'].flatMap((name) => valueOf(svg, name) ?? []);
    const weights: ts.Expression[] = [];
    const visit = (n: ts.Node): void => {
      const o = openingOf(n);
      const weight = o && valueOf(o, 'strokeWidth');
      if (weight) weights.push(weight);
      ts.forEachChild(n, visit);
    };
    this.children.forEach(visit);
    const sizing = new Set<string>();
    for (const e of [...own, ...weights]) for (const i of this.inputs(e)) sizing.add(i);
    this.sizing = sizing;
  }

  isChart(): boolean {
    if (this.extent === 'icon') return false;
    return this.isMarked() || this.drawsData(this.children, false, new Set());
  }

  /** The author says it is a chart and names it. */
  private isMarked(): boolean {
    const states = (name: string): boolean => {
      const value = valueOf(this.svg, name);
      return value !== undefined && !(ts.isStringLiteralLike(value) && value.text.trim() === '');
    };
    const role = valueOf(this.svg, 'role');
    const isDocument =
      role !== undefined &&
      outcomes(role).every(
        (r) => ts.isStringLiteralLike(r) && r.text.split(/\s+/).includes('graphics-document'),
      );
    if (!isDocument && !states('aria-roledescription')) return false;
    return (
      states('aria-label') ||
      states('aria-labelledby') ||
      this.children.some(
        (c) =>
          ts.isJsxElement(c) &&
          c.openingElement.tagName.getText() === 'title' &&
          c.children.some((t) => !ts.isJsxText(t) || t.text.trim() !== ''),
      )
    );
  }

  // ---- size ----

  /** A length in px that the file states, also as a default (`size = 24`, `props.size ?? 24`). */
  private length(e: ts.Expression | undefined, depth = 0): number | undefined {
    if (e === undefined || depth > 8) return undefined;
    const at = bare(e);
    if (ts.isNumericLiteral(at)) return Number(at.text);
    if (ts.isStringLiteralLike(at)) {
      const m = /^\s*([\d.]+)(px|r?em)?\s*$/.exec(at.text);
      return m ? Number(m[1]) * (m[2]?.endsWith('em') ? 16 : 1) : undefined;
    }
    if (ts.isBinaryExpression(at))
      return at.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken
        ? this.length(at.right, depth + 1)
        : undefined;
    if (!ts.isIdentifier(at)) return undefined;
    const binding = this.names.of(at)?.binding;
    if (binding?.kind === 'const') return this.length(binding.init, depth + 1);
    return binding?.kind === 'param' ? this.length(binding.fallback, depth + 1) : undefined;
  }

  private extentOf(o: Opening): Extent {
    const width = valueOf(o, 'width');
    const height = valueOf(o, 'height');
    const [w, h] = [this.length(width), this.length(height)];
    if (w !== undefined && h !== undefined) return extentOfSides(w, h, ICON_RENDERED);
    const className = valueOf(o, 'className');
    if (className && ts.isStringLiteralLike(className)) {
      const size = /(?:^|\s)size-(icon-\S+|\d+)(?:\s|$)/.exec(className.text)?.[1];
      if (size !== undefined)
        return size.startsWith('icon-') || Number(size) <= ICON_RENDERED ? 'icon' : 'large';
    }
    const [gridW, gridH] = this.grid(o);
    if (gridW?.px !== undefined && gridH?.px !== undefined)
      return extentOfSides(gridW.px, gridH.px, ICON_GRID, ICON_GRID_MIN);
    // Two sides written differently are two sizes. With a spread, the sides may be others.
    return differ(gridW?.text, gridH?.text) ||
      (!hasSpread(o) && differ(width?.getText(), height?.getText()))
      ? 'wide'
      : 'unknown';
  }

  /** The width and height of the viewBox: numbers, or the expressions a template puts there. */
  private grid(o: Opening): Side[] {
    let value = valueOf(o, 'viewBox');
    if (value && ts.isIdentifier(value)) {
      const binding = this.names.of(value)?.binding;
      value =
        binding?.kind === 'const'
          ? binding.init
          : binding?.kind === 'param'
            ? binding.fallback
            : undefined;
    }
    if (value === undefined) return [];
    const parts: Side[] = [];
    const read = (text: string): void => {
      for (const n of text.split(/[\s,]+/)) if (n !== '') parts.push({ text: n, px: Number(n) });
    };
    if (ts.isStringLiteralLike(value)) read(value.text);
    else if (ts.isTemplateExpression(value)) {
      read(value.head.text);
      for (const span of value.templateSpans) {
        parts.push({ text: span.expression.getText(), px: this.length(span.expression) });
        read(span.literal.text);
      }
    }
    return parts.length === 4 ? parts.slice(2) : [];
  }

  // ---- where a value comes from ----

  /**
   * What an expression is made from and that is not constant: `props.value`, `row.x`. A condition is left out, because it
   * chooses between values and is not one, and so is the key of a constant table.
   */
  private inputs(root: ts.Node, seen: ReadonlySet<ts.Node> = new Set()): Set<string> {
    const out = new Set<string>();
    const follow = (n: ts.Node, visited: ReadonlySet<ts.Node>): void => {
      if (!visited.has(n)) for (const i of this.inputs(n, new Set([...visited, n]))) out.add(i);
    };
    const visit = (n: ts.Node): void => {
      if (ts.isTypeNode(n)) return;
      if (ts.isIdentifier(n)) {
        this.inputsOfName(n, n.text, out, (e) => {
          follow(e, seen);
        });
      } else if (ts.isPropertyAccessExpression(n)) {
        const base = rootOf(n);
        if (ts.isIdentifier(base))
          this.inputsOfName(base, n.getText(), out, (e) => {
            follow(e, seen);
          });
        else visit(base);
      } else if (ts.isElementAccessExpression(n)) {
        const table = this.inputs(n.expression, seen);
        for (const i of table) out.add(i);
        if (table.size > 0) visit(n.argumentExpression);
      } else if (ts.isConditionalExpression(n)) {
        visit(n.whenTrue);
        visit(n.whenFalse);
      } else if (ts.isIfStatement(n)) {
        visit(n.thenStatement);
        if (n.elseStatement) visit(n.elseStatement);
      } else if (ts.isPropertyAssignment(n)) visit(n.initializer);
      else if (ts.isShorthandPropertyAssignment(n)) visit(n.name);
      else if (ts.isVariableDeclaration(n)) {
        if (n.initializer) visit(n.initializer);
      } else if (ts.isParameter(n)) return;
      else if (
        ts.isBinaryExpression(n) &&
        n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
      )
        visit(n.right);
      else ts.forEachChild(n, visit);
    };
    visit(root);
    return out;
  }

  private inputsOfName(
    id: ts.Identifier,
    text: string,
    out: Set<string>,
    follow: (n: ts.Node) => void,
  ): void {
    const binding = this.names.of(id)?.binding;
    if (binding === undefined || binding.kind === 'import') return;
    if (binding.kind === 'const') follow(binding.init);
    else if (binding.kind === 'fn') follow(binding.fn.body ?? binding.fn);
    else if (binding.kind === 'state') out.add(text);
    else {
      const source = loopSource(binding.fn);
      if (source === undefined || this.isData(source, binding.first)) out.add(text);
    }
  }

  /**
   * Whether a list holds data. One that is constant holds it only in a drawing no icon has the shape of, and only for its
   * items: the index of a constant list, and a list that only counts, are how a pattern is repeated.
   */
  private isData(source: ts.Expression, item = true): boolean {
    if (this.inputs(source).size > 0) return true;
    if (this.extent !== 'wide' || !item) return false;
    const at = bare(source);
    if (ts.isPropertyAccessExpression(at)) return true;
    if (!ts.isIdentifier(at)) return false;
    const binding = this.names.of(at)?.binding;
    if (binding?.kind === 'import') return true;
    if (binding?.kind !== 'const') return false;
    return ts.isArrayLiteralExpression(binding.init) && !isCount(binding.init);
  }

  /** Whether a value is worked out (arithmetic, a scale, a template) and not only passed on or looked up. */
  private isCalculated(e: ts.Expression, depth = 0): boolean {
    return outcomes(e).some((at) => {
      if (ts.isTemplateExpression(at)) return true;
      if (ts.isPrefixUnaryExpression(at)) return !ts.isNumericLiteral(at.operand);
      if (ts.isBinaryExpression(at)) return ARITHMETIC.has(at.operatorToken.kind);
      if (ts.isCallExpression(at)) {
        const [first] = at.arguments;
        return isConversion(at) && first ? this.isCalculated(first, depth) : true;
      }
      if (!ts.isIdentifier(at) || depth > 8) return false;
      const binding = this.names.of(at)?.binding;
      return binding?.kind === 'const' && this.isCalculated(binding.init, depth + 1);
    });
  }

  /** Whether an outline is drawn through a list of data: `line(rows)`, `rows.map(…).join(' ')`, a local function that does. */
  private runsOverData(root: ts.Node, seen: ReadonlySet<ts.Node> = new Set()): boolean {
    let found = false;
    const visit = (n: ts.Node): void => {
      if (found) return;
      if (ts.isCallExpression(n)) {
        const source = sourceOf(n);
        const isLoop = source !== undefined && this.isData(source);
        const takesList = n.arguments.some((a) => {
          const name = lastName(a);
          return name !== undefined && this.names.isList(name) && this.isData(a);
        });
        if (isLoop || takesList) {
          found = true;
          return;
        }
      }
      if (ts.isIdentifier(n)) {
        const binding = this.names.of(n)?.binding;
        const next =
          binding?.kind === 'const'
            ? binding.init
            : binding?.kind === 'fn'
              ? binding.fn
              : undefined;
        if (next && !seen.has(next)) found = this.runsOverData(next, new Set([...seen, next]));
      }
      ts.forEachChild(n, visit);
    };
    visit(root);
    return found;
  }

  // ---- shapes ----

  /** Whether one of the nodes draws a shape from data. `inLoop`: they are drawn once per item of a list of data. */
  private drawsData(
    nodes: readonly ts.Node[],
    inLoop: boolean,
    seen: ReadonlySet<ts.Node>,
  ): boolean {
    return nodes.some((n) => this.drawsDataAt(n, inLoop, seen));
  }

  private drawsDataAt(n: ts.Node, inLoop: boolean, seen: ReadonlySet<ts.Node>): boolean {
    const enter = (next: ts.Node | undefined, loop: boolean): boolean =>
      next !== undefined &&
      !seen.has(next) &&
      this.drawsDataAt(next, loop, new Set([...seen, next]));
    if (ts.isTypeNode(n)) return false;
    const o = openingOf(n);
    if (o) {
      const tag = o.tagName;
      if (ts.isIdentifier(tag) && DEFINITIONS.has(tag.text)) return false;
      if (this.attributesOf(o).some(([name, value]) => this.isDataShape(name, value, inLoop)))
        return true;
      if (!isIntrinsic(o) && ts.isIdentifier(tag)) {
        const binding = this.names.of(tag)?.binding;
        const component =
          binding?.kind === 'fn'
            ? binding.fn
            : binding?.kind === 'const' && ts.isCallExpression(binding.init)
              ? binding.init.arguments.find(isFn)
              : undefined;
        if (enter(component?.body, inLoop)) return true;
      }
      return ts.isJsxElement(n) && this.drawsData(n.children, inLoop, seen);
    }
    if (ts.isCallExpression(n)) {
      const source = sourceOf(n);
      const loop = inLoop || (source !== undefined && this.isData(source));
      return [...n.arguments, n.expression].some((part) => this.drawsDataAt(part, loop, seen));
    }
    if (ts.isIdentifier(n)) {
      const binding = this.names.of(n)?.binding;
      if (binding?.kind === 'const') return enter(binding.init, inLoop);
      return binding?.kind === 'fn' && enter(binding.fn.body, inLoop);
    }
    const parts: ts.Node[] = [];
    ts.forEachChild(n, (child) => {
      parts.push(child);
    });
    return this.drawsData(parts, inLoop, seen);
  }

  /** The attributes of a shape with the values they can have, also from `{...circle}` with an object in this file. */
  private attributesOf(o: Opening): [string, ts.Expression][] {
    const ofObject = (e: ts.Expression): [string, ts.Expression][] =>
      outcomes(e).flatMap((at): [string, ts.Expression][] => {
        if (ts.isIdentifier(at)) {
          const binding = this.names.of(at)?.binding;
          return binding?.kind === 'const' && ts.isObjectLiteralExpression(binding.init)
            ? ofObject(binding.init)
            : [];
        }
        if (!ts.isObjectLiteralExpression(at)) return [];
        return at.properties.flatMap((p): [string, ts.Expression][] =>
          ts.isPropertyAssignment(p)
            ? [[p.name.getText(), p.initializer]]
            : ts.isShorthandPropertyAssignment(p)
              ? [[p.name.text, p.name]]
              : [],
        );
      });
    return o.attributes.properties.flatMap((a): [string, ts.Expression][] => {
      if (ts.isJsxSpreadAttribute(a)) return ofObject(a.expression);
      const value = a.initializer && ts.isJsxExpression(a.initializer) && a.initializer.expression;
      return value ? [[a.name.getText(), value]] : [];
    });
  }

  private isDataShape(name: string, value: ts.Expression, inLoop: boolean): boolean {
    const [place, outline, dash] = [PLACE.has(name), OUTLINE.has(name), DASH.has(name)];
    const isMoved = name === 'transform' && inLoop;
    if (!place && !outline && !dash && !isMoved) return false;
    if (![...this.inputs(value)].some((i) => !this.sizing.has(i))) return false;
    // Data that already carries coordinates: `<rect x={bar.x} />` for each bar.
    if (!this.isCalculated(value)) return place && inLoop && this.extent !== 'unknown';
    if (inLoop || dash) return true;
    if (outline) return !isLookup(value) || this.runsOverData(value);
    return this.extent !== 'unknown';
  }
}

/** A call alone, as in `d={pathOf(name)}`: nothing says whether it calculates an outline or finds one. */
const isLookup = (e: ts.Expression): boolean =>
  outcomes(e).every((at) => !ts.isTemplateExpression(at) && !ts.isBinaryExpression(at));

/** The expression at the start of `a.b.c`. */
function rootOf(e: ts.Expression): ts.Expression {
  let at = bare(e);
  while (ts.isPropertyAccessExpression(at)) at = bare(at.expression);
  return at;
}

function valueOf(o: Opening, name: string): ts.Expression | undefined {
  const init = attribute(o, name)?.initializer;
  if (init === undefined) return undefined;
  if (ts.isStringLiteral(init)) return init;
  return ts.isJsxExpression(init) && init.expression ? bare(init.expression) : undefined;
}

/** Answers for the svg elements of one file. The names of the file are read once, for the first svg. */
export function chartReader(sf: ts.SourceFile): (o: Opening) => boolean {
  let names: Names | undefined;
  return (o) => {
    names ??= new Names(sf);
    return new SvgReader(names, o).isChart();
  };
}
