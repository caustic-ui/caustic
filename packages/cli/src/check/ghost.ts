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

/** The same for a style key with its value as text (`-12`, `'-12px'`). A shorthand counts when any part is negative. */
export function negativeMarginStyleSide(key: string, value: string): InsetSide | undefined {
  return /(?:^|[\s(*])-\s*(?:\d*\.)?\d*[1-9]/.test(value) ? STYLE_SIDE[key] : undefined;
}

/** One inset value for all the sides an element is moved to. */
export function insetFor(sides: readonly InsetSide[]): InsetSide {
  const first = sides[0];
  return first !== undefined && sides.every((s) => s === first) ? first : 'both';
}
