// The emphasis rules (EL1 to EL3 and the enclosure count of BL1): variant-role-mismatch, variant-drift, nested-outline and
// enclosure-depth. They read the role table of the catalog, so a rule never disagrees with the component defaults. A value
// the code decides at runtime (a variable, a prop, a spread) is left out instead of guessed.
import ts from 'typescript';
import {
  COMPONENT_EMPHASIS,
  EMPHASIS_ROLES,
  FRAMED_TRAYS,
  SURFACE_SCOPES,
  defaultVariantOf,
  isFourSideBorderClass,
  nestedVariantOf,
  rungOfVariant,
  rungValue,
} from '@caustic-ui/catalog';
import { guardsCompatible, pathGuard, type Guard } from './exclusive.ts';
import type { RuleId, Severity } from './rules.ts';

type Opening = ts.JsxOpeningElement | ts.JsxSelfClosingElement;
type ComponentEmphasis = (typeof COMPONENT_EMPHASIS)[string];
type EmphasisRole = ComponentEmphasis['roles'][number];

export interface EmphasisHost {
  sf: ts.SourceFile;
  /** The Caustic export a tag names, if any. */
  resolveTag: (tag: ts.JsxTagNameExpression) => string | undefined;
  /** The unprefixed utilities of a className, one list per static branch. */
  classBranches: (init: ts.JsxAttributeValue) => string[][];
  /** Elements in this file that render the local component of that name. */
  usagesOf: (name: string) => readonly ts.Node[];
  /** The name of the component a function defines. */
  componentName: (fn: ts.Node) => string | undefined;
  /** Header and footer parts: a band of their own. */
  isBand: (exp: string) => boolean;
  isFloating: (exp: string) => boolean;
  report: (
    rule: RuleId,
    at: number,
    snippet: string,
    message: string,
    fix: string,
    severity?: Severity,
  ) => void;
}

const SURFACES: ReadonlySet<string> = new Set(SURFACE_SCOPES);
const BAND_TAGS = new Set(['section', 'header', 'footer', 'form']);
/** Plain elements that can be a box around content; controls, text and media are not. */
const BOX_TAGS = new Set([
  'div',
  'section',
  'article',
  'aside',
  'main',
  'nav',
  'header',
  'footer',
  'form',
  'fieldset',
  'figure',
  'ul',
  'ol',
  'li',
  'dl',
]);
const SURFACE_FILL = /^bg-(?:surface(?:-raised|-muted)?|bg-sunken|sunken)$/;
const LINE_CLASS = /^(?:shadow-edge(?:-strong)?|(?:inset-)?ring(?:-1)?)$/;
const ROUNDED = /^rounded(?:-(?:xs|sm|md|lg|xl))?$/;
/** Containers in the role table: the rungs soft and outline of these enclose their content. */
const isContainer = (exp: string): boolean =>
  COMPONENT_EMPHASIS[exp]?.roles.some(
    (r) => r === 'section-container' || r === 'nested-container',
  ) === true && COMPONENT_EMPHASIS[exp].roles[0] !== 'notice';

/** A component whose variant tells actions apart (Button, IconButton): the only ones with more than one role in a row. */
const isAction = (spec: ComponentEmphasis): boolean =>
  spec.roles.some((r) => r.endsWith('-action'));
const isBlank = (c: ts.JsxChild): boolean =>
  ts.isJsxText(c) ? c.text.trim() === '' : ts.isJsxExpression(c) && c.expression === undefined;

const attrsOf = (o: Opening) => o.attributes.properties;
const attrOf = (o: Opening, name: string): ts.JsxAttribute | undefined =>
  attrsOf(o).find(
    (a): a is ts.JsxAttribute =>
      ts.isJsxAttribute(a) && ts.isIdentifier(a.name) && a.name.text === name,
  );
const hasSpread = (o: Opening): boolean => attrsOf(o).some((a) => ts.isJsxSpreadAttribute(a));

/** Every value a string attribute can take, or undefined when a part of it is not a literal. */
function literalValues(init: ts.JsxAttributeValue | undefined): ts.StringLiteralLike[] | undefined {
  if (!init) return undefined;
  if (ts.isStringLiteral(init)) return [init];
  if (!ts.isJsxExpression(init) || !init.expression) return undefined;
  const read = (e: ts.Expression): ts.StringLiteralLike[] | undefined => {
    if (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e))
      return read(e.expression);
    if (ts.isStringLiteralLike(e)) return [e];
    if (!ts.isConditionalExpression(e)) return undefined;
    const yes = read(e.whenTrue);
    const no = read(e.whenFalse);
    return yes && no ? [...yes, ...no] : undefined;
  };
  return read(init.expression);
}

/** The literal parts of a string attribute, also when another part of it is not a literal. */
function literalParts(init: ts.JsxAttributeValue | undefined): ts.StringLiteralLike[] {
  if (!init) return [];
  if (ts.isStringLiteral(init)) return [init];
  const out: ts.StringLiteralLike[] = [];
  const read = (e: ts.Expression): void => {
    if (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e))
      read(e.expression);
    else if (ts.isStringLiteralLike(e)) out.push(e);
    else if (ts.isConditionalExpression(e)) {
      read(e.whenTrue);
      read(e.whenFalse);
    }
  };
  if (ts.isJsxExpression(init) && init.expression) read(init.expression);
  return out;
}

/** What an element is to the content inside it. */
interface Box {
  o: Opening;
  /** It encloses its content with a fill or a line. */
  encloses: boolean;
  /** It draws a line on its four sides. */
  lined: boolean;
  /** A band with a surface fill of its own that is not a box: it separates the lines around it. */
  band?: boolean;
  /** Containers inside it count as nested in a surface. */
  surface: boolean;
  floating: boolean;
}

/** Whether the conditions around an element can hold together at all. */
const canRender = (node: ts.Node): boolean => {
  const guard = pathGuard(node);
  return guardsCompatible(guard, guard);
};

export function checkEmphasis(host: EmphasisHost): void {
  const { sf, resolveTag, report } = host;
  const firstLine = (o: Opening): string => o.getText(sf).split('\n')[0] ?? '';

  /** The variants an element can show: its literals, or the default when unset; undefined when unknown. */
  const variantsOf = (o: Opening, unset: string | undefined): string[] | undefined => {
    const attr = attrOf(o, 'variant');
    // A spread after the attribute may replace it.
    if (attr && attrsOf(o).some((a) => ts.isJsxSpreadAttribute(a) && a.pos > attr.pos))
      return undefined;
    if (attr) return literalValues(attr.initializer)?.map((v) => v.text);
    return hasSpread(o) || unset === undefined ? undefined : [unset];
  };

  const plainBox = (o: Opening): Pick<Box, 'encloses' | 'lined' | 'band'> => {
    const none = { encloses: false, lined: false };
    if (!ts.isIdentifier(o.tagName) || !BOX_TAGS.has(o.tagName.text)) return none;
    if (!ts.isJsxOpeningElement(o)) return none;
    const init = attrOf(o, 'className')?.initializer;
    if (!init) return none;
    const kids = o.parent.children.filter((c) => !ts.isJsxText(c) || c.text.trim() !== '');
    const only = kids.length === 1 ? kids[0] : undefined;
    const branches = host.classBranches(init);
    // An icon tile, a dot or a swatch: a mark, not a box around content.
    if (only && ts.isJsxSelfClosingElement(only)) return none;
    if (branches.some((b) => b.some((c) => c.startsWith('size-') || c === 'rounded-full')))
      return none;
    const lined = branches.every(
      (b) =>
        b.some((c) => isFourSideBorderClass(c) || LINE_CLASS.test(c)) &&
        !b.some((c) => /^(?:border|ring|inset-ring)-(?:0|none|transparent)$/.test(c)),
    );
    const filled = branches.every(
      (b) => b.some((c) => SURFACE_FILL.test(c)) && b.some((c) => ROUNDED.test(c)),
    );
    const band = branches.every((b) => b.some((c) => SURFACE_FILL.test(c)));
    return { encloses: lined || filled, lined, band };
  };

  const boxOf = (o: Opening, inSurface: boolean): Box => {
    const exp = resolveTag(o.tagName);
    if (exp === undefined) return { o, ...plainBox(o), surface: false, floating: false };
    if (host.isFloating(exp) || exp === 'AlertDialog')
      return { o, encloses: true, lined: false, surface: true, floating: true };
    if (exp === 'WellCardPanel')
      return { o, encloses: true, lined: false, surface: true, floating: false };
    const tray = FRAMED_TRAYS[exp];
    if (tray) {
      const shown = variantsOf(o, tray.default);
      const lined = shown?.every((v) => tray.lined.includes(v)) === true;
      return { o, encloses: lined, lined, surface: false, floating: false };
    }
    const spec = COMPONENT_EMPHASIS[exp];
    if (!spec)
      return { o, encloses: false, lined: false, surface: SURFACES.has(exp), floating: false };
    const nested = inSurface ? nestedVariantOf(spec) : undefined;
    const shown = variantsOf(o, spec.forwards ? undefined : (nested ?? defaultVariantOf(spec)));
    const lined = shown?.every((v) => v === 'outline') === true;
    const encloses =
      isContainer(exp) &&
      shown?.every((v) => v === 'outline' || rungOfVariant(spec, v) === 'soft') === true;
    return { o, encloses, lined, surface: SURFACES.has(exp), floating: false };
  };

  /** The elements around `node`, innermost first, one chain per in-file usage of the component that returns it. */
  const chainsOf = (
    node: ts.Node,
    depth = 0,
    seen: ReadonlySet<string> = new Set(),
  ): Opening[][] => {
    const chain: Opening[] = [];
    let prev: ts.Node = node;
    let slot: string | undefined;
    for (let n: ts.Node | undefined = node.parent; n; prev = n, n = n.parent) {
      if (ts.isJsxAttribute(n)) slot = n.name.getText(sf);
      const o =
        ts.isJsxElement(n) && prev !== n.openingElement
          ? n.openingElement
          : ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)
            ? n
            : undefined;
      if (o) {
        // The trigger of a floating layer sits outside the layer.
        if (slot !== 'trigger' && slot !== 'anchor') chain.push(o);
        slot = undefined;
        continue;
      }
      if (ts.isFunctionDeclaration(n) || ts.isArrowFunction(n) || ts.isFunctionExpression(n)) {
        const name = host.componentName(n);
        if (name === undefined) continue;
        const uses = seen.has(name) || depth >= 3 ? [] : host.usagesOf(name);
        if (uses.length === 0) return [chain];
        const next = new Set(seen).add(name);
        return uses.flatMap((u) => chainsOf(u, depth + 1, next).map((rest) => chain.concat(rest)));
      }
    }
    return [chain];
  };

  /** The boxes around an element, innermost first, up to and including the nearest floating layer. */
  const boxesAround = (chain: readonly Opening[]): Box[] => {
    const out: Box[] = [];
    let inSurface = false;
    for (const o of chain.toReversed()) {
      const box = boxOf(o, inSurface);
      if (box.floating) out.length = 0;
      out.unshift(box);
      inSurface = inSurface || box.surface;
    }
    return out;
  };

  /** The roles of a component with the value each one takes: `"solid" (primary-action), "soft" (secondary-action)`. */
  const rolesText = (spec: ComponentEmphasis, roles: readonly EmphasisRole[]): string =>
    roles.map((r) => `"${rungValue(spec, EMPHASIS_ROLES[r].rung)}" (${r})`).join(', ');

  const checkRole = (o: Opening, exp: string, inSurface: boolean): void => {
    const spec = COMPONENT_EMPHASIS[exp];
    if (!spec) return;
    const nested = inSurface ? nestedVariantOf(spec) : undefined;
    const roles = nested === undefined ? spec.roles : (['nested-container'] as const);
    const allowed = [...new Set(roles.map((r) => rungValue(spec, EMPHASIS_ROLES[r].rung)))];
    for (const value of literalParts(attrOf(o, 'variant')?.initializer)) {
      if (value.text === 'outline') {
        report(
          'variant-role-mismatch',
          value.getStart(sf),
          `variant="outline"`,
          `<${exp} variant="outline"> is not a step of emphasis; its ${roles.length === 1 ? 'role rests' : 'roles rest'} on ${rolesText(spec, roles)}.`,
          `Confirm that it sits on a surface of the same lightness, where a fill would not show its boundary. Otherwise ${
            isAction(spec)
              ? 'pick the role: an action beside the main one (Cancel, Back) takes "soft", or "ghost" when it is quieter; only the one main action of the band takes "solid"'
              : 'leave variant unset'
          }.`,
          'advisory',
        );
        continue;
      }
      const rung = rungOfVariant(spec, value.text);
      if (rung === undefined || allowed.includes(value.text)) continue;
      report(
        'variant-role-mismatch',
        value.getStart(sf),
        `variant="${value.text}"`,
        nested === undefined
          ? `<${exp} variant="${value.text}"> is the rung ${rung}, which none of its roles take (${spec.roles.join(', ')}).`
          : `<${exp} variant="${value.text}"> keeps its fill inside another surface; the role nested-container rests on "${nested}".`,
        `Leave variant unset, or use variant="${allowed[0]}". Separate the group with its heading and space.`,
      );
    }
  };

  const checkNesting = (o: Opening, element: ts.Node, chains: readonly Opening[][]): void => {
    if (!canRender(element)) return;
    for (const chain of chains) {
      const around = boxesAround(chain);
      const self = boxOf(
        o,
        around.some((b) => b.surface),
      );
      if (self.floating) return;
      const parent = around.find((b) => b.encloses || b.band === true);
      if (self.lined && parent?.lined) {
        const name = parent.o.tagName.getText(sf);
        report(
          'nested-outline',
          o.getStart(sf),
          firstLine(o),
          `<${o.tagName.getText(sf)}> draws a line directly inside <${name}>, which draws one too.`,
          'Keep one line per nesting chain: leave the inner variant unset, use "soft" or "ghost", or drop the border and separate the group with space.',
        );
      }
      const depth = around.filter((b) => b.encloses).length + 1;
      if (self.encloses && depth >= 3) {
        const names = around.filter((b) => b.encloses).map((b) => `<${b.o.tagName.getText(sf)}>`);
        report(
          'enclosure-depth',
          o.getStart(sf),
          firstLine(o),
          `<${o.tagName.getText(sf)}> is enclosure ${depth} around the same content (inside ${names.join(' inside ')}).`,
          'Remove one enclosure: leave the variant of the inner container unset or make it "ghost", or replace the box with a heading and a space role (gap-blocks, gap-sections).',
        );
      }
      if (parent?.lined === true || depth >= 3) return;
    }
  };

  /** The nearest band around an element: its scope for variant-drift. */
  const isBand = (o: Opening): boolean => {
    const exp = resolveTag(o.tagName);
    if (exp !== undefined) return exp === 'Card' || host.isBand(exp) || host.isFloating(exp);
    return ts.isIdentifier(o.tagName) && BAND_TAGS.has(o.tagName.text);
  };
  /** Whether an element lays its children out in a column at every width, so each child is a row of its own. */
  const stacks = (el: ts.JsxElement): boolean => {
    const o = el.openingElement;
    if (!ts.isIdentifier(o.tagName) || !BOX_TAGS.has(o.tagName.text) || hasSpread(o)) return false;
    const init = attrOf(o, 'className')?.initializer;
    if (!init) return true;
    if (/:(?:flex|grid)-(?:row|cols)/.test(init.getText(sf))) return false;
    return host.classBranches(init).every((b) => {
      if (b.includes('flex') || b.includes('inline-flex')) return b.includes('flex-col');
      return !b.some((c) => /^grid-(?:cols-(?!1$)|flow-col)/.test(c));
    });
  };
  /**
   * The part of a band an element shares with the elements beside it. The footer slot of a layer is a band of its own. An
   * action also belongs to one row only: a box with its own fill or line, or one child of a column. A field, a notice or a
   * container has the same role in every row, so it counts over the whole band.
   */
  const stripOf = (element: ts.Node, band: Opening, action: boolean): ts.Node => {
    let prev: ts.Node = element;
    let branch: ts.JsxElement | ts.JsxSelfClosingElement | undefined;
    for (let n: ts.Node = element.parent; n !== band.parent.parent; prev = n, n = n.parent) {
      if (ts.isJsxAttribute(n) && /^footer$/i.test(n.name.getText(sf))) return n;
      if (ts.isJsxSelfClosingElement(n)) branch = n;
      if (!ts.isJsxElement(n) || prev === n.openingElement) continue;
      if (action && branch && stacks(n) && n.children.filter((c) => !isBlank(c)).length > 1)
        return branch;
      if (action && n.openingElement !== band && plainBox(n.openingElement).encloses) return n;
      branch = n;
    }
    return band;
  };
  interface Use {
    o: Opening;
    variant: string;
    guard: Guard;
  }
  const bands = new Map<ts.Node, Map<string, Use[]>>();
  const collectDrift = (o: Opening, exp: string, element: ts.Node, chain: Opening[]): void => {
    const spec = COMPONENT_EMPHASIS[exp];
    const band = chain.find(isBand);
    // Only a band of the same JSX tree: a usage of the local component may sit in another one.
    if (!spec || spec.forwards || !band || band.pos > o.pos || band.parent.end < o.end) return;
    const inSurface = boxesAround(chain).some((b) => b.surface);
    const unset = (inSurface ? nestedVariantOf(spec) : undefined) ?? defaultVariantOf(spec);
    const attr = attrOf(o, 'variant');
    const guard = pathGuard(element, band.parent);
    const uses: Use[] = attr
      ? (literalValues(attr.initializer) ?? []).map((v) => ({
          o,
          variant: v.text,
          guard: [...guard, ...pathGuard(v, o)],
        }))
      : hasSpread(o)
        ? []
        : [{ o, variant: unset, guard }];
    const strip = stripOf(element, band, isAction(spec));
    const byExport = bands.get(strip) ?? new Map<string, Use[]>();
    byExport.set(exp, [...(byExport.get(exp) ?? []), ...uses]);
    bands.set(strip, byExport);
  };
  /** Three uses with three variants that can render together, the last one in source order last. */
  const drifting = (uses: readonly Use[]): Use[] | undefined => {
    for (const [k, c] of uses.entries())
      for (const [j, b] of uses.slice(0, k).entries()) {
        if (b.variant === c.variant || !guardsCompatible(b.guard, c.guard)) continue;
        const a = uses
          .slice(0, j)
          .find(
            (u) =>
              u.variant !== b.variant &&
              u.variant !== c.variant &&
              guardsCompatible(u.guard, b.guard) &&
              guardsCompatible(u.guard, c.guard),
          );
        if (a) return [a, b, c];
      }
    return undefined;
  };

  const visit = (n: ts.Node): void => {
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const element: ts.Node = ts.isJsxOpeningElement(n) ? n.parent : n;
      const exp = resolveTag(n.tagName);
      const chains = chainsOf(element);
      if (exp !== undefined) {
        checkRole(
          n,
          exp,
          chains.some((chain) => boxesAround(chain).some((b) => b.surface)),
        );
        for (const chain of chains.slice(0, 1)) collectDrift(n, exp, element, chain);
      }
      checkNesting(n, element, chains);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);

  const stripName = (n: ts.Node): string => {
    if (ts.isJsxAttribute(n))
      return `${n.name.getText(sf)} of <${n.parent.parent.tagName.getText(sf)}>`;
    const o = ts.isJsxElement(n) ? n.openingElement : n;
    return ts.isJsxOpeningElement(o) || ts.isJsxSelfClosingElement(o)
      ? `<${o.tagName.getText(sf)}>`
      : 'band';
  };
  for (const [strip, byExport] of bands)
    for (const [exp, uses] of byExport) {
      const found = drifting(uses);
      const last = found?.at(-1);
      if (!found || !last) continue;
      report(
        'variant-drift',
        last.o.getStart(sf),
        firstLine(last.o),
        `<${exp}> shows ${found.map((u) => `"${u.variant}"`).join(', ')} in the same ${stripName(strip)}.`,
        'Use at most two variants of one component in a band: decide the role of each element and take its rung (npx @caustic-ui/cli grammar emphasis).',
      );
    }
}
