// G2 · Static source checks over components/<id>/*. No rendering and no spec: every rule reads the code and
// packages/ir/src/foundation/principles.json (the scope lists of the principle rules). The rules that a selftest needs are
// pure functions of (id, filename, text) and return hits; g2() reports them.
import ts from 'typescript';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { LITERAL_COLOR_RE, isBannedWeightClass, splitClassVariants } from '@caustic-ui/catalog';
import { emphasisRoleDefaults } from './emphasis-language.ts';
import type { Collector } from '../report.ts';
import { componentsDir, root, tokensDist } from '../paths.ts';
import { tokenIndex } from '../tokens.ts';
import { unknownClasses } from '../tw.ts';
import { colorLanguage, loadColorConfig } from './color-language.ts';
import { spatialLanguage } from './spatial-language.ts';
import { typographyLanguage } from './typography-language.ts';
import { geometryLanguage } from './geometry-language.ts';

const LITERAL_COLOR = LITERAL_COLOR_RE;
// react-dom is a peer dependency like react (flushSync); its client and server entry points stay out of components.
const BASE_IMPORTS = new Set([
  'react',
  'react/jsx-runtime',
  'react-dom',
  'class-variance-authority',
  'motion/react',
]);
const MIDDLE_DOT = '·';
const relOf = (file: string): string => relative(root, file).replace(/\\/g, '/');

// ── Scope data (principles.json) ─────────────────────────────────────────────────────────────

/** A scope flag: true (the whole component) or the cva variants (axis: values) and cva constants (cva: names) it covers. */
type Scope = true | Record<string, string[]>;

export interface Principles {
  tone: { allow: string[] };
  shadow: { floating: string[]; surface: string[] };
  fontMono: { allow: string[] };
  floating: Record<string, Scope>;
  frost: Record<string, Scope>;
  agent: Record<string, Scope>;
  motionLoop: string[];
  gradient: string[];
  field: string[];
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');
const isScope = (v: unknown): v is Scope =>
  v === true || (isRecord(v) && Object.values(v).every(isStrings));

const shapeError = (path: string) => new Error(`principles.json: ${path} has an unexpected shape.`);
function record(v: unknown, path: string): Record<string, unknown> {
  if (!isRecord(v)) throw shapeError(path);
  return v;
}
function strings(v: unknown, path: string): string[] {
  if (!isStrings(v)) throw shapeError(path);
  return v;
}
/** A map of scopes; "$comment" keys are documentation and are dropped. */
function scopes(v: unknown, path: string): Record<string, Scope> {
  const out: Record<string, Scope> = {};
  for (const [k, x] of Object.entries(record(v, path))) {
    if (k.startsWith('$')) continue;
    if (!isScope(x)) throw shapeError(`${path}.${k}`);
    out[k] = x;
  }
  return out;
}

function parsePrinciples(raw: unknown): Principles {
  const top = record(raw, 'the top level');
  const tone = record(top.tone, 'tone');
  const shadow = record(top.shadow, 'shadow');
  const fontMono = record(top.fontMono, 'fontMono');
  return {
    tone: { allow: strings(tone.allow, 'tone.allow') },
    shadow: {
      floating: strings(shadow.floating, 'shadow.floating'),
      surface: strings(shadow.surface, 'shadow.surface'),
    },
    fontMono: { allow: strings(fontMono.allow, 'fontMono.allow') },
    floating: scopes(top.floating, 'floating'),
    frost: scopes(top.frost, 'frost'),
    agent: scopes(top.agent, 'agent'),
    motionLoop: strings(top.motionLoop, 'motionLoop'),
    gradient: strings(top.gradient, 'gradient'),
    field: strings(top.field, 'field'),
  };
}

let principlesCache: Principles | undefined;
/** packages/ir/src/foundation/principles.json, read and validated once. */
export function loadPrinciples(): Principles {
  principlesCache ??= parsePrinciples(
    JSON.parse(
      readFileSync(new URL('../../../ir/src/foundation/principles.json', import.meta.url), 'utf8'),
    ),
  );
  return principlesCache;
}

/** Every component id the allowlists name (principles.json), with the list it appears in. */
function principleIds(p: Principles = loadPrinciples()): { id: string; list: string }[] {
  const out: { id: string; list: string }[] = [];
  const add = (list: string, ids: string[]) => {
    for (const id of ids) out.push({ id, list });
  };
  add('tone.allow', p.tone.allow);
  add('shadow.floating', p.shadow.floating);
  add('shadow.surface', p.shadow.surface);
  add('fontMono.allow', p.fontMono.allow);
  add('floating', Object.keys(p.floating));
  add('frost', Object.keys(p.frost));
  add('agent', Object.keys(p.agent));
  add('motionLoop', p.motionLoop);
  add('gradient', p.gradient);
  add('field', p.field);
  return out;
}
/** Ids in principles.json that have no folder: a renamed or removed component would silently lose its allowance. */
export function staleIdHits(p: Principles, exists: (id: string) => boolean): Hit[] {
  return principleIds(p)
    .filter((e) => !exists(e.id))
    .map((e) => ({
      check: 'principles-id',
      where: 'packages/ir/src/foundation/principles.json',
      message: `"${e.id}" in ${e.list} has no folder under packages/react/src/components.`,
      fix: 'Rename or remove the id in principles.json after a component rename or removal.',
    }));
}

/** The scope of one id, or undefined when the id is not in the map (which means "not in scope"). */
const scopeOf = (map: Record<string, Scope>, id: string): Scope | undefined =>
  Object.hasOwn(map, id) ? map[id] : undefined;

// ── Shared helpers ───────────────────────────────────────────────────────────────────────────

/** One finding of a pure rule. `where` is repo-relative file:line. `blocking: false` makes it a warning. */
export interface Hit {
  check: string;
  where: string;
  message: string;
  fix?: string;
  actual?: string;
  blocking?: boolean;
}
interface ClassUse {
  cls: string;
  where: string;
}
export interface Scan {
  uses: ClassUse[]; // class strings in cn(), cva() and className
  hits: Hit[]; // dynamic-class, literal-color, inline-style
  imports: { module: string; where: string }[];
  slots: { value: string; where: string }[]; // data-slot string values
}

const callName = (n: ts.Node) =>
  ts.isCallExpression(n) && ts.isIdentifier(n.expression) ? n.expression.text : null;
const pascal = (id: string): string =>
  id
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('');
const sourceFile = (rel: string, text: string) =>
  ts.createSourceFile(
    rel,
    text,
    ts.ScriptTarget.Latest,
    true,
    rel.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
const whereOf = (rel: string, sf: ts.SourceFile, n: ts.Node) =>
  `${rel}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`;
/** The text of a key or a binding name with its quotes removed: 'tone' and tone both read tone. */
const keyText = (n: ts.Node, sf: ts.SourceFile) => n.getText(sf).replace(/^['"`]|['"`]$/g, '');
/** The utility of one class: bracket-aware split after the last top-level variant separator, without the important mark. */
const utilOf = (cls: string) => splitClassVariants(cls).util;

/** The config object of a cva(base, config) call, or undefined for any other node. */
function cvaConfig(n: ts.Node): ts.ObjectLiteralExpression | undefined {
  if (!ts.isCallExpression(n) || !ts.isIdentifier(n.expression) || n.expression.text !== 'cva')
    return undefined;
  const cfg = n.arguments[1];
  return cfg && ts.isObjectLiteralExpression(cfg) ? cfg : undefined;
}

/** The named members of cva's `variants` (axes) or `compoundVariants` (keys of each entry), with their nodes. */
function cvaKeys(
  cfg: ts.ObjectLiteralExpression,
  sf: ts.SourceFile,
  section: 'variants' | 'compoundVariants',
): { name: string; node: ts.Node }[] {
  const out: { name: string; node: ts.Node }[] = [];
  for (const p of cfg.properties) {
    if (!ts.isPropertyAssignment(p) || keyText(p.name, sf) !== section) continue;
    if (section === 'variants' && ts.isObjectLiteralExpression(p.initializer)) {
      for (const ax of p.initializer.properties)
        if (ax.name) out.push({ name: keyText(ax.name, sf), node: ax });
    }
    if (section === 'compoundVariants' && ts.isArrayLiteralExpression(p.initializer)) {
      for (const el of p.initializer.elements)
        if (ts.isObjectLiteralExpression(el))
          for (const q of el.properties)
            if (q.name) out.push({ name: keyText(q.name, sf), node: q });
    }
  }
  return out;
}

/** JSX attributes named `name` on the component's own parts: tags whose name starts with PascalCase(id). */
function partAttributes(
  sf: ts.SourceFile,
  id: string,
  name: string,
): { node: ts.JsxAttribute; tag: string }[] {
  const found: { node: ts.JsxAttribute; tag: string }[] = [];
  const visit = (n: ts.Node) => {
    if (
      (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) &&
      n.tagName.getText(sf).startsWith(pascal(id))
    ) {
      for (const a of n.attributes.properties)
        if (ts.isJsxAttribute(a) && keyText(a.name, sf) === name)
          found.push({ node: a, tag: n.tagName.getText(sf) });
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return found;
}

/** Imports the static rules allow: local and adapter paths, react and cva, any Radix primitive, and sibling component folders. */
function importAllowed(m: string, id: string): boolean {
  if (
    m.startsWith('./') ||
    m.startsWith('../../lib/') ||
    m.startsWith('../../hooks/') ||
    m.startsWith('../../icons/') ||
    m.startsWith('../../effects/')
  )
    return true;
  if (BASE_IMPORTS.has(m) || m.startsWith('@radix-ui/react-')) return true;
  const sibling = /^\.\.\/([^./][^/]*)\//.exec(m)?.[1];
  if (sibling === undefined || sibling === id || m.includes('.fixture')) return false;
  const dir = join(componentsDir, sibling);
  return existsSync(dir) && statSync(dir).isDirectory();
}

function emit(c: Collector, hits: Hit[]) {
  for (const h of hits) {
    const f = {
      check: h.check,
      where: h.where,
      message: h.message,
      ...(h.actual !== undefined ? { actual: h.actual } : {}),
      ...(h.fix !== undefined ? { fix: h.fix } : {}),
    };
    if (h.blocking === false) c.warn({ gate: 'G2', ...f });
    else c.fail({ gate: 'G2', ...f });
  }
}

// ── Static string evaluation ─────────────────────────────────────────────────────────────────
// A template literal is "dynamic" only when a part depends on runtime. Parts that are module-level `const` strings,
// templates of such, or members of module-level const objects (also imported from a relative module) are static.

interface Ctx {
  rel: string;
  sf: ts.SourceFile;
}
const importedFiles = new Map<string, Ctx | null>();

/** The source file a relative import points at, or null (not relative, not found). */
function importedCtx(from: Ctx, spec: string): Ctx | null {
  if (!spec.startsWith('.')) return null;
  const base = join(dirname(join(root, from.rel)), spec);
  for (const cand of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts')]) {
    if (!existsSync(cand) || !statSync(cand).isFile()) continue;
    const rel = relative(root, cand).replace(/\\/g, '/');
    if (!importedFiles.has(rel))
      importedFiles.set(rel, { rel, sf: sourceFile(rel, readFileSync(cand, 'utf8')) });
    return importedFiles.get(rel) ?? null;
  }
  return null;
}

/** The initializer of a top-level `const name = …` in a file, with the file it lives in; follows named imports. */
function topLevelConst(
  ctx: Ctx,
  name: string,
  seen: Set<string>,
): { init: ts.Expression; ctx: Ctx } | undefined {
  const key = `${ctx.rel}#${name}`;
  if (seen.has(key)) return undefined;
  seen.add(key);
  for (const st of ctx.sf.statements) {
    if (ts.isVariableStatement(st) && st.declarationList.flags & ts.NodeFlags.Const) {
      for (const d of st.declarationList.declarations)
        if (ts.isIdentifier(d.name) && d.name.text === name && d.initializer)
          return { init: d.initializer, ctx };
    }
    if (
      ts.isImportDeclaration(st) &&
      st.importClause?.namedBindings &&
      ts.isNamedImports(st.importClause.namedBindings) &&
      ts.isStringLiteral(st.moduleSpecifier)
    ) {
      for (const el of st.importClause.namedBindings.elements) {
        if (el.name.text !== name) continue;
        const target = importedCtx(ctx, st.moduleSpecifier.text);
        return target ? topLevelConst(target, (el.propertyName ?? el.name).text, seen) : undefined;
      }
    }
    if (
      ts.isExportDeclaration(st) &&
      st.moduleSpecifier &&
      ts.isStringLiteral(st.moduleSpecifier)
    ) {
      const target = importedCtx(ctx, st.moduleSpecifier.text);
      if (!target) continue;
      if (!st.exportClause) {
        const hit = topLevelConst(target, name, seen);
        if (hit) return hit;
      } else if (ts.isNamedExports(st.exportClause)) {
        for (const el of st.exportClause.elements) {
          if (el.name.text !== name) continue;
          return topLevelConst(target, (el.propertyName ?? el.name).text, seen);
        }
      }
    }
  }
  return undefined;
}

const unwrap = (e: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e)
    ? unwrap(e.expression)
    : e;

/** The constant string an expression evaluates to, or undefined when any part is not a constant. */
function staticString(e0: ts.Expression, ctx: Ctx, seen: Set<string>): string | undefined {
  const e = unwrap(e0);
  if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return e.text;
  if (ts.isTemplateExpression(e)) {
    let out = e.head.text;
    for (const span of e.templateSpans) {
      const part = staticString(span.expression, ctx, seen);
      if (part === undefined) return undefined;
      out += part + span.literal.text;
    }
    return out;
  }
  if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const a = staticString(e.left, ctx, seen),
      b = staticString(e.right, ctx, seen);
    return a !== undefined && b !== undefined ? a + b : undefined;
  }
  // ['a', 'b'].join(' '): an array literal of constants joined by a constant separator.
  if (
    ts.isCallExpression(e) &&
    ts.isPropertyAccessExpression(e.expression) &&
    e.expression.name.text === 'join' &&
    e.arguments.length <= 1
  ) {
    const arr = staticArray(e.expression.expression, ctx, seen);
    const sep = e.arguments[0] === undefined ? ',' : staticString(e.arguments[0], ctx, seen);
    if (!arr || sep === undefined) return undefined;
    const parts = arr.elements.map((el) => staticString(el, ctx, seen));
    return parts.every((x): x is string => x !== undefined) ? parts.join(sep) : undefined;
  }
  if (ts.isIdentifier(e)) {
    const found = topLevelConst(ctx, e.text, new Set(seen));
    return found ? staticString(found.init, found.ctx, seen) : undefined;
  }
  if (ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e)) {
    const key = ts.isPropertyAccessExpression(e)
      ? e.name.text
      : ts.isStringLiteral(e.argumentExpression)
        ? e.argumentExpression.text
        : undefined;
    if (key === undefined) return undefined;
    const base = staticObject(e.expression, ctx, seen);
    if (!base) return undefined;
    for (const p of base.obj.properties) {
      if (
        ts.isPropertyAssignment(p) &&
        p.name.getText(base.ctx.sf).replace(/^['"]|['"]$/g, '') === key
      )
        return staticString(p.initializer, base.ctx, seen);
    }
  }
  return undefined;
}

/** The array literal an expression is (or names through a module-level const). */
function staticArray(
  e0: ts.Expression,
  ctx: Ctx,
  seen: Set<string>,
): ts.ArrayLiteralExpression | undefined {
  const e = unwrap(e0);
  if (ts.isArrayLiteralExpression(e)) return e;
  if (ts.isIdentifier(e)) {
    const found = topLevelConst(ctx, e.text, new Set(seen));
    return found ? staticArray(found.init, found.ctx, seen) : undefined;
  }
  return undefined;
}

/** The object literal an expression names (a module-level const object, possibly imported), with its file. */
function staticObject(
  e0: ts.Expression,
  ctx: Ctx,
  seen: Set<string>,
): { obj: ts.ObjectLiteralExpression; ctx: Ctx } | undefined {
  const e = unwrap(e0);
  if (ts.isObjectLiteralExpression(e)) return { obj: e, ctx };
  if (ts.isIdentifier(e)) {
    const found = topLevelConst(ctx, e.text, new Set(seen));
    return found ? staticObject(found.init, found.ctx, seen) : undefined;
  }
  return undefined;
}

// ── Source scan (classes, literal colours, inline styles, imports, slots) ────────────────────

const COMPARE = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
]);

/** One file, read for the rules: where its class strings, literal colours, inline styles, imports and slots are. */
export function scanSource(rel: string, text: string): Scan {
  const sf = sourceFile(rel, text);
  const scan: Scan = { uses: [], hits: [], imports: [], slots: [] };
  const where = (n: ts.Node) => whereOf(rel, sf, n);

  const collectStrings = (n: ts.Node, context: string) => {
    const visit = (m: ts.Node) => {
      // Arguments of another call (variants({ size: 'md' })) and comparison operands ((tone ?? 'neutral') === 'neutral')
      // are values that pick classes, not classes.
      if (
        m !== n &&
        ts.isCallExpression(m) &&
        !(ts.isIdentifier(m.expression) && m.expression.text === 'cn')
      )
        return;
      if (ts.isBinaryExpression(m) && COMPARE.has(m.operatorToken.kind)) return;
      if (ts.isStringLiteral(m) || ts.isNoSubstitutionTemplateLiteral(m)) {
        // Object keys are names, except in cn({ 'class': condition }).
        if (ts.isPropertyAssignment(m.parent) && m.parent.name === m && context !== 'cn') return;
        if (ts.isCaseClause(m.parent)) return;
        for (const cls of m.text.split(/\s+/).filter(Boolean))
          scan.uses.push({ cls, where: where(m) });
      } else if (ts.isTemplateExpression(m)) {
        // A template whose parts are all constants (module-level consts, imported class maps) is a static string; check its classes.
        const value = staticString(m, { rel, sf }, new Set());
        if (value !== undefined) {
          for (const cls of value.split(/\s+/).filter(Boolean))
            scan.uses.push({ cls, where: where(m) });
          return;
        }
        scan.hits.push({
          check: 'dynamic-class',
          where: where(m),
          message:
            'Template-literal class names cannot be verified: a part is not a constant string.',
          fix: 'Use cva variants or cn() with static strings; module-level constants and imported class maps are fine.',
        });
      }
      ts.forEachChild(m, visit);
    };
    visit(n);
  };

  const visit = (n: ts.Node) => {
    // literal colors anywhere in string content
    if (
      (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) &&
      LITERAL_COLOR.test(n.text)
    ) {
      scan.hits.push({
        check: 'literal-color',
        where: where(n),
        message: 'Literal color in component source.',
        actual: n.text.slice(0, 120),
        fix: 'Use a semantic color utility (bg-surface, text-text…) or var(--cs-color-*).',
      });
    }
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
      const fn = n.expression.text;
      if (fn === 'cn') collectStrings(n, fn);
      if (fn === 'cva') {
        // Classes live in: the base (arg 0), variant values, and compoundVariants[].className.
        if (n.arguments[0]) collectStrings(n.arguments[0], 'cva');
        const cfg = cvaConfig(n);
        if (cfg)
          for (const p of cfg.properties) {
            if (!ts.isPropertyAssignment(p)) continue;
            const key = keyText(p.name, sf);
            if (key === 'variants' && ts.isObjectLiteralExpression(p.initializer)) {
              for (const ax of p.initializer.properties)
                if (ts.isPropertyAssignment(ax) && ts.isObjectLiteralExpression(ax.initializer))
                  for (const v of ax.initializer.properties)
                    if (ts.isPropertyAssignment(v)) collectStrings(v.initializer, 'cva');
            }
            if (key === 'compoundVariants' && ts.isArrayLiteralExpression(p.initializer)) {
              for (const el of p.initializer.elements)
                if (ts.isObjectLiteralExpression(el))
                  for (const q of el.properties)
                    if (
                      ts.isPropertyAssignment(q) &&
                      ['className', 'class'].includes(q.name.getText(sf))
                    )
                      collectStrings(q.initializer, 'cva');
            }
          }
      }
    }
    if (ts.isJsxAttribute(n)) {
      const name = n.name.getText(sf);
      if (name === 'className' && n.initializer) collectStrings(n.initializer, 'className');
      if (name === 'data-slot' && n.initializer && ts.isStringLiteral(n.initializer))
        scan.slots.push({ value: n.initializer.text, where: where(n) });
      if (
        name === 'style' &&
        n.initializer &&
        ts.isJsxExpression(n.initializer) &&
        n.initializer.expression &&
        ts.isObjectLiteralExpression(n.initializer.expression)
      ) {
        for (const p of n.initializer.expression.properties) {
          // Spreads that keep the style typed: the caller's own style prop, and cssVars({ '--x': … }) (lib/css-vars.ts).
          if (
            ts.isSpreadAssignment(p) &&
            (callName(p.expression) === 'cssVars' ||
              (ts.isIdentifier(p.expression) && p.expression.text === 'style'))
          )
            continue;
          const key = p.name?.getText(sf).replace(/['"]/g, '') ?? '';
          if (!key.startsWith('--'))
            scan.hits.push({
              check: 'inline-style',
              where: where(p),
              message: `Inline style "${key}". Only CSS custom properties may be set inline (for runtime values such as positions).`,
              fix: 'Move the value to a token-backed utility.',
            });
        }
      }
    }
    if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier))
      scan.imports.push({ module: n.moduleSpecifier.text, where: where(n) });
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return scan;
}

// ── Pure rules (selftest feeds them snippets) ─────────────────────────────────────────────────

const TONE_FIX =
  "Remove the tone axis or prop. tone belongs to the components in principles.json tone.allow; use this component's own variant axis instead.";

/** tone: only the components in principles.json tone.allow may declare or take a tone. Fixtures included. */
export function toneHits(
  id: string,
  rel: string,
  text: string,
  p: Principles = loadPrinciples(),
): Hit[] {
  if (p.tone.allow.includes(id)) return [];
  const sf = sourceFile(rel, text);
  const hits: Hit[] = [];
  const hit = (node: ts.Node, message: string) => {
    hits.push({ check: 'tone', where: whereOf(rel, sf, node), message, fix: TONE_FIX });
  };
  const visit = (n: ts.Node) => {
    if (ts.isPropertySignature(n) && keyText(n.name, sf) === 'tone')
      hit(n, `"${id}" declares a tone property in a type.`);
    const cfg = cvaConfig(n);
    if (cfg) {
      for (const ax of cvaKeys(cfg, sf, 'variants'))
        if (ax.name === 'tone') hit(ax.node, `"${id}" has a tone variants axis.`);
      for (const k of cvaKeys(cfg, sf, 'compoundVariants'))
        if (k.name === 'tone') hit(k.node, `"${id}" has a compound variant keyed by tone.`);
    }
    if (ts.isParameter(n) && ts.isObjectBindingPattern(n.name)) {
      for (const el of n.name.elements)
        if (keyText(el.propertyName ?? el.name, sf) === 'tone')
          hit(el, `"${id}" destructures a tone parameter.`);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  for (const { node, tag } of partAttributes(sf, id, 'tone'))
    hit(node, `<${tag} tone> passes tone to a part of "${id}".`);
  return hits;
}

const SHADOW_FIX =
  'Remove the shadow prop. shadow belongs to floating things and surfaces (principles.json shadow.floating, shadow.surface); draw elevation with a variant.';
const OVERLAY_SURFACE_CVA_ALLOW = new Set(['agentRequestReviewVariants']);

/** shadow-prop: only floating and surface components take a shadow prop or axis; non-overlay shadow.surface components must default to shadow="none". Fixtures are not read. */
export function shadowPropHits(
  id: string,
  rel: string,
  text: string,
  p: Principles = loadPrinciples(),
): Hit[] {
  if (p.shadow.floating.includes(id)) return [];
  const sf = sourceFile(rel, text);
  const hits: Hit[] = [];
  if (p.shadow.surface.includes(id)) {
    const visitSurface = (n: ts.Node, owner?: string) => {
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) owner = n.name.text;
      const cfg = cvaConfig(n);
      if (cfg && !(owner !== undefined && OVERLAY_SURFACE_CVA_ALLOW.has(owner))) {
        for (const prop of cfg.properties) {
          if (!ts.isPropertyAssignment(prop) || keyText(prop.name, sf) !== 'defaultVariants')
            continue;
          const defObj = unwrap(prop.initializer);
          if (!ts.isObjectLiteralExpression(defObj)) continue;
          for (const def of defObj.properties) {
            if (!ts.isPropertyAssignment(def) || keyText(def.name, sf) !== 'shadow') continue;
            const valExpr = unwrap(def.initializer);
            if (
              (ts.isStringLiteral(valExpr) || ts.isNoSubstitutionTemplateLiteral(valExpr)) &&
              valExpr.text !== 'none'
            ) {
              hits.push({
                check: 'shadow-surface-default',
                where: whereOf(rel, sf, def),
                actual: `defaultVariants.shadow = '${valExpr.text}'`,
                message: `Non-overlay shadow.surface component "${id}" defaults to shadow="${valExpr.text}" instead of "none".`,
                fix: 'Set defaultVariants.shadow to "none" on resting surface components; reserve default elevation for floating overlays.',
              });
            }
          }
        }
      }
      ts.forEachChild(n, (child) => visitSurface(child, owner));
    };
    visitSurface(sf);
    return hits;
  }
  const hit = (node: ts.Node, message: string) => {
    hits.push({ check: 'shadow-prop', where: whereOf(rel, sf, node), message, fix: SHADOW_FIX });
  };
  const visit = (n: ts.Node) => {
    if (ts.isPropertySignature(n) && keyText(n.name, sf) === 'shadow')
      hit(n, `"${id}" declares a shadow property in a type.`);
    const cfg = cvaConfig(n);
    if (cfg)
      for (const ax of cvaKeys(cfg, sf, 'variants'))
        if (ax.name === 'shadow') hit(ax.node, `"${id}" has a shadow variants axis.`);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  for (const { node, tag } of partAttributes(sf, id, 'shadow'))
    hit(node, `<${tag} shadow> passes shadow to a part of "${id}".`);
  return hits;
}

/** font-mono: only the components in principles.json fontMono.allow may set the monospace family. Fixtures are not read. */
export function fontMonoHits(
  id: string,
  rel: string,
  text: string,
  p: Principles = loadPrinciples(),
): Hit[] {
  if (p.fontMono.allow.includes(id)) return [];
  return scanSource(rel, text)
    .uses.filter((u) => utilOf(u.cls) === 'font-mono')
    .map((u) => ({
      check: 'font-mono',
      where: u.where,
      message: `"${u.cls}" sets the monospace family in "${id}", which is not code.`,
      fix: 'Use a text role. font-mono is for real code; a component is listed in principles.json fontMono.allow only when it shows code.',
    }));
}

/** middle-dot: U+00B7 in a string literal, a template chunk or JSX text. Fixtures included. */
export function middleDotHits(rel: string, text: string): Hit[] {
  const sf = sourceFile(rel, text);
  const hits: Hit[] = [];
  const found = (n: ts.Node, kind: string, value: string) => {
    if (value.includes(MIDDLE_DOT))
      hits.push({
        check: 'middle-dot',
        where: whereOf(rel, sf, n),
        message: `Middle dot (U+00B7) in ${kind}.`,
        fix: 'Use a gap between the parts, a separator element, or a comma instead of a middle dot.',
      });
  };
  const visit = (n: ts.Node) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n))
      found(n, 'a string literal', n.text);
    else if (ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n))
      found(n, 'a template literal', n.text);
    else if (ts.isJsxText(n)) found(n, 'JSX text', n.text);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return hits;
}

/** literal-color: a literal colour in string content (the scan's literal-color hits, for selftest). */
export function literalColorHits(rel: string, text: string): Hit[] {
  return scanSource(rel, text).hits.filter((h) => h.check === 'literal-color');
}

// The P rules read the class strings of each file with the variant ("axis=value") and the cva constant they sit in.
interface ScopedUse {
  cls: string;
  where: string;
  literal: string;
  cvaBase?: string | undefined;
  variant?: string | undefined;
  cva?: string | undefined;
}

function collectNodeStrings(n: ts.Node): string {
  const parts: string[] = [];
  const visit = (m: ts.Node) => {
    if (ts.isStringLiteral(m) || ts.isNoSubstitutionTemplateLiteral(m)) parts.push(m.text);
    ts.forEachChild(m, visit);
  };
  visit(n);
  return parts.join(' ');
}

function scopedUses(rel: string, text: string): ScopedUse[] {
  const sf = sourceFile(rel, text);
  const out: ScopedUse[] = [];
  const walk = (n: ts.Node, variant?: string, owner?: string, cvaBase?: string) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) owner = n.name.text;
    if (
      ts.isCallExpression(n) &&
      ts.isIdentifier(n.expression) &&
      n.expression.text === 'cva' &&
      n.arguments[0]
    ) {
      cvaBase = collectNodeStrings(n.arguments[0]);
    }
    if (
      ts.isPropertyAssignment(n) &&
      ts.isObjectLiteralExpression(n.parent) &&
      ts.isPropertyAssignment(n.parent.parent) &&
      ts.isObjectLiteralExpression(n.parent.parent.parent) &&
      ts.isPropertyAssignment(n.parent.parent.parent.parent) &&
      keyText(n.parent.parent.parent.parent.name, sf) === 'variants'
    ) {
      variant = `${keyText(n.parent.parent.name, sf)}=${keyText(n.name, sf)}`;
    }
    // A literal type ('glass' in a union) or a comparison (v === 'glass') names a value, not classes.
    // (The root has no parent.)
    const parent: ts.Node | undefined = n.parent;
    const valueName =
      !!parent &&
      (ts.isLiteralTypeNode(parent) ||
        ts.isCaseClause(parent) ||
        (ts.isBinaryExpression(parent) &&
          [
            ts.SyntaxKind.EqualsEqualsEqualsToken,
            ts.SyntaxKind.ExclamationEqualsEqualsToken,
          ].includes(parent.operatorToken.kind)));
    if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && !valueName) {
      for (const cls of n.text.split(/\s+/).filter(Boolean))
        out.push({
          cls,
          where: whereOf(rel, sf, n),
          literal: n.text,
          cvaBase,
          variant,
          cva: owner,
        });
    }
    ts.forEachChild(n, (m) => walk(m, variant, owner, cvaBase));
  };
  walk(sf);
  return out;
}

/** A flag is in scope for a class when it is true, or when the class sits in a listed cva variant or constant. */
function inScope(flag: Scope | undefined, u: ScopedUse): boolean {
  if (flag === undefined) return false;
  if (flag === true) return true;
  return Object.entries(flag).some(([axis, vals]) =>
    axis === 'cva'
      ? !!u.cva && vals.includes(u.cva)
      : !!u.variant && vals.some((v) => u.variant === `${axis}=${v}`),
  );
}

const SPECTRUM =
  /^(orb(-sm|-lg|-dot)?|shimmer|spectrum-fill|spectrum-line|animate-orb|animate-shimmer)$/;
const GLASS =
  /^(glass(?:-(?:ultrathin|thin|thick)|-shadow-[a-z0-9-]+)?|backdrop-blur-(?:control|ultrathin|thin|regular|thick|overlay))$/;

// The animate-* utilities that loop forever (the theme says infinite); enter, exit, rise and pop run once.
let loops: Set<string> | undefined;
function loopingUtilities(): Set<string> {
  loops ??= new Set(
    [
      ...readFileSync(join(tokensDist, 'theme.css'), 'utf8').matchAll(
        /--(animate-[a-z0-9-]+):[^;]*\binfinite\b/g,
      ),
    ].map((m) => m[1] ?? ''),
  );
  return loops;
}

/** The principle rules P1 glass, P2 spectrum, P3 flat, P4 voices and P8 motion, with their scopes from principles.json. */
export function principleHits(
  id: string,
  rel: string,
  text: string,
  p: Principles = loadPrinciples(),
): Hit[] {
  const hits: Hit[] = [];
  const floating = scopeOf(p.floating, id),
    frost = scopeOf(p.frost, id),
    agent = scopeOf(p.agent, id);
  const gradient = p.gradient.includes(id),
    looping = p.motionLoop.includes(id);
  for (const u of scopedUses(rel, text)) {
    const util = utilOf(u.cls);
    if (GLASS.test(util) && !inScope(floating, u) && !inScope(frost, u))
      hits.push({
        check: 'P1 glass',
        where: u.where,
        message: `"${u.cls}" uses a glass material but the component does not float (principles.json floating).`,
        fix: 'Use a solid surface, or the light frost utility for controls.',
      });
    if (SPECTRUM.test(util) && !inScope(agent, u))
      hits.push({
        check: 'P2 spectrum',
        where: u.where,
        message: `"${u.cls}" is an agent utility outside an agent context${u.variant ? ` (variant ${u.variant})` : ''}.`,
        fix: 'Spectrum utilities belong only to components or variants listed in principles.json agent.',
      });
    // Controls are flat: no gradients, no inset-shadow highlight. inset-ring is not a highlight: it is the 1px edge the system draws
    // in place of a border (FOUNDATION: subtleEdgeClass, shadow-edge), so it is allowed. A listed card-like surface may carry a designed tint gradient (owner 2026-10-27: card-agent header tint).
    if (
      /^(bg-linear|bg-radial|bg-conic|inset-shadow|bg-gradient)/.test(util) &&
      !(gradient && /^bg-(linear|radial|conic)/.test(util))
    )
      hits.push({
        check: 'P3 flat',
        where: u.where,
        message: `"${u.cls}" adds a gradient or inset highlight. Controls are flat (an edge is drawn with inset-ring).`,
        fix: 'Use a solid token fill; only the components in principles.json gradient may carry a tint gradient.',
      });
    const classTokens = new Set(`${u.literal} ${u.cvaBase ?? ''}`.split(/\s+/).filter(Boolean));
    if (/^text-(code|code-sm)$/.test(util) && !classTokens.has('font-mono')) {
      const monoAllowed = p.fontMono.allow.includes(id);
      hits.push({
        check: 'P4 voices',
        where: u.where,
        message: monoAllowed
          ? `"${u.cls}" needs font-mono in the same class list.`
          : `"${u.cls}" is a code role used without font-mono ("${id}" is not in principles.json fontMono.allow).`,
        ...(monoAllowed ? {} : { blocking: false }),
      });
    }
    if (util === 'font-voice' && agent === undefined)
      hits.push({
        check: 'P4 voices',
        where: u.where,
        message: 'font-voice outside an agent component. Agent prose only.',
        blocking: false,
      });
    if (
      util.startsWith('animate-') &&
      loopingUtilities().has(util) &&
      util !== 'animate-spinner' &&
      !looping &&
      agent === undefined
    )
      hits.push({
        check: 'P8 motion',
        where: u.where,
        message: `"${u.cls}" loops forever; only agent components and the components in principles.json motionLoop may.`,
        fix: 'Use a run-once animation (enter, exit, rise, pop), or list the component in principles.json motionLoop.',
      });
  }
  return hits;
}

// ── Class rules helpers ──────────────────────────────────────────────────────────────────────

/** Motion classes in one class string that move scale, translate or rotate, against the arbitrary transition lists in the
 * same string: a list that names transform but not the property moves nothing (Tailwind 4 writes them as their own properties). */
function motionGaps(
  utils: string[],
): { cls: string; kind: 'scale' | 'translate' | 'rotate'; transition: string }[] {
  const moves = new Map<'scale' | 'translate' | 'rotate', string>();
  for (const u of utils) {
    const kind = /^scale-|^press(-sm)?$/.test(u)
      ? 'scale'
      : /^-?translate-|^lift$/.test(u)
        ? 'translate'
        : /^-?rotate-/.test(u)
          ? 'rotate'
          : undefined;
    if (kind && !moves.has(kind)) moves.set(kind, u);
  }
  const gaps: { cls: string; kind: 'scale' | 'translate' | 'rotate'; transition: string }[] = [];
  for (const u of utils) {
    const list = u.match(/^transition-\[(.+)\]$/)?.[1]?.split(',');
    if (!list?.includes('transform')) continue;
    for (const [kind, cls] of moves)
      if (!list.includes(kind)) gaps.push({ cls, kind, transition: u });
  }
  return gaps;
}

let cssVars: Set<string> | null = null;
/** Every --cs-* name the token build declares or uses (root tokens, theme values, utility-scoped variables). */
function knownCssVars(): Set<string> {
  if (cssVars) return cssVars;
  cssVars = new Set();
  for (const f of ['caustic.css', 'theme.css'])
    for (const m of readFileSync(join(tokensDist, f), 'utf8').matchAll(/--cs-[a-z0-9-]+/g))
      cssVars.add(m[0]);
  return cssVars;
}

const EXPORT_OPTIONS: ts.CompilerOptions = {
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  skipLibCheck: true,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  module: ts.ModuleKind.ESNext,
  target: ts.ScriptTarget.ES2022,
  allowImportingTsExtensions: true,
  noEmit: true,
};
let exportHost: ts.CompilerHost | null = null;
/**
 * The compiler host of checkExport. Every component has a program of its own, but the programs share nearly all of their
 * files (the TypeScript library, React, the shared modules), so a parsed file is kept while its text stays the same.
 */
function sharedHost(): ts.CompilerHost {
  if (exportHost) return exportHost;
  const host = ts.createCompilerHost(EXPORT_OPTIONS);
  const parsed = new Map<string, ts.SourceFile>();
  exportHost = {
    ...host,
    getSourceFile(fileName, languageVersionOrOptions, onError) {
      const kept = parsed.get(fileName);
      // A dependency does not change during a run; a file of the repository is compared by text.
      if (kept && (fileName.includes('/node_modules/') || host.readFile(fileName) === kept.text))
        return kept;
      const file = host.getSourceFile(fileName, languageVersionOrOptions, onError);
      if (file) parsed.set(fileName, file);
      return file;
    },
  };
  return exportHost;
}

/** The export: the component module exports PascalCase(id) as a callable. */
function checkExport(c: Collector, id: string, main: string) {
  const exportName = pascal(id);
  const program = ts.createProgram([main], EXPORT_OPTIONS, sharedHost());
  const checker = program.getTypeChecker();
  const sf = program.getSourceFile(main);
  const mod = sf ? checker.getSymbolAtLocation(sf) : undefined;
  const exp = mod ? checker.getExportsOfModule(mod).find((e) => e.name === exportName) : undefined;
  if (!sf || !exp) {
    c.fail({
      gate: 'G2',
      check: 'export',
      where: `components/${id}/${id}.tsx`,
      message: `components/${id}/${id}.tsx does not export ${exportName}.`,
      fix: `Export the component: export function ${exportName}(…).`,
    });
    return;
  }
  if (checker.getTypeOfSymbolAtLocation(exp, sf).getCallSignatures().length === 0)
    c.fail({
      gate: 'G2',
      check: 'export',
      where: `components/${id}/${id}.tsx`,
      message: `${exportName} is exported but is not callable.`,
      fix: `Export ${exportName} as a function component.`,
    });
}

// ── G2 entry ─────────────────────────────────────────────────────────────────────────────────

export function g2Principles(c: Collector): void {
  emit(
    c,
    staleIdHits(loadPrinciples(), (id) => existsSync(join(componentsDir, id))),
  );
  emphasisRoleDefaults(c);
}

export async function g2(c: Collector, id: string): Promise<void> {
  const dir = join(componentsDir, id);
  if (!existsSync(dir)) {
    c.fail({ gate: 'G2', check: 'files', message: `components/${id}/ does not exist.` });
    return;
  }
  const names = readdirSync(dir).filter((f) => /\.(tsx?|css)$/.test(f));
  const main = join(dir, `${id}.tsx`);
  if (!existsSync(main)) {
    c.fail({ gate: 'G2', check: 'files', message: `Missing components/${id}/${id}.tsx.` });
    return;
  }
  const t = await tokenIndex();
  const p = loadPrinciples();
  const colourMath = loadColorConfig().literalColorAllow.colourMath.includes(id);

  const uses: ClassUse[] = [];
  const slots: { value: string; where: string }[] = [];
  for (const f of names.filter((name) => !name.includes('.fixture.'))) {
    const file = join(dir, f);
    const rel = relOf(file);
    if (f.endsWith('.css')) {
      c.fail({
        gate: 'G2',
        check: 'no-css-files',
        where: rel,
        message: 'Components style with Tailwind utilities only; no component CSS files.',
      });
      continue;
    }
    const text = readFileSync(file, 'utf8');
    if (file === main && !/^['"]use client['"]/.test(text.trimStart()))
      c.fail({
        gate: 'G2',
        check: 'use-client',
        where: rel,
        message: 'Component module must start with "use client".',
      });
    const scan = scanSource(rel, text);
    uses.push(...scan.uses);
    slots.push(...scan.slots);
    // Code that computes colours (color-language.json literalColorAllow.colourMath) may hold colour literals: the same allowlist color.literal-color reads.
    emit(c, colourMath ? scan.hits.filter((h) => h.check !== 'literal-color') : scan.hits);
    for (const imp of scan.imports)
      if (!importAllowed(imp.module, id))
        c.fail({
          gate: 'G2',
          check: 'imports',
          where: imp.where,
          message: `Import "${imp.module}" is not allowed.`,
          fix: 'Allowed: local files, ../../lib, ../../hooks, ../../icons (the Caustic icon adapter), react, react-dom, cva, @radix-ui/react-*, motion/react, and sibling component folders (../<name>/).',
        });
  }

  // Class rules
  const tw: string[] = [];
  const byLine = new Map<string, string[]>(); // the utilities of one class string (file:line), for motion-property
  for (const u of uses) {
    const where = u.where;
    const { util, variants } = splitClassVariants(u.cls);
    if (u.cls.includes('!'))
      c.fail({ gate: 'G2', check: 'important', where, message: `"${u.cls}" uses !important.` });
    if (variants.includes('dark'))
      c.fail({
        gate: 'G2',
        check: 'no-dark-variant',
        where,
        message: `"${u.cls}": themes come from tokens; dark: is not allowed.`,
      });
    const arb = util.match(/\[(.+)\]/);
    if (arb) {
      const v = arb[1] ?? '';
      const isCustomPropDef = /^--[a-z0-9-]+:/i.test(v) && util.startsWith('[');
      const stripped = v.replace(/var\(--cs-[a-z0-9-]+\)/g, '').replace(/var\(--[a-z0-9-]+\)/g, '');
      const lengths = isCustomPropDef
        ? []
        : (stripped.match(/-?\d*\.?\d+(px|rem|em|vh|vw|ms|s)\b/g) ?? []);
      const badLen = lengths.filter(
        (l) => !t.allow.arbitraryPx.includes(l.replace(/^-/, '')) && !/^0(px)?$/.test(l),
      );
      if (badLen.length)
        c.fail({
          gate: 'G2',
          check: 'arbitrary-value',
          where,
          message: `"${u.cls}" hard-codes ${badLen.join(', ')}.`,
          fix: 'Use a token utility or var(--cs-*). Only 0.5px, 1px, 1.5px and 2px hairlines are allowed as literals.',
        });
      if (LITERAL_COLOR.test(v))
        c.fail({
          gate: 'G2',
          check: 'arbitrary-value',
          where,
          message: `"${u.cls}" contains a literal color.`,
        });
      // A misspelt token variable silently invalidates the declaration; every --cs-* must exist in the token build.
      for (const m of v.matchAll(/--cs-[a-z0-9-]+/g))
        if (!knownCssVars().has(m[0]))
          c.fail({
            gate: 'G2',
            check: 'unknown-var',
            where,
            message: `"${u.cls}" references ${m[0]}, which no token defines.`,
            fix: 'Check the name in packages/tokens/dist/caustic.css (control sizes are --cs-control-*, component sizes --cs-size-*).',
          });
      // Multiples of --spacing would re-open the whole number line. Positions (top/left/translate…) may derive
      // from it; box dimensions must be a scale step or a named size token.
      const prefix = util.slice(0, util.indexOf('-['));
      // A percentage fit (calc(100% - var(--cs-space-5))) is a layout constraint, not a new size.
      if (
        /var\(--(spacing|cs-space-[a-z0-9-]+)\)/.test(v) &&
        !v.includes('%') &&
        /^-?(p[xytrblse]?|m[xytrblse]?|gap(-[xy])?|w|h|size|min-w|min-h|max-w|max-h)$/.test(prefix)
      )
        c.fail({
          gate: 'G2',
          check: 'space-scale',
          where,
          message: `"${u.cls}" computes a box dimension from the space scale.`,
          fix: 'Use the scale step as a utility (p-10) or a size token (ask for one if none fits).',
        });
    }
    const num = util.match(
      /^-?(p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y|inset|inset-x|inset-y|top|right|bottom|left|w|h|size|min-w|min-h|max-w|max-h)-(\d+(?:\.\d+)?)$/,
    );
    if (num && !t.allow.spacingSteps.includes(Number(num[2])))
      c.fail({
        gate: 'G2',
        check: 'space-scale',
        where,
        message: `"${u.cls}" = ${Number(num[2])}px is off the space scale (${t.allow.spacingSteps.join(', ')}; the number is the px value).`,
        fix: 'Use a scale step, a semantic spacing token (gap-md, pad-card…), or a named size token (h-field-md, size-icon-md…); a box size above 96 needs a size token.',
      });
    const dur = util.match(/^(duration|delay)-\d+$/);
    if (dur)
      c.fail({
        gate: 'G2',
        check: 'motion-token',
        where,
        message: `"${u.cls}" hard-codes a duration; use duration-quick|swift|base|gentle|slow or a spring (duration-snappy…).`,
      });
    const z = util.match(/^-?z-(\d+)$/);
    if (z && !t.allow.zIndex.includes(Number(z[1])))
      c.fail({
        gate: 'G2',
        check: 'z-token',
        where,
        message: `"${u.cls}" is not a z-index token (${t.allow.zIndex.join(', ')}).`,
      });
    const op = util.match(/^opacity-(\d+)$/);
    if (op && !t.allow.opacity.includes(Number(op[1])))
      c.fail({
        gate: 'G2',
        check: 'opacity-token',
        where,
        message: `"${u.cls}" is not an opacity token (${t.allow.opacity.join(', ')}).`,
      });
    if (isBannedWeightClass(util) || /^font-(thin|extralight|light)$/.test(util))
      c.fail({
        gate: 'G2',
        check: 'font-weight',
        where,
        message: `"${u.cls}": weights come from type roles (400/500), or font-emphasis for emphasis inside body text.`,
      });
    if (
      /^(bg|text|border|ring|outline|fill|stroke|shadow|from|to|via|decoration|accent|caret|divide)-[a-z0-9-]+\/\d+$/.test(
        util,
      )
    )
      c.fail({
        gate: 'G2',
        check: 'color-alpha',
        where,
        message: `"${u.cls}" adds alpha to a token. Alpha lives in tokens.`,
      });
    tw.push(u.cls);
    byLine.set(where, [...(byLine.get(where) ?? []), util]);
  }
  for (const [where, utils] of byLine)
    for (const g of motionGaps(utils))
      c.fail({
        gate: 'G2',
        check: 'motion-property',
        where,
        message: `"${g.cls}" moves ${g.kind}, but "${g.transition}" lists transform without ${g.kind}.`,
        fix: 'list scale/translate (Tailwind 4 writes them as their own properties) or use transition-control',
      });
  const unknown = await unknownClasses(tw);
  const firstUse = new Map<string, ClassUse>();
  for (const u of uses) if (!firstUse.has(u.cls)) firstUse.set(u.cls, u);
  for (const cls of unknown)
    c.fail({
      gate: 'G2',
      check: 'non-token-class',
      where: firstUse.get(cls)?.where,
      message: `"${cls}" is not generated by the Caustic theme.`,
      fix: 'Only token-backed utilities exist; check the class name against dist/theme.css.',
    });

  // Sanity without a spec: the export, the root slot, and slot names that belong to this component.
  checkExport(c, id, main);
  if (!slots.some((s) => s.value === id))
    c.fail({
      gate: 'G2',
      check: 'data-slot',
      where: relOf(main),
      message: `No element carries data-slot="${id}".`,
      fix: `Put data-slot="${id}" on the root element.`,
    });
  for (const s of slots)
    if (s.value !== id && !s.value.startsWith(`${id}-`))
      c.fail({
        gate: 'G2',
        check: 'data-slot',
        where: s.where,
        message: `data-slot="${s.value}" names another component's slot (expected "${id}" or "${id}-…").`,
        fix: `Name the slot "${id}" or "${id}-<part>".`,
      });

  // Orthogonal design language rules: Colour (color rules), Spatial (space rules), Typography (type rules), Geometry (geometry rules).
  colorLanguage(c, id);
  spatialLanguage(c, id);
  typographyLanguage(c, id);
  geometryLanguage(c, id);

  // Per file: tone and middle-dot read every source file (fixtures included); the other rules skip fixtures.
  for (const f of names.filter((name) => /\.tsx?$/.test(name))) {
    const file = join(dir, f);
    const rel = relOf(file);
    const text = readFileSync(file, 'utf8');
    emit(c, [...toneHits(id, rel, text, p), ...middleDotHits(rel, text)]);
    if (!f.includes('.fixture.'))
      emit(c, [
        ...shadowPropHits(id, rel, text, p),
        ...fontMonoHits(id, rel, text, p),
        ...principleHits(id, rel, text, p),
      ]);
  }
}
