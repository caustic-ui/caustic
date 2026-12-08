// `caustic tokens --values`: semantic color, elevation (shadow), and motion token values and their use.
import {
  CANONICAL_ELEVATION_KEYS,
  loadTokenScales,
  type Catalog,
  type SemanticElevation,
  type SemanticMotion,
  type SemanticToken,
} from '@caustic-ui/catalog';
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
): Record<string, unknown> {
  const theme = assertTheme(rawTheme);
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
            ...(scales ? { scales } : {}),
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
): string[] {
  const allKeys = [...new Set([...Object.keys(elevation.light), ...Object.keys(elevation.dark)])];
  const canonicalKeys = CANONICAL_ELEVATION_KEYS.filter((k) => allKeys.includes(k));
  const extraKeys = allKeys.filter((k) => !canonicalKeys.includes(k));
  const keys = [...canonicalKeys, ...extraKeys];
  const w = Math.max(0, ...keys.map((k) => `shadow-${k}`.length));
  const lines = [`elevation (shadow)${theme ? `, ${theme} only` : ' (light, dark)'}:`];
  for (const k of keys) {
    const label = `shadow-${k}`.padEnd(w);
    const lVal = elevation.light[k] ?? '';
    const dVal = elevation.dark[k] ?? '';
    const val =
      theme === 'light' ? lVal : theme === 'dark' ? dVal : `light: ${lVal}  |  dark: ${dVal}`;
    lines.push(`  ${label}  ${val}`);
  }
  return lines;
}

function formatMotionLines(motion: SemanticMotion): string[] {
  const uiDurations = motion.uiDuration ?? motion.duration;
  const springEntries = Object.entries(motion.springs ?? {});
  const loopEntries = Object.entries(motion.loopDuration ?? {});
  const durationParts = [
    ...Object.entries(uiDurations).map(([k, v]) => `duration-${k}=${v}ms`),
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
  if (asJson) {
    process.stdout.write(
      `${JSON.stringify(semanticValuesData(catalog, filter, theme), null, 2)}\n`,
    );
    return;
  }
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
      '',
      ...formatElevationLines(semantic.elevation, theme),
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
      '',
      ...formatMotionLines(semantic.motion),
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
      '',
      `  space (canonical Polar px): ${scales.spaceCanonicalPx.join(', ')}`,
      `  radius (px):                ${Object.entries(scales.radiusPx)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
      `  row (px):                   ${Object.entries(scales.sizeLadders.row)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
      `  field (px):                 ${Object.entries(scales.sizeLadders.field)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
      `  control (px):               ${Object.entries(scales.sizeLadders.control)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
      `  icon (px):                  ${Object.entries(scales.sizeLadders.icon)
        .map(([k, v]) => `${k}=${v}`)
        .join(
          ', ',
        )} (stroke default=${scales.iconStrokeSpec.default}, selected=${scales.iconStrokeSpec.selected})`,
      `  pageWidth (px):             ${Object.entries(scales.pageWidthPx)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
      `  measure:                    ${Object.entries(scales.measureCh)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
      `  type (px):                  ${Object.entries(scales.typeRolePx)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
      `  z-index:                    ${Object.entries(scales.zIndex)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
      `  blur (px):                  ${Object.entries(scales.blurPx)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
      `  breakpoint (px):            ${Object.entries(scales.breakpointPx)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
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
  ];
  for (const [group, title] of Object.entries(semantic.groups)) {
    const members = picked.filter(([, t]) => t.group === group);
    if (!members.length) continue;
    lines.push('', `${group}: ${title}`);
    for (const [name, t] of members) {
      const values =
        theme === 'light'
          ? t.light.css
          : theme === 'dark'
            ? t.dark.css
            : `${t.light.css.padEnd(9)} ${t.dark.css.padEnd(9)}`;
      lines.push(`  ${name.padEnd(w)}  ${values}  ${t.use}`);
    }
  }
  if (!filter) {
    if (semantic.elevation) lines.push('', ...formatElevationLines(semantic.elevation, theme));
    if (semantic.motion) lines.push('', ...formatMotionLines(semantic.motion));
  }
  lines.push(
    '',
    'use them as utilities: bg-<token>, text-<token>, border-<token> (for example bg-surface, text-text-secondary)',
    `next: ${run('tokens <group>')}   (groups: ${Object.keys(catalog.tokens).join(', ')}); ${run('tokens --values scales')}   (numeric IR scales)`,
  );
  process.stdout.write(`${lines.join('\n')}\n`);
}
