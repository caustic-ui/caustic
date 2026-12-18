// Generated from @caustic-ui/ir — do not edit by hand.
// G-2: the grammar names theme tokens and space roles, never pixel values. A theme can change every value behind a
// name, so a number written into the grammar would be wrong for every theme but the default one. Numbers stay only
// where a theme must not change them (an invariant object with a `reason`) or where they are a ratio, an em offset, a
// tier order or a font weight. `pnpm catalog:check` fails on anything else.
import { z } from 'zod';
import {
  SPACE_ROLE_SCALE,
  SPACE_ROLES,
  THEME_TOKENS,
  type SpaceRole,
  type ThemeToken,
} from '../foundation/token-scales.generated.ts';

/** A theme value: the CSS variable name without `--cs-` (`field-md`, `text-body`, `radius-md`). */
export const ThemeTokenRef: z.ZodType<ThemeToken> = z.enum(THEME_TOKENS);

/** A space role, or `none` for no space at all. */
export type SpaceRoleOrNone = SpaceRole | 'none';
const SpaceRoleOrNoneRef = z.enum(['none', ...SPACE_ROLES]);
const roleOfKind = (kind: 'gap' | 'inset'): z.ZodType<SpaceRoleOrNone> =>
  SpaceRoleOrNoneRef.refine((r) => r === 'none' || SPACE_ROLE_SCALE[r].kind === kind, {
    message: `expected a ${kind} space role or none`,
  });
/** Any space role or none. */
export const SpaceRoleRef: z.ZodType<SpaceRoleOrNone> = SpaceRoleOrNoneRef;
/** A role for gap-* (between siblings). */
export const GapRoleRef: z.ZodType<SpaceRoleOrNone> = roleOfKind('gap');
/** A role for p-*, px-*, py-* (inside a container). */
export const InsetRoleRef: z.ZodType<SpaceRoleOrNone> = roleOfKind('inset');

/** A value no theme may change: an accessibility floor, a fixed breakpoint, a count. */
export interface InvariantGrammar {
  value: number;
  unit: 'px' | 'count' | 'ratio' | 'levels';
  reason: string;
}
export const Invariant: z.ZodType<InvariantGrammar> = z.object({
  value: z.number(),
  unit: z.enum(['px', 'count', 'ratio', 'levels']),
  reason: z.string().min(1),
});

/** How a clause shows in each colour mode. Optional; no clause carries one yet. */
export interface ClauseExpressionGrammar {
  light: string;
  dark: string;
}
export const ClauseExpression: z.ZodType<ClauseExpressionGrammar> = z.object({
  light: z.string().min(1),
  dark: z.string().min(1),
});

/** Keys whose number is a relation or an order, not a size a theme picks. */
const NUMBER_KEY = /(?:Ratio|Em)$|^(?:squircleMultiplier|fallbackScale|tier|weight)$/;
/** A pixel size written as text. */
const PX_TEXT = /\b\d+(?:\.\d+)?px\b/g;
/** A raw spacing step (gap-24, p-16, -mx-4): its name is its value, so no theme can change it. Zero (m-0) is allowed. */
const RAW_SPACING =
  /(?<![\w-])-?(gap(?:-[xy])?|p[xytrblse]?|m[xytrblse]?|space-[xy])-(\d+)(?![\w.[])/g;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Roles of the same kind whose default step equals `px`, to suggest a name in the error. */
function rolesAt(prefix: string, px: number): string {
  const kind = prefix.startsWith('p') ? 'inset' : 'gap';
  const names = SPACE_ROLES.filter(
    (r) => SPACE_ROLE_SCALE[r].kind === kind && SPACE_ROLE_SCALE[r].default === px,
  );
  return names.length > 0 ? `a space role (${names.slice(0, 4).join(', ')})` : 'a space role';
}

/** Every number or pixel string in the grammar that no theme could change, with its path. */
export function grammarNumberProblems(grammar: unknown): string[] {
  const problems: string[] = [];
  const walk = (value: unknown, path: string, key: string, inWeights: boolean): void => {
    if (typeof value === 'number') {
      if (!NUMBER_KEY.test(key) && !inWeights)
        problems.push(`${path}: ${value} -> use a theme token, a space role or an invariant`);
      return;
    }
    if (typeof value === 'string') {
      for (const m of value.matchAll(PX_TEXT))
        problems.push(`${path}: "${m[0]}" -> use a theme token or a space role`);
      for (const m of value.matchAll(RAW_SPACING))
        if (m[2] !== '0')
          problems.push(`${path}: "${m[0]}" -> use ${rolesAt(m[1] ?? '', Number(m[2]))}`);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item, i) => walk(item, `${path}[${i}]`, key, inWeights));
      return;
    }
    if (!isRecord(value)) return;
    // An invariant ({ value, unit, reason }): its number and its reason are the point.
    if (typeof value.reason === 'string') return;
    for (const [k, v] of Object.entries(value))
      walk(v, path === '' ? k : `${path}.${k}`, k, inWeights || k === 'weights');
  };
  walk(grammar, '', '', false);
  return problems;
}
