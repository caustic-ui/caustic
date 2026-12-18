// Geometry & depth language rules (FOUNDATION.md, geometry & depth language).
//   geometry.single-depth-cue           resting edge (shadow-edge / inset-ring) and floating elevation (shadow-sm/md/lg) never coexist in the same resting state
//   geometry.container-no-full-radius   multi-child containers never use rounded-full (reserved for single-piece controls, pills, dots, tracks)
//   geometry.no-box-content-specificity no box-content and no invasive [&_[data-slot=...]]:text-text specificity overrides
//   geometry.size-family-coupling       cva variants.size ladders keep monotonic text & height scaling (respects fixed-text designAllow)
// geometry rules run inside G2 per component. Severity comes from src/geometry-language.json:
// geometry rules block for ids in migrated (unless listed in designAllow); otherwise warnings.
// The rule functions are pure (id, sources, cfg) => RuleHit[] so selftest.ts can feed them synthetic snippets.
import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Collector } from '../report.ts';
import { componentSources, type Source } from './color-language.ts';
import { resolveMigrated } from './spatial-language.ts';
import {
  CONTAINER_FULL_RADIUS_TAGS,
  FLOATING_SHADOW_RE,
  RESTING_EDGE_RE,
  SIZE_SCALE_ORDER,
  TYPE_ROLE_PX,
  isSlotOverrideClass,
} from '@caustic-ui/catalog';

export type RuleId =
  | 'geometry.single-depth-cue'
  | 'geometry.container-no-full-radius'
  | 'geometry.no-box-content-specificity'
  | 'geometry.size-family-coupling';
export const RULES: Record<RuleId, string> = {
  'geometry.single-depth-cue': 'geometry.single-depth-cue',
  'geometry.container-no-full-radius': 'geometry.container-no-full-radius',
  'geometry.no-box-content-specificity': 'geometry.no-box-content-specificity',
  'geometry.size-family-coupling': 'geometry.size-family-coupling',
};

export interface GeometryConfig {
  migrated: string[];
  /** Components whose single-piece geometry may use rounded-full on root/parts (non-container tags). */
  singlePieceFullAllow: string[];
  /** Owner-approved design exceptions: rule -> component id -> reason (hits stay as warnings). */
  designAllow: Partial<Record<RuleId, Record<string, string>>>;
}

export interface RuleHit {
  rule: RuleId;
  where: string;
  message: string;
  actual?: string;
  expected?: string;
  fix?: string;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');

function parseDesignAllow(raw: unknown): Partial<Record<RuleId, Record<string, string>>> {
  const out: Partial<Record<RuleId, Record<string, string>>> = {};
  if (!isRecord(raw)) return out;
  const ruleIds: readonly RuleId[] = [
    'geometry.single-depth-cue',
    'geometry.container-no-full-radius',
    'geometry.no-box-content-specificity',
    'geometry.size-family-coupling',
  ];
  for (const r of ruleIds) {
    const entry = raw[r];
    if (!isRecord(entry)) continue;
    const map: Record<string, string> = {};
    for (const [id, val] of Object.entries(entry)) {
      if (id.startsWith('$')) continue;
      if (typeof val === 'string') map[id] = val;
    }
    out[r] = map;
  }
  return out;
}

const configPath = join(dirname(fileURLToPath(import.meta.url)), '../geometry-language.json');
let configCache: GeometryConfig | undefined;

export function loadGeometryConfig(path: string = configPath): GeometryConfig {
  if (path === configPath && configCache) return configCache;
  const raw: unknown = JSON.parse(readFileSync(path, 'utf8'));
  const top = isRecord(raw) ? raw : {};
  const cfg: GeometryConfig = {
    migrated: resolveMigrated(top.migrated, path),
    singlePieceFullAllow: isStrings(top.singlePieceFullAllow) ? top.singlePieceFullAllow : [],
    designAllow: parseDesignAllow(top.designAllow),
  };
  if (path === configPath) configCache = cfg;
  return cfg;
}

const listed = (list: string[], id: string) => list.includes('*') || list.includes(id);

export function isBlocking(cfg: GeometryConfig, rule: RuleId, id: string): boolean {
  if (cfg.designAllow[rule]?.[id]) return false;
  return listed(cfg.migrated, id);
}

// ── Class extraction & AST helpers ─────────────────────────────────────────────────────────

function splitClass(cls: string): { variants: string[]; util: string } {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of cls) {
    if (ch === '[' || ch === '(') depth++;
    else if (ch === ']' || ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ':' && depth === 0) {
      parts.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  parts.push(cur);
  const last = parts.pop() ?? '';
  return { variants: parts, util: last.replace(/^!|!$/g, '') };
}

interface Occ {
  cls: string;
  util: string;
  variants: string[];
  where: string;
  literalId: string;
  unitId: string;
  jsxTag?: string | undefined;
  cvaName?: string | undefined;
}

interface SizeLadder {
  where: string;
  cvaName: string;
  entries: { key: string; classes: string[]; where: string }[];
}

const COMPARISON = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
]);

const isStr = (n: ts.Node): n is ts.StringLiteral | ts.NoSubstitutionTemplateLiteral =>
  ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n);
const callName = (n: ts.Node) =>
  ts.isCallExpression(n) && ts.isIdentifier(n.expression) ? n.expression.text : null;

const skipStr = (m: ts.Node, inCn: boolean) =>
  (ts.isPropertyAssignment(m.parent) && m.parent.name === m && !inCn) ||
  (ts.isBinaryExpression(m.parent) && COMPARISON.has(m.parent.operatorToken.kind)) ||
  ts.isCaseClause(m.parent) ||
  ts.isLiteralTypeNode(m.parent) ||
  ts.isImportDeclaration(m.parent) ||
  ts.isExportDeclaration(m.parent) ||
  ts.isElementAccessExpression(m.parent);

function collectPlainStrings(n: ts.Node): string[] {
  const out: string[] = [];
  const visit = (m: ts.Node) => {
    if (isStr(m)) {
      out.push(...m.text.split(/\s+/).filter(Boolean));
    } else if (ts.isTemplateExpression(m)) {
      out.push(...m.head.text.split(/\s+/).filter(Boolean));
      for (const sp of m.templateSpans) {
        out.push(...sp.literal.text.split(/\s+/).filter(Boolean));
      }
    }
    ts.forEachChild(m, visit);
  };
  visit(n);
  return out;
}

function extractGeometry(src: Source): { occs: Occ[]; sizeLadders: SizeLadder[] } {
  const sf = ts.createSourceFile(
    src.rel,
    src.text,
    ts.ScriptTarget.Latest,
    true,
    src.rel.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const occs: Occ[] = [];
  const sizeLadders: SizeLadder[] = [];
  const done = new Set<ts.Node>();
  let litSeq = 0;
  let unitSeq = 0;
  const lineOf = (n: ts.Node) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const keyText = (n: ts.PropertyName) => n.getText(sf).replace(/^['"`]|['"`]$/g, '');

  const collect = (
    n: ts.Node,
    unitId: string,
    opts: { inCn?: boolean; jsxTag?: string | undefined; cvaName?: string | undefined } = {},
  ) => {
    const visit = (m: ts.Node) => {
      if (m !== n && ts.isCallExpression(m) && callName(m) !== 'cn') return;
      if (isStr(m) && !done.has(m)) {
        done.add(m);
        if (skipStr(m, !!opts.inCn)) return;
        const literalId = `${src.rel}#lit${litSeq++}`;
        for (const cls of m.text.split(/\s+/).filter(Boolean)) {
          const { variants, util } = splitClass(cls);
          occs.push({
            cls,
            util,
            variants,
            where: `${src.rel}:${lineOf(m)}`,
            literalId,
            unitId,
            jsxTag: opts.jsxTag,
            cvaName: opts.cvaName,
          });
        }
      }
      ts.forEachChild(m, visit);
    };
    visit(n);
  };

  const isVariantsFile = src.rel.includes('.variants.');

  const walk = (n: ts.Node, owner?: string) => {
    let curOwner = owner;
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) curOwner = n.name.text;

    const fn = callName(n);
    if (fn === 'cva' && ts.isCallExpression(n)) {
      const k = unitSeq++;
      const cfg = n.arguments[1];
      if (n.arguments[0]) {
        collect(n.arguments[0], `${src.rel}#cva${k}:base`, { cvaName: curOwner });
      }
      if (cfg && ts.isObjectLiteralExpression(cfg)) {
        for (const p of cfg.properties) {
          if (!ts.isPropertyAssignment(p)) continue;
          const key = keyText(p.name);
          if (key === 'variants' && ts.isObjectLiteralExpression(p.initializer)) {
            for (const ax of p.initializer.properties) {
              if (ts.isPropertyAssignment(ax) && ts.isObjectLiteralExpression(ax.initializer)) {
                const axisName = keyText(ax.name);
                const ladderEntries: { key: string; classes: string[]; where: string }[] = [];
                for (const v of ax.initializer.properties) {
                  if (ts.isPropertyAssignment(v)) {
                    const valName = keyText(v.name);
                    collect(v.initializer, `${src.rel}#cva${k}:${axisName}=${valName}`, {
                      cvaName: curOwner,
                    });
                    if (axisName === 'size') {
                      ladderEntries.push({
                        key: valName,
                        classes: collectPlainStrings(v.initializer),
                        where: `${src.rel}:${lineOf(v)}`,
                      });
                    }
                  }
                }
                if (axisName === 'size' && ladderEntries.length >= 2) {
                  sizeLadders.push({
                    where: `${src.rel}:${lineOf(ax)}`,
                    cvaName: curOwner ?? 'cva',
                    entries: ladderEntries,
                  });
                }
              }
            }
          }
          if (key === 'compoundVariants' && ts.isArrayLiteralExpression(p.initializer)) {
            p.initializer.elements.forEach((el, i) => {
              if (!ts.isObjectLiteralExpression(el)) return;
              for (const q of el.properties) {
                if (
                  ts.isPropertyAssignment(q) &&
                  ['className', 'class'].includes(keyText(q.name))
                ) {
                  collect(q.initializer, `${src.rel}#cva${k}:compound${i}`, { cvaName: curOwner });
                }
              }
            });
          }
        }
        cfg.forEachChild(function mark(m) {
          if (isStr(m)) done.add(m);
          m.forEachChild(mark);
        });
      }
      return;
    }

    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const tag = n.tagName.getText(sf);
      for (const attr of n.attributes.properties) {
        if (ts.isJsxAttribute(attr) && attr.name.getText(sf) === 'className' && attr.initializer) {
          collect(attr.initializer, `${src.rel}#jsx${unitSeq++}`, {
            jsxTag: tag,
            inCn: true,
            cvaName: curOwner,
          });
        }
      }
    }

    if (fn === 'cn' && ts.isCallExpression(n)) {
      collect(n, `${src.rel}#cn${unitSeq++}`, { inCn: true, cvaName: curOwner });
      return;
    }
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n) || ts.isTypeNode(n)) return;
    if (isVariantsFile && isStr(n) && !done.has(n)) {
      collect(n, `${src.rel}#lit${unitSeq++}`, { cvaName: curOwner });
      return;
    }
    ts.forEachChild(n, (child) => walk(child, curOwner));
  };
  walk(sf);
  return { occs, sizeLadders };
}

// ── Vocabulary ─────────────────────────────────────────────────────────────────────────────

const STATE_VARIANT_RE = /^(?:hover|focus|focus-visible|focus-within|active|disabled|group-)/;
const PSEUDO_VARIANT_RE = /^(?:before|after)$/;

const SINGLE_PIECE_CVA_RE =
  /dot|mark|badge|pill|thumb|track|bar|caret|radio|check|remove|close|clear|indicator|ring|orb|avatar|button|trigger|handle|icon|groove|major|tick/i;
const SINGLE_PIECE_SIZE_RE =
  /^(?:size-radio-dot|size-check|size-presence|size-2|size-4|size-8|size-12|size-16|size-20|w-2|h-control-compact-xs)$/;

const HEIGHT_STEP_RE = /^(?:min-)?h-(field|control|row)(?:-compact)?-(xs|sm|md|lg|xl|2xl)$/;

// ── geometry rules for one component ──────────────────────────────────────────────────────────────

export function checkComponent(id: string, sources: Source[], cfg: GeometryConfig): RuleHit[] {
  const hits: RuleHit[] = [];
  const seen = new Set<string>();
  const hit = (h: RuleHit) => {
    const k = `${h.rule}|${h.where}|${h.actual ?? ''}|${h.message}`;
    if (!seen.has(k)) {
      seen.add(k);
      hits.push(h);
    }
  };

  const impl = sources.filter((s) => !s.fixture && !s.rel.includes('.test.'));
  const occs: Occ[] = [];
  const sizeLadders: SizeLadder[] = [];
  for (const src of impl) {
    const res = extractGeometry(src);
    occs.push(...res.occs);
    sizeLadders.push(...res.sizeLadders);
  }

  // Group by literal for geometry.single-depth-cue (same-literal resting state depth cues) and by unit for geometry.container-no-full-radius context.
  const byLiteral = new Map<string, Occ[]>();
  const byUnit = new Map<string, Occ[]>();
  for (const o of occs) {
    const lit = byLiteral.get(o.literalId) ?? [];
    lit.push(o);
    byLiteral.set(o.literalId, lit);
    const u = byUnit.get(o.unitId) ?? [];
    u.push(o);
    byUnit.set(o.unitId, u);
  }

  // geometry.single-depth-cue · single-depth-cue
  for (const list of byLiteral.values()) {
    const resting = list.filter(
      (o) => !o.variants.some((v) => STATE_VARIANT_RE.test(v)) && o.variants.length === 0,
    );
    const edge = resting.find((o) => RESTING_EDGE_RE.test(o.util));
    const elevation = resting.find((o) => FLOATING_SHADOW_RE.test(o.util));
    if (edge && elevation) {
      hit({
        rule: 'geometry.single-depth-cue',
        where: elevation.where,
        actual: `${edge.cls} + ${elevation.cls}`,
        message: `Resting edge ("${edge.cls}") and floating elevation ("${elevation.cls}") coexist on the same resting state.`,
        fix: 'Use one depth cue per surface: shadow-edge/inset-ring for resting surfaces, or one shadow-sm/md/lg for floating layers.',
      });
    }
  }

  const singlePieceAllowed = listed(cfg.singlePieceFullAllow, id);

  for (const o of occs) {
    // geometry.container-no-full-radius · container-no-full-radius
    if (o.util === 'rounded-full' && !o.variants.some((v) => PSEUDO_VARIANT_RE.test(v))) {
      if (o.jsxTag !== undefined && CONTAINER_FULL_RADIUS_TAGS.has(o.jsxTag)) {
        hit({
          rule: 'geometry.container-no-full-radius',
          where: o.where,
          actual: `<${o.jsxTag} className="... ${o.cls}">`,
          message: `Multi-child container <${o.jsxTag}> uses rounded-full.`,
          fix: 'Reserve rounded-full for single-piece controls, pills, dots, and tracks; use rounded-md/lg/xl for containers.',
        });
      } else if (!singlePieceAllowed) {
        const unitOccs = byUnit.get(o.unitId) ?? [o];
        const isSmallMark =
          (o.cvaName !== undefined && SINGLE_PIECE_CVA_RE.test(o.cvaName)) ||
          unitOccs.some((u) => SINGLE_PIECE_SIZE_RE.test(u.util));
        if (!isSmallMark) {
          hit({
            rule: 'geometry.container-no-full-radius',
            where: o.where,
            actual: o.cls,
            message: `"${o.cls}" is used in container component "${id}" outside singlePieceFullAllow.`,
            fix: 'Use a squircle radius token (rounded-sm/md/lg/xl) for containers; list single-piece primitives in geometry-language.json.',
          });
        }
      }
    }

    // geometry.no-box-content-specificity · no-box-content-specificity
    if (o.util === 'box-content') {
      hit({
        rule: 'geometry.no-box-content-specificity',
        where: o.where,
        actual: o.cls,
        message: '"box-content" breaks Caustic border-box layout geometry.',
        fix: 'Keep border-box sizing (the global reset) and size with token utilities.',
      });
    }
    if (isSlotOverrideClass(o.util, o.variants)) {
      hit({
        rule: 'geometry.no-box-content-specificity',
        where: o.where,
        actual: o.cls,
        message: `"${o.cls}" imposes an unconditional high-specificity descendant text-text override.`,
        fix: 'Let child slots own their own ink hierarchy instead of forcing text-text from an ancestor selector.',
      });
    }
  }

  // geometry.size-family-coupling · size-family-coupling
  for (const ladder of sizeLadders) {
    const ordered = ladder.entries
      .filter((e) => SIZE_SCALE_ORDER.some((s) => s === e.key))
      .toSorted((a, b) => {
        const ai = SIZE_SCALE_ORDER.findIndex((s) => s === a.key);
        const bi = SIZE_SCALE_ORDER.findIndex((s) => s === b.key);
        return ai - bi;
      });
    if (ordered.length < 2) continue;

    // 1. Check monotonic text role ladder
    const textSteps: { key: string; role: string; px: number; where: string }[] = [];
    for (const e of ordered) {
      const role = e.classes
        .map((c) => splitClass(c))
        .find((p) => p.variants.length === 0 && p.util in TYPE_ROLE_PX)?.util;
      if (role !== undefined) {
        const px = TYPE_ROLE_PX[role];
        if (px !== undefined) textSteps.push({ key: e.key, role, px, where: e.where });
      }
    }
    for (let i = 1; i < textSteps.length; i++) {
      const prev = textSteps[i - 1];
      const cur = textSteps[i];
      if (prev && cur && cur.px < prev.px) {
        hit({
          rule: 'geometry.size-family-coupling',
          where: cur.where,
          actual: `${prev.key}: ${prev.role} (${prev.px}px) -> ${cur.key}: ${cur.role} (${cur.px}px)`,
          expected: `>= ${prev.px}px`,
          message: `${ladder.cvaName} size ladder inverts text scale (${prev.key} ${prev.role} -> ${cur.key} ${cur.role}).`,
          fix: 'Keep text roles non-decreasing across xs -> sm -> md -> lg -> xl -> 2xl.',
        });
      }
    }
    if (textSteps.length >= 3 && new Set(textSteps.map((s) => s.role)).size === 1) {
      const first = textSteps[0];
      if (first) {
        hit({
          rule: 'geometry.size-family-coupling',
          where: ladder.where,
          actual: textSteps.map((s) => `${s.key}:${s.role}`).join(', '),
          message: `${ladder.cvaName} repeats the same text role ("${first.role}") across ${textSteps.length} size steps.`,
          fix: 'Step typography proportionally with size (or document an intentional fixed-text designAllow in geometry-language.json).',
        });
      }
    }

    // 2. Check monotonic height family ladder
    const heightSteps: {
      key: string;
      family: string;
      stepIdx: number;
      cls: string;
      where: string;
    }[] = [];
    for (const e of ordered) {
      for (const rawCls of e.classes) {
        const { variants, util } = splitClass(rawCls);
        if (variants.length > 0) continue;
        const m = util.match(HEIGHT_STEP_RE);
        if (m) {
          const family = m[1] ?? '';
          const step = m[2] ?? '';
          const stepIdx = SIZE_SCALE_ORDER.findIndex((s) => s === step);
          if (stepIdx >= 0) {
            heightSteps.push({ key: e.key, family, stepIdx, cls: rawCls, where: e.where });
            break;
          }
        }
      }
    }
    for (let i = 1; i < heightSteps.length; i++) {
      const prev = heightSteps[i - 1];
      const cur = heightSteps[i];
      if (prev && cur && prev.family === cur.family && cur.stepIdx < prev.stepIdx) {
        hit({
          rule: 'geometry.size-family-coupling',
          where: cur.where,
          actual: `${prev.key}: ${prev.cls} -> ${cur.key}: ${cur.cls}`,
          message: `${ladder.cvaName} size ladder inverts ${cur.family} height (${prev.key} ${prev.cls} -> ${cur.key} ${cur.cls}).`,
          fix: 'Keep height tokens strictly increasing across the size ladder.',
        });
      }
    }
  }

  return hits;
}

function emit(c: Collector, hits: RuleHit[], blocking: (r: RuleId) => boolean) {
  for (const h of hits) {
    const f = {
      gate: 'G2' as const,
      check: RULES[h.rule],
      where: h.where,
      message: h.message,
      ...(h.expected !== undefined ? { expected: h.expected } : {}),
      ...(h.actual !== undefined ? { actual: h.actual } : {}),
      ...(h.fix ? { fix: h.fix } : {}),
    };
    if (blocking(h.rule)) c.fail(f);
    else c.warn(f);
  }
}

/** G2 entry: geometry rules for one component. */
export function geometryLanguage(
  c: Collector,
  id: string,
  cfg: GeometryConfig = loadGeometryConfig(),
): void {
  emit(c, checkComponent(id, componentSources(id), cfg), (r) => isBlocking(cfg, r, id));
}
