import { type CSSProperties } from 'react';
import {
  DEFAULT_FONT,
  DEFAULT_HUES,
  EXPORT_FILE,
  FONT_LIBRARY,
  HEADING_WEIGHTS,
  HUE_NAMES,
  MODES,
  RANGE,
  colourVars,
  cornerFactor,
  sharedVars,
  uploadedFiles,
  withBothModes,
  wrapHue,
  type HueName,
  type Mode,
  type ThemeState,
} from '@caustic-ui/tokens/theme-input';
import { cssVars } from './tokens.ts';

/*
 * What the theme tool adds to the theme input model of @caustic-ui/tokens/theme-input:
 * the ramp roles shown beside the hues, the randomizer, the inline style of a
 * preview, the contrast cache key and the agent prompt of the export dialog.
 */

/** What each ramp is used for, where it has a status role. */
export const HUE_ROLE: Readonly<Record<HueName, string>> = {
  green: 'Success',
  yellow: 'Warning',
  coral: 'Danger',
  blue: 'Info',
  purple: 'Category',
  cobalt: 'Category',
  teal: 'Category',
  orange: 'Category',
  pink: 'Category',
};

/**
 * The strength a tint gets when its hue is moved while it is still neutral, in
 * thousandths of chroma: enough to see the hue, well inside the range where
 * every checked contrast pair holds.
 */
export const TINT_START = { paper: 6, ink: 24 } as const;

// ── Randomize ────────────────────────────────────────────────────────────────

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(items: readonly T[], fallback: T): T {
  return items[randomInt(0, items.length - 1)] ?? fallback;
}

/*
 * A new value for every unlocked group, inside ranges that stay usable: ink
 * chroma at or under 40 and paper chroma at or under 10 (where every contrast
 * pair that passes by default still passes at any hue), status hues within 12
 * degrees of their role, a readable type scale. Both appearances get the same
 * tints, so the theme stays one brand; the shadow is rolled per appearance.
 */
export function randomizeTheme(state: ThemeState): ThemeState {
  const { locks } = state;
  let next = state;
  if (!locks.ink) {
    next = withBothModes(next, { inkHue: randomInt(0, 359), inkChroma: randomInt(16, 40) });
  }
  if (!locks.paper) {
    const follow = Math.random() < 0.5;
    next = withBothModes(next, {
      paperHue: follow ? next.light.inkHue : randomInt(0, 359),
      paperChroma: randomInt(3, 10),
    });
  }
  if (!locks.hues) {
    next = {
      ...next,
      hues: {
        green: wrapHue(DEFAULT_HUES.green + randomInt(-12, 12)),
        yellow: wrapHue(DEFAULT_HUES.yellow + randomInt(-12, 12)),
        coral: wrapHue(DEFAULT_HUES.coral + randomInt(-12, 12)),
        blue: wrapHue(DEFAULT_HUES.blue + randomInt(-12, 12)),
        purple: wrapHue(DEFAULT_HUES.purple + randomInt(-12, 12)),
        cobalt: wrapHue(DEFAULT_HUES.cobalt + randomInt(-12, 12)),
        teal: wrapHue(DEFAULT_HUES.teal + randomInt(-12, 12)),
        orange: wrapHue(DEFAULT_HUES.orange + randomInt(-12, 12)),
        pink: wrapHue(DEFAULT_HUES.pink + randomInt(-12, 12)),
      },
    };
  }
  if (!locks.corner) next = { ...next, corner: randomInt(2, 20) };
  if (!locks.depth) {
    next = {
      ...next,
      light: { ...next.light, depth: randomInt(8, 32) * RANGE.depth.step },
      dark: { ...next.dark, depth: randomInt(8, 28) * RANGE.depth.step },
    };
  }
  if (!locks.font) {
    const sans = FONT_LIBRARY.filter((option) => option.kind === 'sans');
    const mono = FONT_LIBRARY.filter((option) => option.kind === 'mono');
    const ui = pick(sans, undefined);
    const code = pick(mono, undefined);
    next = {
      ...next,
      uiFont: ui ? { source: 'library', family: ui.family, url: '' } : DEFAULT_FONT,
      monoFont: code ? { source: 'library', family: code.family, url: '' } : DEFAULT_FONT,
    };
  }
  if (!locks.scale) next = { ...next, scale: randomInt(96, 106), headingWeight: pick(HEADING_WEIGHTS, 0) };
  if (!locks.density) next = { ...next, density: randomInt(-1, 1) };
  return next;
}

/**
 * Everything a preview of one appearance needs, as inline custom properties
 * for an element that is, or wraps, a `.cx-skin` with data-theme. The token
 * file resolves colours and shadows again under data-theme. It does not derive
 * radii, text steps or control sizes again in a nested scope, so they are
 * declared here: the corner factor (which `.cx-skin` turns into radii), the
 * fonts, every text step with its Tailwind twins, and the density heights.
 */
export function themeStyle(state: ThemeState, mode: Mode): CSSProperties {
  return cssVars({
    ...colourVars(state, mode),
    '--cx-corner': cornerFactor(state.corner),
    ...sharedVars(state),
  });
}

/** A key that changes only when a colour input does. */
export function colourKey(state: ThemeState): string {
  return [
    ...MODES.flatMap((mode) => [state[mode].paperHue, state[mode].paperChroma, state[mode].inkHue, state[mode].inkChroma]),
    ...HUE_NAMES.map((name) => state.hues[name]),
  ].join('.');
}

/** The prompt a coding agent can follow to put the theme into a project. */
export function agentPrompt(css: string, state: ThemeState): string {
  const files = uploadedFiles(state);
  const steps = [
    'If the project has no caustic.json, run `npx @caustic-ui/cli init` first. It writes caustic.json, which names the stylesheet entry.',
    `Create \`${EXPORT_FILE}\` in the same folder as the stylesheet entry named in caustic.json, with exactly the contents below.`,
  ];
  if (files.length > 0) {
    steps.push(
      `Create a \`fonts/\` folder beside \`${EXPORT_FILE}\` and put these font files in it, with these exact names: ${files
        .map((name) => `\`${name}\``)
        .join(', ')}. The user has the files. If one is not in the project, stop and ask the user for it; do not download or replace a font.`,
    );
  }
  steps.push(
    `In that stylesheet entry, add \`@import "./${EXPORT_FILE}";\` after the import of the Caustic styles and before any other rule.`,
    'Set `data-theme="light"` or `data-theme="dark"` on the <html> element. Without the attribute the theme follows the system appearance.',
    'Change nothing else, and do not edit the values. If a step cannot be done as written, stop and report why.',
  );
  return [
    'Apply this Caustic theme to the project.',
    '',
    ...steps.map((step, index) => `${index + 1}. ${step}`),
    '',
    `${EXPORT_FILE}:`,
    '',
    '```css',
    css.trimEnd(),
    '```',
    '',
  ].join('\n');
}
