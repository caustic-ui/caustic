// `caustic tokens --values`: semantic color, elevation (shadow), and motion token values and their use.
import {
  CANONICAL_ELEVATION_KEYS,
  loadTokenScales,
  THEME_TOKEN_DEFAULT,
  type Catalog,
  type SemanticElevation,
  type SemanticMotion,
  type SemanticToken,
} from '@caustic-ui/catalog';
import {
  bothValues,
  DENSITY_NAMES,
  loadAppTheme,
  type AppTheme,
  type AppValue,
} from './app-theme/index.ts';
import {
  appSizes,
  changedSpace,
  changedTokens,
  SPACE_SIZES,
  SURFACE_SIZES,
  type DensitySize,
} from './app-theme/scales.ts';
import { closest, str, UsageError, type Parsed } from './args.ts';
import { bundleFile } from './info.ts';
import { run } from './run.ts';

export function assertTheme(theme: string | undefined): 'light' | 'dark' | undefined {
  if (theme === undefined) return undefined;
  if (theme === 'light' || theme === 'dark') return theme;
  throw new UsageError(
    `--theme must be light or dark, got "${theme}"`,
    closest(theme, ['light', 'dark']),
  );
}

function pickTheme<T>(
  light: T,
  dark: T,
  theme: 'light' | 'dark' | undefined,
): { light?: T; dark?: T } {
  if (theme === 'light') return { light };
  if (theme === 'dark') return { dark };
  return { light, dark };
}

/** The tokens of one group id (`surface`, `text`, ...), or one token name; every token when no filter is given. */
export function semanticTokens(
  catalog: Catalog,
  filter: string | undefined,
): [string, SemanticToken][] {
  const semantic = catalog.semantic;
  if (!semantic)
    throw new UsageError('this catalog has no semantic token values; update @caustic-ui/catalog');
  const all = Object.entries(semantic.tokens);
  if (!filter || filter === 'color') return all;
  const byGroup = all.filter(([, t]) => t.group === filter);
  if (byGroup.length) return byGroup;
  const byName = all.filter(([name]) => name === filter);
  if (byName.length) return byName;
  const prefix = all.filter(([name]) => name.startsWith(filter));
  if (prefix.length) return prefix;
  throw new UsageError(
    `unknown semantic token or group "${filter}"`,
    closest(filter, [
      'color',
      ...Object.keys(semantic.groups),
      'shadow',
      'elevation',
      'motion',
      ...Object.keys(semantic.tokens),
    ]),
  );
}

const SCALE_GROUPS = new Set([
  'scales',
  'size',
  'spacing',
  'radius',
  'typography',
  'type',
  'tracking',
  'blur',
  'z',
  'opacity',
  'breakpoint',
  'stroke',
  'measure',
  'pageWidth',
]);

/** What the app's theme changes among the values one filter shows, for `appTheme` in the JSON output. */
function changedValues(
  catalog: Catalog,
  app: AppTheme,
  filter: string | undefined,
  theme: 'light' | 'dark' | undefined,
): AppValue[] {
  const semantic = catalog.semantic;
  if (!semantic) return [];
  const themes = (['light', 'dark'] as const).filter((t) => theme === undefined || t === theme);
  const scales = !filter || SCALE_GROUPS.has(filter);
  const elevation = !filter || filter === 'shadow' || filter === 'elevation';
  const motion = !filter || filter === 'motion';
  const colors = !filter || !(scales || elevation || motion) ? semanticTokens(catalog, filter) : [];
  const inTheme = (
    name: string,
    variable: string,
    base: string,
    at: 'light' | 'dark',
  ): AppValue[] => {
    const now = app.changed(variable, base, { theme: at });
    return now === undefined ? [] : [{ name, theme: at, app: now, default: base }];
  };
  return [
    ...colors.flatMap(([name, t]) =>
      themes.flatMap((at) => inTheme(name, `color-${name}`, t[at].css, at)),
    ),
    ...(elevation && semantic.elevation
      ? themes.flatMap((at) =>
          Object.entries(semantic.elevation?.[at] ?? {}).flatMap(([k, base]) =>
            inTheme(`shadow-${k}`, `elevation-${k}`, base, at),
          ),
        )
      : []),
    ...(motion && semantic.motion
      ? Object.entries(semantic.motion.duration).flatMap(([k, ms]): AppValue[] => {
          const now = app.changed(`duration-${k}`, `${ms}ms`);
          return now === undefined ? [] : [{ name: `duration-${k}`, app: now, default: `${ms}ms` }];
        })
      : []),
    ...(scales ? [...changedTokens(app), ...changedSpace(app)] : []),
  ];
}

/** `appTheme` for the JSON of a command: the files read and every changed value. Empty when the app changes nothing. */
function appThemeData(
  catalog: Catalog,
  cwd: string | undefined,
  filter: string | undefined,
  theme: 'light' | 'dark' | undefined,
): { appTheme?: { files: string[]; values: AppValue[] }; appThemeNote?: string } {
  if (cwd === undefined) return {};
  const { theme: app, note } = loadAppTheme(cwd);
  const values = app ? changedValues(catalog, app, filter, theme) : [];
  return {
    ...(app && values.length ? { appTheme: { files: app.files, values } } : {}),
    ...(note === undefined ? {} : { appThemeNote: note }),
  };
}

/** Defaults as the stylesheet writes them (`52rem`, `14px/20px`), by token name. */
const WRITTEN_DEFAULT: ReadonlyMap<string, string> = new Map(Object.entries(THEME_TOKEN_DEFAULT));

/** `md=14`, or `md (this app: 20px, default: 14px)` when the app's theme changes it. */
const step = (
  app: AppTheme | undefined,
  group: string,
  key: string,
  base: string,
  unit = 'px',
): string => {
  const now = app?.changed(`${group}-${key}`, `${base}${unit}`);
  return now === undefined ? `${key}=${base}` : `${key} ${bothValues(now, `${base}${unit}`)}`;
};
const steps = (
  app: AppTheme | undefined,
  group: string,
  values: Readonly<Record<string, string | number>>,
  unit = 'px',
): string =>
  Object.entries(values)
    .map(([k, v]) => step(app, group, k, String(v), unit))
    .join(', ');

/** Sizes that follow data-density, one line each: `card  16 / 24 / 24`. */
function densityLines(app: AppTheme | undefined, sizes: readonly DensitySize[]): string[] {
  const w = Math.max(0, ...sizes.map((s) => s.name.length));
  return sizes.map((s) => {
    const base = DENSITY_NAMES.map((d) => s.px[d]).join(' / ');
    const now = app ? appSizes(app, s) : undefined;
    const value =
      now && DENSITY_NAMES.some((d) => now[d] !== undefined)
        ? bothValues(
            DENSITY_NAMES.map((d) => (now[d] ?? String(s.px[d])).replace(/px$/, '')).join(' / '),
            base,
          )
        : base;
    return `    ${s.name.padEnd(w)}  ${value}`;
  });
}

function orderedElevationMap(map: Record<string, string>): Record<string, string> {
  const canonical = CANONICAL_ELEVATION_KEYS.filter((k) => k in map);
  const rest = Object.keys(map).filter((k) => !canonical.includes(k));
  return Object.fromEntries([...canonical, ...rest].map((k) => [k, map[k] ?? '']));
}

function readTokenScalesData(): ReturnType<typeof loadTokenScales> | undefined {
  const path = bundleFile('token-scales.json');
  if (!path) return undefined;
  try {
    return loadTokenScales(path);
  } catch {
    return undefined;
  }
}

/** Structured values payload shared by `caustic tokens --values --json` and MCP `tokens(values=true)`. */
export function semanticValuesData(
  catalog: Catalog,
  filter: string | undefined,
  rawTheme: string | undefined,
  /** The project whose theme is compared with the defaults; without it only the defaults are given. */
  cwd?: string,
): Record<string, unknown> {
  const theme = assertTheme(rawTheme);
  return {
    ...defaultValuesData(catalog, filter, theme),
    ...appThemeData(catalog, cwd, filter, theme),
  };
}

/** Space roles and surface insets per density, for the JSON beside the scales. */
const densityData = (sizes: readonly DensitySize[]): Record<string, DensitySize['px']> =>
  Object.fromEntries(sizes.map((s) => [s.name, s.px]));

function defaultValuesData(
  catalog: Catalog,
  filter: string | undefined,
  theme: 'light' | 'dark' | undefined,
): Record<string, unknown> {
  const semantic = catalog.semantic;
  if (!semantic)
    throw new UsageError('this catalog has no semantic token values; update @caustic-ui/catalog');
  if (filter && SCALE_GROUPS.has(filter)) {
    const scales = readTokenScalesData();
    if (!scales) {
      throw new UsageError(
        'token-scales.json is missing from @caustic-ui/catalog; run `pnpm ir` or update @caustic-ui/catalog',
      );
    }
    return {
      name: semantic.name,
      version: semantic.version,
      scales,
      spaceRolesPx: densityData(SPACE_SIZES),
      surfaceInsetsPx: densityData(SURFACE_SIZES),
    };
  }
  if (filter === 'shadow' || filter === 'elevation') {
    if (!semantic.elevation)
      throw new UsageError(
        'this catalog has no elevation token values; update @caustic-ui/catalog',
      );
    return {
      name: semantic.name,
      version: semantic.version,
      canonicalKeys: [...CANONICAL_ELEVATION_KEYS],
      elevation: pickTheme(
        orderedElevationMap(semantic.elevation.light),
        orderedElevationMap(semantic.elevation.dark),
        theme,
      ),
    };
  }
  if (filter === 'motion') {
    if (!semantic.motion)
      throw new UsageError('this catalog has no motion token values; update @caustic-ui/catalog');
    return {
      name: semantic.name,
      version: semantic.version,
      motion: semantic.motion,
    };
  }
  const picked = semanticTokens(catalog, filter);
  const tokens = Object.fromEntries(
    picked.map(([name, t]) => [
      name,
      { group: t.group, use: t.use, ...pickTheme(t.light, t.dark, theme) },
    ]),
  );
  if (!filter || filter === 'color') {
    const scales = !filter ? readTokenScalesData() : undefined;
    return {
      name: semantic.name,
      version: semantic.version,
      groups: semantic.groups,
      tokens,
      ...(filter === 'color'
        ? {}
        : {
            ...(semantic.elevation
              ? {
                  elevation: pickTheme(
                    orderedElevationMap(semantic.elevation.light),
                    orderedElevationMap(semantic.elevation.dark),
                    theme,
                  ),
                }
              : {}),
            ...(semantic.motion ? { motion: semantic.motion } : {}),
            ...(scales
              ? {
                  scales,
                  spaceRolesPx: densityData(SPACE_SIZES),
                  surfaceInsetsPx: densityData(SURFACE_SIZES),
                }
              : {}),
          }),
    };
  }
  return {
    name: semantic.name,
    version: semantic.version,
    groups: semantic.groups,
    tokens,
  };
}

function formatElevationLines(
  elevation: SemanticElevation,
  theme: 'light' | 'dark' | undefined,
  app: AppTheme | undefined,
): string[] {
  const allKeys = [...new Set([...Object.keys(elevation.light), ...Object.keys(elevation.dark)])];
  const canonicalKeys = CANONICAL_ELEVATION_KEYS.filter((k) => allKeys.includes(k));
  const extraKeys = allKeys.filter((k) => !canonicalKeys.includes(k));
  const keys = [...canonicalKeys, ...extraKeys];
  const w = Math.max(0, ...keys.map((k) => `shadow-${k}`.length));
  const lines = [`elevation (shadow)${theme ? `, ${theme} only` : ' (light, dark)'}:`];
  for (const k of keys) {
    const label = `shadow-${k}`.padEnd(w);
    const at = (t: 'light' | 'dark'): string => {
      const base = elevation[t][k] ?? '';
      const now = app?.changed(`elevation-${k}`, base, { theme: t });
      return now === undefined ? base : bothValues(now, base);
    };
    const lVal = at('light');
    const dVal = at('dark');
    const val =
      theme === 'light' ? lVal : theme === 'dark' ? dVal : `light: ${lVal}  |  dark: ${dVal}`;
    lines.push(`  ${label}  ${val}`);
  }
  return lines;
}

function formatMotionLines(motion: SemanticMotion, app: AppTheme | undefined): string[] {
  const uiDurations = motion.uiDuration ?? motion.duration;
  const springEntries = Object.entries(motion.springs ?? {});
  const loopEntries = Object.entries(motion.loopDuration ?? {});
  const durationParts = [
    ...Object.entries(uiDurations).map(([k, v]) => {
      const now = app?.changed(`duration-${k}`, `${v}ms`);
      return `duration-${k}${now === undefined ? `=${v}ms` : ` ${bothValues(now, `${v}ms`)}`}`;
    }),
    ...springEntries.map(([k, s]) => `duration-${k}=${s.ms}ms`),
  ];
  const easingParts = [
    ...Object.entries(motion.easing).map(([k, v]) => `ease-${k}=${v}`),
    ...springEntries.map(
      ([k, s]) => `ease-${k}=spring(stiffness=${s.stiffness}, damping=${s.damping}, ${s.ms}ms)`,
    ),
  ];
  const lines = [
    'motion:',
    `  duration (utilities): ${durationParts.join(', ')}`,
    `  easing (utilities):   ${easingParts.join(', ')}`,
  ];
  if (loopEntries.length) {
    lines.push(
      `  loops (CSS vars only): ${loopEntries.map(([k, v]) => `--cs-duration-${k}=${v}ms`).join(', ')}`,
    );
  }
  lines.push(
    `  scale:    ${Object.entries(motion.scale)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ')}`,
    `  shift:    enter=${motion.shift.enter}px; stagger: step=${motion.stagger.step}ms, max=${motion.stagger.max}`,
  );
  return lines;
}

export function valuesCommand(catalog: Catalog, p: Parsed, asJson: boolean): void {
  const filter = p.positionals[0];
  const theme = assertTheme(str(p.flags.theme));
  const cwd = process.cwd();
  if (asJson) {
    process.stdout.write(
      `${JSON.stringify(semanticValuesData(catalog, filter, theme, cwd), null, 2)}\n`,
    );
    return;
  }
  const { theme: app, note } = loadAppTheme(cwd);
  // Under the title: where the app's values come from, or why there are none.
  const about = [
    ...(app && changedValues(catalog, app, filter, theme).length
      ? [
          `the theme of this app (${app.files.join(', ')}) changes some of these; they show both values`,
        ]
      : []),
    ...(note === undefined ? [] : [`note: ${note}`]),
  ];
  const semantic = catalog.semantic;
  if (!semantic)
    throw new UsageError('this catalog has no semantic token values; update @caustic-ui/catalog');

  if (filter === 'shadow' || filter === 'elevation') {
    if (!semantic.elevation)
      throw new UsageError(
        'this catalog has no elevation token values; update @caustic-ui/catalog',
      );
    const lines = [
      `semantic elevation tokens, ${semantic.name} ${semantic.version}`,
      ...about,
      '',
      ...formatElevationLines(semantic.elevation, theme, app),
      '',
      `next: ${run('tokens shadow')}   (utility names); ${run('tokens --values motion')}   (motion values)`,
    ];
    process.stdout.write(`${lines.join('\n')}\n`);
    return;
  }

  if (filter === 'motion') {
    if (!semantic.motion)
      throw new UsageError('this catalog has no motion token values; update @caustic-ui/catalog');
    const lines = [
      `semantic motion tokens, ${semantic.name} ${semantic.version}`,
      ...about,
      '',
      ...formatMotionLines(semantic.motion, app),
      '',
      `next: ${run('tokens motion')}   (utility names); ${run('tokens --values shadow')}   (elevation values)`,
    ];
    process.stdout.write(`${lines.join('\n')}\n`);
    return;
  }

  if (filter && SCALE_GROUPS.has(filter)) {
    const scales = readTokenScalesData();
    if (!scales) {
      throw new UsageError(
        'token-scales.json is missing from @caustic-ui/catalog; run `pnpm ir` or update @caustic-ui/catalog',
      );
    }
    const lines = [
      `numeric token scales, ${semantic.name} ${scales.version}`,
      ...about,
      '',
      `  space (canonical Polar px): ${scales.spaceCanonicalPx.join(', ')}`,
      `  radius (px):                ${steps(app, 'radius', scales.radiusPx)}`,
      `  row (px):                   ${steps(app, 'row', scales.sizeLadders.row)}`,
      `  field (px):                 ${steps(app, 'field', scales.sizeLadders.field)}`,
      `  control (px):               ${steps(app, 'control', scales.sizeLadders.control)}`,
      `  icon (px):                  ${steps(app, 'icon', scales.sizeLadders.icon)} (stroke default=${scales.iconStrokeSpec.default}, selected=${scales.iconStrokeSpec.selected})`,
      `  pageWidth (px):             ${Object.entries(scales.pageWidthPx)
        .map(([k, v]) => {
          const now = app?.changed(k, WRITTEN_DEFAULT.get(k) ?? `${v}px`);
          return now === undefined ? `${k}=${v}` : `${k} ${bothValues(now, `${v}px`)}`;
        })
        .join(', ')}`,
      `  measure:                    ${Object.entries(scales.measureCh)
        .map(([k, v]) => {
          const now = app?.changed(k, v);
          return now === undefined ? `${k}=${v}` : `${k} ${bothValues(now, v)}`;
        })
        .join(', ')}`,
      `  type (px):                  ${Object.entries(scales.typeRolePx)
        .map(([k, v]) => {
          const now = app?.changed(k, WRITTEN_DEFAULT.get(k) ?? `${v}px`);
          return now === undefined
            ? `${k}=${v}`
            : `${k} ${bothValues(now, WRITTEN_DEFAULT.get(k) ?? `${v}px`)}`;
        })
        .join(', ')}`,
      `  z-index:                    ${steps(app, 'z', scales.zIndex, '')}`,
      `  blur (px):                  ${steps(app, 'blur', scales.blurPx)}`,
      `  breakpoint (px):            ${Object.entries(scales.breakpointPx)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
      '',
      '  space roles (px, data-density compact / default / spacious):',
      ...densityLines(app, SPACE_SIZES),
      '',
      '  surface insets and the shares inside them (px, compact / default / spacious):',
      ...densityLines(app, SURFACE_SIZES),
      '',
      `next: ${run('tokens --values scales --json')}   (full structured IR scales)`,
    ];
    process.stdout.write(`${lines.join('\n')}\n`);
    return;
  }

  const picked = semanticTokens(catalog, filter);
  const w = Math.max(0, ...picked.map(([n]) => n.length));
  const lines = [
    `semantic color tokens, ${semantic.name} ${semantic.version}${theme ? `, ${theme} only` : ' (light, dark)'}`,
    ...about,
  ];
  for (const [group, title] of Object.entries(semantic.groups)) {
    const members = picked.filter(([, t]) => t.group === group);
    if (!members.length) continue;
    lines.push('', `${group}: ${title}`);
    for (const [name, t] of members) {
      const at = (mode: 'light' | 'dark'): string => {
        const base = t[mode].css;
        const now = app?.changed(`color-${name}`, base, { theme: mode });
        return now === undefined ? base.padEnd(9) : bothValues(now, base);
      };
      const values = theme === undefined ? `${at('light')} ${at('dark')}` : at(theme).trimEnd();
      lines.push(`  ${name.padEnd(w)}  ${values}  ${t.use}`);
    }
  }
  if (!filter) {
    if (semantic.elevation) lines.push('', ...formatElevationLines(semantic.elevation, theme, app));
    if (semantic.motion) lines.push('', ...formatMotionLines(semantic.motion, app));
  }
  lines.push(
    '',
    'use them as utilities: bg-<token>, text-<token>, border-<token> (for example bg-surface, text-text-secondary)',
    `next: ${run('tokens <group>')}   (groups: ${Object.keys(catalog.tokens).join(', ')}); ${run('tokens --values scales')}   (numeric IR scales)`,
  );
  process.stdout.write(`${lines.join('\n')}\n`);
}
