// The sizes the grammar names, each with its Caustic default, and what the app's theme makes of them.
import {
  SPACE_ROLES,
  SPACE_ROLE_SCALE,
  SURFACE_INSET_SCALE,
  SURFACE_RATIOS,
  THEME_TOKENS,
  THEME_TOKEN_COMPACT,
  THEME_TOKEN_DEFAULT,
  surfaceRatioSpace,
  type SpaceDensityValues,
  type SurfaceRatioRole,
} from '@caustic-ui/catalog';
import { DENSITY_NAMES, type AppTheme, type AppValue, type Density } from './index.ts';

/** A size per density: a space role, one axis of a two-axis role, or a surface inset and its shares. */
export type DensitySize = {
  /** The name a class uses: `card`, `px-cell`, `surface-inset-24`, `surface-inset-24 header-body`. */
  name: string;
  /** The CSS variable without `--cs-`. */
  variable: string;
  px: Record<Density, number>;
};

const pick = (v: SpaceDensityValues): Record<Density, number> => ({
  compact: v.compact,
  default: v.default,
  spacious: v.spacious,
});

export const SPACE_SIZES: readonly DensitySize[] = SPACE_ROLES.flatMap((role): DensitySize[] => {
  const r = SPACE_ROLE_SCALE[role];
  return r.y === undefined
    ? [{ name: role, variable: `space-${role}`, px: pick(r) }]
    : [
        { name: `px-${role}`, variable: `space-${role}-x`, px: pick(r) },
        { name: `py-${role}`, variable: `space-${role}-y`, px: pick(r.y) },
      ];
});

const RATIO_ROLES = Object.keys(SURFACE_RATIOS).filter((r): r is SurfaceRatioRole =>
  Object.hasOwn(SURFACE_RATIOS, r),
);

const share = (role: SurfaceRatioRole, px: SpaceDensityValues): Record<Density, number> => ({
  compact: surfaceRatioSpace(role, px.compact),
  default: surfaceRatioSpace(role, px.default),
  spacious: surfaceRatioSpace(role, px.spacious),
});

export const SURFACE_SIZES: readonly DensitySize[] = Object.entries(SURFACE_INSET_SCALE).flatMap(
  ([step, px]): DensitySize[] => {
    const name = `surface-inset-${step}`;
    const shares = RATIO_ROLES.map((role): DensitySize => ({
      name: `${name} ${role}`,
      variable: `${name}-${role}`,
      px: share(role, px),
    }));
    return [{ name, variable: name, px: pick(px) }].concat(shares);
  },
);

/** What the app makes of a size in each density; undefined where it keeps the default. */
export const appSizes = (theme: AppTheme, s: DensitySize): Record<Density, string | undefined> => {
  const at = (density: Density): string | undefined =>
    theme.changed(s.variable, `${s.px[density]}px`, { density });
  return { compact: at('compact'), default: at('default'), spacious: at('spacious') };
};

/** Every size of the space roles and surface insets the app changes. */
export function changedSpace(theme: AppTheme): AppValue[] {
  return [...SPACE_SIZES, ...SURFACE_SIZES].flatMap((s) => {
    const now = appSizes(theme, s);
    return DENSITY_NAMES.flatMap((density): AppValue[] => {
      const app = now[density];
      return app === undefined
        ? []
        : [{ name: s.name, density, app, default: `${s.px[density]}px` }];
    });
  });
}

/** Every other token the grammar names (steps, heights, radii, type, widths) that the app changes. */
export function changedTokens(theme: AppTheme): AppValue[] {
  const out: AppValue[] = [];
  for (const name of THEME_TOKENS) {
    const base = THEME_TOKEN_DEFAULT[name];
    const app = theme.changed(name, base);
    if (app !== undefined) out.push({ name, app, default: base });
    const compactBase = THEME_TOKEN_COMPACT[name];
    if (compactBase === undefined) continue;
    const compact = theme.changed(name, compactBase, { density: 'compact' });
    if (compact !== undefined)
      out.push({ name, density: 'compact', app: compact, default: compactBase });
  }
  return out;
}
