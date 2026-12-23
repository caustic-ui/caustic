// Spatial language rules (FOUNDATION.md, spatial language).
//   space.sibling-margin         components space siblings with parent gap, not positive flow margins (m-0, *-auto, negative bleeds allowed)
//   space.legacy-space           no legacy doubled-prefix or inset-alias spacing utilities (gap-gap-*, p-pad-*, inset-compact/regular)
//   space.polar-ladder     public components stay on the Polar canonical ladder (no off-ladder gap/p/px/py steps such as 6, 10, 14)
//   space.proximity  card/panel cva variants do not set gap-N > p-M in the same container
//   space.surface-inset  the padding of a surface is the inset it states (surface-inset-<px>) in every density
//   space.size-ladder    neighbouring sizes of a component keep their order in compact and spacious density
//   space.hairline-rule          advisory warning when border-t appears without top/vertical/all padding
// space rules run inside G2 per component. Severity comes from src/spatial-language.json:
// space rules block for ids in migrated (unless listed in designAllow); space.hairline-rule is always advisory (warning).
// The rule functions are pure (id, sources, cfg) => RuleHit[] so selftest.ts can feed them synthetic snippets.
import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Collector } from '../report.ts';
import { componentSources, type Source } from './color-language.ts';
import {
  gapPx,
  hasTopPadding,
  OFF_POLAR_SPACING_RE,
  OFF_POLAR_STEPS_PX,
  SPACE_CANONICAL_PX,
  SPACE_DENSITIES,
  SPACE_ROLES,
  spacePxByDensity,
  surfaceInsetPx,
  surfacePadMismatch,
  uniformPadPx,
} from '@caustic-ui/catalog';

export type RuleId =
  | 'space.sibling-margin'
  | 'space.legacy-space'
  | 'space.polar-ladder'
  | 'space.proximity'
  | 'space.surface-inset'
  | 'space.size-ladder'
  | 'space.hairline-rule';
export const RULES: Record<RuleId, string> = {
  'space.sibling-margin': 'space.sibling-margin',
  'space.legacy-space': 'space.legacy-space',
  'space.polar-ladder': 'space.polar-ladder',
  'space.proximity': 'space.proximity',
  'space.surface-inset': 'space.surface-inset',
  'space.size-ladder': 'space.size-ladder',
  'space.hairline-rule': 'space.hairline-rule',
};

export type DesignAllowEntry = string | { tokens?: string[]; reason: string };

export interface SpatialConfig {
  migrated: string[];
  /** Component id -> allowed optical/axis margin tokens (suppressed cleanly under space.sibling-margin). */
  opticalBleedAllow: Record<string, string[]>;
  /** Owner-approved design exceptions: rule -> component id -> reason (hits stay as warnings). */
  designAllow: Partial<Record<RuleId, Record<string, DesignAllowEntry>>>;
}

export interface RuleHit {
  rule: RuleId;
  where: string;
  message: string;
  actual?: string;
  expected?: string;
  fix?: string;
  advisory?: boolean;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');

function parseDesignAllow(raw: unknown): Partial<Record<RuleId, Record<string, DesignAllowEntry>>> {
  const out: Partial<Record<RuleId, Record<string, DesignAllowEntry>>> = {};
  if (!isRecord(raw)) return out;
  const ruleIds: readonly RuleId[] = [
    'space.sibling-margin',
    'space.legacy-space',
    'space.polar-ladder',
    'space.proximity',
    'space.surface-inset',
    'space.size-ladder',
    'space.hairline-rule',
  ];
  for (const r of ruleIds) {
    const entry = raw[r];
    if (!isRecord(entry)) continue;
    const map: Record<string, DesignAllowEntry> = {};
    for (const [id, val] of Object.entries(entry)) {
      if (id.startsWith('$')) continue;
      if (typeof val === 'string') {
        map[id] = val;
      } else if (isRecord(val) && typeof val.reason === 'string') {
        map[id] = {
          reason: val.reason,
          ...(isStrings(val.tokens) ? { tokens: val.tokens } : {}),
        };
      }
    }
    out[r] = map;
  }
  return out;
}

function parseOpticalBleedAllow(raw: unknown): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!isRecord(raw)) return out;
  for (const [k, val] of Object.entries(raw)) {
    if (k.startsWith('$')) continue;
    if (isStrings(val)) out[k] = val;
  }
  return out;
}

const configPath = join(dirname(fileURLToPath(import.meta.url)), '../spatial-language.json');
const sharedMigratedPath = join(
  dirname(fileURLToPath(import.meta.url)),
  '../migrated-components.json',
);
let configCache: SpatialConfig | undefined;
let sharedMigratedCache: string[] | undefined;

export function resolveMigrated(raw: unknown, sourceConfigPath?: string): string[] {
  if (isStrings(raw)) return raw;
  if (raw !== '$shared') return [];
  const target = sourceConfigPath
    ? join(dirname(sourceConfigPath), 'migrated-components.json')
    : sharedMigratedPath;
  if (target === sharedMigratedPath && sharedMigratedCache) return sharedMigratedCache;
  const parsed: unknown = JSON.parse(readFileSync(target, 'utf8'));
  const list = isStrings(parsed)
    ? parsed
    : isRecord(parsed) && isStrings(parsed.migrated)
      ? parsed.migrated
      : [];
  if (target === sharedMigratedPath) sharedMigratedCache = list;
  return list;
}

export function loadSpatialConfig(path: string = configPath): SpatialConfig {
  if (path === configPath && configCache) return configCache;
  const raw: unknown = JSON.parse(readFileSync(path, 'utf8'));
  const top = isRecord(raw) ? raw : {};
  const cfg: SpatialConfig = {
    migrated: resolveMigrated(top.migrated, path),
    opticalBleedAllow: parseOpticalBleedAllow(top.opticalBleedAllow),
    designAllow: parseDesignAllow(top.designAllow),
  };
  if (path === configPath) configCache = cfg;
  return cfg;
}

const listed = (list: string[], id: string) => list.includes('*') || list.includes(id);

export function isBlocking(cfg: SpatialConfig, rule: RuleId, id: string): boolean {
  if (rule === 'space.hairline-rule') return false;
  if (cfg.designAllow[rule]?.[id]) return false;
  return listed(cfg.migrated, id);
}

// ── Class extraction ───────────────────────────────────────────────────────────────────────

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
  units: string[];
  cvaGroup?: string | undefined;
  isFlushVariant?: boolean | undefined;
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

function extractClasses(src: Source): { occs: Occ[]; cvaGroups: Map<string, Occ[]> } {
  const sf = ts.createSourceFile(
    src.rel,
    src.text,
    ts.ScriptTarget.Latest,
    true,
    src.rel.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const occs: Occ[] = [];
  const cvaGroups = new Map<string, Occ[]>();
  const done = new Set<ts.Node>();
  let unitSeq = 0;
  const lineOf = (n: ts.Node) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const keyText = (n: ts.PropertyName) => n.getText(sf).replace(/^['"`]|['"`]$/g, '');

  const collect = (
    n: ts.Node,
    units: string[],
    opts: { inCn?: boolean; cvaGroup?: string; isFlushVariant?: boolean } = {},
  ) => {
    const visit = (m: ts.Node) => {
      if (m !== n && ts.isCallExpression(m) && callName(m) !== 'cn') return;
      if (isStr(m) && !done.has(m)) {
        done.add(m);
        if (skipStr(m, !!opts.inCn)) return;
        for (const cls of m.text.split(/\s+/).filter(Boolean)) {
          const { variants, util } = splitClass(cls);
          const o: Occ = {
            cls,
            util,
            variants,
            where: `${src.rel}:${lineOf(m)}`,
            units,
            cvaGroup: opts.cvaGroup,
            isFlushVariant: opts.isFlushVariant,
          };
          occs.push(o);
          if (opts.cvaGroup) {
            const list = cvaGroups.get(opts.cvaGroup) ?? [];
            list.push(o);
            cvaGroups.set(opts.cvaGroup, list);
          }
        }
      }
      ts.forEachChild(m, visit);
    };
    visit(n);
  };

  const isVariantsFile = src.rel.includes('.variants.');

  const walk = (n: ts.Node) => {
    const fn = callName(n);
    if (fn === 'cva' && ts.isCallExpression(n)) {
      const k = unitSeq++;
      const cvaGroup = `cva${k}`;
      const cfg = n.arguments[1];
      const valueUnits: { key: string; node: ts.Node; flush: boolean }[] = [];
      if (cfg && ts.isObjectLiteralExpression(cfg)) {
        for (const p of cfg.properties) {
          if (!ts.isPropertyAssignment(p)) continue;
          const key = keyText(p.name);
          if (key === 'variants' && ts.isObjectLiteralExpression(p.initializer)) {
            for (const ax of p.initializer.properties) {
              if (ts.isPropertyAssignment(ax) && ts.isObjectLiteralExpression(ax.initializer)) {
                const axisName = keyText(ax.name);
                for (const v of ax.initializer.properties) {
                  if (ts.isPropertyAssignment(v)) {
                    const valName = keyText(v.name);
                    valueUnits.push({
                      key: `${cvaGroup}:${axisName}=${valName}`,
                      node: v.initializer,
                      flush: axisName === 'flush' && valName === 'true',
                    });
                  }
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
                  valueUnits.push({
                    key: `${cvaGroup}:compound${i}`,
                    node: q.initializer,
                    flush: false,
                  });
                }
              }
            });
          }
        }
      }
      if (n.arguments[0]) {
        collect(n.arguments[0], [`${cvaGroup}:base`, ...valueUnits.map((v) => v.key)], {
          cvaGroup,
        });
      }
      for (const v of valueUnits) {
        collect(v.node, [v.key], { cvaGroup, isFlushVariant: v.flush });
      }
      if (cfg) {
        cfg.forEachChild(function mark(m) {
          if (isStr(m)) done.add(m);
          m.forEachChild(mark);
        });
      }
      return;
    }
    if (fn === 'cn' && ts.isCallExpression(n)) {
      collect(n, [`cn${unitSeq++}`], { inCn: true });
      return;
    }
    if (ts.isJsxAttribute(n) && n.name.getText(sf) === 'className' && n.initializer) {
      collect(n.initializer, [`jsx${unitSeq++}`]);
      return;
    }
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n) || ts.isTypeNode(n)) return;
    if (isVariantsFile && isStr(n) && !done.has(n)) {
      collect(n, [`lit${unitSeq++}`]);
      return;
    }
    ts.forEachChild(n, walk);
  };
  walk(sf);
  return { occs, cvaGroups };
}

// ── Vocabulary & Helpers ───────────────────────────────────────────────────────────────────

const POSITIVE_MARGIN_RE = /^m([trblxyse])?-(\d+)$/;
const SPACE_BETWEEN_RE = /^space-[xy]-(\d+)$/;
const LEGACY_SPACE_RE =
  /^(?:gap(?:-[xy])?-gap-|p[xytrblse]?-pad-|(?:p[xytrblse]?-|cs-)?inset-(?:compact|regular)\b)/;
const PSEUDO_VARIANT_RE = /^(?:before|after)$/;

// ── Size ladders ───────────────────────────────────────────────────────────────────────────

const SIZE_ORDER = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
const GROUP_SIZE_RE = /^group-data-\[size=(\w+)\](\/[\w-]+)?$/;

interface LadderStep {
  util: string;
  where: string;
  px: NonNullable<ReturnType<typeof spacePxByDensity>>;
}

/** A role as it stands in the role table: two of them side by side are as the table and the ratios decide. */
const isRole = (util: string): boolean => {
  const name = util.replace(/^(?:gap(?:-[xy])?|p[xytrblse]?)-/, '');
  return SPACE_ROLES.some((r) => r === name);
};

/**
 * The gap and padding steps of every size ladder of a file: a `size` axis of a cva, the compound variants that name a size
 * (one ladder per set of other conditions), and `group-data-[size=…]` classes, where the plain class beside them is md.
 */
function sizeLadders(src: Source): Map<string, Map<string, LadderStep>> {
  const sf = ts.createSourceFile(src.rel, src.text, ts.ScriptTarget.Latest, true);
  const ladders = new Map<string, Map<string, LadderStep>>();
  const nameOf = (p: ts.PropertyAssignment) => p.name.getText(sf).replace(/^['"`]|['"`]$/g, '');
  const classesIn = (n: ts.Node): { cls: string; where: string }[] => {
    const out: { cls: string; where: string }[] = [];
    const visit = (m: ts.Node) => {
      if (isStr(m)) {
        const where = `${src.rel}:${sf.getLineAndCharacterOfPosition(m.getStart(sf)).line + 1}`;
        for (const cls of m.text.split(/\s+/).filter(Boolean)) out.push({ cls, where });
      }
      ts.forEachChild(m, visit);
    };
    visit(n);
    return out;
  };
  const add = (key: string, size: string, classes: { cls: string; where: string }[]) => {
    const inset = surfaceInsetPx(classes.map((c) => splitClass(c.cls).util));
    for (const { cls, where } of classes) {
      const { variants, util } = splitClass(cls);
      const px = spacePxByDensity(util, inset);
      if (px === null) continue;
      const prefix = /^(?:gap(?:-[xy])?|p[xytrblse]?)/.exec(util)?.[0] ?? '';
      const row = `${key}|${[...variants, prefix].join(':')}`;
      const steps = ladders.get(row) ?? new Map<string, LadderStep>();
      steps.set(size, { util, where, px });
      ladders.set(row, steps);
    }
  };
  const groupSizes = (key: string, n: ts.Node) => {
    const bySize = new Map<string, { cls: string; where: string }[]>();
    for (const c of classesIn(n)) {
      const { variants, util } = splitClass(c.cls);
      const at = variants.findIndex((v) => GROUP_SIZE_RE.test(v));
      const size = at < 0 ? 'md' : (GROUP_SIZE_RE.exec(variants[at] ?? '')?.[1] ?? 'md');
      const rest = variants.filter((_, i) => i !== at);
      const list = bySize.get(size) ?? [];
      list.push({ cls: [...rest, util].join(':'), where: c.where });
      bySize.set(size, list);
    }
    if (bySize.size > 1) for (const [size, classes] of bySize) add(key, size, classes);
  };
  let seq = 0;
  const readCva = (n: ts.CallExpression) => {
    const key = `cva${seq++}`;
    const [base, cfg] = n.arguments;
    if (base) groupSizes(`${key}:base`, base);
    if (!cfg || !ts.isObjectLiteralExpression(cfg)) return;
    for (const p of cfg.properties.filter(ts.isPropertyAssignment)) {
      if (nameOf(p) === 'variants' && ts.isObjectLiteralExpression(p.initializer)) {
        for (const axis of p.initializer.properties.filter(ts.isPropertyAssignment)) {
          if (!ts.isObjectLiteralExpression(axis.initializer)) continue;
          for (const v of axis.initializer.properties.filter(ts.isPropertyAssignment)) {
            if (nameOf(axis) === 'size') add(`${key}:size`, nameOf(v), classesIn(v.initializer));
            else groupSizes(`${key}:${nameOf(axis)}=${nameOf(v)}`, v.initializer);
          }
        }
      }
      if (nameOf(p) !== 'compoundVariants' || !ts.isArrayLiteralExpression(p.initializer)) continue;
      for (const el of p.initializer.elements.filter(ts.isObjectLiteralExpression)) {
        const props = el.properties.filter(ts.isPropertyAssignment);
        const size = props.find((q) => nameOf(q) === 'size');
        const classes = props.find((q) => ['className', 'class'].includes(nameOf(q)));
        if (!size || !classes) continue;
        const others = props
          .filter((q) => q !== size && q !== classes)
          .map((q) => q.getText(sf))
          .toSorted()
          .join();
        for (const s of classesIn(size.initializer))
          add(`${key}:compound ${others}`, s.cls, classesIn(classes.initializer));
      }
    }
  };
  const walk = (n: ts.Node) => {
    if (ts.isCallExpression(n) && callName(n) === 'cva') readCva(n);
    else ts.forEachChild(n, walk);
  };
  walk(sf);
  return ladders;
}

// ── space rules for one component ──────────────────────────────────────────────────────────────

export function checkComponent(id: string, sources: Source[], cfg: SpatialConfig): RuleHit[] {
  const hits: RuleHit[] = [];
  const seen = new Set<string>();
  /** Lines whose surface itself is reported: its padding is not reported again as a part. */
  const misstated = new Set<string>();
  const hit = (h: RuleHit) => {
    const k = `${h.rule}|${h.where}|${h.actual ?? ''}|${h.message}`;
    if (!seen.has(k)) {
      seen.add(k);
      hits.push(h);
    }
  };

  const impl = sources.filter((s) => !s.fixture && !s.rel.includes('.test.'));
  const occs: Occ[] = [];
  const cvaGroups = new Map<string, Occ[]>();
  for (const src of impl) {
    const res = extractClasses(src);
    occs.push(...res.occs);
    for (const [k, v] of res.cvaGroups) cvaGroups.set(`${src.rel}#${k}`, v);
  }

  // Group into units (cva base U variant, cn(), jsx className, or standalone literal in .variants.ts).
  const units = new Map<string, Occ[]>();
  const unitCvaKey = new Map<string, string>();
  for (const o of occs) {
    for (const u of o.units) {
      const key = `${o.where.split(':')[0] ?? ''}#${u}`;
      const list = units.get(key) ?? [];
      list.push(o);
      units.set(key, list);
      if (o.cvaGroup) unitCvaKey.set(key, `${o.where.split(':')[0] ?? ''}#${o.cvaGroup}`);
    }
  }

  const opticalAllowed = cfg.opticalBleedAllow[id] ?? [];
  const sl3Entry = cfg.designAllow['space.polar-ladder']?.[id];
  const sl3Tokens =
    sl3Entry !== undefined && typeof sl3Entry !== 'string' ? (sl3Entry.tokens ?? []) : [];

  for (const [unitKey, list] of units) {
    const isOverlayPositioned = list.some(
      (o) => o.variants.length === 0 && (o.util === 'absolute' || o.util === 'fixed'),
    );
    const hasTopBorder = list.some(
      (o) => o.variants.length === 0 && (o.util === 'border-t' || o.util.startsWith('border-t-')),
    );

    for (const o of list) {
      // space.sibling-margin · sibling-margin: positive flow margins or space-x/y utilities
      const marginMatch = o.util.match(POSITIVE_MARGIN_RE);
      const spaceMatch = o.util.match(SPACE_BETWEEN_RE);
      const positiveStep = marginMatch
        ? Number(marginMatch[2])
        : spaceMatch
          ? Number(spaceMatch[1])
          : 0;
      if (positiveStep > 0) {
        const isPseudo = o.variants.some((v) => PSEUDO_VARIANT_RE.test(v));
        const isOptical = opticalAllowed.includes(o.cls) || opticalAllowed.includes(o.util);
        const isDividerBand =
          marginMatch?.[1] === 't' &&
          hasTopBorder &&
          list.some(
            (u) =>
              u.variants.length === 0 &&
              (u.util === `pt-${marginMatch[2]}` || u.util === `py-${marginMatch[2]}`),
          );
        if (!isPseudo && !isOverlayPositioned && !isOptical && !isDividerBand) {
          hit({
            rule: 'space.sibling-margin',
            where: o.where,
            actual: o.cls,
            message: `"${o.cls}" uses a positive sibling spacing margin instead of parent gap.`,
            fix: 'Move sibling spacing to parent flex/grid gap-* (m-0 resets, *-auto alignment, and negative optical bleeds are allowed).',
          });
        }
      }

      // space.legacy-space · legacy-space: doubled-prefix or inset-alias spacing tokens
      if (LEGACY_SPACE_RE.test(o.util)) {
        hit({
          rule: 'space.legacy-space',
          where: o.where,
          actual: o.cls,
          message: `"${o.cls}" uses a legacy spacing alias.`,
          fix: 'Use short semantic tokens (gap-xs..gap-5xl, p-card-sm, p-card, p-panel, py-section, px-page) or canonical px steps.',
        });
      }

      // space.polar-ladder · polar-space-ladder: off-Polar intermediate steps (OFF_POLAR_STEPS_PX) on gap/p/px/py
      if (
        OFF_POLAR_SPACING_RE.test(o.util) &&
        !sl3Tokens.includes(o.cls) &&
        !sl3Tokens.includes(o.util)
      ) {
        hit({
          rule: 'space.polar-ladder',
          where: o.where,
          actual: o.cls,
          message: `"${o.cls}" uses an off-Polar intermediate spacing step (${OFF_POLAR_STEPS_PX.join(', ')}).`,
          fix: `Snap to the Polar canonical ladder: ${SPACE_CANONICAL_PX.join(', ')}.`,
        });
      }
    }

    // space.proximity · proximity-containment: inside a cva container unit, gap-N must not exceed p-M (M > 0)
    if (unitKey.includes('#cva')) {
      const rest = list.filter((o) => o.variants.length === 0);
      let maxGap: { px: number; o: Occ } | null = null;
      let minPad: { px: number; o: Occ } | null = null;
      const negBleeds = new Set<number>();
      const surfaceInset = surfaceInsetPx(rest.map((o) => o.util));
      for (const o of rest) {
        const bleed = o.util.match(/^-m-(\d+)$/);
        if (bleed) negBleeds.add(Number(bleed[1]));
        const g = gapPx(o.util, surfaceInset);
        if (g !== null && (maxGap === null || g > maxGap.px)) maxGap = { px: g, o };
        const p = uniformPadPx(o.util, surfaceInset);
        if (p !== null && p > 0 && (minPad === null || p < minPad.px)) minPad = { px: p, o };
      }
      if (
        maxGap !== null &&
        minPad !== null &&
        maxGap.px > minPad.px &&
        !negBleeds.has(minPad.px)
      ) {
        hit({
          rule: 'space.proximity',
          where: maxGap.o.where,
          actual: `${maxGap.o.cls} with ${minPad.o.cls}`,
          expected: `gap <= ${minPad.px}px`,
          message: `Container gap (${maxGap.o.cls}, ${maxGap.px}px) exceeds its padding (${minPad.o.cls}, ${minPad.px}px), inverting Gestalt proximity.`,
          fix: 'Keep inner gap <= container padding (Law of Proximity / Containment).',
        });
      }
    }

    // space.surface-inset: the padding beside surface-inset-<px> has the size of that inset in every density.
    const rested = list.filter((o) => o.variants.length === 0);
    const mismatch = surfacePadMismatch(rested.map((o) => o.util));
    const stated = rested.findLast((o) => o.util.startsWith('surface-inset-'));
    if (mismatch !== undefined && stated !== undefined) {
      misstated.add(stated.where);
      hit({
        rule: 'space.surface-inset',
        where: stated.where,
        actual: `${stated.cls} with ${mismatch.pad}`,
        expected: mismatch.at.map((m) => `${m.insetPx}px in ${m.density}`).join(', '),
        message: `"${stated.cls}" states another inset than its padding "${mismatch.pad}": ${mismatch.at.map((m) => `${m.padPx}px in ${m.density}`).join(', ')}.`,
        fix: 'Pad the surface with p-surface, or with an inset role that has the same size in every density (p-card for 24, p-card-sm or p-popover for 16).',
      });
    }

    // space.hairline-rule · hairline-rule (advisory): bare border-t without top/vertical/all padding
    if (id !== 'separator') {
      const bareBorderT = list.find(
        (o) => o.util === 'border-t' && o.variants.length === 0 && !o.isFlushVariant,
      );
      if (bareBorderT) {
        const isHairlinePrimitive = list.some(
          (o) => o.util === 'h-px' || o.util === 'h-0' || o.util === 'h-[1px]',
        );
        const cvaKey = unitCvaKey.get(unitKey);
        const groupOccs = cvaKey ? (cvaGroups.get(cvaKey) ?? list) : list;
        const hasPad =
          list.some((o) => hasTopPadding(o.util)) || groupOccs.some((o) => hasTopPadding(o.util));
        if (!isHairlinePrimitive && !hasPad) {
          hit({
            rule: 'space.hairline-rule',
            where: bareBorderT.where,
            actual: bareBorderT.cls,
            message:
              '"border-t" hairline divider has no pt-*, py-*, or p-* padding on the element.',
            fix: 'Pair border-t with pt-*, py-*, or p-* padding so content breathes below the hairline.',
            advisory: true,
          });
        }
      }
    }
  }

  // space.surface-inset, for the parts: a band of a surface that states its inset pads itself with px-surface, not with
  // the raw step of the same size, which would stay behind in compact density.
  const insets = new Set(
    occs.flatMap((o) => {
      const inset = o.variants.length === 0 ? surfaceInsetPx([o.util]) : undefined;
      return inset === undefined ? [] : [String(inset)];
    }),
  );
  for (const o of occs) {
    const raw = /^(p[xytrblse]?)-(\d+)$/.exec(o.util);
    if (raw?.[1] === undefined || raw[2] === undefined || !insets.has(raw[2])) continue;
    if (misstated.has(o.where)) continue;
    hit({
      rule: 'space.surface-inset',
      where: o.where,
      actual: o.cls,
      expected: `${raw[1]}-surface`,
      message: `"${o.cls}" is the raw size of an inset this component states (surface-inset-${raw[2]}); the inset follows density and this step does not.`,
      fix: 'Use p-surface, px-surface or py-surface in the parts of the surface, or the role that names this space.',
    });
  }

  // space.size-ladder: sizes that differ by default differ in every density, in the same order, and equal ones never
  // swap. Two roles of the table
  // side by side are as the table decides.
  const ladders: Map<string, LadderStep>[] = [];
  for (const src of impl) ladders.push(...sizeLadders(src).values());
  for (const steps of ladders) {
    const sizes = SIZE_ORDER.flatMap((size) => {
      const step = steps.get(size);
      return step === undefined ? [] : [{ size, step }];
    });
    for (const [i, { size, step }] of sizes.entries()) {
      const before = sizes[i - 1];
      if (before === undefined) continue;
      const a = before.step;
      if (isRole(a.util) && isRole(step.util)) continue;
      const apart = a.px.default < step.px.default;
      if (!apart && a.px.default > step.px.default) continue;
      const bad = SPACE_DENSITIES.filter((d) =>
        apart ? a.px[d] >= step.px[d] : a.px[d] > step.px[d],
      );
      if (bad.length === 0) continue;
      hit({
        rule: 'space.size-ladder',
        where: step.where,
        actual: `${before.size} ${a.util}, ${size} ${step.util}`,
        message: `Sizes ${before.size} and ${size} (${a.px.default}px and ${step.px.default}px) become ${bad.map((d) => `${a.px[d]}px and ${step.px[d]}px in ${d}`).join(', ')} density.`,
        fix: 'Use the density step of that size (px-12 becomes px-step-12), which narrows with the role beside it, or p-surface beside surface-inset-<px>.',
      });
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
    if (!h.advisory && blocking(h.rule)) c.fail(f);
    else c.warn(f);
  }
}

/** G2 entry: space rules for one component. */
export function spatialLanguage(
  c: Collector,
  id: string,
  cfg: SpatialConfig = loadSpatialConfig(),
): void {
  emit(c, checkComponent(id, componentSources(id), cfg), (r) => isBlocking(cfg, r, id));
}
