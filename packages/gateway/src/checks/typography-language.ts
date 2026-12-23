// Typography language rules (FOUNDATION.md, typography language).
//   type.no-semibold-arbitrary  no font-semibold/bold/extrabold/black and no arbitrary numeric text-[Npx] / leading-[N]
//   type.emphasis-heading       font-emphasis (words inside body text) never sits on a heading role; a component that needs
//                                it records why in designAllow
//   type.heading-balance             advisory warning when text-title* / text-display* omits text-balance / truncate / whitespace-nowrap
//   type.semantic-measure            no raw max-w-[Nch]; use max-w-measure-narrow|body|prose
//   type.kicker-tracking             uppercase must pair with tracking-kicker or cs-caption
//   type.stat-tabular-nums           text-stat must pair with tabular-nums
//   type.placeholder-token           placeholder:text-* color must be text-placeholder or text-disabled
// type rules run inside G2 per component. Severity comes from src/typography-language.json:
// type rules except type.heading-balance block for ids in migrated (unless listed in designAllow); type.heading-balance is always advisory (warning).
// The rule functions are pure (id, sources, cfg) => RuleHit[] so selftest.ts can feed them synthetic snippets.
import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Collector } from '../report.ts';
import { componentSources, type Source } from './color-language.ts';
import { resolveMigrated } from './spatial-language.ts';
import {
  EMPHASIS_WEIGHT_UTIL,
  HEADING_BALANCE_UTILS,
  HEADING_ROLE_RE,
  KICKER_TRACKING_UTILS,
  RAW_MEASURE_RE,
  STAT_TABULAR_UTILS,
  isBannedWeightClass,
  isPlaceholderNonTokenClass,
} from '@caustic-ui/catalog';

export type RuleId =
  | 'type.no-semibold-arbitrary'
  | 'type.emphasis-heading'
  | 'type.heading-balance'
  | 'type.semantic-measure'
  | 'type.kicker-tracking'
  | 'type.stat-tabular-nums'
  | 'type.placeholder-token';
export const RULES: Record<RuleId, string> = {
  'type.no-semibold-arbitrary': 'type.no-semibold-arbitrary',
  'type.emphasis-heading': 'type.emphasis-heading',
  'type.heading-balance': 'type.heading-balance',
  'type.semantic-measure': 'type.semantic-measure',
  'type.kicker-tracking': 'type.kicker-tracking',
  'type.stat-tabular-nums': 'type.stat-tabular-nums',
  'type.placeholder-token': 'type.placeholder-token',
};

export interface TypographyConfig {
  migrated: string[];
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
  advisory?: boolean;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function parseDesignAllow(raw: unknown): Partial<Record<RuleId, Record<string, string>>> {
  const out: Partial<Record<RuleId, Record<string, string>>> = {};
  if (!isRecord(raw)) return out;
  const ruleIds: readonly RuleId[] = [
    'type.no-semibold-arbitrary',
    'type.emphasis-heading',
    'type.heading-balance',
    'type.semantic-measure',
    'type.kicker-tracking',
    'type.stat-tabular-nums',
    'type.placeholder-token',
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

const configPath = join(dirname(fileURLToPath(import.meta.url)), '../typography-language.json');
let configCache: TypographyConfig | undefined;

export function loadTypographyConfig(path: string = configPath): TypographyConfig {
  if (path === configPath && configCache) return configCache;
  const raw: unknown = JSON.parse(readFileSync(path, 'utf8'));
  const top = isRecord(raw) ? raw : {};
  const cfg: TypographyConfig = {
    migrated: resolveMigrated(top.migrated, path),
    designAllow: parseDesignAllow(top.designAllow),
  };
  if (path === configPath) configCache = cfg;
  return cfg;
}

const listed = (list: string[], id: string) => list.includes('*') || list.includes(id);

export function isBlocking(cfg: TypographyConfig, rule: RuleId, id: string): boolean {
  if (rule === 'type.heading-balance') return false;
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

function extractClasses(src: Source): Occ[] {
  const sf = ts.createSourceFile(
    src.rel,
    src.text,
    ts.ScriptTarget.Latest,
    true,
    src.rel.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const occs: Occ[] = [];
  const done = new Set<ts.Node>();
  let unitSeq = 0;
  const lineOf = (n: ts.Node) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const keyText = (n: ts.PropertyName) => n.getText(sf).replace(/^['"`]|['"`]$/g, '');

  const collect = (n: ts.Node, units: string[], inCn = false) => {
    const visit = (m: ts.Node) => {
      if (m !== n && ts.isCallExpression(m) && callName(m) !== 'cn') return;
      if (isStr(m) && !done.has(m)) {
        done.add(m);
        if (skipStr(m, inCn)) return;
        for (const cls of m.text.split(/\s+/).filter(Boolean)) {
          const { variants, util } = splitClass(cls);
          occs.push({
            cls,
            util,
            variants,
            where: `${src.rel}:${lineOf(m)}`,
            units,
          });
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
      const valueUnits: { key: string; node: ts.Node }[] = [];
      if (cfg && ts.isObjectLiteralExpression(cfg)) {
        for (const p of cfg.properties) {
          if (!ts.isPropertyAssignment(p)) continue;
          const key = keyText(p.name);
          if (key === 'variants' && ts.isObjectLiteralExpression(p.initializer)) {
            for (const ax of p.initializer.properties) {
              if (ts.isPropertyAssignment(ax) && ts.isObjectLiteralExpression(ax.initializer)) {
                for (const v of ax.initializer.properties) {
                  if (ts.isPropertyAssignment(v)) {
                    valueUnits.push({
                      key: `${cvaGroup}:${keyText(ax.name)}=${keyText(v.name)}`,
                      node: v.initializer,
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
                  valueUnits.push({ key: `${cvaGroup}:compound${i}`, node: q.initializer });
                }
              }
            });
          }
        }
      }
      if (n.arguments[0]) {
        collect(n.arguments[0], [`${cvaGroup}:base`, ...valueUnits.map((v) => v.key)]);
      }
      for (const v of valueUnits) collect(v.node, [v.key]);
      if (cfg) {
        cfg.forEachChild(function mark(m) {
          if (isStr(m)) done.add(m);
          m.forEachChild(mark);
        });
      }
      return;
    }
    if (fn === 'cn' && ts.isCallExpression(n)) {
      collect(n, [`cn${unitSeq++}`], true);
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
  return occs;
}

// ── Vocabulary ─────────────────────────────────────────────────────────────────────────────

const ARB_TYPE_RE = /^(?:text|leading)-\[\d+(?:\.\d+)?(?:px|rem|em)?\]$/;

// ── type rules for one component ──────────────────────────────────────────────────────────────

export function checkComponent(_id: string, sources: Source[], _cfg: TypographyConfig): RuleHit[] {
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
  const occs = impl.flatMap(extractClasses);

  const units = new Map<string, Occ[]>();
  for (const o of occs) {
    for (const u of o.units) {
      const key = `${o.where.split(':')[0] ?? ''}#${u}`;
      const list = units.get(key) ?? [];
      list.push(o);
      units.set(key, list);
    }
  }

  for (const o of occs) {
    // type.no-semibold-arbitrary · no-semibold-arbitrary-type
    if (isBannedWeightClass(o.util)) {
      hit({
        rule: 'type.no-semibold-arbitrary',
        where: o.where,
        actual: o.cls,
        message: `"${o.util}" is disallowed in Caustic Polar typography.`,
        fix: 'Use font-medium (500) for emphasis or font-normal (400) for calm editorial headings.',
      });
    } else if (ARB_TYPE_RE.test(o.util)) {
      hit({
        rule: 'type.no-semibold-arbitrary',
        where: o.where,
        actual: o.cls,
        message: `"${o.cls}" hard-codes an arbitrary font size or line height.`,
        fix: 'Use a semantic type role token (text-caption..text-display-lg) or CSS variable reference.',
      });
    }

    // type.semantic-measure · semantic-measure
    if (RAW_MEASURE_RE.test(o.util)) {
      hit({
        rule: 'type.semantic-measure',
        where: o.where,
        actual: o.cls,
        message: `"${o.cls}" uses a raw ch-width measure.`,
        fix: 'Use a semantic reading measure token: max-w-measure-narrow, max-w-measure-body, or max-w-measure-prose.',
      });
    }

    // type.placeholder-token · placeholder-token
    if (isPlaceholderNonTokenClass(o.cls)) {
      hit({
        rule: 'type.placeholder-token',
        where: o.where,
        actual: o.cls,
        expected: 'placeholder:text-text-placeholder',
        message: `"${o.cls}" uses a non-placeholder colour token for placeholder text.`,
        fix: 'Use placeholder:text-text-placeholder (or placeholder:text-text-disabled when disabled).',
      });
    }
  }

  for (const list of units.values()) {
    // type.heading-balance · heading-balance (advisory)
    const heading = list.find((o) => HEADING_ROLE_RE.test(o.util));
    if (heading) {
      // type.emphasis-heading · the emphasis weight on a heading role
      const strong = list.find((o) => o.util === EMPHASIS_WEIGHT_UTIL);
      if (strong) {
        hit({
          rule: 'type.emphasis-heading',
          where: strong.where,
          actual: strong.cls,
          message: `"${strong.cls}" sits on the heading "${heading.cls}"; the emphasis weight is for words inside body text.`,
          fix: 'Use font-normal (400) or font-medium (500), or record the reason under designAllow in typography-language.json.',
        });
      }
      const balanced = list.some((o) => HEADING_BALANCE_UTILS.has(o.util));
      if (!balanced) {
        hit({
          rule: 'type.heading-balance',
          where: heading.where,
          actual: heading.cls,
          message: `"${heading.cls}" heading omits text-balance, truncate, or whitespace-nowrap.`,
          fix: 'Add text-balance (or truncate / whitespace-nowrap for single-line headings).',
          advisory: true,
        });
      }
    }

    // type.kicker-tracking · kicker-tracking
    const upper = list.find((o) => o.util === 'uppercase');
    if (upper) {
      const hasKicker = list.some((o) => KICKER_TRACKING_UTILS.has(o.util));
      if (!hasKicker) {
        hit({
          rule: 'type.kicker-tracking',
          where: upper.where,
          actual: upper.cls,
          expected: 'uppercase tracking-kicker',
          message: '"uppercase" is used without tracking-kicker or cs-caption.',
          fix: 'Pair uppercase with tracking-kicker (or use cs-caption) so Latin kickers open up and Korean resets to 0em.',
        });
      }
    }

    // type.stat-tabular-nums · stat-tabular-nums
    const stat = list.find((o) => o.util === 'text-stat');
    if (stat) {
      const hasTabular = list.some((o) => STAT_TABULAR_UTILS.has(o.util));
      if (!hasTabular) {
        hit({
          rule: 'type.stat-tabular-nums',
          where: stat.where,
          actual: stat.cls,
          expected: 'text-stat tabular-nums',
          message: '"text-stat" is used without tabular-nums.',
          fix: 'Pair text-stat with tabular-nums so figures stay aligned without layout jitter.',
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
    if (!h.advisory && blocking(h.rule)) c.fail(f);
    else c.warn(f);
  }
}

/** G2 entry: type rules for one component. */
export function typographyLanguage(
  c: Collector,
  id: string,
  cfg: TypographyConfig = loadTypographyConfig(),
): void {
  emit(c, checkComponent(id, componentSources(id), cfg), (r) => isBlocking(cfg, r, id));
}
