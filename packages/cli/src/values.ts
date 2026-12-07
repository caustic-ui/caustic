// `caustic tokens --values`: semantic color, elevation (shadow), and motion token values and their use.
import type {
  Catalog,
  SemanticElevation,
  SemanticMotion,
  SemanticToken,
} from '@caustic-ui/catalog';
import { closest, str, UsageError, type Parsed } from './args.ts';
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

const CANONICAL_ELEVATION_KEYS = ['edge', 'edge-strong', 'sm', 'md', 'lg'] as const;

function filterElevationMap(map: Record<string, string>): Record<string, string> {
  const present = CANONICAL_ELEVATION_KEYS.filter((k) => k in map);
  return present.length ? Object.fromEntries(present.map((k) => [k, map[k] ?? ''])) : map;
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
  if (filter === 'shadow' || filter === 'elevation') {
    if (!semantic.elevation)
      throw new UsageError(
        'this catalog has no elevation token values; update @caustic-ui/catalog',
      );
    return {
      name: semantic.name,
      version: semantic.version,
      elevation: pickTheme(
        filterElevationMap(semantic.elevation.light),
        filterElevationMap(semantic.elevation.dark),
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
                    filterElevationMap(semantic.elevation.light),
                    filterElevationMap(semantic.elevation.dark),
                    theme,
                  ),
                }
              : {}),
            ...(semantic.motion ? { motion: semantic.motion } : {}),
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
  const keys = canonicalKeys.length ? canonicalKeys : allKeys;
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
  return [
    'motion:',
    `  duration: ${Object.entries(motion.duration)
      .map(([k, v]) => `duration-${k}=${v}ms`)
      .join(', ')}`,
    `  easing:   ${Object.entries(motion.easing)
      .map(([k, v]) => `ease-${k}=${v}`)
      .join(', ')}`,
    `  scale:    ${Object.entries(motion.scale)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ')}`,
    `  shift:    enter=${motion.shift.enter}px; stagger: step=${motion.stagger.step}ms, max=${motion.stagger.max}`,
  ];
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
    `next: ${run('tokens <group>')}   (utility names of other groups: size, spacing, radius, shadow, text, font, motion)`,
  );
  process.stdout.write(`${lines.join('\n')}\n`);
}
