'use client';

import type { ComponentProps, JSX, Ref } from 'react';
import { cn } from '../../lib/cn.ts';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import {
  pageContainerVariants,
  type PageContainerDensity,
  type PageContainerGutters,
  type PageContainerWidth,
} from './page-container.variants.ts';

/** Semantic landmark or container element rendered by PageContainer. */
export type PageContainerElement = 'div' | 'article' | 'main';

export interface PageContainerProps extends Omit<ComponentProps<'div'>, 'ref'> {
  /** Ref forwarded to the underlying div, article, or main element. */
  ref?: Ref<HTMLElement>;
  /** Maximum container width: narrow (52rem), md (64rem), lg (72rem, default), xl (80rem), or full. */
  width?: PageContainerWidth;
  /** Vertical stack gap and block padding rhythm: compact, product (default), editorial, or spacious. */
  density?: PageContainerDensity;
  /** Responsive horizontal gutters: none, product (default), or editorial. */
  gutters?: PageContainerGutters;
  /** Rendered root element: div (default), article, or main. */
  as?: PageContainerElement;
}

const containerTags = { div: 'div', article: 'article', main: 'main' } as const;

/** Centered page-width container that establishes responsive gutters and vertical band rhythm. */
export function PageContainer({
  ref,
  width,
  density,
  gutters,
  as = 'div',
  className,
  ...props
}: PageContainerProps): JSX.Element {
  const w = width ?? 'lg';
  const d = density ?? 'product';
  const g = gutters ?? 'product';
  const Tag = containerTags[as];
  const mergedRef = useMergedRefs<HTMLElement>(ref);

  return (
    <Tag
      ref={ref !== undefined ? mergedRef : undefined}
      data-slot="page-container"
      data-width={w}
      data-density={d}
      data-gutters={g}
      className={cn(pageContainerVariants({ width: w, density: d, gutters: g }), className)}
      {...props}
    />
  );
}
