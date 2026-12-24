// ghost-negative-margin: a ghost control pulled sideways by hand. Which side a margin class or a style key moves, and the
// inset value of Button and IconButton that does the same from the padding of the control.
type InsetSide = 'start' | 'end' | 'both';

const SIDE: Readonly<Record<string, InsetSide>> = {
  m: 'both',
  mx: 'both',
  ms: 'start',
  ml: 'start',
  me: 'end',
  mr: 'end',
};

const STYLE_SIDE: Readonly<Record<string, InsetSide>> = {
  margin: 'both',
  marginInline: 'both',
  marginInlineStart: 'start',
  marginLeft: 'start',
  marginInlineEnd: 'end',
  marginRight: 'end',
};

// -ms-12, -mx-[10px], -ml-(--pad)
const NEGATIVE_RE = /^-(m[xselr]?)-(.+)$/;
// ms-[-12px], ml-[calc(var(--pad)*-1)]
const NEGATIVE_VALUE_RE = /^(m[xselr]?)-\[(?:-|calc\(.*\*_?-)/;

/** The side a negative margin utility moves a control to, or undefined for any other utility (vertical, zero, positive). */
export function negativeMarginSide(utility: string): InsetSide | undefined {
  const m = NEGATIVE_RE.exec(utility);
  const side = m?.[2] === '0' ? undefined : (m?.[1] ?? NEGATIVE_VALUE_RE.exec(utility)?.[1]);
  return side === undefined ? undefined : SIDE[side];
}

type Utility = { variants: readonly string[]; utility: string };

/**
 * Whether a negative margin is exactly the padding the same class list gives the control on every side it moves (`-mx-6`
 * with `px-6`). The label then sits on the edge, which is the distance AL1 asks for.
 */
export function bleedsByOwnPadding(margin: Utility, branch: readonly Utility[]): boolean {
  const m = NEGATIVE_RE.exec(margin.utility);
  const side = m?.[1] === undefined ? undefined : SIDE[m[1]];
  if (side === undefined) return false;
  const pads = new Map<string, string>();
  for (const t of branch) {
    const p = /^p([xselr]?)-(.+)$/.exec(t.utility);
    if (p?.[2] !== undefined && t.variants.join(':') === margin.variants.join(':'))
      pads.set(p[1] ?? '', p[2]);
  }
  const padOf = (own: readonly string[]): string | undefined =>
    [...own, 'x', ''].map((k) => pads.get(k)).find((v) => v !== undefined);
  const sides =
    side === 'both'
      ? [
          ['s', 'l'],
          ['e', 'r'],
        ]
      : [side === 'start' ? ['s', 'l'] : ['e', 'r']];
  return sides.every((own) => padOf(own) === m?.[2]);
}

/** The same for a style key with its value as text (`-12`, `'-12px'`). A shorthand counts when any part is negative. */
export function negativeMarginStyleSide(key: string, value: string): InsetSide | undefined {
  return /(?:^|[\s(*])-\s*(?:\d*\.)?\d*[1-9]/.test(value) ? STYLE_SIDE[key] : undefined;
}

/** One inset value for all the sides an element is moved to. */
export function insetFor(sides: readonly InsetSide[]): InsetSide {
  const first = sides[0];
  return first !== undefined && sides.every((s) => s === first) ? first : 'both';
}
