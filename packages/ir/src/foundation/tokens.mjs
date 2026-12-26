// Caustic foundation — single source of truth.
// Layers: primitive (gray, hues, scales) → semantic (per theme) → studio (layout metrics).
// Edit here, then run `pnpm ir`. Never edit dist/ by hand.
import pkg from '../../../tokens/package.json' with { type: 'json' };

export const meta = {
  name: 'Caustic',
  /** The @caustic-ui/tokens package version, so generated files name the release they belong to. */
  version: pkg.version,
  prefix: 'cs',
};

/* ── Colour (FOUNDATION.md) ─────────────────────────────
   Primitives are OKLCH values named in 50/100 steps. Dedicated 12-step Light and Dark neutral ladders (grayLight,
   grayDark) both run from background/surface (50..300) to primary ink (950), giving each theme crisp Polar-grade
   separation without squeezing midtones. In both themes bg-sunken is the step one past bg (light 200 after 100, dark 50
   below 100), so the four surface steps stay strictly ordered. Alpha primitives are written in place: black-aN is gray-light-950/0.0N,
   white-aN is white/0.0N, black-a50 is black/0.5. Light 550 and dark 650 are the focus band: the mid neutral that keeps 3:1
   on every surface and still separates from an ink fill. */
export const grayLight = {
  50: 1.0,
  100: 0.976,
  200: 0.955,
  300: 0.94,
  400: 0.87,
  500: 0.68,
  550: 0.6,
  600: 0.508,
  700: 0.425,
  800: 0.4,
  900: 0.24,
  950: 0.18,
};
// 50 is the deepest step, one below the page background (100), as grayLight 200 sits one step past its page (100):
// bg-sunken is one step past bg in both themes.
export const grayDark = {
  50: 0.105,
  100: 0.14,
  200: 0.175,
  300: 0.208,
  400: 0.248,
  500: 0.4,
  600: 0.52,
  650: 0.58,
  700: 0.65,
  800: 0.76,
  900: 0.835,
  950: 0.996,
};
export const alphaSteps = [5, 8, 12, 24, 50];
// Hue steps: 50 light wash, 100 face and light edge, 200 text on dark, 300 mark, 400 white-text fill and light status mark,
// 500 text on light, 600 dark edge, 800 dark wash, 900 ink on a face. A category-only hue has only the steps it needs.
export const hues = {
  green: [
    150,
    {
      50: [0.95, 0.025],
      100: [0.87, 0.105],
      200: [0.8, 0.135],
      300: [0.74, 0.135],
      400: [0.6, 0.125],
      500: [0.49, 0.11],
      600: [0.42, 0.09],
      800: [0.25, 0.042],
      900: [0.24, 0.068],
    },
  ],
  yellow: [
    88,
    {
      50: [0.95, 0.03],
      100: [0.87, 0.105],
      200: [0.83, 0.125],
      300: [0.76, 0.12],
      400: [0.64, 0.105],
      500: [0.51, 0.09],
      600: [0.42, 0.072],
      800: [0.25, 0.036],
      900: [0.24, 0.055],
    },
  ],
  coral: [
    33,
    {
      50: [0.95, 0.02],
      100: [0.82, 0.085],
      200: [0.72, 0.135],
      300: [0.66, 0.145],
      400: [0.56, 0.145],
      500: [0.52, 0.135],
      600: [0.42, 0.105],
      800: [0.25, 0.05],
      900: [0.22, 0.085],
    },
  ],
  blue: [
    235,
    {
      50: [0.95, 0.02],
      75: [0.9, 0.045],
      100: [0.87, 0.062],
      200: [0.78, 0.11],
      300: [0.74, 0.12],
      400: [0.62, 0.115],
      500: [0.5, 0.095],
      600: [0.42, 0.068],
      750: [0.34, 0.06],
      800: [0.25, 0.036],
      900: [0.24, 0.058],
    },
  ],
  purple: [288, { 100: [0.78, 0.115], 300: [0.64, 0.199], 500: [0.53, 0.142], 900: [0.26, 0.13] }],
  cobalt: [260, { 100: [0.78, 0.109], 300: [0.64, 0.1875], 500: [0.52, 0.2], 900: [0.26, 0.13] }],
  teal: [
    210,
    {
      100: [0.86, 0.124],
      300: [0.76, 0.128],
      500: [0.51, 0.086],
      600: [0.42, 0.07],
      900: [0.26, 0.06],
    },
  ],
  orange: [58, { 100: [0.86, 0.089], 300: [0.75, 0.174], 500: [0.52, 0.12], 900: [0.26, 0.084] }],
  pink: [
    345,
    {
      100: [0.82, 0.128],
      200: [0.74, 0.19],
      300: [0.66, 0.2],
      500: [0.54, 0.2],
      600: [0.44, 0.17],
      900: [0.26, 0.13],
    },
  ],
};
/* Tint inputs (--cs-paper-hue/-chroma, --cs-ink-hue/-chroma, --cs-hue-<name>, --cs-shadow-strength). Lightness never moves:
   an app turns hue and chroma only, so the contrast the ladders were built for holds. The gray ladders are split by role:
   steps up to paperMaxStep are paper (backgrounds), the steps above are ink (text and emphasis). A step at or above
   neutralMaxL lightness cannot carry chroma in sRGB and stays neutral: light gray-light-50 (surfaces) and dark
   gray-dark-950 (dark text). shadowStrength is the default multiplier of every depth shadow. */
export const tintInputs = { paperMaxStep: 400, neutralMaxL: 0.99, shadowStrength: 1 };

/** name → [L, C, h] for every primitive (gray-light-*, gray-dark-*, <hue>-*) */
export const primitives = {
  ...Object.fromEntries(Object.entries(grayLight).map(([s, L]) => [`gray-light-${s}`, [L, 0, 0]])),
  ...Object.fromEntries(Object.entries(grayDark).map(([s, L]) => [`gray-dark-${s}`, [L, 0, 0]])),
  ...Object.fromEntries(
    Object.entries(hues).flatMap(([name, [h, steps]]) =>
      Object.entries(steps).map(([s, [L, C]]) => [`${name}-${s}`, [L, C, h]]),
    ),
  ),
};

const both = (spec) => [spec, spec];
const statusTones = { success: 'green', warning: 'yellow', danger: 'coral', info: 'blue' };
export const categoryHues = [
  'green',
  'yellow',
  'coral',
  'blue',
  'purple',
  'cobalt',
  'teal',
  'orange',
  'pink',
];
/** The semantic tokens: name → [light spec, dark spec]. */
export const semantic = {
  bg: ['gray-light-100', 'gray-dark-100'],
  'bg-sunken': ['gray-light-200', 'gray-dark-50'],
  surface: ['gray-light-50', 'gray-dark-200'],
  'surface-raised': ['gray-light-50', 'gray-dark-300'],
  'surface-muted': ['gray-light-300', 'gray-dark-400'],
  'surface-inverse': ['gray-light-800', 'gray-dark-900'],
  scrim: ['gray-light-950/0.24', 'black/0.5'],
  text: ['gray-light-950', 'gray-dark-950'],
  'text-secondary': ['gray-light-700', 'gray-dark-800'],
  'text-tertiary': ['gray-light-600', 'gray-dark-700'],
  'text-placeholder': ['gray-light-500', 'gray-dark-600'],
  'text-disabled': ['gray-light-500', 'gray-dark-600'],
  'text-inverse': ['gray-light-50', 'gray-dark-100'],
  // Secondary text and a faint fill on an inverse surface (a selected solid row): alpha lives here, not in classes.
  'text-inverse-secondary': ['gray-light-50/0.75', 'gray-dark-100/0.75'],
  'fill-inverse': ['gray-light-50/0.15', 'gray-dark-100/0.15'],
  // Off track of a muted control, plus recessed track and active thumb for segmented controls.
  'track-off': ['gray-light-400', 'gray-dark-500'],
  'track-surface': ['gray-light-300', 'gray-dark-200'],
  'track-thumb': ['gray-light-50', 'gray-dark-400'],
  'border-subtle': ['gray-light-950/0.05', 'white/0.04'],
  border: ['gray-light-950/0.08', 'white/0.07'],
  'border-strong': ['gray-light-950/0.13', 'white/0.11'],
  // The edge of a soft field (EL1, dark variant A): light fields are a fill with no line; in dark the fill sits so close to
  // the page that the field takes one faint line. Between border-subtle and border, settled by the field-edge rules below.
  'field-edge': ['gray-light-950/0', 'white/0.06'],
  // The line of a framed tray (BentoGrid, WellCard). Its fill is already darker than the page in light, so the line only
  // closes the shape and is lighter than border-subtle; in dark the fill sits close to the page and the line stays.
  'tray-edge': ['gray-light-950/0.03', 'white/0.04'],
  'fill-hover': ['gray-light-950/0.05', 'white/0.05'],
  'fill-pressed': ['gray-light-950/0.08', 'white/0.08'],
  'fill-selected': ['gray-light-950/0.09', 'white/0.1'],
  // Focus (IL1): one mark per element. A control wears a 2px band in this mid neutral; a text field keeps a quiet edge (the
  // value of border) and adds the halo, because its caret already says where the typing goes.
  'focus-ring': ['gray-light-550', 'gray-dark-650'],
  'focus-field-border': ['gray-light-950/0.08', 'white/0.07'],
  'focus-field-halo': ['gray-light-950/0.07', 'white/0.09'],
  ...Object.fromEntries(
    Object.entries(statusTones).flatMap(([tone, h]) => [
      [tone, [`${h}-400`, `${h}-300`]],
      [`${tone}-text`, [`${h}-500`, `${h}-200`]],
      [`${tone}-wash`, [`${h}-50`, `${h}-800`]],
      [`${tone}-edge`, [`${h}-100`, `${h}-600`]],
      [`${tone}-solid`, both(tone === 'danger' ? `${h}-400` : `${h}-300`)],
      [`${tone}-on`, both(tone === 'danger' ? 'gray-light-50' : `${h}-900`)],
    ]),
  ),
  ...Object.fromEntries(
    categoryHues.flatMap((h) => [
      [`category-${h}`, both(`${h}-300`)],
      [`category-${h}-face`, both(`${h}-100`)],
      [`category-${h}-edge`, both(`${h}-300/0.4`)],
      [`category-${h}-ink`, both(`${h}-900`)],
      [`category-${h}-text`, [`${h}-500`, `${h}-100`]],
    ]),
  ),
  'syntax-keyword': ['pink-500', 'pink-200'],
  'syntax-string': ['green-500', 'green-200'],
  'syntax-property': ['blue-500', 'blue-200'],
  'syntax-number': ['orange-500', 'orange-300'],
  'syntax-function': ['cobalt-500', 'cobalt-300'],
  'syntax-type': ['teal-500', 'teal-300'],
  'syntax-comment': ['gray-light-600', 'gray-dark-700'],
  // Interactive terminal ANSI 16-color palette and selection fill (#142). Background, foreground and cursor reuse surface and text.
  'terminal-black': ['gray-light-900', 'gray-dark-400'],
  'terminal-red': ['coral-500', 'coral-200'],
  'terminal-green': ['green-500', 'green-300'],
  'terminal-yellow': ['yellow-500', 'yellow-300'],
  'terminal-blue': ['blue-500', 'blue-300'],
  'terminal-magenta': ['pink-500', 'pink-200'],
  'terminal-cyan': ['teal-500', 'teal-300'],
  'terminal-white': ['gray-light-400', 'gray-dark-900'],
  'terminal-bright-black': ['gray-light-600', 'gray-dark-700'],
  'terminal-bright-red': ['coral-600', 'coral-100'],
  'terminal-bright-green': ['green-600', 'green-100'],
  'terminal-bright-yellow': ['yellow-600', 'yellow-100'],
  'terminal-bright-blue': ['blue-600', 'blue-100'],
  'terminal-bright-magenta': ['pink-600', 'pink-100'],
  'terminal-bright-cyan': ['teal-600', 'teal-100'],
  'terminal-bright-white': ['gray-light-300', 'gray-dark-950'],
  'terminal-selection': ['blue-75', 'blue-750'],
  // Fixed colours for media, swatches, and editor handles. They do not follow the theme on purpose:
  // text on a photo stays white, and a swatch keeps a subtle black hairline.
  'media-on': both('white/1'),
  'media-scrim': both('black/0.55'),
  'media-shade': both('black/1'),
  'swatch-edge': both('black/0.1'),
  'control-thumb': both('gray-light-50'),
  'canvas-handle': both('gray-light-50'),
};

const themeOf = (i) =>
  Object.fromEntries(Object.entries(semantic).map(([k, pair]) => [k, pair[i]]));

export const themes = { light: themeOf(0), dark: themeOf(1) };

/* ── Contrast (FOUNDATION.md, Contrast) ─────────────────
   [foreground, background, minimum, note, level?]. Only the core text and the labels on fills fail the build; every
   other pair is reported ('warn'). text-disabled is not measured. A background may be "<token>@<token>". */
const tone4 = ['success', 'warning', 'danger', 'info'];
/* Tone state faces (#152). Hover and pressed on a toned face are that face moved toward its own ink, never a neutral
   layer: the solid face moves toward its on colour, the wash toward its text. The mix is in OKLab, so the hue of the face
   stays and only lightness (and a little chroma) moves. The steps are the neutral ones (fill-hover 5%, fill-pressed 8%).
   Each entry is name → [face, ink, step]; the token engine emits them per theme as references to the face and ink, so
   the increased-contrast branch and an overridden primitive follow. */
export const toneStateSteps = { hover: 0.05, pressed: 0.08 };
/* danger-solid carries a white label and its ink is white, so every step lightens the face and lowers the label's
   contrast: at 8% white on coral-400 is 4.27:1, under the 4.5 floor. Its steps are the largest that keep 4.5 (pressed 5%)
   with hover one step lighter than the face can still be seen (4%, lightness +0.018).
   warning-wash in light moves toward amber text that sits close to the 4.5 floor on the bare wash: at 8% the text on
   the pressed wash would be 4.49:1. Its pressed step is 7% (4.55:1, which passes), still past the hover (5%) so press
   reads deeper than hover. */
const toneStateStepOverride = {
  'danger-solid': { hover: 0.04, pressed: 0.05 },
  'warning-wash': { pressed: 0.07 },
};
/* A category face (a hued chip) is the same: its pale face moved toward its own ink by the neutral steps, per hue. */
export const toneStates = Object.fromEntries([
  ...tone4.flatMap((t) =>
    [
      ['solid', `${t}-solid`, `${t}-on`],
      ['wash', `${t}-wash`, `${t}-text`],
    ].flatMap(([face, faceToken, ink]) =>
      Object.entries({ ...toneStateSteps, ...toneStateStepOverride[faceToken] }).map(
        ([state, step]) => [`${t}-${face}-${state}`, [faceToken, ink, step]],
      ),
    ),
  ),
  ...categoryHues.flatMap((h) =>
    Object.entries(toneStateSteps).map(([state, step]) => [
      `category-${h}-face-${state}`,
      [`category-${h}-face`, `category-${h}-ink`, step],
    ]),
  ),
]);
/**
 * The increased-contrast branch (`prefers-contrast: more`, or `data-contrast="more"` as a manual override): the tokens
 * that carry hairlines, status edges and quiet text (secondary, tertiary and placeholder) are raised, everything else keeps its theme value. Borders reach 3:1 against the
 * adjacent surface (WCAG 1.4.11), secondary and tertiary text reach 7:1, and placeholder text reaches 4.5:1.
 */
export const contrastMore = {
  light: {
    'border-subtle': 'gray-light-950/0.5',
    border: 'gray-light-950/0.6',
    'border-strong': 'gray-light-950/0.7',
    'field-edge': 'gray-light-950/0.5',
    'tray-edge': 'gray-light-950/0.5',
    'swatch-edge': 'black/0.5',
    // The edge of a status (an invalid field) takes the step of its text.
    ...Object.fromEntries(Object.entries(statusTones).map(([t, h]) => [`${t}-edge`, `${h}-500`])),
    'text-secondary': 'gray-light-900',
    'text-tertiary': 'gray-light-800',
    'text-placeholder': 'gray-light-700',
    'focus-ring': 'gray-light-950',
    'focus-field-border': 'gray-light-950/0.6',
    'focus-field-halo': 'gray-light-950/0.5',
  },
  dark: {
    'border-subtle': 'white/0.5',
    border: 'white/0.6',
    'border-strong': 'white/0.7',
    'field-edge': 'white/0.5',
    'tray-edge': 'white/0.5',
    'swatch-edge': 'white/0.5',
    ...Object.fromEntries(Object.entries(statusTones).map(([t, h]) => [`${t}-edge`, `${h}-200`])),
    'text-secondary': 'gray-dark-900',
    'text-tertiary': 'gray-dark-800',
    'text-placeholder': 'gray-dark-700',
    'focus-ring': 'gray-dark-950',
    'focus-field-border': 'white/0.6',
    'focus-field-halo': 'white/0.5',
  },
};
/**
 * Forced colours (Windows high contrast, `forced-colors: active`): every semantic colour becomes a system colour, so a part
 * that reads tokens needs no rule of its own. Four roles, and nothing else is chosen here:
 *   Canvas      paper: every surface, wash and face, and what is written on ink
 *   CanvasText  ink: text, every edge, the ink face, and each status or category mark (the hue goes, the shape stays)
 *   GrayText    what is not available, and a placeholder
 *   Highlight   what is selected, and focus
 * A hover or pressed layer paints nothing: the pointer already says where it is. Colours that are content (media, scrim, the
 * handle on a colour plane) keep their value.
 */
const forcedRoles = {
  Canvas:
    /^(bg|bg-sunken|surface|surface-raised|surface-muted|text-inverse|text-inverse-secondary|control-thumb|track-.*|.*-(wash|on|face))$/,
  GrayText: /^(text-disabled|text-placeholder)$/,
  Highlight: /^(fill-selected|focus-.*|terminal-selection)$/,
  transparent: /^(fill-hover|fill-pressed|fill-inverse)$/,
};
const forcedContent = /^(media-.*|scrim|canvas-handle)$/;
export const forcedColors = Object.fromEntries(
  Object.keys(semantic)
    .filter((name) => !forcedContent.test(name))
    .map((name) => [
      name,
      Object.keys(forcedRoles).find((role) => forcedRoles[role].test(name)) ?? 'CanvasText',
    ]),
);
/** The depth shadows and thumbs in forced colours: a blur in a system colour says nothing, so each is one line around the shape. */
export const forcedDepth = '0 0 0 1px CanvasText';

/** Rules for the increased-contrast branch: [foreground, background, minimum ratio, note]. A failure fails the token build. */
export const contrastMoreRules = [
  ...[
    'border-subtle',
    'border',
    'border-strong',
    'field-edge',
    'swatch-edge',
    ...tone4.map((t) => `${t}-edge`),
    'focus-field-border',
    'focus-field-halo',
  ].flatMap((b) =>
    ['bg', 'bg-sunken', 'surface', 'surface-raised'].map((s) => [b, s, 3, `${b} against ${s}`]),
  ),
  ...['text-secondary', 'text-tertiary'].flatMap((t) =>
    ['bg', 'bg-sunken', 'surface', 'surface-raised'].map((s) => [t, s, 7, `${t} on ${s}`]),
  ),
  // Placeholder stays quieter than entered text but reaches the body floor, one step below text-tertiary.
  ...['bg', 'bg-sunken', 'surface', 'surface-raised'].map((s) => [
    'text-placeholder',
    s,
    4.5,
    `text-placeholder on ${s}`,
  ]),
];

export const contrastRules = [
  ...['bg', 'surface', 'surface-raised'].map((bg) => ['text', bg, 4.5, 'text on bg and surfaces']),
  ...['bg', 'surface', 'surface-raised'].map((bg) => [
    'text-secondary',
    bg,
    4.5,
    'secondary text on bg and surfaces',
  ]),
  ['text-inverse', 'surface-inverse', 4.5, 'label on the ink fill (primary button)'],
  ...tone4.map((t) => [`${t}-on`, `${t}-solid`, 4.5, 'label on a status fill']),
  ...tone4.flatMap((t) =>
    ['hover', 'pressed'].map((s) => [
      `${t}-on`,
      `${t}-solid-${s}`,
      4.5,
      `label on a ${s} status fill`,
    ]),
  ),

  // Pairs the axe sweep measures are hard rules. Tertiary text reads on every surface, the muted fill and the
  // pressed and selected layers; the selected layer over the raised surface is the one place it is too faint (dark), so
  // there the row uses secondary text.
  ...[
    'bg',
    'surface',
    'surface-raised',
    'surface-muted',
    'fill-pressed@bg',
    'fill-pressed@surface',
    'fill-selected@surface',
  ].map((bg) => ['text-tertiary', bg, 4.5, 'meta text']),
  [
    'text-secondary',
    'fill-selected@surface-raised',
    4.5,
    'secondary text on a selected row over a raised surface',
  ],
  ...['success-wash', 'danger-wash'].flatMap((w) => [
    ['syntax-comment', w, 4.5, 'comment on a diff line'],
    ['syntax-keyword', w, 4.5, 'keyword on a diff line'],
  ]),
  ...categoryHues.map((h) => [
    `category-${h}-ink`,
    `category-${h}`,
    4.5,
    'initials on a category mark (avatar)',
  ]),
  ['info-on', 'info-solid', 4.5, 'label on an info solid fill'],
  ['info-text', 'surface', 4.5, 'info text on the surface'],
  ['info-text', 'surface-raised', 4.5, 'info text on the raised surface'],
  ['text', 'bg-sunken', 4.5, 'text on a sunken area', 'warn'],
  ['text-secondary', 'bg-sunken', 4.5, 'secondary text on a sunken area', 'warn'],
  ['text', 'fill-selected@surface', 4.5, 'selected row', 'warn'],
  ...tone4.flatMap((t) => [
    [`${t}-text`, 'bg', 4.5, 'status text on bg', 'warn'],
    [`${t}-text`, 'surface', 4.5, 'status text on surface', 'warn'],
    [`${t}-text`, `${t}-wash`, 4.5, 'status text on its wash', 'warn'],
    [`${t}-text`, `${t}-wash-hover`, 4.5, 'status text on its hovered wash', 'warn'],
    [`${t}-text`, `${t}-wash-pressed`, 4.5, 'status text on its pressed wash', 'warn'],
    [t, 'surface', 3, 'status mark on surface', 'warn'],
  ]),
  ...categoryHues.flatMap((h) => [
    [`category-${h}`, 'surface', 3, 'category mark on surface', 'warn'],
    [`category-${h}-ink`, `category-${h}-face`, 4.5, 'ink on a category face', 'warn'],
    [
      `category-${h}-ink`,
      `category-${h}-face-hover`,
      4.5,
      'ink on a hovered category face',
      'warn',
    ],
    [
      `category-${h}-ink`,
      `category-${h}-face-pressed`,
      4.5,
      'ink on a pressed category face',
      'warn',
    ],
    [`category-${h}-text`, 'surface', 4.5, 'category text on the surface', 'warn'],
    [`category-${h}-text`, 'surface-raised', 4.5, 'category text on the raised surface', 'warn'],
  ]),
  ...['keyword', 'string', 'property', 'number', 'function', 'type', 'comment'].map((s) => [
    `syntax-${s}`,
    'surface',
    4.5,
    'syntax on the code surface',
    'warn',
  ]),
  ...[
    'red',
    'green',
    'yellow',
    'blue',
    'magenta',
    'cyan',
    'bright-black',
    'bright-red',
    'bright-green',
    'bright-yellow',
    'bright-blue',
    'bright-magenta',
    'bright-cyan',
  ].map((c) => [`terminal-${c}`, 'surface', 4.5, 'terminal ANSI color on surface']),
  ['text', 'terminal-selection', 7, 'terminal text on selection fill'],
  // The focus band has no caret beside it, so it carries 3:1 on every surface a control sits on.
  ...['bg', 'bg-sunken', 'surface', 'surface-raised', 'surface-muted'].map((s) => [
    'focus-ring',
    s,
    3,
    `focus band on ${s}`,
  ]),
  // The dark field edge has to read as a line from both of its sides: against the field fill, and against the page, where
  // the fill alone is 1.03:1. On surface and surface-raised the fill step (1.08 and 1.15) carries the field. Light has no edge.
  ['field-edge', 'bg-sunken', 1.1, 'field edge on the field fill', 'warn:light'],
  ['bg', 'field-edge@bg-sunken', 1.06, 'field edge against the page', 'warn:light'],
  ['bg-sunken', 'surface', 1.08, 'field fill on a surface'],
  ['bg-sunken', 'surface-raised', 1.08, 'field fill on a raised surface'],
  ['text', 'track-surface', 4.5, 'text on control track'],
  ['text-secondary', 'track-surface', 4.5, 'secondary text on control track'],
  ['text', 'track-thumb', 4.5, 'active label on control thumb'],
];

/**
 * The neutral fill inside a selected item (the ink face with paper text), at rest and in each interaction state: the share of
 * the theme's own text colour mixed into the ink. The mix moves the fill away from the paper text, and each state moves it
 * further, so a text role reads at least as well on the fill as on the ink around it and a pressed control keeps its shape.
 * A fill moved toward the paper would leave secondary text under 4.5:1 from a share of about 0.1.
 */
export const inverseFill = {
  rest: 0.3,
  'fill-hover': 0.45,
  'fill-pressed': 0.55,
  'fill-selected': 0.6,
};

/* ── Dimension & effect scales ───────────────────────────────────── */
// Space (FOUNDATION.md): names are pixels (p-12 is 12px). The canonical ladder below is primary: 4px apart up to 32,
// then 48, 64 and 96. 20 and 28 sit on it so role proportions such as a 20 head gap inside a 24 inset can be named;
// 6, 10 and 14 stay in the raw scale for component micro-geometry only. Tailwind's --spacing is 1px, and the gateway
// allows only canonical steps for padding, margin and gap.
export const spaceCanonical = [0, 4, 8, 12, 16, 20, 24, 28, 32, 48, 64, 96];
export const space = Object.fromEntries(
  [0, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 80, 96].map((n) => [
    n,
    n,
  ]),
);
// Semantic space: size steps (gap-xs … gap-5xl) for the Polar Orbit steps 4 to 96 plus unified surface paddings
// synced 1:1 with inset (pad-card-sm = inset.compact 16, pad-card = inset.regular 24). 20 and 28 get no size step:
// a role that needs them points at the raw step (--cs-space-20, --cs-space-28).
// Tailwind exposes clean short aliases (gap-xs…gap-5xl, p-card-sm, p-card, p-panel, py-section, py-section-lg, px-page);
// legacy gap-gap-* / p-pad-* / p-inset-* names remain as shims pointing to the same CSS variables.
export const spaceSemantic = {
  'gap-xs': 4,
  'gap-sm': 8,
  'gap-md': 12,
  'gap-lg': 16,
  'gap-xl': 24,
  'gap-2xl': 32,
  'gap-3xl': 48,
  'gap-4xl': 64,
  'gap-5xl': 96,
  'pad-control-x': 12,
  'pad-control-y': 6,
  'pad-card-sm': 16,
  'pad-card': 24,
  'pad-panel': 24,
  'pad-section': 48,
  'pad-section-lg': 64,
  'pad-page': 48,
};
// Space roles: what a gap or an inset is for, not how big it is (SPACE-ROLES v4). The grammar, archetypes and app code
// name roles (gap-header-body, p-dialog); each role points at a size step per density. :root holds the default
// (--cs-space-<role>, Tailwind --spacing-<role>); data-density="compact" and data-density="spacious" on the root set the
// other two. data-density="desktop" is about field heights only (densityDesktop) and keeps the default spacing.
// Names: a singular word is the inside of that thing (p-card), a plural is the space between equals (gap-cards), A-B is
// the space between two different parts in reading order (gap-icon-text) and <part>-items the space between the mixed
// items of one part (gap-header-items). Words, their reading order and the two modifiers (-sm, -side) are checked by
// G-9 in `pnpm ir` (packages/ir/src/foundation/space-role-grammar.ts).
// A role is one of four shapes:
// - { compact, default, spacious }: px per density.
// - { x, y }: a two-axis inset. p-<role>, px-, py-, pt-, pb-, ps- and pe-<role> are static Tailwind utilities; there is no
//   --spacing-<role>, because a spacing value would make Tailwind emit a second padding declaration next to the utility.
// - { alias }: the role reads the target role's variable and has no value of its own (G-10).
// - { ratio }: a part of a surface, sized as a ratio of the surface inset (surfaceRatioSpace). Each density takes the
//   ratio of the `card` inset of that density, so the default is the value for a 24px inset (G-11).
// `pad` marks the five roles that already shipped as surface paddings (--cs-pad-*, p-card …): their CSS variable
// reuses that value and their Tailwind name is the existing alias. `kind: 'both'` (divider) goes with gap-* and p-*:
// a line has no inside, so the space is the same on both of its sides.
// Ordering rules between roles (title-desc < label-field <= chips …) are checked by `pnpm ir` in every density (G-8).
// Spacious widens only the space between surfaces; insides keep default proportions. So every inset and every gap
// used inside a surface has spacious = default, and only cards, columns, sections, page-sections, turns, section and
// page grow.
export const spaceRoles = {
  // Insets: p-*, px-*, py-*.
  chip: { kind: 'inset', compact: 4, default: 8, spacious: 8 },
  option: { kind: 'inset', compact: 8, default: 12, spacious: 12 },
  cell: {
    kind: 'inset',
    x: { compact: 12, default: 16, spacious: 16 },
    y: { compact: 4, default: 8, spacious: 8 },
  },
  bubble: {
    kind: 'inset',
    x: { compact: 12, default: 16, spacious: 16 },
    y: { compact: 8, default: 12, spacious: 12 },
  },
  tooltip: { kind: 'inset', compact: 8, default: 12, spacious: 12 },
  alert: { kind: 'inset', compact: 8, default: 12, spacious: 12 },
  popover: { kind: 'inset', compact: 12, default: 16, spacious: 16 },
  'card-sm': { kind: 'inset', compact: 12, default: 16, spacious: 16, pad: 'pad-card-sm' },
  card: { kind: 'inset', compact: 16, default: 24, spacious: 24, pad: 'pad-card' },
  dialog: { kind: 'inset', compact: 16, default: 24, spacious: 24 },
  panel: { kind: 'inset', compact: 16, default: 24, spacious: 24, pad: 'pad-panel' },
  // Top bar, action bar, pane footer. A bar whose height is a shell size takes px-bar alone.
  bar: {
    kind: 'inset',
    x: { compact: 12, default: 16, spacious: 16 },
    y: { compact: 8, default: 12, spacious: 12 },
  },
  tray: { kind: 'inset', compact: 4, default: 4, spacious: 4 },
  // Above the first and below the last line of code. The sides belong to the lines, whose tints reach the edge.
  'code-body': { kind: 'inset', compact: 4, default: 8, spacious: 8 },
  section: { kind: 'inset', compact: 32, default: 48, spacious: 64, pad: 'pad-section' },
  page: { kind: 'inset', compact: 24, default: 48, spacious: 64, pad: 'pad-page' },
  // Above and below a horizontal rule.
  divider: { kind: 'both', compact: 16, default: 24, spacious: 24 },
  // Gaps: gap-*. Text.
  'title-desc': { kind: 'gap', compact: 2, default: 4, spacious: 4 },
  // Around a display title the same relationship needs more air: text-display-lg takes the first, text-display the second.
  'display-desc': { kind: 'gap', compact: 12, default: 16, spacious: 16 },
  'display-desc-sm': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  'label-field': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  'label-field-side': { kind: 'gap', compact: 12, default: 16, spacious: 16 },
  'label-value': { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  'field-help': { kind: 'gap', compact: 4, default: 4, spacious: 4 },
  // One line.
  'icon-text': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  'icon-text-sm': { kind: 'gap', compact: 4, default: 4, spacious: 4 },
  'media-text': { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  chips: { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  // The gap between buttons is the gap inside them, between their icon and label.
  buttons: { kind: 'gap', alias: 'icon-text' },
  'buttons-sm': { kind: 'gap', alias: 'icon-text-sm' },
  'button-groups': { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  'icon-buttons': { kind: 'gap', compact: 2, default: 4, spacious: 4 },
  // Lists.
  rows: { kind: 'gap', compact: 0, default: 0, spacious: 0 },
  'text-rows': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  options: { kind: 'gap', compact: 2, default: 4, spacious: 4 },
  'row-groups': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  // Forms.
  fields: { kind: 'gap', compact: 12, default: 16, spacious: 16 },
  fieldsets: { kind: 'gap', compact: 24, default: 32, spacious: 32 },
  // Inside a surface.
  'header-items': { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  'footer-items': { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  'header-body': { kind: 'gap', ratio: 5 / 6 },
  blocks: { kind: 'gap', ratio: 0.7 },
  'body-footer': { kind: 'gap', ratio: 1 / 2 },
  // Layout.
  'bento-tiles': { kind: 'gap', compact: 4, default: 4, spacious: 4 },
  tiles: { kind: 'gap', compact: 8, default: 12, spacious: 12 },
  cards: { kind: 'gap', compact: 12, default: 16, spacious: 32 },
  columns: { kind: 'gap', compact: 24, default: 32, spacious: 48 },
  'heading-content': { kind: 'gap', compact: 12, default: 16, spacious: 16 },
  sections: { kind: 'gap', compact: 24, default: 28, spacious: 48 },
  'page-sections': { kind: 'gap', compact: 32, default: 48, spacious: 96 },
  // Conversation.
  turns: { kind: 'gap', compact: 16, default: 24, spacious: 32 },
  'turn-items': { kind: 'gap', compact: 4, default: 8, spacious: 8 },
  'tool-rows': { kind: 'gap', compact: 0, default: 0, spacious: 0 },
  // Floating. Components pass it to Radix as a number (ANCHOR_GAP), so it is the same in every density.
  'anchor-popup': { kind: 'gap', compact: 8, default: 8, spacious: 8 },
};
// The inset that sizes the ratio roles in each density.
export const surfaceRatioInset = 'card';
/** The ratio roles: header-body, blocks and body-footer as a share of the surface inset. */
export const surfaceRatios = Object.fromEntries(
  Object.entries(spaceRoles).flatMap(([role, spec]) =>
    'ratio' in spec ? [[role, spec.ratio]] : [],
  ),
);
/** px of a ratio role inside a surface whose inset is `insetPx`: the ratio of the inset, snapped to 4px, ties up. */
export function surfaceRatioSpace(role, insetPx) {
  const ratio = surfaceRatios[role];
  if (ratio === undefined) throw new Error(`${role} is not a ratio space role`);
  // The epsilon keeps 5/6 x 24 = 19.999… on 20 and an exact half (1/2 x 12 = 6) going up.
  return Math.floor((ratio * insetPx) / 4 + 0.5 + 1e-9) * 4;
}
// Density steps: one step of the ladder that narrows with compact density, named by its default size (step-12 is 12, and 8
// in compact). They are for the sizes beside a role in one component: when md is px-bubble, sm is px-step-12, so the two do
// not meet at 12 when the role narrows. A raw step (px-12) has one size in every density and names no relation to one.
export const densitySteps = {
  4: { compact: 2, default: 4, spacious: 4 },
  8: { compact: 4, default: 8, spacious: 8 },
  12: { compact: 8, default: 12, spacious: 12 },
  16: { compact: 12, default: 16, spacious: 16 },
  24: { compact: 16, default: 24, spacious: 24 },
  32: { compact: 24, default: 32, spacious: 32 },
  48: { compact: 32, default: 48, spacious: 48 },
};
// The insets a surface states with `surface-inset-<px>`: the density steps from 8 to 32, named by their default size. The utility
// sets the three ratio roles and the padding `p-surface` for everything inside that surface, so gap-blocks is 12 in a 16px
// card and 16 in a 24px one; a nested surface states its own inset. 8 is the smallest surface (AgentRequest permission xs).
// The stated inset narrows in compact density as the inset roles do (24 is 16, as `card`), so a surface stays in proportion
// with its padding when that padding is p-surface or a role of the same sizes (p-card in surface-inset-24). A raw step
// beside it (p-24) would stay behind; the gateway rule space.surface-inset reports it.
// The ratio values are written at build time because CSS round() is newer than the oldest supported Chrome (113,
// FOUNDATION.md).
export const surfaceInsetScale = Object.fromEntries(
  Object.entries(densitySteps).filter(([step]) => Number(step) >= 8 && Number(step) <= 32),
);
export const surfaceInsets = Object.keys(surfaceInsetScale).map(Number);
// Paddings that are no role but follow density too. section-lg is the size above section, which reaches 64 in spacious.
// container-* are the insets of PageContainer: above and below, at the sides, and at the sides on a narrow page. They are
// no page role (48), and their compact and spacious values are the ones its fixed rhythms already have (compact 16,
// editorial 48; editorial gutters 24 and 48), so the page inset grows with the space between sections. The insets
// cs-inset-compact and cs-inset-regular are the card-sm and card paddings.
export const spaceFollowers = {
  'pad-section-lg': { compact: 48, default: 64, spacious: 96 },
  'container-y': { compact: 16, default: 24, spacious: 48 },
  'container-x': { compact: 24, default: 32, spacious: 48 },
  'container-x-sm': { compact: 12, default: 16, spacious: 24 },
  // The step above `cards` in the gap prop of the card layouts (AutoGrid, BentoGrid, MasonryGrid, ScrollRail, Switcher). It
  // grows with cards, so xl stays wider than lg in spacious.
  'layout-gap-xl': { compact: 16, default: 24, spacious: 48 },
};
const insetFollowers = { compact: 'card-sm', regular: 'card' };
const SPACE_DENSITY_KEYS = ['compact', 'default', 'spacious'];
const densityValues = (pick) => Object.fromEntries(SPACE_DENSITY_KEYS.map((d) => [d, pick(d)]));
/**
 * Every role resolved to px per density: an alias takes its target's values, a ratio role the ratio of the `card` inset,
 * a two-axis role its x values (with `y` beside them). Readers that need numbers read this, never spaceRoles.
 */
export const spaceRoleScale = Object.fromEntries(
  Object.entries(spaceRoles).map(([role, spec]) => {
    const kind = spec.kind;
    if ('alias' in spec) {
      const target = spaceRoles[spec.alias];
      return [role, { kind, ...densityValues((d) => target[d]), alias: spec.alias }];
    }
    if ('ratio' in spec) {
      const inset = spaceRoles[surfaceRatioInset];
      return [
        role,
        { kind, ...densityValues((d) => surfaceRatioSpace(role, inset[d])), ratio: spec.ratio },
      ];
    }
    if ('x' in spec) return [role, { kind, ...spec.x, y: { ...spec.y } }];
    return [role, { ...spec }];
  }),
);

/* Density levels. The theme editor has five: -2 compact, -1, 0 default, 1 and 2 spacious. The two in between take the
   ladder step nearest the middle of their neighbours, and the default when the middle is as far from both. So level -1
   tightens the insets of the large surfaces and the space between groups first and keeps the small gaps, and level 1
   widens cards, sections, page sections and turns, while columns and the section and page insets (which have no step
   between default and spacious) wait for level 2. Heights are not here: levels 1 and 2 keep the default heights. */
export const densityLevels = [-2, -1, 0, 1, 2];
// Roles whose middle step would break the role order (G-8): fieldsets at 28 would be under twice the 16px fields.
const levelKeepsDefault = { '-1': ['fieldsets'] };
function levelValue(values, level) {
  if (level === 0) return values.default;
  const far = level < 0 ? values.compact : values.spacious;
  if (Math.abs(level) === 2) return far;
  const middle = (values.default + far) / 2;
  const between = spaceCanonical.filter(
    (n) => n >= Math.min(values.default, far) && n <= Math.max(values.default, far),
  );
  return [values.default, ...between].reduce((best, n) =>
    Math.abs(n - middle) < Math.abs(best - middle) ? n : best,
  );
}
/** Every role at a density level in px (`y` beside x for a two-axis role): the numbers G-8 checks at all five levels. */
export function spaceRolesAt(level) {
  const kept = levelKeepsDefault[level] ?? [];
  const at = (values) => levelValue(values, level);
  const inset = at(spaceRoleScale[surfaceRatioInset]);
  return Object.fromEntries(
    Object.entries(spaceRoleScale).map(([role, r]) => {
      if (r.ratio !== undefined) return [role, { px: surfaceRatioSpace(role, inset) }];
      const px = kept.includes(r.alias ?? role) ? r.default : at(r);
      return [role, r.y === undefined ? { px } : { px, y: at(r.y) }];
    }),
  );
}
/**
 * The CSS variables density sets, without the prefix, in px at a level: roles (a role that reuses a surface padding sets
 * that padding; an alias reads its target and is not here), the paddings beside them, the density steps, and the surface
 * insets with their ratio roles.
 */
export function densitySpaceVars(level) {
  const out = {};
  const roles = spaceRolesAt(level);
  for (const [role, { px, y }] of Object.entries(roles)) {
    const { alias, pad } = spaceRoleScale[role];
    if (alias !== undefined) continue;
    if (y !== undefined) {
      out[`space-${role}-x`] = px;
      out[`space-${role}-y`] = y;
    } else out[pad ?? `space-${role}`] = px;
  }
  for (const [name, values] of Object.entries(spaceFollowers))
    out[name] = levelValue(values, level);
  for (const [name, role] of Object.entries(insetFollowers))
    for (const axis of ['y', 'x']) out[`inset-${name}-${axis}`] = roles[role].px;
  for (const [name, values] of Object.entries(densitySteps))
    out[`step-${name}`] = levelValue(values, level);
  for (const [name, values] of Object.entries(surfaceInsetScale)) {
    const inset = levelValue(values, level);
    out[`surface-inset-${name}`] = inset;
    for (const role of Object.keys(surfaceRatios))
      out[`surface-inset-${name}-${role}`] = surfaceRatioSpace(role, inset);
  }
  return out;
}
// Line widths only, never spacing.
export const stroke = { hair: 0.5, 1: 1, '1_5': 1.5, 2: 2 };

// Container insets: compact for nested lists and inline cards, regular for cards, dialogs and panels.
export const inset = { compact: [16, 16], regular: [24, 24] };

// Radius: smooth Caustic squircle corners, scaled by --cs-corner-scale at render time (squircle corners).
export const radius = { none: 0, xs: 6, sm: 10, md: 14, lg: 18, xl: 24, full: 999 };
// --cs-corner-scale: where CSS corner-shape exists the radius tokens are scaled by `squircle`; elsewhere by `round`, the
// best-fit circular arc (0.57 of the squircle's corner size: 1.65 x 0.57 = 0.9405, rounded to 0.941). See token-engine.mjs.
export const corner = { squircle: 1.65, round: 0.941 };

export const size = {
  control: { xs: 20, sm: 24, md: 28, lg: 32, xl: 40, '2xl': 48 },
  'control-compact': { xs: 18, sm: 22, md: 24, lg: 28, xl: 36, '2xl': 44 },
  // Polar/Linear 36px default field & button ladder; field-compact steps down one notch (used by compact density and inline SettingsRow).
  field: { xs: 28, sm: 32, md: 36, lg: 40 },
  'field-compact': { xs: 24, sm: 28, md: 32, lg: 36 },
  icon: { xs: 12, sm: 14, md: 16, lg: 20, xl: 24 },
  // Fixed component geometry. Every dimension a component uses is a token.
  component: {
    check: 18,
    'radio-dot': 8,
    'progress-h': 6,
    presence: 8,
    // Switch: four distinct tracks, each a capsule thumb inset 2px. Travel = track − 4 − thumb width;
    // pressed, the thumb widens and the on thumb moves back by the same amount (press-travel = track − 4 − press).
    'switch-xs-w': 28,
    'switch-xs-h': 16,
    'switch-xs-thumb': 12,
    'switch-xs-thumb-w': 16,
    'switch-xs-travel': 8,
    'switch-xs-press': 20,
    'switch-xs-press-travel': 4,
    'switch-sm-w': 34,
    'switch-sm-h': 20,
    'switch-sm-thumb': 16,
    'switch-sm-thumb-w': 20,
    'switch-sm-travel': 10,
    'switch-sm-press': 24,
    'switch-sm-press-travel': 6,
    'switch-md-w': 40,
    'switch-md-h': 24,
    'switch-md-thumb': 20,
    'switch-md-thumb-w': 24,
    'switch-md-travel': 12,
    'switch-md-press': 30,
    'switch-md-press-travel': 6,
    'switch-lg-w': 48,
    'switch-lg-h': 28,
    'switch-lg-thumb': 24,
    'switch-lg-thumb-w': 28,
    'switch-lg-travel': 16,
    'switch-lg-press': 36,
    'switch-lg-press-travel': 8,
    // Segmented control: track padding and the segment height per size (outer = segment + 2 × pad).
    'segment-pad': 2,
    'segment-xs': 24,
    'segment-sm': 28,
    'segment-md': 32,
    'segment-lg': 36,
    // Tag input: block padding at sm and md.
    'tag-input-pad-sm': 4,
    'tag-input-pad-md': 6,
    'avatar-xs': 16,
    'avatar-sm': 26,
    'avatar-md': 32,
    'avatar-lg': 36,
    'dialog-sm': 320,
    'dialog-md': 480,
    'dialog-lg': 640,
    'modal-sm': 380,
    'sheet-md': 380,
    'card-tile': 36,
    'card-glyph': 18,
    'list-row': 52,
    // A row with a description under its title: 8 more than a row without one.
    'list-row-described': 60,
    'list-tile': 30,
    'list-term': 140,
    // Layout widths: form columns, header text minimum, stepper and tag-input bounds, toast height.
    'section-text-min': 160,
    'stepper-max': 420,
    'tag-input-min': 90,
    'toast-w': 360,
    'stop-glyph': 9,
    'toolbar-item': 34,
    'toolbar-item-md': 30,
    cursor: 18,
    // Fixed geometry found during implementation: feature visual, model menu, thumbnails, badges.
    'model-menu-w': 300,
    'thumb-h': 44,
    'index-badge': 22,
    // Structure & tokens views: tree indent, graph, tiles, gallery, contrast sample, compare stage, option tiles.
    'tree-indent': 14,
    'graph-node-w': 150,
    'theme-card-min': 170,
    'theme-preview-h': 120,
    'option-tile-h': 54,
    // Inspector: alignment pad, previews, field columns, color picker, gradient, effects, motion.
    'pad-box': 96,
    'layout-preview': 96,
    'add-row': 38,
    'radius-preview-w': 120,
    'radius-preview-h': 84,
    'field-alpha-w': 58,
    'color-plane-h': 150,
    'color-picker-w': 268,
    'color-preview': 30,
    'picker-format-w': 78,
    'picker-alpha-w': 52,
    'gradient-preview-h': 188,
    'gradient-angle-w': 66,
    'axis-field-w': 56,
    'curve-w': 280,
    // Sheet grabber and table geometry.
    'grabber-w': 36,
    'table-select-w': 36,
    'table-min-w': 560,
    'spinner-lg': 28,
    'control-inline': 26,
    'tab-h': 34,
    'textarea-min': 92,
    'otp-w': 44,
    'otp-h': 52,
    // slider-field-w: the Slider row's number column, just wide enough for the italic "Mixed" placeholder with a % unit
    // (58px clipped it).
    'slider-label-w': 52,
    'slider-field-w': 64,
    'menu-item': 30,
    'menu-min': 220,
    'listbox-max': 220,
    'popover-sm': 240,
    'popover-md': 280,
    'popover-arrow': 12,
    calendar: 284,
    'calendar-day': 36,
    // tree-pad = the check column (18) plus 6 per depth.
    // Fixed geometry that sits off the spacing scale (G2 space-scale: a box dimension is a scale step or a named size).
    'dial-tick': 3,
    'app-tile-min': 132,
    'auto-layout-h-c': 18,
    'canvas-handle': 7,
    'tile-h-lg': 76,
    'tile-glyph-sm': 60,
    'tile-glyph-md': 68,
    'plane-thumb-active': 18,
    'swatch-dot': 7,
    'color-tile-xs': 104,
    'color-tile-sm': 136,
    'color-tile-md': 176,
    'color-tile-lg': 224,
    'tool-call-max-h': 320,
    'tree-pad-1': 24,
    'tree-pad-2': 30,
    'tree-pad-3': 36,
    'stream-max-h': 240,
    'line-body': 20,
    'pin-stroke-sm': 3,
    'pin-stroke-lg': 5,
    'gradient-track-md': 26,
    'stop-handle': 18,
    'list-badge-w': 72,
    'otp-caret-sm': 18,
    'otp-caret-md': 22,
    'otp-caret-lg': 26,
    'paint-well-sm': 68,
    'paint-well-md': 72,
    'severity-w': 3,
    'slider-track-lg': 18,
    'pad-box-md': 72,
  },
  'hit-min': 24,
  // List rows: relaxed Polar-aligned default heights matching 14/20 body and 36px Button/Input (table rows are row-md).
  // Compact density (data-density="compact") steps down 4px via row-compact.
  row: { xs: 28, sm: 32, md: 36, lg: 40, xl: 44, '2xl': 48 },
  'row-compact': { xs: 24, sm: 28, md: 32, lg: 36, xl: 40, '2xl': 44 },
};

// Desktop density (data-density="desktop"): one height scale for every control in a row. Fields
// (input, select trigger, number stepper, tag input) take the control scale, so the same size name is the same
// height in every component: xs 24 · sm 28 · md 32 · lg 40. The segmented track and tag input padding
// follow so they fit that scale (sm segmented 28 outer, sm tag input 28 outer).
export const densityDesktop = {
  field: { xs: 24, sm: 28, md: 32, lg: 40 },
  component: {
    'segment-pad': 2,
    'segment-xs': 20,
    'segment-sm': 24,
    'segment-md': 28,
    'segment-lg': 36,
    'tag-input-pad-sm': 2,
    'tag-input-pad-md': 4,
  },
};

// Hangul: Geist has no Hangul, so Korean takes the next face in the stack: SUIT Variable. To keep @caustic-ui/tokens
// 100% pure MIT with zero font binary redistribution and zero remote @import calls in caustic.css (safe for Electron CSP
// and offline apps), apps load Geist and SUIT via `npx @caustic-ui/cli fonts` (`cdn`, `next`, `local`, or `system`).
// SUIT is variable 100–900, so 400/500/600/700 are real weights; Apple SD Gothic Neo and Malgun Gothic are the OS
// fallbacks when SUIT is not loaded.
export const font = {
  ui: '"Geist", "SUIT Variable", "SUIT", "Apple SD Gothic Neo", "Malgun Gothic", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  // There is one sans for everything people read; voice is an alias of ui, kept for the agent components.
  voice:
    '"Geist", "SUIT Variable", "SUIT", "Apple SD Gothic Neo", "Malgun Gothic", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  // serif: display text of ColorTile only. Newsreader and Noto Serif KR lead the stack but are not self-hosted; an app that wants them loads them itself, otherwise the stack falls to a system serif (a Myeongjo face for Korean).
  serif:
    '"Newsreader", "Noto Serif KR", "Iowan Old Style", "Palatino Linotype", Palatino, "AppleMyungjo", "Nanum Myeongjo", Georgia, "Times New Roman", serif',
  mono: '"Geist Mono", ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace',
  // Terminal stack leads with D2Coding (1:2 Latin:CJK cell alignment) before falling back to Geist Mono.
  terminal:
    '"D2Coding", "Geist Mono", ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace',
};

// Official web font URLs & Hangul unicode-range. caustic.css and styles.css never emit remote @import calls;
// apps wire these via `npx @caustic-ui/cli fonts` (<link>, next/font/google, or local SHA-256-verified self-hosting).
export const suitVersion = '2.0.5';
export const fontHref =
  'https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400..600&display=swap';
export const suitFontHref = `https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@${suitVersion}/fonts/variable/woff2/SUIT-Variable.css`;
export const suitWoff2Url = `https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@${suitVersion}/fonts/variable/woff2/SUIT-Variable.woff2`;
export const suitLicenseUrl = `https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@${suitVersion}/LICENSE`;
export const suitWoff2Sha256 = 'aa894a204d5a6fbae259dac6868d350cbd373a390caee0313f92946af741df23';
// Hangul (jamo, compatibility jamo, extended A/B, syllables), CJK symbols and punctuation, and full-width forms,
// so local SUIT Variable @font-face declarations apply only to Korean text and keep Latin/digits on Geist.
export const hangulUnicodeRange =
  'U+1100-11FF, U+3000-303F, U+3130-318F, U+A960-A97F, U+AC00-D7A3, U+D7B0-D7FF, U+FF00-FFEF';

// Type: Polar-calibrated serene editorial hierarchy (12px minimum floor). [family, size, lineHeight, weight, tracking(em)].
export const type = {
  caption: ['ui', 12, 16, 400, 0.01],
  small: ['ui', 13, 18, 400, 0.005],
  body: ['ui', 14, 20, 400, 0],
  prose: ['ui', 16, 24, 400, 0.005],
  'title-sm': ['ui', 16, 22, 500, -0.01],
  title: ['ui', 20, 28, 400, -0.015],
  'title-lg': ['ui', 24, 32, 400, -0.015],
  stat: ['ui', 30, 40, 400, -0.02],
  display: ['ui', 36, 44, 400, -0.02],
  'display-lg': ['ui', 48, 52, 400, -0.025],
  'code-sm': ['mono', 12, 18, 400, 0],
  code: ['mono', 13, 24, 400, 0],
};

// Responsive compact heading scale: at or under breakpoint.compact each large role takes the size, line height, family
// and weight of the role named here (one tier down).
export const typeCompact = {
  'title-lg': 'title',
  stat: 'title-lg',
  display: 'stat',
  'display-lg': 'display',
};

// Icon size by text role (SZ3). An icon beside text is the font size times this ratio, snapped to the nearest step of the
// icon scale (size.icon), ties up. The pairs are computed, never written by hand, and each one is a variable
// (--cs-icon-<role>, Tailwind size-icon-<role>) that points at a step, so a theme that changes the type scale moves the
// icons (@caustic-ui/tokens/theme-input). The scale ends at xl, so every role from title up takes xl.
export const iconTextRatio = 1.15;
/** The icon step (xs … xl) for text of `sizePx`. */
export function textIconStep(sizePx) {
  const want = sizePx * iconTextRatio;
  return Object.entries(size.icon).reduce((best, step) =>
    Math.abs(step[1] - want) <= Math.abs(best[1] - want) ? step : best,
  )[0];
}
/** Type role → icon step beside its text. */
export const textIconPair = Object.fromEntries(
  Object.entries(type).map(([role, [, sizePx]]) => [role, textIconStep(sizePx)]),
);
const ICON_STEPS = Object.keys(size.icon);
/**
 * Type role → icon step of an icon-only button whose label would have that role: one step more, because the icon carries
 * the weight of the label too (--cs-icon-only-<role>). Roles already at the last step have no larger one and are left out.
 */
export const iconOnlyPair = Object.fromEntries(
  Object.entries(textIconPair).flatMap(([role, step]) => {
    const next = ICON_STEPS[ICON_STEPS.indexOf(step) + 1];
    return next === undefined ? [] : [[role, next]];
  }),
);

// Emphasis inside body text (TL5). Type roles carry 400 and 500; this is the one heavier weight, because 400 against 500
// does not read as emphasis inside a paragraph, least of all in Hangul. Tailwind: font-emphasis. A theme may set
// --cs-weight-emphasis between 500 and 600.
export const weight = { emphasis: 600 };

// Uppercase eyebrow/kicker letter-spacing (0em under Korean). Tailwind: tracking-kicker.
export const tracking = { kicker: 0.05 };

// Reading measure (FOUNDATION.md): maximum line length by reading context (Tailwind: max-w-measure-narrow|body|prose).
export const measure = { narrow: '45ch', body: '60ch', prose: '68ch' };

// Page container widths: maximum width by page layout (Tailwind: max-w-page-narrow|md|lg|xl).
export const pageWidth = { narrow: '52rem', md: '64rem', lg: '72rem', xl: '80rem' };

// Korean tracking. The `type` tracking is tuned for Geist; Hangul at those values reads loose (CJK faces carry wide
// side bearings) and the uppercase spread of `caption` means nothing to Hangul. Under [lang|="ko"] every ui and voice role
// takes the step for its size instead; mono roles keep their grid. Emitted as a lang block in caustic.tokens.css that
// re-points --cs-text-<role>-tracking and the Tailwind --text-<role>--letter-spacing, so text-<role> utilities follow it.
// Latin inside Korean text gets the same value; at ≤ −0.02em that is within Geist's own heading range.
export const hangul = {
  lang: 'ko',
  // [from size px, tracking em]: the first row whose size the role reaches
  // SUIT is spaced tighter than Noto/Source Han, so these sit one step milder than they would for Noto.
  // One value for the normal group (FOUNDATION.md); code keeps its grid.
  tracking: [[0, -0.01]],
  // roles that do not follow the size rule
  except: {},
};

// Depth (FOUNDATION.md): one cue per element. shadow-edge … shadow-lg are the canonical depth tokens; thumb* are component geometry.
const shadow2 = {
  light: {
    sm: '0 1px 2px oklch(0 0 0 / 0.04), 0 2px 6px oklch(0 0 0 / 0.03)',
    md: '0 1px 2px oklch(0 0 0 / 0.04), 0 6px 16px -2px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.03)',
    lg: '0 2px 6px oklch(0 0 0 / 0.04), 0 16px 36px -6px oklch(0 0 0 / 0.09), 0 4px 10px -2px oklch(0 0 0 / 0.04)',
  },
  dark: {
    sm: '0 1px 2px oklch(0 0 0 / 0.24), 0 2px 6px oklch(0 0 0 / 0.18)',
    md: '0 2px 4px oklch(0 0 0 / 0.24), 0 10px 24px -4px oklch(0 0 0 / 0.36)',
    lg: '0 4px 12px oklch(0 0 0 / 0.30), 0 22px 48px -10px oklch(0 0 0 / 0.48)',
  },
};
const thumbs = {
  thumb: '0 1px 2px oklch(0 0 0 / 0.10), 0 2px 6px oklch(0 0 0 / 0.08)',
  'thumb-sm': '0 1px 4px oklch(0 0 0 / 0.12)',
  'thumb-swatch':
    'inset 0 0 0 1px var(--cs-color-swatch-edge), var(--cs-elevation-thumb), var(--cs-elevation-thumb-sm)',
};
/** The depth shadows: the elevation keys --cs-shadow-strength scales. thumb* are component geometry and keep their weight. */
export const depthShadows = Object.keys(shadow2.light);
const depth = (m) => ({
  edge: 'inset 0 0 0 1px var(--cs-color-border-subtle)',
  'edge-strong': 'inset 0 0 0 1px var(--cs-color-border-strong)',
  outline: '0 0 0 1px var(--cs-color-border-strong)',
  divider: '0 1px 0 var(--cs-color-border-subtle)',
  ...shadow2[m],
  ...thumbs,
});
export const elevation = { light: depth('light'), dark: depth('dark') };

// Backdrop blur radii, shipped for consumers. Caustic components use opaque surfaces and none of these.
export const blur = { control: 12, ultrathin: 14, thin: 20, regular: 24, thick: 36, overlay: 40 };

export const motion = {
  // UI durations (ms). Loops below them keep their names. Motion is quick to start,
  // settling softly, never overshooting. Exits run at about 60% of their enter (quick 120 for swift 180, swift 180 for
  // gentle 280).
  duration: {
    instant: 0,
    quick: 120,
    swift: 180,
    base: 220,
    gentle: 280,
    slow: 400,
    spin: 700,
    indeterminate: 1400,
    orb: 1600,
    shimmer: 2200,
    slide: 2400,
    scan: 2600,
    agent: 4800,
  },
  easing: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)', // colour, size, anything that stays on screen; collapsing height
    out: 'cubic-bezier(0.22, 1, 0.36, 1)', // enter
    'in-out': 'cubic-bezier(0.77, 0, 0.175, 1)', // on-screen moves
    drawer: 'cubic-bezier(0.32, 0.72, 0, 1)', // sheets and side panels
    in: 'cubic-bezier(0.4, 0, 1, 1)', // exit (short, so the slow start does not read as lag)
    'spring-soft': 'cubic-bezier(0.34, 1.9, 0.64, 1)', // soft overshoot (about 15%), only for directly manipulated inputs (slider thumb)
    linear: 'linear',
  },
  // Springs move things (position, size, scale); colour and opacity use curves. Mass 1; damping is the ratio ζ. Every
  // spring is critically damped (ζ 1, no overshoot). bounce keeps its name for existing consumers only; it no longer bounces.
  spring: {
    snappy: { stiffness: 700, damping: 1 },
    spring: { stiffness: 380, damping: 1 },
    bounce: { stiffness: 300, damping: 1 },
  },
  // Press is a 2% settle for every size; hover never scales or moves (no lift).
  scale: { press: 0.98, 'press-sm': 0.98, enter: 0.96 },
  shift: { enter: 4 },
  stagger: { step: 40, max: 8 },
};

export const opacity = { disabled: 0.42, muted: 0.64, pressed: 0.8, hover: 0.85 };

export const z = {
  canvas: 0,
  'canvas-overlay': 10,
  chrome: 20,
  sticky: 30,
  popover: 40,
  dialog: 60,
  toast: 80,
  tooltip: 90,
  palette: 100,
};

export const breakpoint = { compact: 720, medium: 1100, wide: 1440 };

// Application shell dimensions (Tailwind: h-shell-header-h, top-shell-header-h, w-shell-rail, w-shell-sidebar-sm|md, w-shell-list|list-lg, w-shell-inspector, w-shell-toc).
export const shell = {
  'header-h': 48,
  rail: 60,
  'sidebar-sm': 220,
  'sidebar-md': 248,
  list: 320,
  'list-lg': 360,
  inspector: 320,
  toc: 200,
};

// Studio shell metrics. Window radius minus inset equals panel radius (concentric).
export const studio = {
  'window-radius': 32,
  'window-inset': 10,
  'panel-radius': 22,
  'titlebar-h': 44,
  'rail-w': 48,
  'pane-w': 352,
  'pane-min': 320,
  'pane-max': 480,
  'inspector-w': 272,
  'inspector-min': 240,
  'inspector-max': 360,
  'toolbar-h': 42,
  // Toolbars are squircle-ish: rounder than a card, never a full pill. Items stay concentric (14 − 4 = 10).
  'toolbar-radius': 14,
  'toolbar-item-radius': 10,
  'toast-radius': 22,
};
