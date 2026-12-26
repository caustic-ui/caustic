// Generated from @caustic-ui/ir — do not edit by hand.
// Space role name grammar and value gates (G-8 to G-11). Pure functions over a role table, so `pnpm ir` runs them on
// packages/ir/src/foundation/tokens.mjs and the gateway selftest runs them on bad tables to prove each one fails.
//
// A name has one of four shapes, built only from the words below:
// - singular `card`: the inside of that thing (an inset, p-card). A thing named with two words is one entry in the list
//   (`tool-row`, `code-body`), so it is singular and never read as A-B;
// - plural `cards`: the space between equals (gap-cards);
// - `A-B` `icon-text`: the space between two different parts, A before B in reading order (gap-icon-text);
// - `<part>-items` `header-items`: the space between the mixed items inside one part (gap-header-items).
// Two modifiers exist, `-sm` and `-side` (side by side instead of stacked), and only where the value really differs.

/** One word of the closed space role vocabulary. `order` is the reading order; only ordered words form `A-B`. */
export interface SpaceWord {
  readonly word: string;
  readonly order: number | null;
  readonly meaning: string;
}

/** The closed word list. A new role first finds its words here; a new word needs a meaning and, for A-B, an order. */
export const SPACE_WORDS: readonly SpaceWord[] = [
  { word: 'media', order: 10, meaning: 'Large leading icon, avatar or thumbnail.' },
  { word: 'icon', order: 11, meaning: 'Small icon next to text.' },
  { word: 'display', order: 19, meaning: 'Display title, including a small title above it.' },
  { word: 'title', order: 20, meaning: 'Title text, including a small title above it.' },
  { word: 'desc', order: 21, meaning: 'Description under a title.' },
  { word: 'label', order: 22, meaning: 'Name of a field or of a value.' },
  { word: 'text', order: 23, meaning: 'Text next to an icon or media.' },
  { word: 'field', order: 30, meaning: 'Input control.' },
  { word: 'help', order: 31, meaning: 'Help or error text under a field.' },
  { word: 'value', order: 32, meaning: 'Value on the line of its name, read only.' },
  { word: 'heading', order: 40, meaning: 'Heading of an unframed section.' },
  { word: 'content', order: 41, meaning: 'Content of an unframed section.' },
  { word: 'header', order: 50, meaning: 'Header of a surface.' },
  { word: 'body', order: 51, meaning: 'Body of a surface.' },
  { word: 'footer', order: 52, meaning: 'Footer of a surface.' },
  { word: 'anchor', order: 60, meaning: 'Control or text a floating box belongs to.' },
  { word: 'popup', order: 61, meaning: 'Box that floats beside its anchor.' },
  { word: 'block', order: null, meaning: 'A content block inside a body.' },
  { word: 'code-body', order: null, meaning: 'Lines of a code or diff block, without its header.' },
  { word: 'chip', order: null, meaning: 'Chip or badge.' },
  { word: 'button', order: null, meaning: 'Button.' },
  { word: 'icon-button', order: null, meaning: 'Icon-only button.' },
  { word: 'button-group', order: null, meaning: 'Group of buttons.' },
  { word: 'option', order: null, meaning: 'Menu, select or navigation option.' },
  { word: 'row', order: null, meaning: 'List or table row.' },
  { word: 'row-group', order: null, meaning: 'Group of list rows.' },
  {
    word: 'text-row',
    order: null,
    meaning: 'Line of text with no inset of its own, such as a bulleted item.',
  },
  { word: 'cell', order: null, meaning: 'Table cell or list row content box.' },
  { word: 'tool-row', order: null, meaning: 'Tool call row in a conversation turn.' },
  { word: 'card', order: null, meaning: 'Card surface.' },
  { word: 'tile', order: null, meaning: 'Choice tile.' },
  { word: 'bento-tile', order: null, meaning: 'Tile inside a bento tray.' },
  { word: 'dialog', order: null, meaning: 'Dialog surface.' },
  { word: 'popover', order: null, meaning: 'Popover sheet.' },
  { word: 'panel', order: null, meaning: 'Side panel.' },
  { word: 'bar', order: null, meaning: 'Top bar, action bar or pane footer.' },
  { word: 'tooltip', order: null, meaning: 'Tooltip.' },
  { word: 'alert', order: null, meaning: 'Alert or notice.' },
  { word: 'bubble', order: null, meaning: 'Message bubble.' },
  { word: 'tray', order: null, meaning: 'Tray or list sheet edge.' },
  { word: 'divider', order: null, meaning: 'Horizontal rule.' },
  { word: 'column', order: null, meaning: 'Large side-by-side column.' },
  { word: 'section', order: null, meaning: 'Section.' },
  { word: 'page-section', order: null, meaning: 'Top-level page section.' },
  { word: 'page', order: null, meaning: 'Page.' },
  { word: 'fieldset', order: null, meaning: 'Group of fields.' },
  { word: 'turn', order: null, meaning: 'Conversation turn.' },
];

/** The only modifiers: `-sm` (a smaller value of the same relationship) and `-side` (side by side, not stacked). */
export const SPACE_ROLE_MODIFIERS: readonly string[] = ['sm', 'side'];

/**
 * Gap roles that place a floating box (`sideOffset`) and do not space siblings. They are gaps by name and size, but nothing
 * may offer them as a `gap-*`: not the raw step rule of `caustic check`, not the list of gaps agents get.
 */
export const FLOATING_SPACE_ROLES: readonly string[] = ['anchor-popup'];

export type SpaceRoleShape = 'singular' | 'plural' | 'pair' | 'items';

/** A role name read against the word list: its shape and words, or why it does not parse. */
export type SpaceRoleName =
  | {
      readonly ok: true;
      readonly shape: SpaceRoleShape;
      readonly words: readonly string[];
      readonly modifier: string | null;
    }
  | { readonly ok: false; readonly problem: string };

const WORDS = new Map(SPACE_WORDS.map((w) => [w.word, w]));

/** Reads a role name: modifier last, then the whole as one word, a plural, `<part>-items`, or `A-B`. */
export function parseSpaceRoleName(name: string): SpaceRoleName {
  let base = name;
  let modifier: string | null = null;
  for (const m of SPACE_ROLE_MODIFIERS) {
    if (base.endsWith(`-${m}`)) {
      modifier = m;
      base = base.slice(0, -(m.length + 1));
      break;
    }
  }
  if (WORDS.has(base)) return { ok: true, shape: 'singular', words: [base], modifier };
  if (base.endsWith('s') && WORDS.has(base.slice(0, -1)))
    return { ok: true, shape: 'plural', words: [base.slice(0, -1)], modifier };
  if (base.endsWith('-items') && WORDS.has(base.slice(0, -'-items'.length)))
    return { ok: true, shape: 'items', words: [base.slice(0, -'-items'.length)], modifier };
  for (let i = base.indexOf('-'); i > 0; i = base.indexOf('-', i + 1)) {
    const a = WORDS.get(base.slice(0, i));
    const b = WORDS.get(base.slice(i + 1));
    if (a === undefined || b === undefined) continue;
    if (a.order === null || b.order === null)
      return {
        ok: false,
        problem: `${a.order === null ? a.word : b.word} has no reading order, so it cannot form A-B`,
      };
    if (a.order >= b.order)
      return {
        ok: false,
        problem: `${a.word}-${b.word} is against reading order (${a.order} before ${b.order}); write ${b.word}-${a.word}`,
      };
    return { ok: true, shape: 'pair', words: [a.word, b.word], modifier };
  }
  return {
    ok: false,
    problem:
      'not a word, a plural, A-B or <part>-items from the word list (modifiers: -sm, -side only)',
  };
}

export type SpaceDensityKey = 'compact' | 'default' | 'spacious';
const DENSITIES: readonly SpaceDensityKey[] = ['compact', 'default', 'spacious'];

/** A role as written in the source table (packages/ir/src/foundation/tokens.mjs spaceRoles). */
export interface SpaceRoleSpecLike {
  readonly kind: string;
  readonly compact?: number;
  readonly default?: number;
  readonly spacious?: number;
  readonly pad?: string;
  readonly alias?: string;
  readonly ratio?: number;
  readonly x?: unknown;
  readonly y?: unknown;
}

/** A role resolved to px per density (aliases and ratios already applied). */
export interface SpaceRoleValuesLike {
  readonly compact: number;
  readonly default: number;
  readonly spacious: number;
}

const differs = (a: SpaceRoleValuesLike, b: SpaceRoleValuesLike): boolean =>
  DENSITIES.some((d) => a[d] !== b[d]);

/**
 * G-9 name grammar: every name parses against the word list, singular names are insets (or `both`), every other shape
 * is a gap, and a modified name has its base role and a different value from it in some density.
 */
export function spaceRoleNameProblems(
  roles: Readonly<Record<string, SpaceRoleSpecLike>>,
  scale: Readonly<Record<string, SpaceRoleValuesLike>>,
): string[] {
  const problems: string[] = [];
  for (const [role, spec] of Object.entries(roles)) {
    const parsed = parseSpaceRoleName(role);
    if (!parsed.ok) {
      problems.push(`G-9 ${role}: ${parsed.problem}`);
      continue;
    }
    const wantsInset = parsed.shape === 'singular';
    if (wantsInset && spec.kind === 'gap')
      problems.push(
        `G-9 ${role}: a singular name is the inside of a thing, so it must be an inset`,
      );
    if (!wantsInset && spec.kind !== 'gap')
      problems.push(
        `G-9 ${role}: a ${parsed.shape} name is space between things, so it must be a gap`,
      );
    if (parsed.modifier !== null) {
      const base = role.slice(0, -(parsed.modifier.length + 1));
      const own = scale[role];
      const other = scale[base];
      if (other === undefined)
        problems.push(`G-9 ${role}: -${parsed.modifier} needs the role ${base}`);
      else if (own !== undefined && !differs(own, other))
        problems.push(
          `G-9 ${role}: same value as ${base} in every density, so the modifier is not needed`,
        );
    }
  }
  return problems;
}

/** G-10 aliases: an alias has no value of its own and points at a role of the same kind that is not an alias. */
export function spaceRoleAliasProblems(
  roles: Readonly<Record<string, SpaceRoleSpecLike>>,
): string[] {
  const problems: string[] = [];
  for (const [role, spec] of Object.entries(roles)) {
    if (spec.alias === undefined) continue;
    const own = (['compact', 'default', 'spacious', 'pad', 'ratio', 'x', 'y'] as const).filter(
      (k) => spec[k] !== undefined,
    );
    if (own.length > 0)
      problems.push(`G-10 ${role}: an alias carries no value of its own (${own.join(', ')})`);
    const target = roles[spec.alias];
    if (target === undefined)
      problems.push(`G-10 ${role}: alias target ${spec.alias} is not a role`);
    else if (target.alias !== undefined)
      problems.push(`G-10 ${role}: alias target ${spec.alias} is itself an alias`);
    else if (target.kind !== spec.kind)
      problems.push(
        `G-10 ${role}: alias target ${spec.alias} is a ${target.kind}, not a ${spec.kind}`,
      );
  }
  return problems;
}

/** SPACE-ROLES section 4: each ratio role at a 12, 16, 24 and 32px surface inset. */
export const SURFACE_RATIO_TABLE: Readonly<Record<string, Readonly<Record<number, number>>>> = {
  'header-body': { 12: 12, 16: 12, 24: 20, 32: 28 },
  blocks: { 12: 8, 16: 12, 24: 16, 32: 24 },
  'body-footer': { 12: 8, 16: 8, 24: 12, 32: 16 },
};

/**
 * G-11 ratios: the ratio roles are exactly the ones in the table, the function reproduces the table, a ratio role
 * carries only its ratio, and its value in each density is the ratio of `insetRole` in that density.
 */
export function spaceRoleRatioProblems(
  roles: Readonly<Record<string, SpaceRoleSpecLike>>,
  scale: Readonly<Record<string, SpaceRoleValuesLike>>,
  ratioSpace: (role: string, insetPx: number) => number,
  insetRole: string,
): string[] {
  const problems: string[] = [];
  const ratioRoles = Object.keys(roles).filter((r) => roles[r]?.ratio !== undefined);
  const tableRoles = Object.keys(SURFACE_RATIO_TABLE);
  if (ratioRoles.join() !== tableRoles.join())
    problems.push(
      `G-11 ratio roles are ${ratioRoles.join(', ') || 'none'}, expected ${tableRoles.join(', ')}`,
    );
  for (const [role, row] of Object.entries(SURFACE_RATIO_TABLE)) {
    for (const [inset, want] of Object.entries(row)) {
      let got: number | string;
      try {
        got = ratioSpace(role, Number(inset));
      } catch (e) {
        got = e instanceof Error ? e.message : String(e);
      }
      if (got !== want)
        problems.push(`G-11 ${role} at a ${inset}px inset: ${got}, expected ${want}`);
    }
  }
  const inset = scale[insetRole];
  for (const role of ratioRoles) {
    const spec = roles[role];
    const own = (['compact', 'default', 'spacious', 'pad', 'alias', 'x', 'y'] as const).filter(
      (k) => spec?.[k] !== undefined,
    );
    if (own.length > 0)
      problems.push(`G-11 ${role}: a ratio role carries only its ratio (${own.join(', ')})`);
    const values = scale[role];
    if (inset === undefined || values === undefined) {
      problems.push(`G-11 ${role}: no resolved value or no ${insetRole} inset`);
      continue;
    }
    for (const d of DENSITIES)
      if (values[d] !== ratioSpace(role, inset[d]))
        problems.push(
          `G-11 ${role} (${d}): ${values[d]}, but the ratio of the ${inset[d]}px ${insetRole} inset is ${ratioSpace(role, inset[d])}`,
        );
  }
  return problems;
}

/**
 * G-8 order: `a` keeps at least `factor` times `b` (strictly more when `strict`) in every density. The jump ratio rule
 * (SL2) asks for a doubling between tiers; sections over blocks is 1.75 because a 28px section gap over a 16px block
 * gap is the decided default.
 */
export const SPACE_ROLE_ORDER: readonly {
  readonly a: string;
  readonly b: string;
  readonly factor: number;
  readonly strict: boolean;
}[] = [
  { a: 'label-field', b: 'title-desc', factor: 1, strict: true },
  { a: 'display-desc-sm', b: 'title-desc', factor: 2, strict: false },
  { a: 'display-desc', b: 'display-desc-sm', factor: 2, strict: false },
  { a: 'chips', b: 'label-field', factor: 1, strict: false },
  { a: 'header-body', b: 'blocks', factor: 1, strict: false },
  { a: 'fields', b: 'label-field', factor: 2, strict: false },
  { a: 'fieldsets', b: 'fields', factor: 2, strict: false },
  { a: 'sections', b: 'blocks', factor: 1.75, strict: false },
  { a: 'page-sections', b: 'sections', factor: 1, strict: false },
  { a: 'turns', b: 'turn-items', factor: 2, strict: false },
];

/** Every inset a surface may use, for the same-inset comparison of ratio roles. */
const SURFACE_INSETS: readonly number[] = [4, 8, 12, 16, 20, 24, 28, 32, 48, 64, 96];

/** G-8: the order rules in every density, and header-body >= blocks at every surface inset. */
export function spaceRoleOrderProblems(
  scale: Readonly<Record<string, SpaceRoleValuesLike>>,
  ratioSpace: (role: string, insetPx: number) => number,
  order: typeof SPACE_ROLE_ORDER = SPACE_ROLE_ORDER,
): string[] {
  const problems: string[] = [];
  for (const density of DENSITIES) {
    for (const { a, b, factor, strict } of order) {
      const left = scale[a]?.[density];
      const right = scale[b]?.[density];
      if (left === undefined || right === undefined) {
        problems.push(`G-8 space role order: ${a} or ${b} is not a role`);
        continue;
      }
      const ok = strict ? left > factor * right : left >= factor * right;
      if (!ok)
        problems.push(
          `G-8 space role order (${density}): ${a} ${left} must be ${strict ? '>' : '>='} ${factor === 1 ? '' : `${factor} x `}${b} ${right}`,
        );
    }
  }
  for (const inset of SURFACE_INSETS) {
    const head = ratioSpace('header-body', inset);
    const blocks = ratioSpace('blocks', inset);
    if (head < blocks)
      problems.push(`G-8 at a ${inset}px inset header-body ${head} must be >= blocks ${blocks}`);
  }
  return problems;
}
