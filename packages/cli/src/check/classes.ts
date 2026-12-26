// Class-string helpers: splitting variants, deciding whether a token looks like a Tailwind utility, and finding literal
// colours and lengths in arbitrary values and style values.
import {
  HAIRLINE_LENGTHS,
  LEGACY_SHADOW_NAMES,
  LEGACY_SPACE_RE,
  LITERAL_COLOR_RE,
  SPACE_ROLE_SCALE,
  SPACE_ROLES,
} from '@caustic-ui/catalog';
import { defined, distance } from './text.ts';

/** Splits `hover:data-[state=open]:!bg-x` at top-level colons (not inside [] or ()). */
export function splitVariants(cls: string): {
  variants: string[];
  utility: string;
  important: boolean;
} {
  let important = false;
  let rest = cls;
  if (rest.startsWith('!')) {
    important = true;
    rest = rest.slice(1);
  }
  const parts: string[] = [];
  let depth = 0,
    start = 0;
  for (let i = 0; i < rest.length; i++) {
    const ch = rest[i];
    if (ch === '[' || ch === '(') depth++;
    else if (ch === ']' || ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ':' && depth === 0) {
      parts.push(rest.slice(start, i));
      start = i + 1;
    }
  }
  let utility = rest.slice(start);
  if (utility.startsWith('!') || utility.endsWith('!')) {
    important = true;
    utility = utility.replace(/^!|!$/g, '');
  }
  return { variants: parts, utility, important };
}

// Utility roots whose values come from the theme (or that people misspell), longest first so `min-w` beats `m`.
const PREFIXES = [
  'inset-shadow',
  'inset-ring',
  'drop-shadow',
  'backdrop-blur',
  'underline-offset',
  'outline-offset',
  'ring-offset',
  'line-clamp',
  'grid-cols',
  'grid-rows',
  'col-span',
  'row-span',
  'col-start',
  'col-end',
  'row-start',
  'row-end',
  'auto-cols',
  'auto-rows',
  'space-x',
  'space-y',
  'gap-x',
  'gap-y',
  'inset-x',
  'inset-y',
  'translate-x',
  'translate-y',
  'scale-x',
  'scale-y',
  'min-w',
  'min-h',
  'max-w',
  'max-h',
  'scroll-m',
  'scroll-p',
  'text-shadow',
  'rounded-tl',
  'rounded-tr',
  'rounded-bl',
  'rounded-br',
  'rounded-ss',
  'rounded-se',
  'rounded-es',
  'rounded-ee',
  'rounded-t',
  'rounded-r',
  'rounded-b',
  'rounded-l',
  'rounded-s',
  'rounded-e',
  'border-t',
  'border-r',
  'border-b',
  'border-l',
  'border-x',
  'border-y',
  'border-s',
  'border-e',
  'bg',
  'text',
  'border',
  'rounded',
  'shadow',
  'ring',
  'outline',
  'divide',
  'fill',
  'stroke',
  'from',
  'via',
  'to',
  'decoration',
  'accent',
  'caret',
  'placeholder',
  'font',
  'leading',
  'tracking',
  'indent',
  'p',
  'px',
  'py',
  'pt',
  'pr',
  'pb',
  'pl',
  'ps',
  'pe',
  'm',
  'mx',
  'my',
  'mt',
  'mr',
  'mb',
  'ml',
  'ms',
  'me',
  'gap',
  'w',
  'h',
  'size',
  'inset',
  'top',
  'right',
  'bottom',
  'left',
  'start',
  'end',
  'z',
  'opacity',
  'basis',
  'order',
  'duration',
  'delay',
  'ease',
  'animate',
  'blur',
  'rotate',
  'scale',
  'aspect',
  'columns',
].toSorted((a, b) => b.length - a.length);

// Values Tailwind users write that the default theme has: palette names, the t-shirt scale and common keywords.
export const PALETTE: RegExp =
  /^(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(-\d{2,3})?$/;
const KEYWORDS = new Set([
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xs',
  '2xl',
  '3xl',
  '4xl',
  '5xl',
  '6xl',
  '7xl',
  '8xl',
  '9xl',
  'base',
  'full',
  'auto',
  'px',
  'screen',
  'min',
  'max',
  'fit',
  'none',
  'inner',
  'prose',
  'svh',
  'dvh',
  'lvh',
  'tight',
  'tighter',
  'snug',
  'normal',
  'relaxed',
  'loose',
  'wide',
  'wider',
  'widest',
  'thin',
  'light',
  'medium',
  'semibold',
  'bold',
  'extrabold',
  'black',
  'sans',
  'serif',
  'mono',
  'linear',
  'in',
  'out',
  'in-out',
  'spin',
  'ping',
  'pulse',
  'bounce',
  'square',
  'video',
  'transparent',
  'current',
  'inherit',
]);

/** The theme-dependent root of a utility (`text` for text-primary), or undefined for anything else. */
export function utilityRoot(utility: string): { root: string; value: string } | undefined {
  const bare = utility.replace(/^-/, '');
  for (const p of PREFIXES)
    if (bare.startsWith(p + '-') && bare.length > p.length + 1)
      return { root: p, value: bare.slice(p.length + 1) };
  return undefined;
}

// Theme namespaces a utility root reads its named values from.
const COLOR = ['color'];
const SPACE = ['spacing', 'container'];
const NAMESPACES: Record<string, string[]> = {
  bg: COLOR,
  border: COLOR,
  ring: COLOR,
  'inset-ring': COLOR,
  'ring-offset': COLOR,
  outline: COLOR,
  divide: COLOR,
  fill: COLOR,
  stroke: COLOR,
  from: COLOR,
  via: COLOR,
  to: COLOR,
  decoration: COLOR,
  accent: COLOR,
  caret: COLOR,
  placeholder: COLOR,
  text: ['color', 'text'],
  shadow: ['shadow', 'color'],
  'inset-shadow': ['inset-shadow', 'color'],
  'drop-shadow': ['drop-shadow', 'color'],
  'text-shadow': ['color'],
  rounded: ['radius'],
  font: ['font', 'font-weight'],
  leading: ['leading'],
  tracking: ['tracking'],
  ease: ['ease'],
  animate: ['animate'],
  blur: ['blur'],
  'backdrop-blur': ['blur'],
  aspect: ['aspect'],
};
const namespacesOf = (root: string): string[] => {
  const named = NAMESPACES[root];
  if (named) return named;
  // border-t and rounded-tl read the namespace of their first word (border, rounded).
  if (/^(border|rounded)-/.test(root))
    return defined(
      NAMESPACES[defined(root.split('-')[0], 'first word of a root')],
      'namespace of a border or rounded root',
    );
  return /^(z|opacity|duration|delay|order|columns|rotate|scale|line-clamp|grid-|col-|row-|auto-)/.test(
    root,
  )
    ? []
    : SPACE;
};

const familyCache = new WeakMap<Map<string, Set<string>>, Set<string>>();
/** The first words of the theme's colour keys (text, border, neutral, danger …). */
function colorFamilies(vocabulary: Map<string, Set<string>>): Set<string> {
  let families = familyCache.get(vocabulary);
  if (!families) {
    families = new Set();
    for (const key of vocabulary.get('color') ?? []) {
      const first = key.split('-')[0];
      if (first) families.add(first);
    }
    familyCache.set(vocabulary, families);
  }
  return families;
}

/** Two-axis space roles (cell, bar, bubble): utilities of their own, so the theme has no spacing value with their name. */
const TWO_AXIS_ROLES: ReadonlySet<string> = new Set(
  SPACE_ROLES.filter((role) => SPACE_ROLE_SCALE[role].y !== undefined),
);

/** The two-axis role a padding utility names (`cell` in pl-cell), or undefined. Only paddings: top-bar is a class of the app. */
export function twoAxisPadding(root: string, value: string): string | undefined {
  return /^p[xytrblse]?$/.test(root) && TWO_AXIS_ROLES.has(value) ? value : undefined;
}

/**
 * Whether a class token is meant as a Tailwind utility. A consumer's own class names (card-title, top-bar, text-block)
 * must not be reported, so a token counts only when it has a variant colon, or a theme-dependent root followed by a
 * value Tailwind or the Caustic theme would use: a number, an arbitrary value, a palette colour, a scale keyword, or a
 * theme key of the root's namespace, whole or as its leading or trailing words (text-primary for text.text-primary,
 * bg-surface for surface-base), or one or two letters away from one (bg-surfase-base). A two-axis space role has no theme key,
 * so a padding that names one (pl-cell) counts by the role table.
 */
export function looksLikeUtility(cls: string, vocabulary: Map<string, Set<string>>): boolean {
  if (!/^[!@a-z0-9[(-]/i.test(cls) || /[{}<>"'`;=]/.test(cls.replace(/\[.*?\]/g, ''))) return false;
  const { variants, utility } = splitVariants(cls);
  if (variants.length)
    return (
      variants.every((v) => v.length > 0) &&
      utility.length > 0 &&
      !/^https?$/.test(defined(variants[0], 'the first variant'))
    );
  const r = utilityRoot(utility);
  if (!r) return false;
  if (LEGACY_SPACE_RE.test(utility)) return true;
  const value = r.value.replace(/\/[\w.[\]()-]+$/, '');
  if (r.root === 'shadow' && LEGACY_SHADOW_NAMES.has(value)) return true;
  if (/^-?\d|^\[|^\(|^\d+\/\d+$/.test(value)) return true;
  if (PALETTE.test(value) || KEYWORDS.has(value)) return true;
  if (twoAxisPadding(r.root, value) !== undefined) return true;
  const namespaces = namespacesOf(r.root);
  // A colour utility whose value starts with the name of a theme colour family or a Tailwind hue (text-text-primary,
  // border-border-default, bg-neutral-selected) is a mistyped or retired token, not a consumer's own class: it is reported once it does not compile.
  if (namespaces.includes('color')) {
    const family = value.split('-')[0] ?? '';
    if (colorFamilies(vocabulary).has(family) || PALETTE.test(family)) return true;
  }
  for (const ns of namespaces)
    for (const key of vocabulary.get(ns) ?? []) {
      if (key === value || key.endsWith('-' + value) || key.startsWith(value + '-')) return true;
      if (
        value.length >= 6 &&
        Math.abs(key.length - value.length) <= 2 &&
        distance(key, value) <= (value.length >= 9 ? 2 : 1)
      )
        return true;
    }
  return false;
}

/** The arbitrary value of a utility (`[...]`), or of an arbitrary property `[prop:value]`. */
export function arbitraryValue(utility: string): { value: string; property?: string } | undefined {
  const base = utility.replace(/\](?:\/(?:[\w.%-]+|\[[^\]]+\]|\([^)]+\)))?$/, ']');
  const prop = base.match(/^\[([a-z-]+):(.+)\]$/);
  if (prop)
    return {
      property: defined(prop[1], 'property of an arbitrary property'),
      value: defined(prop[2], 'value of an arbitrary property'),
    };
  const m = base.match(/-\[(.+)\]$/);
  return m ? { value: defined(m[1], 'value of an arbitrary value') } : undefined;
}

// CSS named colours (transparent, currentColor and the keywords are fine).
const NAMED = new Set(
  (
    'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood ' +
    'cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen ' +
    'darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray ' +
    'darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia ' +
    'gainsboro ghostwhite gold goldenrod gray grey green greenyellow honeydew hotpink indianred indigo ivory khaki lavender ' +
    'lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink ' +
    'lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta ' +
    'maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise ' +
    'mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid ' +
    'palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red ' +
    'rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow ' +
    'springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'
  ).split(' '),
);

const COLOR_FN = LITERAL_COLOR_RE;

/** Removes var(--cs-*) references (and var(--x) without a fallback), so only literal text remains. */
const stripVars = (v: string) => v.replace(/var\(--[a-zA-Z0-9-]+\)/g, ' ');

/** Literal colours and non-hairline px/rem/em lengths in a CSS value; `words` splits identifiers for named colours. */
export function literalsIn(
  value: string,
  opts: { namedColors: boolean; mask?: boolean },
): string[] {
  const v = stripVars(value).replace(/_/g, ' ');
  const out: string[] = [];
  const fn = opts.mask ? null : v.match(new RegExp(COLOR_FN.source, 'g'));
  if (fn) out.push(...fn.map((f) => (f.startsWith('#') ? f : f + '…)')));
  for (const m of v.matchAll(/(^|[^\w.#-])(-?\d*\.?\d+)(px|rem|em)\b/g)) {
    const num = defined(m[2], 'number of a length');
    const unit = defined(m[3], 'unit of a length');
    const len = num.replace(/^-/, '') + unit;
    if (Number(num) === 0 || (unit === 'px' && HAIRLINE_LENGTHS.has(len))) continue;
    out.push(num + unit);
  }
  if (opts.namedColors && !opts.mask)
    for (const w of v.toLowerCase().split(/[^a-z]+/)) if (NAMED.has(w)) out.push(w);
  return [...new Set(out)];
}

/** A mask property as CSS, as a class root or as a React style key. Its colours only say how opaque it is; none is painted. */
export const isMaskProperty = (name: string): boolean =>
  /^(?:-?webkit-?)?mask(?:-?image|-?border(?:-?source)?|-?box-?image(?:-?source)?)?$/i.test(name);

/** Properties whose numeric React style values are lengths (React appends px). */
export const LENGTH_PROPS: Set<string> = new Set([
  'width',
  'height',
  'minWidth',
  'minHeight',
  'maxWidth',
  'maxHeight',
  'top',
  'right',
  'bottom',
  'left',
  'inset',
  'insetInline',
  'insetBlock',
  'margin',
  'marginTop',
  'marginRight',
  'marginBottom',
  'marginLeft',
  'marginInline',
  'marginBlock',
  'padding',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'paddingInline',
  'paddingBlock',
  'gap',
  'rowGap',
  'columnGap',
  'fontSize',
  'borderRadius',
  'borderWidth',
  'borderTopWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'borderRightWidth',
  'letterSpacing',
  'flexBasis',
  'outlineWidth',
  'outlineOffset',
]);
/** Style properties where a colour name is text, not a colour. */
export const NON_COLOR_PROPS: Set<string> = new Set([
  'content',
  'fontFamily',
  'gridTemplateAreas',
  'gridArea',
  'transitionProperty',
  'animationName',
  'willChange',
  'viewTransitionName',
  'anchorName',
  'positionAnchor',
  'maskImage',
  'WebkitMaskImage',
]);
