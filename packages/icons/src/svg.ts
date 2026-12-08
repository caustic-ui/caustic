import { glyphMap } from './glyph-map.ts';
import { ICON_STROKE_SPEC } from './stroke-spec.generated.ts';
import type { GlyphData, IconEmphasis, SvgPrimitive } from './types.ts';

let maskSeq = 0;

function strokeVectorEffect(
  maskCut: boolean | undefined,
  solidFill: boolean | undefined,
  stroke?: 'none' | 'currentColor',
): 'non-scaling-stroke' | undefined {
  if (!ICON_STROKE_SPEC.nonScaling) return undefined;
  if (maskCut) return undefined;
  if (solidFill) return stroke === 'currentColor' ? 'non-scaling-stroke' : undefined;
  return stroke === 'none' ? undefined : 'non-scaling-stroke';
}

function attrStr(attrs: Record<string, string | number | undefined>): string {
  const parts: string[] = [];
  for (const [key, val] of Object.entries(attrs)) {
    if (val !== undefined) parts.push(`${key}="${String(val)}"`);
  }
  return parts.length > 0 ? ` ${parts.join(' ')}` : '';
}

function serializePrimitive(node: SvgPrimitive, maskCut?: boolean, solidFill?: boolean): string {
  const tag = node[0];
  if (tag === 'path') {
    const a = node[1];
    return `<path${attrStr({
      d: a.d,
      fill: maskCut ? (a.fill === 'currentColor' ? 'black' : 'none') : a.fill,
      stroke: maskCut ? (a.stroke === 'none' ? 'none' : 'black') : a.stroke,
      'stroke-width': a.strokeWidth,
      'fill-rule': a.fillRule,
      'vector-effect': strokeVectorEffect(maskCut, solidFill, a.stroke),
    })} />`;
  }
  if (tag === 'circle') {
    const a = node[1];
    return `<circle${attrStr({
      cx: a.cx,
      cy: a.cy,
      r: a.r,
      fill: maskCut ? (a.fill === 'none' ? 'none' : 'black') : a.fill,
      stroke: maskCut ? (a.stroke === 'currentColor' ? 'black' : 'none') : a.stroke,
      'stroke-width': a.strokeWidth,
      'vector-effect': strokeVectorEffect(maskCut, solidFill, a.stroke),
    })} />`;
  }
  if (tag === 'rect') {
    const a = node[1];
    return `<rect${attrStr({
      x: a.x,
      y: a.y,
      width: a.width,
      height: a.height,
      rx: a.rx,
      ry: a.ry,
      fill: maskCut ? (a.fill === 'none' ? 'none' : 'black') : a.fill,
      stroke: maskCut ? (a.stroke === 'currentColor' ? 'black' : 'none') : a.stroke,
      'stroke-width': a.strokeWidth,
      'vector-effect': strokeVectorEffect(maskCut, solidFill, a.stroke),
    })} />`;
  }
  if (tag === 'line') {
    const a = node[1];
    return `<line${attrStr({
      x1: a.x1,
      y1: a.y1,
      x2: a.x2,
      y2: a.y2,
      stroke: maskCut ? 'black' : undefined,
      'stroke-width': a.strokeWidth,
      'vector-effect': strokeVectorEffect(maskCut, solidFill),
    })} />`;
  }
  if (tag === 'polyline') {
    const a = node[1];
    return `<polyline${attrStr({
      points: a.points,
      fill: 'none',
      stroke: maskCut ? 'black' : undefined,
      'stroke-width': a.strokeWidth,
      'vector-effect': strokeVectorEffect(maskCut, solidFill),
    })} />`;
  }
  const a = node[1];
  return `<polygon${attrStr({
    points: a.points,
    fill: maskCut ? 'black' : a.fill,
    stroke: maskCut ? 'none' : a.stroke,
    'vector-effect': strokeVectorEffect(maskCut, solidFill, a.stroke),
  })} />`;
}

export interface RenderSvgOptions {
  size?: number | undefined;
  emphasis?: IconEmphasis | undefined;
  /** Optional custom SVG <mask> id when inlining multiple instances of the same icon. */
  maskId?: string | undefined;
}

/** Renders a GlyphData entry to a clean, standalone SVG string (for Copy SVG, Figma paste, and static export). */
export function renderGlyphSvg(glyph: GlyphData, options: RenderSvgOptions = {}): string {
  const size = options.size ?? 24;
  const emphasis = options.emphasis ?? 'default';
  const useSolid = emphasis === 'selected' && glyph.solid !== undefined;
  const stroke = ICON_STROKE_SPEC[emphasis];

  let body = '';
  if (useSolid && glyph.solid) {
    if (glyph.solid.cut && glyph.solid.cut.length > 0) {
      const maskId = options.maskId ?? `cs-${glyph.name.toLowerCase()}-cut-${++maskSeq}`;
      const cuts = glyph.solid.cut.map((p) => serializePrimitive(p, true)).join('');
      const fills = glyph.solid.fill.map((p) => serializePrimitive(p, false, true)).join('');
      body += `<defs><mask id="${maskId}"><rect width="24" height="24" fill="white" stroke="none" />${cuts}</mask></defs>`;
      body += `<g fill="currentColor" stroke="none" mask="url(#${maskId})">${fills}</g>`;
    } else {
      const fills = glyph.solid.fill.map((p) => serializePrimitive(p, false, true)).join('');
      body += `<g fill="currentColor" stroke="none">${fills}</g>`;
    }
    if (glyph.solid.stroke) {
      body += glyph.solid.stroke.map((p) => serializePrimitive(p)).join('');
    }
  } else {
    body = glyph.outline.map((p) => serializePrimitive(p)).join('');
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

/** Renders a named Caustic icon to a standalone SVG string, or undefined if the name is unknown. */
export function renderIconSvg(name: string, options: RenderSvgOptions = {}): string | undefined {
  const glyph = glyphMap[name];
  return glyph ? renderGlyphSvg(glyph, options) : undefined;
}
