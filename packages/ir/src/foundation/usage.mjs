// Where each semantic token is used, in one sentence each. The build writes these as `$description` in tokens.*.json and
// into dist/tokens.mjs, and the catalog carries them with the light and dark values. Every semantic token must have one;
// the build stops when a token has none or when an entry names no token.
import { categoryHues, semantic } from './tokens.mjs';

const tones = {
  success: 'success: a completed action, an added line, an enabled state',
  warning: 'warning: something that needs attention before it goes wrong',
  danger: 'danger: an error, a failure, a removed line or a destructive action',
  info: 'info: neutral information and guidance',
};

const fixed = {
  bg: 'Page background behind every other surface. Use as `bg-bg`.',
  'bg-sunken':
    'Recessed area below the page level: wells, code blocks, track backgrounds. Use as `bg-bg-sunken`.',
  surface: 'Resting card, panel, field and dialog surface. Use as `bg-surface`.',
  'surface-raised':
    'Surface that floats above other surfaces, such as a popover, menu or toast. Use as `bg-surface-raised` together with one elevation shadow.',
  'surface-muted':
    'Pale fill for a quiet control, tag or track on a surface. Use as `bg-surface-muted`.',
  'surface-inverse':
    'Deep fill for the primary button and for emphasis. Pair with `text-inverse`. Use as `bg-surface-inverse`.',
  scrim: 'Dim layer behind a modal dialog or sheet. Translucent, so the page stays visible.',
  text: 'Primary text and icons. Use as `text-text`.',
  'text-secondary':
    'Descriptions, secondary labels and supporting copy. Use as `text-text-secondary`.',
  'text-tertiary': 'Metadata and hints. Use as `text-text-tertiary`.',
  'text-placeholder':
    'Placeholder text inside empty inputs and pickers. It is not measured for contrast.',
  'text-disabled': 'Text and icons of a disabled control. It is not measured for contrast.',
  'text-inverse': 'Text and icons on `surface-inverse` and other deep fills.',
  'text-inverse-secondary': 'Secondary text and icons on `surface-inverse` and other deep fills.',
  'fill-inverse':
    'Faint translucent layer on a deep fill, such as a hovered or selected row on `surface-inverse`.',
  'track-off': 'Track of a switch that is off.',
  'track-surface':
    'Recessed track behind a segmented control when paired with `track-thumb`. Use as `bg-track-surface`.',
  'track-thumb':
    'Active segment thumb sitting inside a recessed `bg-bg-sunken` or `track-surface` track. Use as `bg-track-thumb`.',
  'border-subtle': 'Faintest line: dividers inside a surface and quiet control hairlines.',
  border: 'Default line: field outlines, table rules and separators.',
  'border-strong':
    'Emphasized line: a focused edge, a selected outline or a divider that must stay visible.',
  'field-edge':
    'Edge of a soft field: transparent in light, one faint line in dark. Containers never use it.',
  'tray-edge':
    'Outline of a framed tray (BentoGrid, WellCard): lighter than border-subtle in light, the same in dark.',
  'fill-hover':
    'Surface-composited opaque hover fill adapted to the parent surface. Never define a separate hover color.',
  'fill-pressed': 'Surface-composited opaque pressed fill adapted to the parent surface.',
  'fill-selected':
    'Surface-composited opaque selection fill for a selected row, item or tab adapted to the parent surface.',
  'focus-ring': 'Outer ring of a keyboard-focused control.',
  'focus-field-border': 'Crisp mid-neutral hairline edge of a focused input field.',
  'focus-field-halo': 'Soft translucent outer halo around a focused input field.',
  'syntax-keyword': 'Language keywords in code, such as `if` and `return`.',
  'syntax-string': 'String and template literals in code.',
  'syntax-property': 'Property names and attributes in code.',
  'syntax-number': 'Numbers and constants in code.',
  'syntax-function': 'Function and method names in code.',
  'syntax-type': 'Type and class names in code.',
  'syntax-comment': 'Comments in code.',
  'media-on': 'Text and icons drawn over a photo or video. Fixed white in both themes.',
  'media-scrim':
    'Darkening gradient behind text that sits on a photo or video. Fixed in both themes.',
  'media-shade': 'Solid black shade for media letterboxing. Fixed in both themes.',
  'swatch-edge':
    'Hairline around a color swatch so a light swatch stays visible on a light surface. Fixed in both themes.',
  'control-thumb': 'Thumb of a switch or slider. Stays light in both themes.',
  'canvas-handle': 'Fill of a vector/gradient editor stop handle. Fixed in both themes.',
};

const statusUse = (tone, suffix) => {
  const meaning = tones[tone];
  switch (suffix) {
    case '':
      return `Mark for ${meaning}. Draws dots, icons and chart marks, never body text.`;
    case 'text':
      return `Text and icon ink for ${tone} on \`bg\`, \`surface\` or the ${tone} wash.`;
    case 'wash':
      return `Pale fill behind ${tone} content: an alert, a badge or a diff line.`;
    case 'edge':
      return `Border of a ${tone} alert, badge or field.`;
    case 'solid':
      return `Strong fill of a ${tone} button. Pair the label with \`${tone}-on\`.`;
    case 'on':
      return `Label and icon color on \`${tone}-solid\`.`;
    default:
      throw new Error(`unknown status suffix ${suffix}`);
  }
};

const entries = { ...fixed };
for (const tone of Object.keys(tones))
  for (const suffix of ['', 'text', 'wash', 'edge', 'solid', 'on'])
    entries[suffix ? `${tone}-${suffix}` : tone] = statusUse(tone, suffix);
for (const h of categoryHues) {
  entries[`category-${h}`] =
    `Mark for the ${h} category: a dot, tile or chip accent. The name beside a dot is set in \`text\`.`;
  entries[`category-${h}-face`] = `Pale face of a ${h} category chip or tile.`;
  entries[`category-${h}-edge`] = `Border of a ${h} category chip or tile.`;
  entries[`category-${h}-ink`] = `Ink on \`category-${h}-face\`.`;
  entries[`category-${h}-text`] =
    `Text of a ${h} category label on a surface with no face of its own (outline or ghost chip, badge): a step per theme.`;
}
for (const ansi of [
  'black',
  'red',
  'green',
  'yellow',
  'blue',
  'magenta',
  'cyan',
  'white',
  'bright-black',
  'bright-red',
  'bright-green',
  'bright-yellow',
  'bright-blue',
  'bright-magenta',
  'bright-cyan',
  'bright-white',
]) {
  entries[`terminal-${ansi}`] =
    `ANSI ${ansi.replace('-', ' ')} ink for an embedded terminal renderer (read by useTerminalTheme).`;
}
entries['terminal-selection'] =
  'Selection highlight fill inside a terminal viewport, tuned so `text` clears 7:1 in both themes.';

/** group id → title, in display order. */
export const semanticGroups = {
  surface: 'Backgrounds and surfaces',
  text: 'Text',
  line: 'Lines and state layers',
  status: 'Status',
  category: 'Category',
  syntax: 'Syntax highlighting',
  terminal: 'Terminal ANSI palette',
  fixed: 'Fixed colors for media, swatches and the canvas',
};

/** The group a semantic token belongs to. */
export function semanticGroupOf(name) {
  if (/^(bg|surface|scrim)(-|$)/.test(name)) return 'surface';
  if (name.startsWith('text')) return 'text';
  if (/^(border|fill|focus|track)/.test(name)) return 'line';
  if (/^(success|warning|danger|info)(-|$)/.test(name)) return 'status';
  if (name.startsWith('category-')) return 'category';
  if (name.startsWith('syntax-')) return 'syntax';
  if (name.startsWith('terminal-')) return 'terminal';
  return 'fixed';
}

const missing = Object.keys(semantic).filter((name) => !entries[name]);
const extra = Object.keys(entries).filter((name) => !semantic[name]);
if (missing.length || extra.length)
  throw new Error(
    `usage.mjs does not match the semantic tokens${missing.length ? `; missing: ${missing.join(', ')}` : ''}${extra.length ? `; unknown: ${extra.join(', ')}` : ''}`,
  );

/** semantic token name → where to use it */
export const semanticUse = entries;
