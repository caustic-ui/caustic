'use client';
import { useId, type JSX } from 'react';
import { useIconEmphasis } from './emphasis.tsx';
import { ICON_STROKE_SPEC } from './stroke-spec.generated.ts';
import type { CausticIcon, CausticIconProps, GlyphData, SvgPrimitive } from './types.ts';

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

function renderPrimitive(
  node: SvgPrimitive,
  key: number,
  maskCut?: boolean,
  solidFill?: boolean,
): JSX.Element {
  const tag = node[0];
  if (tag === 'path') {
    const attrs = node[1];
    return (
      <path
        key={key}
        d={attrs.d}
        fill={maskCut ? (attrs.fill === 'currentColor' ? 'black' : 'none') : attrs.fill}
        stroke={maskCut ? (attrs.stroke === 'none' ? 'none' : 'black') : attrs.stroke}
        strokeWidth={attrs.strokeWidth}
        fillRule={attrs.fillRule}
        vectorEffect={strokeVectorEffect(maskCut, solidFill, attrs.stroke)}
      />
    );
  }
  if (tag === 'circle') {
    const attrs = node[1];
    return (
      <circle
        key={key}
        cx={attrs.cx}
        cy={attrs.cy}
        r={attrs.r}
        fill={maskCut ? (attrs.fill === 'none' ? 'none' : 'black') : attrs.fill}
        stroke={maskCut ? (attrs.stroke === 'currentColor' ? 'black' : 'none') : attrs.stroke}
        strokeWidth={attrs.strokeWidth}
        vectorEffect={strokeVectorEffect(maskCut, solidFill, attrs.stroke)}
      />
    );
  }
  if (tag === 'rect') {
    const attrs = node[1];
    return (
      <rect
        key={key}
        x={attrs.x}
        y={attrs.y}
        width={attrs.width}
        height={attrs.height}
        rx={attrs.rx}
        ry={attrs.ry}
        fill={maskCut ? (attrs.fill === 'none' ? 'none' : 'black') : attrs.fill}
        stroke={maskCut ? (attrs.stroke === 'currentColor' ? 'black' : 'none') : attrs.stroke}
        strokeWidth={attrs.strokeWidth}
        vectorEffect={strokeVectorEffect(maskCut, solidFill, attrs.stroke)}
      />
    );
  }
  if (tag === 'line') {
    const attrs = node[1];
    return (
      <line
        key={key}
        x1={attrs.x1}
        y1={attrs.y1}
        x2={attrs.x2}
        y2={attrs.y2}
        stroke={maskCut ? 'black' : undefined}
        strokeWidth={attrs.strokeWidth}
        vectorEffect={strokeVectorEffect(maskCut, solidFill)}
      />
    );
  }
  if (tag === 'polyline') {
    const attrs = node[1];
    return (
      <polyline
        key={key}
        points={attrs.points}
        fill="none"
        stroke={maskCut ? 'black' : undefined}
        strokeWidth={attrs.strokeWidth}
        vectorEffect={strokeVectorEffect(maskCut, solidFill)}
      />
    );
  }
  const attrs = node[1];
  return (
    <polygon
      key={key}
      points={attrs.points}
      fill={maskCut ? 'black' : attrs.fill}
      stroke={maskCut ? 'none' : attrs.stroke}
      vectorEffect={strokeVectorEffect(maskCut, solidFill, attrs.stroke)}
    />
  );
}

/**
 * Creates a Caustic Squircle React icon component from declarative glyph data.
 * Stroke weight scales proportionally in 24x24 viewBox space (driven by IR `ICON_STROKE_SPEC`) so dense glyphs never merge at 12px-16px.
 * - `default` / `muted`: 1.5 stroke in 24x24 space (1.0px at 16px, muted by color).
 * - `selected`: Optical Solid (filled silhouette + SSR-safe mask knockouts for closed shapes; 1.85 stroke for open lines).
 */
export function createCausticIcon(glyph: GlyphData): CausticIcon {
  const Component: CausticIcon = function CausticIconComponent({
    size = 24,
    strokeWidth: _strokeWidth,
    absoluteStrokeWidth: _absolute,
    emphasis,
    ...props
  }: CausticIconProps): JSX.Element {
    const resolved = useIconEmphasis(emphasis);
    const maskId = useId();
    const labelled =
      (props['aria-label'] !== null && props['aria-label'] !== undefined) ||
      (props['aria-labelledby'] !== null && props['aria-labelledby'] !== undefined);

    const useSolid = resolved === 'selected' && glyph.solid !== undefined;
    const stroke = ICON_STROKE_SPEC[resolved];

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        data-icon={glyph.name}
        data-icon-set="caustic"
        data-emphasis={resolved}
        aria-hidden={labelled ? undefined : true}
        focusable="false"
        {...props}
      >
        {useSolid && glyph.solid ? (
          <>
            {glyph.solid.cut && glyph.solid.cut.length > 0 ? (
              <>
                <defs>
                  <mask id={maskId}>
                    <rect width="24" height="24" fill="white" stroke="none" />
                    {glyph.solid.cut.map((node, i) => renderPrimitive(node, i, true))}
                  </mask>
                </defs>
                <g fill="currentColor" stroke="none" mask={`url(#${maskId})`}>
                  {glyph.solid.fill.map((node, i) => renderPrimitive(node, i, false, true))}
                </g>
              </>
            ) : (
              <g fill="currentColor" stroke="none">
                {glyph.solid.fill.map((node, i) => renderPrimitive(node, i, false, true))}
              </g>
            )}
            {glyph.solid.stroke
              ? glyph.solid.stroke.map((node, i) => renderPrimitive(node, i))
              : null}
          </>
        ) : (
          glyph.outline.map((node, i) => renderPrimitive(node, i))
        )}
      </svg>
    );
  };
  Component.displayName = glyph.name;
  return Component;
}
