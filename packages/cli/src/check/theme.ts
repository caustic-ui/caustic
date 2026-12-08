// The Caustic theme as a Tailwind 4 design system: proves a class against the shipped stylesheet (@caustic-ui/react
// styles.css with its @source lines removed, as the gateway's tw.ts does) and suggests the nearest token utilities.
import { type __unstable__loadDesignSystem, loadModule } from '@tailwindcss/node';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readConfig } from '../registry/config.ts';
import { closest, defined, distance } from './text.ts';
import { PALETTE, splitVariants, utilityRoot } from './classes.ts';

const TONE_OF_HUE: Record<string, string> = {
  red: 'danger',
  rose: 'danger',
  orange: 'warning',
  amber: 'warning',
  yellow: 'warning',
  lime: 'success',
  green: 'success',
  emerald: 'success',
  teal: 'success',
  cyan: 'info',
  sky: 'info',
  blue: 'info',
  indigo: 'info',
  violet: 'category-purple',
  purple: 'category-purple',
  fuchsia: 'category-pink',
  pink: 'danger',
  slate: 'neutral',
  gray: 'neutral',
  zinc: 'neutral',
  neutral: 'neutral',
  stone: 'neutral',
  black: 'neutral',
  white: 'surface',
};

const NEUTRAL_SUGGESTIONS: Record<string, readonly string[]> = {
  bg: ['bg-bg', 'bg-surface', 'bg-bg-sunken'],
  text: ['text-text', 'text-text-secondary', 'text-text-tertiary'],
  border: ['border-border', 'border-border-subtle', 'border-border-strong'],
  ring: ['ring-border', 'ring-border-subtle', 'ring-border-strong'],
  'inset-ring': ['inset-ring-border', 'inset-ring-border-subtle', 'inset-ring-border-strong'],
  divide: ['divide-border', 'divide-border-subtle', 'divide-border-strong'],
  outline: ['outline-border', 'outline-border-subtle', 'outline-border-strong'],
  fill: ['fill-text', 'fill-text-secondary', 'fill-text-tertiary'],
  stroke: ['stroke-border', 'stroke-border-subtle', 'stroke-border-strong'],
};

type DesignSystem = Awaited<ReturnType<typeof __unstable__loadDesignSystem>>;

export type Theme = {
  /** null when the class compiles; otherwise why not ('utility' or 'variant'). */
  verdict(cls: string): null | { kind: 'utility' | 'variant'; variant?: string };
  /** Theme key remainders by namespace (color → text-primary, surface-base …; spacing → control-lg …), for the
   *  "looks like a utility" heuristic. */
  vocabulary: Map<string, Set<string>>;
  suggest(cls: string): string[];
};

/** styles.css of @caustic-ui/react, resolved from the consumer first, then from this workspace. */
export function findStyles(cwd: string): string | undefined {
  try {
    const req = createRequire(join(cwd, 'package.json'));
    const p = req.resolve('@caustic-ui/react/styles.css');
    if (existsSync(p)) return p;
  } catch {
    /* not installed in the consumer */
  }
  // Components copied by `caustic add`: the stylesheet entry sits in the Caustic folder named by caustic.json.
  try {
    const copied = join(cwd, readConfig(cwd).dir, 'styles.css');
    if (existsSync(copied)) return copied;
  } catch {
    /* no caustic.json */
  }
  const here = dirname(fileURLToPath(import.meta.url));
  const local = join(here, '../../../react/src/styles.css');
  return existsSync(local) ? local : undefined;
}

const cache = new Map<string, Promise<Theme>>();

export function loadTheme(stylesPath: string): Promise<Theme> {
  let t = cache.get(stylesPath);
  if (!t) {
    t = build(stylesPath).catch((e) => {
      cache.delete(stylesPath);
      throw e;
    });
    cache.set(stylesPath, t);
  }
  return t;
}

const cliReq = createRequire(import.meta.url);
const twReq = createRequire(cliReq.resolve('@tailwindcss/node'));

function isDesignSystem(v: unknown): v is DesignSystem {
  return (
    typeof v === 'object' &&
    v !== null &&
    'theme' in v &&
    'candidatesToCss' in v &&
    typeof v.candidatesToCss === 'function' &&
    'getVariants' in v &&
    typeof v.getVariants === 'function' &&
    'getClassList' in v &&
    typeof v.getClassList === 'function'
  );
}

function readStylesheetFile(filePath: string): { path: string; base: string; content: string } {
  return {
    path: filePath,
    base: dirname(filePath),
    content: readFileSync(filePath, 'utf8'),
  };
}

/** Resolves CSS `@import`s from `base` first, falling back to `@caustic-ui/cli`'s own `tailwindcss` dependency. */
async function resolveStylesheet(
  id: string,
  base: string,
): Promise<{ path: string; base: string; content: string }> {
  if (id.startsWith('.') || id.startsWith('/')) {
    const abs = resolve(base, id);
    if (existsSync(abs)) return readStylesheetFile(abs);
    if (!abs.endsWith('.css') && existsSync(`${abs}.css`)) return readStylesheetFile(`${abs}.css`);
    throw new Error(`Could not resolve '${id}' from '${base}'`);
  }
  const specs =
    id === 'tailwindcss'
      ? ['tailwindcss/index.css']
      : id.startsWith('tailwindcss/') && !id.endsWith('.css')
        ? [`${id}.css`, id]
        : [id];
  const resolvers = [createRequire(join(base, 'package.json')), twReq, cliReq];
  for (const req of resolvers) {
    for (const spec of specs) {
      try {
        const resolved = req.resolve(spec);
        if (existsSync(resolved) && resolved.endsWith('.css')) return readStylesheetFile(resolved);
      } catch {
        /* try next resolver */
      }
    }
  }
  throw new Error(`Could not resolve '${id}' from '${base}'`);
}

async function loadDesignSystemWithFallback(css: string, base: string): Promise<DesignSystem> {
  const twPkgDir = dirname(twReq.resolve('tailwindcss/package.json'));
  const twEsm = join(twPkgDir, 'dist/lib.mjs');
  const twEntry = existsSync(twEsm) ? twEsm : twReq.resolve('tailwindcss');
  const twMod: unknown = await import(pathToFileURL(twEntry).href);
  const twDefault: unknown =
    typeof twMod === 'object' && twMod !== null ? Reflect.get(twMod, 'default') : undefined;
  const loader: unknown =
    (typeof twMod === 'object' && twMod !== null
      ? Reflect.get(twMod, '__unstable__loadDesignSystem')
      : undefined) ??
    ((typeof twDefault === 'object' || typeof twDefault === 'function') && twDefault !== null
      ? Reflect.get(twDefault, '__unstable__loadDesignSystem')
      : undefined);
  if (typeof loader !== 'function') {
    throw new Error('caustic check: could not load tailwindcss __unstable__loadDesignSystem.');
  }
  const raw: unknown = await loader(css, {
    base,
    loadModule(id: string, fromBase: string) {
      return loadModule(id, fromBase, () => {});
    },
    loadStylesheet(id: string, fromBase: string) {
      return resolveStylesheet(id, fromBase);
    },
  });
  if (!isDesignSystem(raw)) {
    throw new Error('caustic check: loaded Tailwind design system has unexpected shape.');
  }
  return raw;
}

/** The theme's value map. Tailwind keeps it private, so it is read here and checked before use. */
function themeValues(theme: object): Map<string, unknown> | undefined {
  return 'values' in theme && theme.values instanceof Map ? theme.values : undefined;
}

async function build(stylesPath: string): Promise<Theme> {
  const css = readFileSync(stylesPath, 'utf8').replace(/@source[^;]*;/g, '');
  const ds: DesignSystem = await loadDesignSystemWithFallback(css, dirname(stylesPath));
  const compiles = (c: string) => {
    const found = ds.candidatesToCss([c])[0];
    return found !== null && found !== undefined;
  };

  const vocabulary = new Map<string, Set<string>>();
  const ns =
    /^--(color|spacing|radius|text|font-weight|font|shadow|inset-shadow|drop-shadow|ease|animate|leading|tracking|container|breakpoint|blur|perspective|aspect)-/;
  const values = themeValues(ds.theme);
  if (!values)
    throw new Error('caustic check: the Tailwind design system has no theme values map.');
  for (const key of values.keys()) {
    const m = key.match(ns);
    if (!m) continue;
    const group = defined(m[1], 'theme namespace of a key');
    const set = vocabulary.get(group) ?? new Set<string>();
    set.add(key.slice(m[0].length).replace(/--.*$/, ''));
    vocabulary.set(group, set);
  }

  let classList: string[] | undefined;
  const variantNames = () => ds.getVariants().map((v) => v.name);

  return {
    vocabulary,
    verdict(cls) {
      if (compiles(cls)) return null;
      const { variants, utility } = splitVariants(cls);
      if (variants.length && compiles(utility)) {
        const bad = variants.find((v) => !compiles(`${v}:${utility}`));
        return { kind: 'variant', ...(bad ? { variant: bad } : {}) };
      }
      return { kind: 'utility' };
    },
    suggest(cls) {
      const { variants, utility, important } = splitVariants(cls);
      const prefix = variants.length ? variants.join(':') + ':' : '';
      if (variants.length && compiles(utility)) {
        const bad = (
          variants.find((v) => !compiles(`${v}:${utility}`)) ??
          defined(variants[0], 'the first variant')
        ).replace(/-\[.*$/, '');
        if (bad.length < 3) return [];
        return closest(
          bad,
          variantNames().filter((v) => v.length >= 3),
          3,
        )
          .filter((v) => distance(v, bad) <= 2)
          .map((v) => `${v}:`);
      }
      classList ??= ds
        .getClassList()
        .map(([name]) => name)
        .filter((n) => !n.startsWith('-'));
      const bare = utility.replace(/^-/, '');
      const r = utilityRoot(bare);
      const root = r?.root ?? defined(bare.split('-')[0], 'first word of a utility');
      const pool = classList.filter(
        (n) => n.startsWith(root + '-') && utilityRoot(n)?.root === root,
      );
      let value = r?.value ?? bare.slice(root.length + 1);
      // A Tailwind palette colour maps to the semantic family it usually means (red-500 → danger).
      const hue = value.match(PALETTE)?.[1];
      const mapped = hue ? TONE_OF_HUE[hue] : undefined;
      if (mapped === 'neutral') {
        const poolSet = new Set(pool);
        const candidates =
          NEUTRAL_SUGGESTIONS[root] ??
          (root.startsWith('border-')
            ? [`${root}-border`, `${root}-border-subtle`, `${root}-border-strong`]
            : []);
        let neutralHits = candidates.filter((c) => poolSet.has(c) || compiles(c));
        if (
          !neutralHits.length &&
          (root === 'ring' || root === 'divide' || root.startsWith('border-'))
        ) {
          neutralHits = (NEUTRAL_SUGGESTIONS.border ?? []).filter((c) => compiles(c));
        }
        if (neutralHits.length) {
          return neutralHits.slice(0, 3).map((n) => prefix + (important ? '!' : '') + n);
        }
      }
      if (mapped) value = mapped;
      // Prefer utilities that keep the value's words (text-primary → text-text), then the nearest by name.
      const words = value.split('-').filter((w) => w && !/^\d/.test(w));
      const keep = words.length
        ? pool.filter((n) => {
            const segs = n.slice(root.length + 1).split('-');
            return words.every((w) => segs.includes(w));
          })
        : [];
      const ranked = [
        ...keep.toSorted((a, b) => a.length - b.length || a.localeCompare(b)).slice(0, 3),
        ...(hue && keep.length > 0 ? [] : closest(bare, pool, 3)),
      ];
      return [...new Set(ranked)].slice(0, 3).map((n) => prefix + (important ? '!' : '') + n);
    },
  };
}
