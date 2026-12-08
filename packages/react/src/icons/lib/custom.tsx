'use client';
import { Children, Fragment, cloneElement, isValidElement, type JSX, type ReactNode } from 'react';
import { ICON_STROKE_SPEC } from '../../lib/common-props.ts';
import { useIconEmphasis } from './emphasis.tsx';
import type { Icon, IconProps } from './types.ts';

interface SvgLikeProps {
  children?: ReactNode;
  stroke?: string;
  vectorEffect?: string;
}

const STROKED_SVG_TAGS = new Set([
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
]);
const SKIPPED_SVG_CONTAINERS = new Set(['mask', 'defs', 'clipPath']);

function applyNonScalingStroke(node: ReactNode, parentStrokeNone = false): ReactNode {
  return Children.map(node, (child) => {
    if (!isValidElement<SvgLikeProps>(child)) return child;
    if (child.type === Fragment) {
      return (
        <Fragment key={child.key}>
          {applyNonScalingStroke(child.props.children, parentStrokeNone)}
        </Fragment>
      );
    }
    if (typeof child.type !== 'string') return child;
    if (SKIPPED_SVG_CONTAINERS.has(child.type)) return child;
    const strokeNone =
      child.props.stroke === 'none' || (parentStrokeNone && child.props.stroke === undefined);
    if (child.type === 'g') {
      return cloneElement(
        child,
        undefined,
        applyNonScalingStroke(child.props.children, strokeNone),
      );
    }
    if (STROKED_SVG_TAGS.has(child.type) && !strokeNone && child.props.vectorEffect === undefined) {
      return cloneElement(child, { vectorEffect: 'non-scaling-stroke' });
    }
    return child;
  });
}

/**
 * Helper for authoring one-off stroke glyphs on the 24x24 Caustic grid with the same
 * optical stroke behavior (`default` / `muted` 1.5, `selected` 1.85; reads `ICON_STROKE_SPEC.nonScaling`,
 * which is `false` for proportional scaling).
 */
export function customIcon(name: string, children: ReactNode): Icon {
  const renderedChildren = ICON_STROKE_SPEC.nonScaling ? applyNonScalingStroke(children) : children;
  const Component: Icon = function CustomIcon({
    size = 24,
    strokeWidth: _strokeWidth,
    absoluteStrokeWidth: _absolute,
    emphasis,
    ...props
  }: IconProps): JSX.Element {
    const e = useIconEmphasis(emphasis);
    const labelled =
      (props['aria-label'] !== null && props['aria-label'] !== undefined) ||
      (props['aria-labelledby'] !== null && props['aria-labelledby'] !== undefined);
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={ICON_STROKE_SPEC[e]}
        strokeLinecap="round"
        strokeLinejoin="round"
        data-icon={name}
        data-icon-set="custom"
        aria-hidden={labelled ? undefined : true}
        focusable="false"
        {...props}
      >
        {renderedChildren}
      </svg>
    );
  };
  Component.displayName = name;
  return Component;
}
