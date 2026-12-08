// Extracts token utility lists, semantic color/elevation/motion tables, and generated token-scale constants from @caustic-ui/tokens dist.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import type { CatalogSemantic } from '../../schema/catalog.schema.ts';

const Allowlist = z.object({
  spacingSteps: z.array(z.number()),
  durationNames: z.array(z.string()),
  fontWeights: z.array(z.string()),
  zIndex: z.array(z.number()),
  opacity: z.array(z.number()),
});

const Resolved = z.object({ hex: z.string(), alpha: z.number() });

export interface TokensSource {
  meta: { name: string; version: string };
  font: Record<string, string>;
  type: Record<string, [string, number, number, number, number]>;
  radius: Record<string, number>;
  space: Record<string, number>;
  spaceCanonical?: number[] | undefined;
  spaceSemantic: Record<string, number>;
  size: {
    control: Record<string, number>;
    field?: Record<string, number> | undefined;
    'field-compact'?: Record<string, number> | undefined;
    row?: Record<string, number> | undefined;
    'row-compact'?: Record<string, number> | undefined;
    icon: Record<string, number>;
  };
  tracking?: Record<string, number> | undefined;
  measure?: Record<string, string> | undefined;
  pageWidth?: Record<string, string> | undefined;
  elevation: { light: Record<string, string>; dark: Record<string, string> };
  motion: {
    duration: Record<string, number>;
    uiDuration?: Record<string, number> | undefined;
    loopDuration?: Record<string, number> | undefined;
    springs?:
      | Record<string, { stiffness: number; damping: number; ms: number; easing: string }>
      | undefined;
    easing: Record<string, string>;
    scale: Record<string, number>;
    shift: { enter: number };
    stagger: { step: number; max: number };
  };
  z: Record<string, number>;
  contrastRules: [string, string, number, ...unknown[]][];
  resolved: {
    light: Record<string, { hex: string; alpha: number }>;
    dark: Record<string, { hex: string; alpha: number }>;
  };
  semanticUse: Record<string, string>;
  semanticGroups: Record<string, string>;
  semanticGroupOf: Record<string, string>;
}

export const TokensSource: z.ZodType<TokensSource> = z.object({
  meta: z.object({ name: z.string(), version: z.string() }),
  font: z.record(z.string(), z.string()),
  type: z.record(z.string(), z.tuple([z.string(), z.number(), z.number(), z.number(), z.number()])),
  radius: z.record(z.string(), z.number()),
  space: z.record(z.string(), z.number()),
  spaceCanonical: z.array(z.number()).optional(),
  spaceSemantic: z.record(z.string(), z.number()),
  size: z.object({
    control: z.record(z.string(), z.number()),
    field: z.record(z.string(), z.number()).optional(),
    'field-compact': z.record(z.string(), z.number()).optional(),
    row: z.record(z.string(), z.number()).optional(),
    'row-compact': z.record(z.string(), z.number()).optional(),
    icon: z.record(z.string(), z.number()),
  }),
  tracking: z.record(z.string(), z.number()).optional(),
  measure: z.record(z.string(), z.string()).optional(),
  pageWidth: z.record(z.string(), z.string()).optional(),
  elevation: z.object({
    light: z.record(z.string(), z.string()),
    dark: z.record(z.string(), z.string()),
  }),
  motion: z.object({
    duration: z.record(z.string(), z.number()),
    uiDuration: z.record(z.string(), z.number()).optional(),
    loopDuration: z.record(z.string(), z.number()).optional(),
    springs: z
      .record(
        z.string(),
        z.object({
          stiffness: z.number(),
          damping: z.number(),
          ms: z.number(),
          easing: z.string(),
        }),
      )
      .optional(),
    easing: z.record(z.string(), z.string()),
    scale: z.record(z.string(), z.number()),
    shift: z.object({ enter: z.number() }),
    stagger: z.object({ step: z.number(), max: z.number() }),
  }),
  z: z.record(z.string(), z.number()),
  contrastRules: z.array(z.tuple([z.string(), z.string(), z.number()]).rest(z.unknown())),
  resolved: z.object({
    light: z.record(z.string(), Resolved),
    dark: z.record(z.string(), Resolved),
  }),
  semanticUse: z.record(z.string(), z.string()),
  semanticGroups: z.record(z.string(), z.string()),
  semanticGroupOf: z.record(z.string(), z.string()),
});

const readJsonFile = (f: string): unknown => JSON.parse(readFileSync(f, 'utf8'));
const uniq = (xs: string[]) => [...new Set(xs)];
const byNumber = (a: number, b: number) => a - b;

export async function loadTokensSource(tokensDist: string): Promise<TokensSource> {
  const mod: unknown = await import(pathToFileURL(join(tokensDist, 'tokens.mjs')).href);
  const def = typeof mod === 'object' && mod !== null && 'default' in mod ? mod.default : undefined;
  return TokensSource.parse(def);
}

/** Token names an author writes after a utility prefix, grouped. Read from the built Tailwind theme and allowlist. */
export function deriveTokens(tokensDist: string): Record<string, string[]> {
  const css = readFileSync(join(tokensDist, 'theme.css'), 'utf8');
  const allow = Allowlist.parse(readJsonFile(join(tokensDist, 'allowlist.json')));
  const theme = css.slice(css.indexOf('@theme'), css.indexOf('\n}', css.indexOf('@theme')));
  const ns = (prefix: string) =>
    [
      ...theme.matchAll(new RegExp(`^\\s*--${prefix}-([a-z0-9][a-z0-9-]*?)(?:--[a-z-]+)?:`, 'gm')),
    ].map((m) => m[1] ?? '');
  const utilities = [...css.matchAll(/^@utility ([a-z][a-z0-9-]*(?:-\*)?) \{/gm)].map(
    (m) => m[1] ?? '',
  );
  return {
    color: uniq(ns('color')),
    size: uniq([...ns('spacing'), ...ns('container')]),
    spacing: [...allow.spacingSteps].toSorted(byNumber).map(String),
    radius: uniq(ns('radius')),
    shadow: uniq(ns('shadow')),
    text: uniq(ns('text')),
    font: uniq([...ns('font').filter((f) => f !== 'voice' && f !== 'serif'), ...allow.fontWeights]),
    motion: uniq([
      ...allow.durationNames.map((n) => `duration-${n}`),
      ...ns('ease').map((n) => `ease-${n}`),
      ...ns('animate').map((n) => `animate-${n}`),
    ]),
    tracking: uniq(ns('tracking')),
    blur: uniq(ns('blur')),
    breakpoint: uniq(ns('breakpoint')),
    z: [...allow.zIndex].toSorted(byNumber).map(String),
    opacity: [...allow.opacity].toSorted(byNumber).map(String),
    material: uniq(utilities),
  };
}

const cssColor = (v: { hex: string; alpha: number }) =>
  v.alpha < 1
    ? `${v.hex}${Math.round(v.alpha * 255)
        .toString(16)
        .padStart(2, '0')}`
    : v.hex;

export function deriveSemantic(src: TokensSource): { semantic: CatalogSemantic; errors: string[] } {
  const tokens: CatalogSemantic['tokens'] = {};
  const errors: string[] = [];
  for (const name of Object.keys(src.resolved.light)) {
    const light = src.resolved.light[name];
    const dark = src.resolved.dark[name];
    const use = src.semanticUse[name];
    const group = src.semanticGroupOf[name];
    if (!light || !dark || !use || !group) {
      errors.push(`semantic token ${name}: missing a value, a group or a usage note (run pnpm ir)`);
      continue;
    }
    tokens[name] = {
      group,
      use,
      light: { ...light, css: cssColor(light) },
      dark: { ...dark, css: cssColor(dark) },
    };
  }
  return {
    semantic: {
      name: src.meta.name,
      version: src.meta.version,
      groups: src.semanticGroups,
      tokens,
      elevation: src.elevation,
      motion: {
        duration: src.motion.duration,
        ...(src.motion.uiDuration ? { uiDuration: src.motion.uiDuration } : {}),
        ...(src.motion.loopDuration ? { loopDuration: src.motion.loopDuration } : {}),
        ...(src.motion.springs ? { springs: src.motion.springs } : {}),
        easing: src.motion.easing,
        scale: src.motion.scale,
        shift: src.motion.shift,
        stagger: src.motion.stagger,
      },
    },
    errors,
  };
}
