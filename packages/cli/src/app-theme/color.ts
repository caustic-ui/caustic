// A CSS colour as the hex the catalog prints: oklch(), hex, and color-mix() in OKLab, which are what a Caustic theme uses.

type Lab = readonly [l: number, a: number, b: number, alpha: number];

const number = (text: string, whole = 1): number =>
  text.endsWith('%') ? (Number.parseFloat(text) / 100) * whole : Number.parseFloat(text);

function toLinear([l, a, b]: Lab): readonly [number, number, number] {
  const l3 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m3 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s3 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
}

function fromHex(hex: string): Lab | undefined {
  const full = hex.length <= 4 ? [...hex].map((c) => c + c).join('') : hex;
  if (full.length !== 6 && full.length !== 8) return undefined;
  const channel = (i: number): number => Number.parseInt(full.slice(i, i + 2), 16) / 255;
  const linear = (v: number): number => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = [linear(channel(0)), linear(channel(2)), linear(channel(4))];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    full.length === 8 ? channel(6) : 1,
  ];
}

function parse(css: string): Lab | undefined {
  const text = css.trim().toLowerCase();
  if (text === 'transparent') return [0, 0, 0, 0];
  if (text === 'white') return [1, 0, 0, 1];
  if (text === 'black') return [0, 0, 0, 1];
  const hex = /^#([0-9a-f]{3,8})$/.exec(text)?.[1];
  if (hex) return fromHex(hex);
  const lch =
    /^oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+%?)\s*)?\)$/.exec(text);
  if (lch) {
    const c = number(lch[2] ?? '0');
    const h = (number(lch[3] ?? '0') * Math.PI) / 180;
    return [number(lch[1] ?? '0'), c * Math.cos(h), c * Math.sin(h), number(lch[4] ?? '1')];
  }
  const mix = /^color-mix\(\s*in oklab\s*,\s*(.+?)\s+([\d.]+)%\s*,\s*(.+?)\s*\)$/.exec(text);
  const first = parse2(mix?.[1]);
  const second = parse2(mix?.[3]);
  if (!mix || !first || !second) return undefined;
  const share = Number(mix[2]) / 100;
  const alpha = first[3] * share + second[3] * (1 - share);
  if (alpha === 0) return [0, 0, 0, 0];
  const blend = (i: 0 | 1 | 2): number =>
    (first[i] * first[3] * share + second[i] * second[3] * (1 - share)) / alpha;
  return [blend(0), blend(1), blend(2), alpha];
}

const parse2 = (css: string | undefined): Lab | undefined =>
  css === undefined ? undefined : parse(css);

/** `#f9f5ee`, with the alpha as two more digits when it is not opaque; undefined for a colour this cannot read. */
export function cssToHex(css: string): string | undefined {
  const lab = parse(css);
  if (!lab) return undefined;
  const fits = (v: Lab): boolean => toLinear(v).every((c) => c >= -1e-4 && c <= 1 + 1e-4);
  // Outside sRGB the chroma comes down until the colour fits, as in the token build.
  let [low, high] = [0, 1];
  if (!fits(lab))
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (fits([lab[0], lab[1] * mid, lab[2] * mid, 1])) low = mid;
      else high = mid;
    }
  else low = 1;
  const encode = (v: number): string => {
    const c = Math.min(1, Math.max(0, v));
    const s = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(s * 255)
      .toString(16)
      .padStart(2, '0');
  };
  const rgb = toLinear([lab[0], lab[1] * low, lab[2] * low, 1])
    .map(encode)
    .join('');
  const alpha =
    lab[3] < 1
      ? Math.round(lab[3] * 255)
          .toString(16)
          .padStart(2, '0')
      : '';
  return `#${rgb}${alpha}`;
}
