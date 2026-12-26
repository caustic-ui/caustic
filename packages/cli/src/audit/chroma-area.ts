// audit-chroma-area: the share of the first screen painted in a strong colour. Advisory: a brand page may want it.
import type { Page } from 'playwright';
import type { PageModel } from './model.ts';
import { inPage } from './page.ts';
import type { RawAuditFinding } from './types.ts';

const MAX_SHARE = 0.1;

type ChromaSample = {
  readonly points: number;
  readonly strong: number;
  readonly top: { readonly index: number; readonly points: number; readonly chroma: number } | null;
};

const linear = (v: number): number => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

/** OKLCH chroma of an sRGB colour with channels up to 255. */
const chromaOf = (r: number, g: number, b: number): number => {
  const [R, G, B] = [linear(r / 255), linear(g / 255), linear(b / 255)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return Math.hypot(
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  );
};

/** Runs in the page. From outside its own body it uses only the two functions above, which are sent with it. */
function sampleChroma(): ChromaSample {
  /** OKLCH chroma from here on reads as a colour, not as a tint. */
  const STRONG = 0.08;
  const STEP = 12;
  const MEDIA = 'img, picture, video, canvas, svg, iframe, object';
  const store: unknown = Reflect.get(window, '__causticAudit');
  const list: unknown =
    typeof store === 'object' && store !== null ? Reflect.get(store, 'elements') : [];
  const elements: unknown[] = Array.isArray(list) ? list : [];
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  /** The colour a stack of backgrounds paints, bottom first, over white. */
  const cache = new Map<string, number>();
  const paint = (fills: string[]): number => {
    const key = fills.join('/');
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    let chroma = 0;
    if (ctx) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, 1, 1);
      for (const fill of fills.toReversed()) {
        ctx.fillStyle = fill;
        ctx.fillRect(0, 0, 1, 1);
      }
      const d = ctx.getImageData(0, 0, 1, 1).data;
      chroma = chromaOf(d[0] ?? 0, d[1] ?? 0, d[2] ?? 0);
    }
    cache.set(key, chroma);
    return chroma;
  };
  let points = 0;
  let strong = 0;
  const by = new Map<Element, { points: number; chroma: number }>();
  for (let y = STEP / 2; y < window.innerHeight; y += STEP) {
    for (let x = STEP / 2; x < window.innerWidth; x += STEP) {
      points++;
      const fills: string[] = [];
      let owner: Element | undefined;
      let unknown = false;
      for (const el of document.elementsFromPoint(x, y)) {
        const s = getComputedStyle(el);
        if (el.matches(MEDIA) || s.backgroundImage !== 'none') {
          unknown = fills.length === 0 || !owner;
          break;
        }
        // Only the alpha counts: the last channel of an opaque rgb(255, 0, 0) is 0 too.
        const clear =
          s.backgroundColor === 'transparent' ||
          /^rgba\(.*,\s*0\)$|\/\s*0%?\)$/.test(s.backgroundColor);
        if (clear) continue;
        owner ??= el;
        fills.push(s.backgroundColor);
        if (!/\/\s*[\d.]+%?\)$|^rgba/.test(s.backgroundColor)) break;
      }
      if (unknown || !owner) continue;
      const chroma = paint(fills);
      if (chroma < STRONG) continue;
      strong++;
      const entry = by.get(owner) ?? { points: 0, chroma };
      entry.points++;
      by.set(owner, entry);
    }
  }
  const first = [...by].toSorted((a, b) => b[1].points - a[1].points)[0];
  return { points, strong, top: first ? { index: elements.indexOf(first[0]), ...first[1] } : null };
}

export async function chromaArea(page: Page, model: PageModel): Promise<RawAuditFinding[]> {
  const s = await inPage(page, sampleChroma, { linear, chromaOf });
  const largest = s.top ? model.at(s.top.index) : undefined;
  if (!s.top || !largest || s.strong / s.points <= MAX_SHARE) return [];
  const percent = Math.round((s.strong / s.points) * 100);
  return [
    {
      rule: 'audit-chroma-area',
      node: largest.index,
      message: `Strong colour covers ${percent}% of the first screen; this is the largest area of it (${Math.round((s.top.points / s.points) * 100)}%).`,
      fix: 'Use a neutral surface here and keep the colour for the small element that carries the meaning.',
      measured: {
        share: `${percent}%`,
        largest: `${Math.round((s.top.points / s.points) * 100)}%`,
        chroma: Math.round(s.top.chroma * 1000) / 1000,
      },
    },
  ];
}
