// Space roles in gap and padding utilities: space-role-misuse (a role of the wrong kind) and space-raw-step (a raw
// ladder step where a role would name the relationship). Role kinds and sizes come from the generated SPACE_ROLE_SCALE.
import {
  FLOATING_SPACE_ROLES,
  OFF_POLAR_SIDE_SPACING_RE,
  OFF_POLAR_SPACING_RE,
  SPACE_ROLE_SCALE,
  SPACE_ROLES,
  type SpaceRole,
} from '@caustic-ui/catalog';

type RoleScale = (typeof SPACE_ROLE_SCALE)[SpaceRole];

/** `gap` spaces siblings, `inset` pads a box on both sides of an axis, `side` pads one side (beside a rule it may
 *  carry the space between two groups, as in `border-t pt-<gap role>`). */
type SpaceFamily = 'gap' | 'inset' | 'side';

const ROLE_SCALE: ReadonlyMap<string, RoleScale> = new Map(
  SPACE_ROLES.map((role) => [role, SPACE_ROLE_SCALE[role]]),
);

const SPACE_UTILITY_RE = /^(gap(?:-[xy])?|p[xy]?|p[trblse])-(.+)$/;

const familyOf = (prefix: string): SpaceFamily =>
  prefix.startsWith('gap') ? 'gap' : /^p[xy]?$/.test(prefix) ? 'inset' : 'side';

// Only the two single-purpose kinds exclude a family. Any other kind (a role valid for both, such as a divider) fits
// every family, so a new kind never produces a false warning.
const fitsGap = (scale: RoleScale): boolean => scale.kind !== 'inset';
const fitsInset = (scale: RoleScale): boolean => scale.kind !== 'gap';
const fits = (scale: RoleScale, family: SpaceFamily): boolean =>
  family === 'gap' ? fitsGap(scale) : family === 'inset' ? fitsInset(scale) : true;

/** A role used in the wrong kind of utility: an inset role in `gap-*`, or a gap role in `p-*`, `px-*`, `py-*`. */
export function spaceRoleMisuse(
  utility: string,
): { role: string; prefix: string; family: 'gap' | 'inset' } | undefined {
  const m = SPACE_UTILITY_RE.exec(utility);
  const prefix = m?.[1];
  const role = m?.[2];
  if (prefix === undefined || role === undefined) return undefined;
  const scale = ROLE_SCALE.get(role);
  const family = familyOf(prefix);
  if (!scale || family === 'side' || fits(scale, family)) return undefined;
  return { role, prefix, family };
}

/**
 * Whether `<prefix>-<role>` is `px` by default. A two-axis role (cell, bar, bubble) has its own size on each axis: `px-*`,
 * `ps-*` and `pe-*` take the inline one, `py-*`, `pt-*` and `pb-*` the block one. `p-*` sets both, so it never equals a single
 * `p-<n>` step, and `pl-*` and `pr-*` do not exist for it.
 */
const defaultSizeIs = (scale: RoleScale, prefix: string, px: number): boolean => {
  if (scale.y === undefined) return scale.default === px;
  if (/^p[xse]$/.test(prefix)) return scale.default === px;
  return /^p[ytb]$/.test(prefix) && scale.y.default === px;
};

const RAW_STEP_RE = /^(gap(?:-[xy])?|p[xytrblse]?)-(\d+(?:\.\d+)?|px)$/;
/** Steps at or below this size are hairline gaps and optical nudges, not relationships between groups. */
const HAIRLINE_STEP_MAX = 2;

/**
 * A raw ladder step on a gap or padding (`gap-<n>`, `p-<n>`), with the roles of the fitting kind whose default size is
 * the same. Zero, hairline steps and the off-ladder steps that layout-polar-ladder reports are left out, and so are the
 * roles that place a floating box: their distance is an offset, not a gap or a padding.
 */
export function spaceRawStep(
  utility: string,
): { px: number; family: SpaceFamily; roles: string[] } | undefined {
  const m = RAW_STEP_RE.exec(utility);
  const prefix = m?.[1];
  const step = m?.[2];
  if (prefix === undefined || step === undefined) return undefined;
  const px = step === 'px' ? 1 : Number(step);
  if (px <= HAIRLINE_STEP_MAX) return undefined;
  if (OFF_POLAR_SPACING_RE.test(utility) || OFF_POLAR_SIDE_SPACING_RE.test(utility))
    return undefined;
  const family = familyOf(prefix);
  const roles = [...ROLE_SCALE]
    .filter(
      ([role, scale]) =>
        !FLOATING_SPACE_ROLES.includes(role) &&
        fits(scale, family) &&
        defaultSizeIs(scale, prefix, px),
    )
    .map(([role]) => role);
  return { px, family, roles };
}
