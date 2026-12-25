// Extracts React component exports, props, defaults, cva variants, data-slots, compound parts, and fixture examples
// using the TypeScript compiler API. Only runs during catalog build/check, never in the runtime package entry.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import ts from 'typescript';
import { z } from 'zod';
import type {
  CatalogEntry,
  CatalogFunction,
  CatalogFunctionMember,
  CatalogPart,
  CatalogProp,
  CatalogSlot,
  DocsCatalogComponent,
} from '../../schema/catalog.schema.ts';
import { DEPRECATED_VARIANTS, emphasisGuidance } from '../../generated/foundation/style-vocab.ts';

const EXAMPLE_MAX_LINES = 60;

export interface PrinciplesFile {
  agent: Record<string, unknown>;
  floating: Record<string, unknown>;
  field: string[];
}

export const PrinciplesFile: z.ZodType<PrinciplesFile> = z.object({
  agent: z.record(z.string(), z.unknown()),
  floating: z.record(z.string(), z.unknown()),
  field: z.array(z.string()),
});

type Literal = string | number | boolean | null | Literal[] | { [key: string]: Literal };

export type Axis = { values: string[]; default?: Literal };

/** A prop as the checker reads it from an export's first parameter. */
export type RawProp = {
  name: string;
  type: string;
  required: boolean;
  /** String-literal members of the type, when every member is one. */
  values?: string[];
  /** Set when the prop is a function: the text of its first parameter type ('' when it takes none). */
  payload?: string;
  /** TSDoc comment text of the prop. */
  doc: string;
  deprecated: boolean;
  /** Declared only by @types/react: HTML attributes and handlers such as disabled or onClick. */
  html: boolean;
  /** Literal default in the export's destructured first parameter, `({ size = 'md' })`. */
  defaultValue?: Literal;
};

/** What the checker reads from one component export: its props, the cva axes it applies itself, and its TSDoc. */
export type ExportApi = { props: RawProp[]; axes: Map<string, Axis>; doc: string };

export const hasIndex = (componentsDir: string, id: string): boolean =>
  existsSync(join(componentsDir, id, 'index.ts'));

/** The non-fixture .ts and .tsx files of a component folder, in name order. */
export const sourceFilesOf = (componentsDir: string, id: string): string[] =>
  readdirSync(join(componentsDir, id))
    .filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.fixture.tsx'))
    .toSorted()
    .map((f) => join(componentsDir, id, f));

const isExported = (n: ts.Node) =>
  ts.canHaveModifiers(n) &&
  (ts.getModifiers(n) ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
const keyText = (name: ts.PropertyName) =>
  ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)
    ? name.text
    : undefined;
const isNullish = (n: ts.Node): n is ts.BinaryExpression =>
  ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken;
const isEvent = (p: RawProp) => p.payload !== undefined && /^on[A-Z]/.test(p.name);
const rank = (order: string[] | undefined, v: string) => {
  const i = order?.indexOf(v) ?? -1;
  return i < 0 ? Number.MAX_SAFE_INTEGER : i;
};
const jsxTagName = (n: ts.Node): string | undefined => {
  const el = ts.isJsxElement(n) ? n.openingElement : ts.isJsxSelfClosingElement(n) ? n : undefined;
  return el !== undefined && ts.isIdentifier(el.tagName) ? el.tagName.text : undefined;
};
const pascal = (s: string) =>
  s
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
const recordOf = <T>(entries: [string, T][]): Record<string, T> => Object.fromEntries(entries);
const noteOf = (notes: Record<string, string>, key: string) =>
  Object.hasOwn(notes, key) ? notes[key] : undefined;

const sourceFile = (file: string) =>
  ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );

/** Value exports (not types) of a component's index.ts, in source order. */
export function valueExports(file: string): string[] {
  if (!existsSync(file)) return [];
  const sf = sourceFile(file);
  const out: string[] = [];
  for (const st of sf.statements) {
    if (ts.isExportDeclaration(st)) {
      if (st.isTypeOnly || !st.exportClause || !ts.isNamedExports(st.exportClause)) continue;
      for (const el of st.exportClause.elements) if (!el.isTypeOnly) out.push(el.name.text);
    } else if (
      (ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) &&
      st.name &&
      isExported(st)
    ) {
      out.push(st.name.text);
    } else if (ts.isVariableStatement(st) && isExported(st)) {
      for (const d of st.declarationList.declarations)
        if (ts.isIdentifier(d.name)) out.push(d.name.text);
    }
  }
  return [...new Set(out)];
}

/** Source of a node range with its real column: the text before it on its first line becomes spaces, then the common
 *  indentation is removed. */
function sourceOf(sf: ts.SourceFile, start: number, end: number): string {
  const lineStart = sf.text.lastIndexOf('\n', start - 1) + 1;
  const text = ' '.repeat(start - lineStart) + sf.text.slice(start, end);
  const lines = text.split('\n');
  const indents = lines.filter((l) => l.trim()).map((l) => (l.match(/^ */)?.[0] ?? '').length);
  const min = indents.length ? Math.min(...indents) : 0;
  return lines
    .map((l) => l.slice(min))
    .join('\n')
    .trim();
}

/** JSX source of each fixture example, keyed by example id, as candidates from most to least complete. */
function fixtureExamples(file: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  if (!existsSync(file)) return out;
  const sf = sourceFile(file);
  const consts = new Map<string, ts.Expression>();
  const visitConsts = (n: ts.Node): void => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer)
      consts.set(n.name.text, n.initializer);
    ts.forEachChild(n, visitConsts);
  };
  visitConsts(sf);
  const topLevel = new Map<string, ts.Statement>();
  for (const st of sf.statements) {
    if (ts.isExportAssignment(st) || ts.isImportDeclaration(st)) continue;
    if (ts.isFunctionDeclaration(st) && st.name) topLevel.set(st.name.text, st);
    if (ts.isVariableStatement(st))
      for (const d of st.declarationList.declarations)
        if (ts.isIdentifier(d.name)) topLevel.set(d.name.text, st);
  }
  const helpersOf = (node: ts.Node): ts.Statement[] => {
    const used = new Set<ts.Statement>();
    const queue: ts.Node[] = [node];
    for (let next = queue.shift(); next; next = queue.shift()) {
      const walk = (n: ts.Node): void => {
        if (ts.isIdentifier(n)) {
          const st = topLevel.get(n.text);
          if (st && !used.has(st) && !(st.pos <= node.pos && node.end <= st.end)) {
            used.add(st);
            queue.push(st);
          }
        }
        ts.forEachChild(n, walk);
      };
      walk(next);
    }
    return sf.statements.filter((st) => used.has(st));
  };
  const resolve = (e: ts.Expression | undefined): ts.Expression | undefined =>
    e && ts.isIdentifier(e) ? consts.get(e.text) : e;
  const candidates = (fn: ts.Node | undefined): string[] => {
    if (
      !fn ||
      !(ts.isArrowFunction(fn) || ts.isFunctionExpression(fn) || ts.isMethodDeclaration(fn)) ||
      !fn.body
    )
      return [];
    let body: ts.Node = fn.body;
    let code: string | undefined;
    if (ts.isBlock(body)) {
      const statements = body.statements;
      const only = statements.length === 1 ? statements[0] : undefined;
      const first = statements[0];
      const last = statements[statements.length - 1];
      if (only && ts.isReturnStatement(only) && only.expression) body = only.expression;
      else if (first && last) code = sourceOf(sf, first.getStart(sf), last.getEnd());
      else return [];
    }
    if (code === undefined) {
      while (ts.isParenthesizedExpression(body)) body = body.expression;
      code = sourceOf(sf, body.getStart(sf), body.getEnd());
    }
    const helpers = helpersOf(fn).map((st) => sourceOf(sf, st.getStart(sf), st.getEnd()));
    return helpers.length ? [[...helpers, code].join('\n\n'), code] : [code];
  };
  const visit = (n: ts.Node): void => {
    if (ts.isPropertyAssignment(n) && keyText(n.name) === 'examples') {
      const obj = resolve(n.initializer);
      if (obj && ts.isObjectLiteralExpression(obj)) {
        for (const p of obj.properties) {
          const key = p.name && keyText(p.name);
          if (!key) continue;
          const fn = ts.isPropertyAssignment(p)
            ? resolve(p.initializer)
            : ts.isMethodDeclaration(p)
              ? p
              : ts.isShorthandPropertyAssignment(p)
                ? consts.get(p.name.text)
                : undefined;
          out.set(key, candidates(fn));
        }
      }
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

const keyOf = (name: ts.PropertyName): string | undefined =>
  ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)
    ? name.text
    : undefined;

function propertyOf(obj: ts.ObjectLiteralExpression, key: string): ts.Expression | undefined {
  for (const p of obj.properties) {
    if (ts.isPropertyAssignment(p) && keyOf(p.name) === key) return p.initializer;
  }
  return undefined;
}

function literalOf(e: ts.Expression, tc: ts.TypeChecker, depth = 0): Literal | undefined {
  if (depth > 8) return undefined;
  if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return e.text;
  if (ts.isNumericLiteral(e)) return Number(e.text);
  if (e.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (e.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (e.kind === ts.SyntaxKind.NullKeyword) return null;
  if (
    ts.isPrefixUnaryExpression(e) &&
    e.operator === ts.SyntaxKind.MinusToken &&
    ts.isNumericLiteral(e.operand)
  )
    return -Number(e.operand.text);
  if (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e))
    return literalOf(e.expression, tc, depth + 1);
  if (ts.isArrayLiteralExpression(e)) {
    const items = e.elements.map((el) => literalOf(el, tc, depth + 1));
    return items.every((i) => i !== undefined) ? items : undefined;
  }
  if (ts.isObjectLiteralExpression(e)) {
    const out: { [key: string]: Literal } = {};
    for (const p of e.properties) {
      const key = ts.isPropertyAssignment(p) ? keyOf(p.name) : undefined;
      const value = ts.isPropertyAssignment(p)
        ? literalOf(p.initializer, tc, depth + 1)
        : undefined;
      if (key === undefined || value === undefined) return undefined;
      out[key] = value;
    }
    return out;
  }
  // A member of a const object, such as emphasisDefault.Input.
  if (ts.isPropertyAccessExpression(e)) {
    const member = objectLiteralOf(e.expression, tc, depth + 1);
    const value = member ? propertyOf(member, e.name.text) : undefined;
    return value ? literalOf(value, tc, depth + 1) : undefined;
  }
  if (ts.isIdentifier(e)) {
    let sym = tc.getSymbolAtLocation(e);
    if (sym && sym.flags & ts.SymbolFlags.Alias) sym = tc.getAliasedSymbol(sym);
    const decl = sym?.valueDeclaration;
    if (
      decl &&
      ts.isVariableDeclaration(decl) &&
      decl.initializer &&
      ts.isVariableDeclarationList(decl.parent) &&
      decl.parent.flags & ts.NodeFlags.Const
    ) {
      return literalOf(decl.initializer, tc, depth + 1);
    }
  }
  return undefined;
}

function functionOf(node: ts.Node | undefined): ts.FunctionLikeDeclaration | undefined {
  if (!node) return undefined;
  if (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node))
    return node;
  if (ts.isVariableDeclaration(node)) return functionOf(node.initializer);
  if (ts.isParenthesizedExpression(node)) return functionOf(node.expression);
  if (ts.isCallExpression(node)) {
    for (const arg of node.arguments) {
      const fn = functionOf(arg);
      if (fn) return fn;
    }
  }
  return undefined;
}

function destructuringDefaults(decl: ts.Node, tc: ts.TypeChecker, depth = 0): Map<string, Literal> {
  const out = new Map<string, Literal>();
  const fn = functionOf(decl);
  const param = fn?.parameters[0];
  if (!fn || !param) return out;
  const patterns: ts.ObjectBindingPattern[] = [];
  if (ts.isObjectBindingPattern(param.name)) {
    patterns.push(param.name);
  } else if (ts.isIdentifier(param.name) && fn.body && ts.isBlock(fn.body)) {
    for (const st of fn.body.statements) {
      if (!ts.isVariableStatement(st)) continue;
      for (const d of st.declarationList.declarations) {
        if (
          ts.isObjectBindingPattern(d.name) &&
          d.initializer &&
          ts.isIdentifier(d.initializer) &&
          d.initializer.text === param.name.text
        )
          patterns.push(d.name);
      }
    }
  }
  const bound = new Set<string>();
  const bare = new Map<string, string>();
  let rest: string | undefined = ts.isIdentifier(param.name) ? param.name.text : undefined;
  for (const pattern of patterns) {
    for (const el of pattern.elements) {
      if (el.dotDotDotToken) {
        if (ts.isIdentifier(el.name)) rest = el.name.text;
        continue;
      }
      const key = el.propertyName ?? el.name;
      if (!(ts.isIdentifier(key) || ts.isStringLiteral(key))) continue;
      bound.add(key.text);
      const value = el.initializer ? literalOf(el.initializer, tc) : undefined;
      if (value !== undefined) out.set(key.text, value);
      else if (!el.initializer && ts.isIdentifier(el.name)) bare.set(el.name.text, key.text);
    }
  }
  if (!fn.body) return out;
  const fallbacks = new Map<string, Literal[] | null>();
  const spreads: ts.JsxOpeningLikeElement[] = [];
  const visit = (n: ts.Node): void => {
    if (isNullish(n) && !(isNullish(n.parent) && n.parent.left === n)) {
      let head: ts.Expression = n;
      while (isNullish(head)) head = head.left;
      if (ts.isIdentifier(head) && bare.has(head.text)) {
        const value = literalOf(n.right, tc);
        const seen = fallbacks.get(head.text);
        if (seen !== null && value !== null)
          fallbacks.set(head.text, value === undefined ? null : [...(seen ?? []), value]);
      }
    }
    if (
      ts.isCallExpression(n) &&
      ts.isIdentifier(n.expression) &&
      n.expression.text === 'useControllableState'
    ) {
      const arg = n.arguments[0];
      const head = arg && ts.isObjectLiteralExpression(arg) ? propertyOf(arg, 'value') : undefined;
      const init =
        arg && ts.isObjectLiteralExpression(arg) ? propertyOf(arg, 'defaultValue') : undefined;
      const value = init ? literalOf(init, tc) : undefined;
      if (head && ts.isIdentifier(head) && bare.has(head.text) && value !== undefined) {
        const seen = fallbacks.get(head.text);
        if (seen !== null) fallbacks.set(head.text, [...(seen ?? []), value]);
      }
    }
    if ((ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) && rest !== undefined) {
      if (
        n.attributes.properties.some(
          (a) =>
            ts.isJsxSpreadAttribute(a) &&
            ts.isIdentifier(a.expression) &&
            a.expression.text === rest,
        )
      )
        spreads.push(n);
    }
    ts.forEachChild(n, visit);
  };
  visit(fn.body);
  for (const [local, values] of fallbacks) {
    const prop = bare.get(local);
    const first = values?.[0];
    if (
      prop !== undefined &&
      first !== undefined &&
      values?.every((v) => JSON.stringify(v) === JSON.stringify(first))
    )
      out.set(prop, first);
  }
  if (depth < 3) {
    for (const el of spreads) {
      if (!ts.isIdentifier(el.tagName)) continue;
      let sym = tc.getSymbolAtLocation(el.tagName);
      if (sym && sym.flags & ts.SymbolFlags.Alias) sym = tc.getAliasedSymbol(sym);
      const inner = sym?.valueDeclaration;
      if (!inner || inner === decl) continue;
      for (const [k, v] of destructuringDefaults(inner, tc, depth + 1))
        if (!bound.has(k) && !out.has(k)) out.set(k, v);
    }
  }
  return out;
}

/** The checker program over the given files: the component index and source files, with what they import. */
export function createComponentsProgram(componentsDir: string, ids: string[]): ts.Program {
  const files = ids
    .flatMap((id) => [join(componentsDir, id, 'index.ts'), ...sourceFilesOf(componentsDir, id)])
    .filter(existsSync);
  return ts.createProgram(files, {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    allowImportingTsExtensions: true,
    noEmit: true,
    skipLibCheck: true,
    strict: true,
    types: [],
  });
}

function typeNodeOf(p: ts.Symbol): ts.TypeNode | undefined {
  const d = p.valueDeclaration;
  return d && (ts.isPropertySignature(d) || ts.isPropertyDeclaration(d)) ? d.type : undefined;
}

function declaredTypeText(p: ts.Symbol): string | undefined {
  const d = p.valueDeclaration;
  if (!d || !(ts.isPropertySignature(d) || ts.isPropertyDeclaration(d)) || !d.type)
    return undefined;
  return d.type.getText(d.getSourceFile()).replace(/\s*\|\s*undefined$/, '');
}

function literalOrder(
  node: ts.TypeNode | undefined,
  tc: ts.TypeChecker,
  depth = 0,
): string[] | undefined {
  if (!node || depth > 8) return undefined;
  if (ts.isParenthesizedTypeNode(node)) return literalOrder(node.type, tc, depth + 1);
  if (ts.isLiteralTypeNode(node))
    return ts.isStringLiteral(node.literal) ? [node.literal.text] : undefined;
  if (ts.isUnionTypeNode(node)) {
    const parts = node.types.filter(
      (t) =>
        !(ts.isLiteralTypeNode(t) && t.literal.kind === ts.SyntaxKind.NullKeyword) &&
        t.kind !== ts.SyntaxKind.UndefinedKeyword,
    );
    const lists = parts.map((t) => literalOrder(t, tc, depth + 1));
    return lists.every((l): l is string[] => l !== undefined) ? lists.flat() : undefined;
  }
  if (ts.isTypeReferenceNode(node)) {
    const name = node.typeName.getText();
    const args = node.typeArguments ?? [];
    if ((name === 'Exclude' || name === 'Extract') && args.length === 2) {
      const base = literalOrder(args[0], tc, depth + 1);
      const rest = literalOrder(args[1], tc, depth + 1);
      return base && rest
        ? base.filter((v) => rest.includes(v) === (name === 'Extract'))
        : undefined;
    }
    let sym = tc.getSymbolAtLocation(node.typeName);
    if (sym && sym.flags & ts.SymbolFlags.Alias) sym = tc.getAliasedSymbol(sym);
    const decl = sym?.declarations?.find(ts.isTypeAliasDeclaration);
    return decl ? literalOrder(decl.type, tc, depth + 1) : undefined;
  }
  if (ts.isIndexedAccessTypeNode(node) && ts.isTypeQueryNode(node.objectType)) {
    let sym = tc.getSymbolAtLocation(node.objectType.exprName);
    if (sym && sym.flags & ts.SymbolFlags.Alias) sym = tc.getAliasedSymbol(sym);
    const decl = sym?.valueDeclaration;
    let init = decl && ts.isVariableDeclaration(decl) ? decl.initializer : undefined;
    while (
      init &&
      (ts.isAsExpression(init) ||
        ts.isSatisfiesExpression(init) ||
        ts.isParenthesizedExpression(init))
    )
      init = init.expression;
    if (!init || !ts.isArrayLiteralExpression(init)) return undefined;
    const items = init.elements.flatMap((e) => (ts.isStringLiteral(e) ? [e.text] : []));
    return items.length === init.elements.length ? items : undefined;
  }
  return undefined;
}

function inSourceOrder(
  values: string[],
  declared: string[] | undefined,
  axis: string[] | undefined,
): string[] {
  const order = declared && values.every((v) => declared.includes(v)) ? declared : axis;
  return order ? [...values].toSorted((a, b) => rank(order, a) - rank(order, b)) : values;
}

function objectLiteralOf(
  e: ts.Expression | undefined,
  tc: ts.TypeChecker,
  depth = 0,
): ts.ObjectLiteralExpression | undefined {
  if (!e || depth > 8) return undefined;
  if (ts.isObjectLiteralExpression(e)) return e;
  if (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e))
    return objectLiteralOf(e.expression, tc, depth + 1);
  if (ts.isIdentifier(e)) {
    let sym = tc.getSymbolAtLocation(e);
    if (sym && sym.flags & ts.SymbolFlags.Alias) sym = tc.getAliasedSymbol(sym);
    const decl = sym?.valueDeclaration;
    if (decl && ts.isVariableDeclaration(decl))
      return objectLiteralOf(decl.initializer, tc, depth + 1);
  }
  return undefined;
}

const keysOf = (obj: ts.ObjectLiteralExpression): string[] =>
  obj.properties.flatMap((p) => {
    const key = ts.isPropertyAssignment(p) ? keyOf(p.name) : undefined;
    return key === undefined ? [] : [key];
  });

function assignments(obj: ts.ObjectLiteralExpression): [string, ts.Expression][] {
  const out: [string, ts.Expression][] = [];
  for (const p of obj.properties) {
    if (!ts.isPropertyAssignment(p)) continue;
    const key = keyOf(p.name);
    if (key !== undefined) out.push([key, p.initializer]);
  }
  return out;
}

function mergeCva(
  config: ts.ObjectLiteralExpression,
  axes: Map<string, Axis>,
  tc: ts.TypeChecker,
): void {
  const variants = objectLiteralOf(propertyOf(config, 'variants'), tc);
  if (!variants) return;
  const defaults = objectLiteralOf(propertyOf(config, 'defaultVariants'), tc);
  const declared = new Map<string, Literal>();
  for (const [name, e] of defaults ? assignments(defaults) : []) {
    const value = literalOf(e, tc);
    if (value !== undefined) declared.set(name, value);
  }
  for (const [name, expr] of assignments(variants)) {
    const options = objectLiteralOf(expr, tc);
    const values = options ? keysOf(options) : [];
    const declaredDefault = declared.get(name);
    const axis: Axis = axes.get(name) ?? {
      values: [],
      ...(declaredDefault === undefined ? {} : { default: declaredDefault }),
    };
    axes.set(name, {
      ...axis,
      values: [...axis.values, ...values.filter((v) => !axis.values.includes(v))],
    });
  }
}

function restNameOf(fn: ts.FunctionLikeDeclaration): string | undefined {
  const param = fn.parameters[0];
  if (!param) return undefined;
  if (ts.isIdentifier(param.name)) return param.name.text;
  if (!ts.isObjectBindingPattern(param.name)) return undefined;
  const el = param.name.elements.find((e) => e.dotDotDotToken);
  return el && ts.isIdentifier(el.name) ? el.name.text : undefined;
}

function ownCvaConfigs(decl: ts.Node, tc: ts.TypeChecker, depth = 0): ts.ObjectLiteralExpression[] {
  const fn = functionOf(decl);
  if (!fn?.body) return [];
  const folder = dirname(fn.getSourceFile().fileName);
  const primary = `${pascal(basename(folder)).replace(/^./, (c) => c.toLowerCase())}Variants`;
  const rest = restNameOf(fn);
  const found: { name: string; config: ts.ObjectLiteralExpression }[] = [];
  const inherited: ts.ObjectLiteralExpression[] = [];
  const resolve = (id: ts.Identifier): ts.Declaration | undefined => {
    let sym = tc.getSymbolAtLocation(id);
    if (sym && sym.flags & ts.SymbolFlags.Alias) sym = tc.getAliasedSymbol(sym);
    return sym?.valueDeclaration;
  };
  const visit = (n: ts.Node): void => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
      const d = resolve(n.expression);
      const init = d && ts.isVariableDeclaration(d) ? d.initializer : undefined;
      if (
        d &&
        ts.isVariableDeclaration(d) &&
        ts.isIdentifier(d.name) &&
        init &&
        ts.isCallExpression(init) &&
        ts.isIdentifier(init.expression) &&
        init.expression.text === 'cva' &&
        dirname(d.getSourceFile().fileName) === folder
      ) {
        const config = objectLiteralOf(init.arguments[1], tc);
        if (config && !found.some((f) => f.config === config))
          found.push({ name: d.name.text, config });
      }
    }
    if (
      depth < 3 &&
      rest !== undefined &&
      (ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) &&
      ts.isIdentifier(n.tagName) &&
      n.attributes.properties.some(
        (a) =>
          ts.isJsxSpreadAttribute(a) && ts.isIdentifier(a.expression) && a.expression.text === rest,
      )
    ) {
      const inner = resolve(n.tagName);
      if (inner && inner !== decl) inherited.push(...ownCvaConfigs(inner, tc, depth + 1));
    }
    ts.forEachChild(n, visit);
  };
  visit(fn.body);
  const own = found
    .toSorted((a, b) => Number(b.name === primary) - Number(a.name === primary))
    .map((f) => f.config);
  return [...own, ...inherited.filter((c) => !own.includes(c))];
}

function axesOfExport(decl: ts.Node, tc: ts.TypeChecker): Map<string, Axis> {
  const axes = new Map<string, Axis>();
  for (const config of ownCvaConfigs(decl, tc)) mergeCva(config, axes, tc);
  return axes;
}

function cvaAxes(
  program: ts.Program,
  files: string[],
): { axes: Map<string, Axis>; shared: Map<string, Literal> } {
  const tc = program.getTypeChecker();
  const axes = new Map<string, Axis>();
  const declaredBy = new Map<string, Literal[]>();
  for (const file of files) {
    const sf = program.getSourceFile(file);
    if (!sf) continue;
    const visit = (n: ts.Node): void => {
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'cva') {
        const config = objectLiteralOf(n.arguments[1], tc);
        if (config) {
          mergeCva(config, axes, tc);
          const own = new Map<string, Axis>();
          mergeCva(config, own, tc);
          for (const [name, a] of own)
            if (a.default !== undefined)
              declaredBy.set(name, [...(declaredBy.get(name) ?? []), a.default]);
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  const shared = new Map<string, Literal>();
  for (const [name, defaults] of declaredBy) {
    const first = defaults[0];
    if (first !== undefined && defaults.every((d) => JSON.stringify(d) === JSON.stringify(first)))
      shared.set(name, first);
  }
  return { axes, shared };
}

const PRIMITIVE_MEMBER_FLAGS = ts.TypeFlags.BooleanLike | ts.TypeFlags.String | ts.TypeFlags.Number;

function primitiveUnionAlias(t: ts.Type): { name: string; expanded: string } | undefined {
  if (!t.aliasSymbol || !t.isUnion() || t.aliasSymbol.name === 'ReactNode') return undefined;
  if (t.types.length > 6) return undefined;
  const allPrimitiveOrLiteral = t.types.every(
    (m) => m.isLiteral() || (m.flags & PRIMITIVE_MEMBER_FLAGS) !== 0,
  );
  if (!allPrimitiveOrLiteral) return undefined;
  const aliasDecl = t.aliasSymbol.declarations?.find(ts.isTypeAliasDeclaration);
  if (!aliasDecl || aliasDecl.getSourceFile().fileName.includes('node_modules')) return undefined;
  const expanded = aliasDecl.type.getText(aliasDecl.getSourceFile()).replace(/\s+/g, ' ').trim();
  return { name: t.aliasSymbol.name, expanded };
}

function formatAliasType(
  raw: string,
  type: ts.Type,
  decl: ts.Declaration,
  exportedNames: Set<string>,
  tc: ts.TypeChecker,
): string {
  const direct = primitiveUnionAlias(type);
  if (direct && raw === direct.name) {
    return exportedNames.has(direct.name)
      ? `${direct.expanded} (type ${direct.name})`
      : direct.expanded;
  }
  const sig = type.getCallSignatures()[0];
  if (sig) {
    let out = raw;
    const exportedRefs: string[] = [];
    for (const paramSym of sig.parameters) {
      const paramType = tc.getNonNullableType(tc.getTypeOfSymbolAtLocation(paramSym, decl));
      const pAlias = primitiveUnionAlias(paramType);
      if (!pAlias) continue;
      const re = new RegExp(`\\b${pAlias.name}\\b`, 'g');
      if (re.test(out)) {
        out = out.replace(re, pAlias.expanded);
        if (exportedNames.has(pAlias.name) && !exportedRefs.includes(pAlias.name)) {
          exportedRefs.push(pAlias.name);
        }
      }
    }
    if (exportedRefs.length > 0) {
      return `${out} (${exportedRefs.map((n) => `type ${n}`).join(', ')})`;
    }
    return out;
  }
  return raw;
}

const cleanSignatureText = (sigText: string): string =>
  sigText.replace(/\?:\s*([^)=,]+?)\s*\|\s*undefined(?=\s*[,)])/g, '?: $1');

function extractPropsFromType(
  objType: ts.Type,
  decl: ts.Declaration,
  defaults: Map<string, Literal>,
  declAxes: Map<string, Axis>,
  exportedNames: Set<string>,
  tc: ts.TypeChecker,
  text: (t: ts.Type) => string,
): RawProp[] {
  const props: RawProp[] = [];
  for (const p of objType.getProperties()) {
    const declared = tc.getTypeOfSymbolAtLocation(p, decl);
    const type = tc.getNonNullableType(declared);
    const members = type.isUnion() ? type.types : [type];
    const strings = members.flatMap((m) => (m.isStringLiteral() ? [m.value] : []));
    const signature = type.getCallSignatures()[0];
    const firstParam = signature?.parameters[0];
    const def = defaults.get(p.name);
    const html = (p.declarations ?? []).every((d) =>
      d.getSourceFile().fileName.includes('@types/react'),
    );
    const rawType =
      (html ? undefined : declaredTypeText(p)) ??
      (declared.aliasSymbol ? text(declared).replace(/\s*\|\s*undefined$/, '') : text(type));
    const resolvedType = html ? rawType : formatAliasType(rawType, type, decl, exportedNames, tc);
    const firstParamType = firstParam ? tc.getTypeOfSymbolAtLocation(firstParam, decl) : undefined;
    const firstParamAlias = firstParamType
      ? primitiveUnionAlias(tc.getNonNullableType(firstParamType))
      : undefined;
    const payload = firstParamType
      ? firstParamAlias
        ? exportedNames.has(firstParamAlias.name)
          ? `${firstParamAlias.expanded} (type ${firstParamAlias.name})`
          : firstParamAlias.expanded
        : text(firstParamType)
      : '';
    props.push({
      name: p.name,
      type: resolvedType,
      required: !(p.flags & ts.SymbolFlags.Optional),
      doc: ts.displayPartsToString(p.getDocumentationComment(tc)).trim(),
      deprecated: p.getJsDocTags(tc).some((tag) => tag.name === 'deprecated'),
      html,
      ...(strings.length === members.length
        ? {
            values: inSourceOrder(
              strings,
              literalOrder(typeNodeOf(p), tc),
              declAxes.get(p.name)?.values,
            ),
          }
        : {}),
      ...(signature ? { payload } : {}),
      ...(def !== undefined ? { defaultValue: def } : {}),
    });
  }
  return props.toSorted((a, b) => a.name.localeCompare(b.name));
}

/** Props of every PascalCase export of each component, read with the TypeScript checker. */
export function readExportProps(
  program: ts.Program,
  componentsDir: string,
  ids: string[],
): Map<string, Map<string, ExportApi>> {
  const tc = program.getTypeChecker();
  const text = (t: ts.Type) =>
    tc.typeToString(
      t,
      undefined,
      ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
    );
  const out = new Map<string, Map<string, ExportApi>>();
  for (const id of ids) {
    const sf = program.getSourceFile(join(componentsDir, id, 'index.ts'));
    const mod = sf && tc.getSymbolAtLocation(sf);
    if (!mod) continue;
    const modExports = tc.getExportsOfModule(mod);
    const exportedNames = new Set(modExports.map((e) => e.name));
    const byExport = new Map<string, ExportApi>();
    for (const exp of modExports) {
      if (!/^[A-Z]/.test(exp.name)) continue;
      const sym = exp.flags & ts.SymbolFlags.Alias ? tc.getAliasedSymbol(exp) : exp;
      const decl = sym.valueDeclaration;
      if (!decl) continue;
      const param = tc.getTypeOfSymbolAtLocation(sym, decl).getCallSignatures()[0]?.parameters[0];
      if (!param) continue;
      const defaults = destructuringDefaults(decl, tc);
      const declAxes = axesOfExport(decl, tc);
      const props = extractPropsFromType(
        tc.getTypeOfSymbolAtLocation(param, decl),
        decl,
        defaults,
        declAxes,
        exportedNames,
        tc,
        text,
      );
      byExport.set(exp.name, {
        props,
        axes: declAxes,
        doc: ts.displayPartsToString(sym.getDocumentationComment(tc)).trim(),
      });
    }
    out.set(id, byExport);
  }
  return out;
}

// ---- slots, nesting, compound parts, and imports ----

const slotName = (id: string, dataSlot: string) =>
  dataSlot === id
    ? 'root'
    : dataSlot.startsWith(`${id}-`)
      ? dataSlot.slice(id.length + 1)
      : dataSlot;

function dataSlotOf(n: ts.JsxOpeningLikeElement): string | undefined {
  for (const attr of n.attributes.properties) {
    if (
      ts.isJsxAttribute(attr) &&
      ts.isIdentifier(attr.name) &&
      attr.name.text === 'data-slot' &&
      attr.initializer &&
      ts.isStringLiteral(attr.initializer)
    ) {
      return attr.initializer.text;
    }
  }
  return undefined;
}

function parentSlotOf(id: string, node: ts.Node): string | undefined {
  for (let cur: ts.Node | undefined = node.parent; cur; cur = cur.parent) {
    if (ts.isJsxElement(cur)) {
      const dataSlot = dataSlotOf(cur.openingElement);
      if (dataSlot !== undefined) return slotName(id, dataSlot);
    }
  }
  return undefined;
}

const FALLBACK_PROP_DESCRIPTIONS: Readonly<Record<string, string>> = {
  className: 'Additional CSS classes merged onto the root element.',
  children: 'Content rendered inside the component.',
  style: 'Inline styles applied to the root element.',
  id: 'Unique HTML id attribute for the element.',
  ref: 'Forwarded ref to the underlying DOM element.',
  disabled: 'Disables interaction and applies the disabled appearance.',
  readOnly: 'Prevents editing while keeping the value focusable and selectable.',
  required: 'Marks the control as required for form submission.',
  value: 'Controlled value of the component.',
  defaultValue: 'Initial uncontrolled value when mounted.',
  onValueChange: 'Called when the value changes.',
  onChange: 'Called when the underlying value or input changes.',
  open: 'Controlled open state of the overlay or collapsible region.',
  defaultOpen: 'Initial uncontrolled open state when mounted.',
  onOpenChange: 'Called when the open state changes.',
  checked: 'Controlled checked state of the item.',
  defaultPressed: 'Initial uncontrolled pressed state when mounted.',
  side: 'Preferred side of the anchor to place the floating surface.',
  align: 'Preferred alignment relative to the anchor edge.',
  sideOffset: 'Distance in pixels between the anchor and the floating surface.',
  alignOffset: 'Offset in pixels along the alignment axis.',
  arrowPadding: 'Minimum padding in pixels between the arrow and surface edges.',
  avoidCollisions: 'Shifts placement automatically to stay within the viewport.',
  collisionBoundary: 'Element or elements used to bound collision detection.',
  collisionPadding: 'Viewport edge padding in pixels for collision detection.',
  hideWhenDetached: 'Hides the floating surface when its anchor scrolls out of view.',
  sticky: 'Keeps the floating surface aligned while the anchor moves.',
  updatePositionStrategy: 'When the floating position recalculates (optimized or always).',
  asChild:
    'Merges props and behavior onto the single child element instead of rendering a wrapper.',
  placeholder: 'Hint text displayed when no value is entered.',
  name: 'Form field name submitted with the control.',
  form: 'Associates the control with a form element by id.',
  type: 'HTML element type or behavior mode.',
  title: 'Heading or accessible title text.',
  label: 'Visible or accessible label for the item.',
  'aria-label': 'Accessible name announced by assistive technology.',
  role: 'ARIA role override for the element.',
  tabIndex: 'Keyboard tab order index for the element.',
  dir: 'Reading direction for keyboard navigation (ltr or rtl).',
  loop: 'Wraps keyboard focus from the last item back to the first.',
  invalid: 'Marks the control as having a validation error.',
  kind: 'Visual or structural kind of the component.',
  size: 'Size scale controlling height, padding, and typography.',
  radius: 'Corner radius token for the surface.',
  shadow: 'Elevation shadow token for the surface.',
  iconStart: 'Leading icon rendered before the label.',
  iconEnd: 'Trailing icon rendered after the label.',
  onClick: 'Called when the element is clicked.',
  onFocus: 'Called when the element receives focus.',
  onBlur: 'Called when the element loses focus.',
  onKeyDown: 'Called when a key is pressed while focused.',
  onSelectedChange: 'Called when the selected index or item changes.',
  onFieldBlur: 'Called when an inner input field loses focus.',
  onFieldFocus: 'Called when an inner input field receives focus.',
  onModeChange: 'Called when the active editing mode changes.',
  onPaintTypeChange: 'Called when the paint type changes.',
};

const isMapCallback = (fn: ts.ArrowFunction | ts.FunctionExpression): boolean => {
  const call = fn.parent;
  return (
    ts.isCallExpression(call) &&
    ts.isPropertyAccessExpression(call.expression) &&
    call.expression.name.text === 'map' &&
    call.arguments.includes(fn)
  );
};

function isOptional(node: ts.Node, boundary?: ts.Node): boolean {
  for (let cur: ts.Node | undefined = node.parent; cur && cur !== boundary; cur = cur.parent) {
    if (ts.isConditionalExpression(cur) || ts.isIfStatement(cur)) return true;
    if (
      ts.isBinaryExpression(cur) &&
      cur.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
    )
      return true;
    if ((ts.isArrowFunction(cur) || ts.isFunctionExpression(cur)) && isMapCallback(cur))
      return true;
  }
  return false;
}

function firstTagLiteral(e: ts.Node): string | undefined {
  if (ts.isStringLiteral(e) && /^[a-z][a-z0-9-]*$/.test(e.text)) return e.text;
  let found: string | undefined;
  ts.forEachChild(e, (child) => {
    found ??= firstTagLiteral(child);
    return found !== undefined;
  });
  return found;
}

function tagOf(tag: ts.JsxTagNameExpression, sf: ts.SourceFile): string {
  if (!ts.isIdentifier(tag)) return 'any';
  if (/^[a-z]/.test(tag.text)) return tag.text;
  let found: string | undefined;
  const visit = (n: ts.Node): void => {
    if (found !== undefined) return;
    if (
      ts.isVariableDeclaration(n) &&
      ts.isIdentifier(n.name) &&
      n.name.text === tag.text &&
      n.initializer
    )
      found = firstTagLiteral(n.initializer);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return found ?? 'any';
}

function slotsOf(id: string, files: string[]): CatalogSlot[] {
  const out: CatalogSlot[] = [];
  const seen = new Set<string>();
  for (const file of files) {
    const sf = sourceFile(file);
    const visit = (n: ts.Node): void => {
      if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
        const dataSlot = dataSlotOf(n);
        if (dataSlot !== undefined && !seen.has(dataSlot)) {
          seen.add(dataSlot);
          const element: ts.Node = ts.isJsxOpeningElement(n) ? n.parent : n;
          const parent = parentSlotOf(id, element);
          out.push({
            slot: slotName(id, dataSlot),
            dataSlot,
            el: tagOf(n.tagName, sf),
            ...(parent !== undefined ? { parent } : {}),
            optional: isOptional(element),
          });
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return out;
}

const siblingOf = (specifier: string): string | undefined =>
  (/^\.\.\/([a-z0-9-]+)(?:\/|$)/.exec(specifier) ??
    /^(?:\.\.\/)+components\/([a-z0-9-]+)(?:\/|$)/.exec(specifier))?.[1];

function usesOf(id: string, files: string[], known: Set<string>): string[] {
  const out = new Set<string>();
  for (const file of files) {
    for (const st of sourceFile(file).statements) {
      const spec =
        ts.isImportDeclaration(st) || ts.isExportDeclaration(st) ? st.moduleSpecifier : undefined;
      if (!spec || !ts.isStringLiteral(spec)) continue;
      const dep = siblingOf(spec.text);
      if (dep && dep !== id && known.has(dep)) out.add(dep);
    }
  }
  return [...out].toSorted();
}

function nestingParents(componentsDir: string, id: string, exports: string[]): Map<string, string> {
  const dir = join(componentsDir, id);
  const counts = new Map<string, Map<string, number>>();
  const known = new Set(exports);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.tsx'))) {
    const sf = sourceFile(join(dir, f));
    const visit = (n: ts.Node, ancestor: string | undefined) => {
      const tag = jsxTagName(n);
      let next = ancestor;
      if (tag !== undefined && known.has(tag)) {
        if (ancestor !== undefined && ancestor !== tag) {
          const m = counts.get(tag) ?? new Map<string, number>();
          m.set(ancestor, (m.get(ancestor) ?? 0) + 1);
          counts.set(tag, m);
        }
        next = tag;
      }
      ts.forEachChild(n, (c) => visit(c, next));
    };
    visit(sf, undefined);
  }
  const out = new Map<string, string>();
  for (const [tag, m] of counts) {
    const best = [...m].toSorted((a, b) => b[1] - a[1])[0];
    if (best !== undefined) out.set(tag, best[0]);
  }
  return out;
}

const partDescription = (doc: string | undefined): string =>
  (doc ?? '')
    .split(/\n\s*\n/)[0]
    ?.replace(/\s+/g, ' ')
    .trim() ?? '';

function findComponentFn(
  files: string[],
  componentName: string,
): ts.FunctionLikeDeclaration | undefined {
  for (const file of files) {
    const sf = sourceFile(file);
    for (const st of sf.statements) {
      if (ts.isFunctionDeclaration(st) && st.name?.text === componentName) {
        return st;
      }
      if (ts.isVariableStatement(st)) {
        for (const d of st.declarationList.declarations) {
          if (ts.isIdentifier(d.name) && d.name.text === componentName) {
            const fn = functionOf(d);
            if (fn) return fn;
          }
        }
      }
    }
  }
  return undefined;
}

function unconditionalInRoot(
  id: string,
  name: string,
  files: string[],
  exports: string[],
): { slots: Set<string>; parts: Set<string> } {
  const rootSlots = new Set<string>();
  const rootParts = new Set<string>();
  const rootFn = findComponentFn(files, name);
  if (!rootFn?.body) return { slots: rootSlots, parts: rootParts };
  const partSet = new Set(exports.filter((e) => e !== name && /^[A-Z]/.test(e)));
  const visit = (n: ts.Node): void => {
    if (n !== rootFn && ts.isFunctionLike(n)) return;
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const element: ts.Node = ts.isJsxOpeningElement(n) ? n.parent : n;
      if (!isOptional(element, rootFn)) {
        const ds = dataSlotOf(n);
        if (ds !== undefined) rootSlots.add(slotName(id, ds));
        if (ts.isIdentifier(n.tagName) && partSet.has(n.tagName.text)) {
          rootParts.add(n.tagName.text);
        }
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(rootFn.body);
  return { slots: rootSlots, parts: rootParts };
}

function deriveParts(
  name: string,
  slots: CatalogSlot[],
  exports: string[],
  nesting: Map<string, string>,
  docs: Map<string, string | undefined>,
  unconditional: { slots: Set<string>; parts: Set<string> },
): CatalogPart[] {
  const bySlot = new Map<string, CatalogSlot>();
  for (const s of slots) if (!bySlot.has(s.slot)) bySlot.set(s.slot, s);
  const slotByExport = new Map<string, CatalogSlot>();
  for (const [slot, s] of bySlot) if (slot !== 'root') slotByExport.set(name + pascal(slot), s);
  const exportBySlot = new Map<string, string>([['root', name]]);
  for (const [exp, s] of slotByExport) if (exports.includes(exp)) exportBySlot.set(s.slot, exp);
  const parentOf = (slot: string): string | undefined => {
    let cur = bySlot.get(slot)?.parent;
    for (let guard = 0; cur !== undefined && guard < 20; guard++) {
      const exp = exportBySlot.get(cur);
      if (exp !== undefined) return exp;
      cur = bySlot.get(cur)?.parent;
    }
    return undefined;
  };
  const parts: CatalogPart[] = [];
  for (const exp of exports) {
    if (exp === name || !/^[A-Z]/.test(exp)) continue;
    const s = slotByExport.get(exp);
    if (s) {
      const parent = parentOf(s.slot) ?? nesting.get(exp);
      const isRenderedInRoot = unconditional.parts.has(exp) || unconditional.slots.has(s.slot);
      parts.push({
        name: exp,
        slot: s.slot,
        el: s.el,
        ...(parent !== undefined ? { parent } : {}),
        required: !s.optional && isRenderedInRoot,
        description: partDescription(docs.get(exp)),
      });
    } else {
      const parent = nesting.get(exp);
      parts.push({
        name: exp,
        slot: '',
        el: '',
        ...(parent !== undefined ? { parent } : {}),
        required: unconditional.parts.has(exp),
        description: partDescription(docs.get(exp)),
      });
    }
  }
  return parts;
}

function propEntry(
  p: RawProp,
  note: string | undefined,
  axisDefault: (name: string) => Literal | undefined,
  exportName?: string,
): [string, CatalogProp] {
  const def = p.defaultValue !== undefined ? p.defaultValue : axisDefault(p.name);
  const deprecated = p.deprecated || /^deprecated/i.test(note ?? '');
  const oldValues = (p.values ?? []).filter((v) => DEPRECATED_VARIANTS[v] !== undefined);
  const written = (note || p.doc || FALLBACK_PROP_DESCRIPTIONS[p.name]) ?? '';
  // The role table writes the emphasis guidance, so it never drifts from the defaults and the check.
  const role =
    p.name === 'variant' && exportName !== undefined
      ? emphasisGuidance(exportName, p.values ?? [])
      : undefined;
  const description = role === undefined ? written : `${written} ${role}`.trim();
  return [
    p.name,
    {
      type: p.values ? p.values.map((v) => `'${v}'`).join(' | ') : p.type,
      ...(def !== undefined ? { default: def } : {}),
      required: p.required,
      description,
      ...(p.values ? { values: p.values } : {}),
      ...(deprecated ? { deprecated: true } : {}),
      ...(oldValues.length > 0
        ? {
            deprecatedValues: oldValues,
            replacements: recordOf(
              oldValues.map((v): [string, string] => [
                v,
                `${p.name}="${DEPRECATED_VARIANTS[v] ?? ''}"`,
              ]),
            ),
          }
        : {}),
    },
  ];
}

function checkNotes(
  id: string,
  entry: CatalogEntry,
  api: Map<string, ExportApi>,
  axes: Map<string, Axis>,
): string[] {
  const errors: string[] = [];
  const all = [...api.values()].flatMap((a) => a.props);
  for (const name of Object.keys(entry.props)) {
    const known = all.some((p) => p.name === name) || (name === 'size' && axes.has('size'));
    if (!known) errors.push(`entry ${id}: note for prop "${name}" has no such prop in the code`);
  }
  for (const name of Object.keys(entry.events)) {
    if (!all.some((p) => p.name === name && p.payload !== undefined))
      errors.push(`entry ${id}: note for event "${name}" has no such event in the code`);
  }
  for (const name of Object.keys(entry.parts)) {
    if (!api.has(name) || name === pascal(id))
      errors.push(`entry ${id}: note for part "${name}" has no such part export in the code`);
  }
  for (const name of Object.keys(entry.variants)) {
    if (!axes.has(name))
      errors.push(`entry ${id}: note for variant "${name}" has no such variant in the code`);
  }
  return errors;
}

function readComponentFunctions(
  program: ts.Program,
  componentsDir: string,
  id: string,
  entry: CatalogEntry,
): CatalogFunction[] {
  const tc = program.getTypeChecker();
  const text = (t: ts.Type) =>
    tc.typeToString(
      t,
      undefined,
      ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
    );
  const sf = program.getSourceFile(join(componentsDir, id, 'index.ts'));
  const mod = sf && tc.getSymbolAtLocation(sf);
  if (!mod) return [];
  const modExports = tc.getExportsOfModule(mod);
  const exportedNames = new Set(modExports.map((e) => e.name));
  const out: CatalogFunction[] = [];
  for (const exp of modExports) {
    if (exp.name !== id) continue;
    const sym = exp.flags & ts.SymbolFlags.Alias ? tc.getAliasedSymbol(exp) : exp;
    const decl = sym.valueDeclaration ?? sym.declarations?.[0];
    if (!decl) continue;
    const t = tc.getTypeOfSymbolAtLocation(sym, decl);
    const sig = t.getCallSignatures()[0];
    if (!sig) continue;
    const signature = `${exp.name}${cleanSignatureText(tc.signatureToString(sig))}`;
    const description = partDescription(
      ts.displayPartsToString(sig.getDocumentationComment(tc)) ||
        ts.displayPartsToString(sym.getDocumentationComment(tc)),
    );
    const p0 = sig.parameters[0];
    const p0Type = p0 ? tc.getTypeOfSymbolAtLocation(p0, decl) : undefined;
    const optionsTypeName =
      p0Type?.symbol?.name &&
      p0Type.symbol.name !== '__type' &&
      exportedNames.has(p0Type.symbol.name)
        ? p0Type.symbol.name
        : undefined;
    const rawOptions =
      p0Type && p0Type.getProperties().length > 0
        ? extractPropsFromType(p0Type, decl, new Map(), new Map(), exportedNames, tc, text)
        : [];
    const options =
      rawOptions.length > 0
        ? recordOf(
            rawOptions.map((p) => {
              const note = isEvent(p)
                ? (noteOf(entry.events, p.name) ?? noteOf(entry.props, p.name))
                : noteOf(entry.props, p.name);
              return propEntry(p, note, () => undefined);
            }),
          )
        : undefined;
    const members: Record<string, CatalogFunctionMember> = {};
    const compFolder = join(componentsDir, id);
    for (const memberProp of t.getProperties()) {
      const inComp = (memberProp.declarations ?? []).some((d) =>
        d.getSourceFile().fileName.startsWith(compFolder),
      );
      if (!inComp) continue;
      const mType = tc.getTypeOfSymbolAtLocation(memberProp, decl);
      const mSig = mType.getCallSignatures()[0];
      const mSignature = mSig
        ? `${exp.name}.${memberProp.name}${cleanSignatureText(tc.signatureToString(mSig))}`
        : `${exp.name}.${memberProp.name}: ${text(mType)}`;
      const mDesc = partDescription(
        ts.displayPartsToString(memberProp.getDocumentationComment(tc)),
      );
      members[memberProp.name] = { signature: mSignature, description: mDesc };
    }
    out.push({
      name: exp.name,
      signature,
      description,
      ...(optionsTypeName ? { optionsType: optionsTypeName } : {}),
      ...(options ? { options } : {}),
      ...(Object.keys(members).length > 0 ? { members } : {}),
    });
  }
  return out;
}

export function deriveComponent(
  componentsDir: string,
  id: string,
  entry: CatalogEntry,
  api: Map<string, ExportApi>,
  known: Set<string>,
  principles: PrinciplesFile,
  program: ts.Program,
): { component: DocsCatalogComponent; errors: string[] } {
  const errors: string[] = [];
  const name = pascal(id);
  const exports = valueExports(join(componentsDir, id, 'index.ts'));
  if (!exports.includes(name)) errors.push(`entry ${id}: index.ts does not export ${name}`);
  const files = sourceFilesOf(componentsDir, id);
  const { axes: allAxes, shared: sharedDefaults } = cvaAxes(program, files);
  errors.push(...checkNotes(id, entry, api, allAxes));
  const slots = slotsOf(id, files);
  const parts = deriveParts(
    name,
    slots,
    exports,
    nestingParents(componentsDir, id, exports),
    new Map(
      [...api].map(([exp, a]): [string, string | undefined] => [
        exp,
        noteOf(entry.parts, exp) ?? a.doc,
      ]),
    ),
    unconditionalInRoot(id, name, files, exports),
  );

  const eventNote = (p: RawProp) => noteOf(entry.events, p.name);
  const events: Record<string, { payload: string; when: string; owner: string }> = {};
  for (const [exp, { props: raw }] of [...api.entries()].toSorted(
    ([a], [b]) => Number(a === name) - Number(b === name),
  )) {
    for (const p of raw) {
      if (!isEvent(p) || (p.html && eventNote(p) === undefined)) continue;
      const taken = events[p.name];
      if (taken && exp !== name && taken.owner !== 'root') continue;
      events[p.name] = {
        payload: p.payload ?? '',
        when: eventNote(p) ?? '',
        owner: exp === name ? 'root' : taken && taken.owner !== 'root' ? taken.owner : exp,
      };
    }
  }

  const mainApi = api.get(name);
  const main = mainApi?.props ?? [];
  const axes = mainApi?.axes ?? new Map<string, Axis>();
  const rootDefault = (axis: string): Literal | undefined =>
    axes.has(axis) ? axes.get(axis)?.default : sharedDefaults.get(axis);
  const props = recordOf(
    main
      .filter((p) => !isEvent(p) && (!p.html || noteOf(entry.props, p.name) !== undefined))
      .map((p) => propEntry(p, noteOf(entry.props, p.name), rootDefault, name)),
  );
  const axisDefaultFor = (exp: string, a: ExportApi, axis: string): Literal | undefined =>
    exp === name ? rootDefault(axis) : a.axes.get(axis)?.default;
  const mainPropNames = new Set(main.map((mp) => mp.name));
  const exportProps = recordOf(
    [...api].map(([exp, a]): [string, Record<string, CatalogProp>] => {
      const isRoot = exp === name;
      return [
        exp,
        recordOf(
          a.props
            .filter(
              (p) =>
                !p.html ||
                ((isRoot || !mainPropNames.has(p.name) || p.name === 'disabled') &&
                  (noteOf(entry.props, p.name) !== undefined ||
                    noteOf(entry.events, p.name) !== undefined)),
            )
            .map((p) => {
              const rawNote = isEvent(p)
                ? (noteOf(entry.events, p.name) ?? noteOf(entry.props, p.name))
                : noteOf(entry.props, p.name);
              const note = isRoot
                ? rawNote
                : p.doc || (mainPropNames.has(p.name) && p.name !== 'disabled')
                  ? undefined
                  : rawNote;
              return propEntry(p, note, (axis) => axisDefaultFor(exp, a, axis), exp);
            }),
        ),
      ];
    }),
  );

  const stringDefault = (axis: string): string | undefined => {
    const own = main.find((p) => p.name === axis)?.defaultValue;
    const d = own !== undefined ? own : rootDefault(axis);
    return typeof d === 'string' || typeof d === 'number' || typeof d === 'boolean'
      ? String(d)
      : undefined;
  };
  const axisOf = (axis: string): { values: string[]; default?: string } | undefined => {
    const prop = main.find((p) => p.name === axis && !p.html);
    const values = prop?.values ?? (axes.get(axis) ?? allAxes.get(axis))?.values ?? [];
    if (!prop || values.length === 0) return undefined;
    const d = stringDefault(axis);
    return { values, ...(d !== undefined ? { default: d } : {}) };
  };
  const variants = recordOf(
    [...new Set([...axes.keys(), ...allAxes.keys()])]
      .filter((axis) => axis !== 'size')
      .flatMap((axis): [string, DocsCatalogComponent['variants'][string]][] => {
        const a = axisOf(axis);
        const note = noteOf(entry.variants, axis);
        return a
          ? [[axis, { ...a, ...(note !== undefined ? { description: note } : {}), owner: 'root' }]]
          : [];
      }),
  );
  for (const [exp, a] of api) {
    if (exp === name) continue;
    for (const [axis, spec] of a.axes) {
      if (axis === 'size' || Object.hasOwn(variants, axis)) continue;
      const prop = a.props.find((p) => p.name === axis && !p.html);
      if (!prop?.values?.length) continue;
      const d = prop.defaultValue !== undefined ? prop.defaultValue : spec.default;
      const note = noteOf(entry.variants, axis);
      variants[axis] = {
        values: prop.values,
        ...(typeof d === 'string' || typeof d === 'number' || typeof d === 'boolean'
          ? { default: String(d) }
          : {}),
        ...(note !== undefined ? { description: note } : {}),
        owner: exp,
      };
    }
  }
  const size = [...axes.keys(), ...allAxes.keys()].includes('size') ? axisOf('size') : undefined;
  const el = slots.find((s) => s.slot === 'root')?.el ?? slots[0]?.el ?? 'any';
  const functions = readComponentFunctions(program, componentsDir, id, entry);
  const importNames = [name, ...parts.map((p) => p.name), ...functions.map((f) => f.name)];
  const code = fixtureExamples(join(componentsDir, id, `${id}.fixture.tsx`));
  const examples = [...code].map(([key, candidates]) => {
    const src = candidates.find((c) => c.split('\n').length < EXAMPLE_MAX_LINES);
    const title = key.replace(/[-_]+/g, ' ');
    const example: { id: string; title: string; code?: string } = {
      id: key,
      title: title.charAt(0).toUpperCase() + title.slice(1),
    };
    if (src) example.code = src;
    return example;
  });
  return {
    component: {
      id,
      name,
      scope: entry.scope,
      category: entry.category,
      jobs: entry.jobs,
      intent: entry.intent,
      keywords: entry.keywords,
      pairs: entry.pairs,
      consider: entry.consider,
      guidance: entry.guidance,
      labelRequired: entry.labelRequired,
      ...(entry.docs?.detail ? { detail: entry.docs.detail } : {}),
      import: `import { ${importNames.join(', ')} } from '@caustic-ui/react';`,
      exports,
      el,
      props,
      exportProps,
      ...(functions.length > 0 ? { functions } : {}),
      variants,
      ...(size ? { sizes: size } : {}),
      parts,
      slots,
      events,
      keyboard: entry.docs?.keyboard ?? {},
      pointer: entry.docs?.pointer ?? [],
      a11y: { labelRequired: entry.labelRequired, notes: entry.docs?.a11yNotes ?? [] },
      flags: {
        agent: Object.hasOwn(principles.agent, id),
        floating: Object.hasOwn(principles.floating, id),
        field: principles.field.includes(id),
      },
      uses: usesOf(id, files, known),
      usedBy: [],
      examples,
    },
    errors,
  };
}
