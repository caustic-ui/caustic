// The app's own theme: `--cs-*` overrides in the stylesheet caustic.json names and in the files it imports by path. A
// changed size step reaches every role built on it, so values are worked out through the installed Caustic stylesheet
// and compared with what that stylesheet gives on its own.
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { CONFIG_FILE, readConfig } from '../registry/config.ts';
import { findStyles } from '../styles.ts';
import { RootValues, Sheet, type Density, type RootState, type Theme } from './cascade.ts';
import { cssToHex } from './color.ts';

export type { Density, Theme } from './cascade.ts';

/** One value the app's theme changes, next to the Caustic default. */
export type AppValue = {
  name: string;
  theme?: Theme;
  density?: Density;
  app: string;
  default: string;
};

export const DENSITY_NAMES: readonly Density[] = ['compact', 'default', 'spacious'];

/** `(this app: 28px, default: 24px)` */
export const bothValues = (app: string, base: string): string =>
  `(this app: ${app}, default: ${base})`;

/** Simplifies what a theme computes: `calc(14px * 1.4)` is `19.6px`, and an alpha of `calc(0.24 * 0.5)` is `0.12`. */
function reduce(value: string): string {
  const text = value.replace(
    /calc\(\s*([\d.]+)(px|rem|ms)?\s*\*\s*([\d.]+)\s*\)/g,
    (_m, a: string, unit: string | undefined, b: string) =>
      `${Math.round(Number(a) * Number(b) * 1000) / 1000}${unit ?? ''}`,
  );
  // A type step is a font shorthand; its size and line height are what the grammar names.
  return /\b(\d[\d.]*px\/\d[\d.]*px)\b/.exec(text)?.[1] ?? text;
}

export class AppTheme {
  /** The files read, relative to the project. */
  readonly files: string[];
  private readonly app: Sheet;
  private readonly stock: Sheet;
  private readonly states = new Map<string, { app: RootValues; stock: RootValues }>();

  constructor(cwd: string, app: Sheet, stock: Sheet) {
    this.app = app;
    this.stock = stock;
    this.files = app.files.map((f) => relative(cwd, f));
  }

  private at(state: RootState): { app: RootValues; stock: RootValues } {
    const key = `${state.theme} ${state.density}`;
    const hit = this.states.get(key);
    if (hit) return hit;
    const made = {
      app: new RootValues([this.stock, this.app], state),
      stock: new RootValues([this.stock], state),
    };
    this.states.set(key, made);
    return made;
  }

  /**
   * The app's value of `--cs-<name>` when it is not the Caustic default `base`; undefined when the app keeps the default.
   */
  changed(name: string, base: string, state: Partial<RootState> = {}): string | undefined {
    const { app, stock } = this.at({ theme: 'light', density: 'default', ...state });
    const property = `--cs-${name}`;
    const now = app.get(property);
    const before = stock.get(property);
    if (now === undefined || now === before) return undefined;
    // Corners are a length times a scale that also corrects for the corner shape; the app's share of it is what counts.
    const [a, b] = [now, before ?? ''].map((v) =>
      /^calc\(\s*([\d.]+)px\s*\*\s*([\d.]+)\s*\)$/.exec(v),
    );
    const value =
      a && b
        ? `${Math.round(((Number.parseFloat(base) * Number(a[1]) * Number(a[2])) / (Number(b[1]) * Number(b[2]))) * 100) / 100}px`
        : base.startsWith('#')
          ? (cssToHex(now) ?? now)
          : reduce(now);
    return value === base ? undefined : value;
  }
}

/** The app theme of a project, or why there is none to compare with. Both are empty in a folder without caustic.json. */
export function loadAppTheme(cwd: string): { theme?: AppTheme; note?: string } {
  if (!existsSync(join(cwd, CONFIG_FILE))) return {};
  let css: string;
  try {
    css = readConfig(cwd).css;
  } catch (e) {
    return {
      note: `${e instanceof Error ? e.message : String(e)}; these are the Caustic defaults`,
    };
  }
  const file = join(cwd, css);
  if (!existsSync(file))
    return {
      note: `${CONFIG_FILE} names ${css}, which does not exist; these are the Caustic defaults`,
    };
  const app = new Sheet();
  app.read(file, 'local');
  if (!app.declarations.length) return {};
  const stock = new Sheet();
  const styles = findStyles(cwd);
  if (styles) stock.read(styles, 'all');
  return {
    theme: new AppTheme(cwd, app, stock),
    ...(stock.declarations.length
      ? {}
      : {
          note: 'the Caustic stylesheet is not installed here, so only values the app sets directly are shown, not what follows from them',
        }),
  };
}
