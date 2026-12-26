import type * as _svgCompat from './react-svg-compat.ts';
import { extendTailwindMerge } from 'tailwind-merge';
import scales from '@caustic-ui/tokens/tw-merge.json' with { type: 'json' };

// tailwind-merge must know Caustic's named scales so conflicting utilities resolve correctly:
// h-field-md vs h-control-lg (same group, last wins), text-ui (size) vs text-text (color).
// The names are generated from the token build, so they never drift from the theme.
const twMerge = extendTailwindMerge<'surface-inset'>({
  extend: {
    theme: {
      spacing: scales.spacing,
      text: scales.text,
      radius: scales.radius,
      shadow: scales.shadow,
      blur: scales.blur,
      color: scales.color,
      container: scales.container,
      ease: scales.ease,
      animate: scales.animate,
      'font-weight': scales.fontWeight,
    },
    classGroups: {
      duration: [{ duration: scales.duration }],
      // Two-axis space roles (p-cell, px-cell, pb-cell …) are padding utilities with no spacing value: p-cell then px-16
      // keeps both (px wins), px-16 then p-cell keeps only p-cell. They have no pl- or pr- form.
      p: [{ p: scales.twoAxisInsets }],
      px: [{ px: scales.twoAxisInsets }],
      py: [{ py: scales.twoAxisInsets }],
      pt: [{ pt: scales.twoAxisInsets }],
      pb: [{ pb: scales.twoAxisInsets }],
      ps: [{ ps: scales.twoAxisInsets }],
      pe: [{ pe: scales.twoAxisInsets }],
      // surface-inset-16 then surface-inset-24 keeps the last: a surface has one inset.
      'surface-inset': [{ 'surface-inset': scales.surfaceInsets }],
    },
  },
});

type ClassValue =
  | string
  | number
  | null
  | undefined
  | false
  | ClassValue[]
  | Record<string, boolean | null | undefined>;

function flatten(input: ClassValue, out: string[]) {
  if (!input) return;
  if (typeof input === 'string' || typeof input === 'number') out.push(String(input));
  else if (Array.isArray(input)) input.forEach((v) => flatten(v, out));
  else for (const [k, v] of Object.entries(input)) if (v) out.push(k);
}

/** Joins class values and resolves Tailwind conflicts (last wins). */
export function cn(...inputs: ClassValue[]): string {
  const out: string[] = [];
  inputs.forEach((v) => flatten(v, out));
  return twMerge(out.join(' '));
}
