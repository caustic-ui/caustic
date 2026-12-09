'use client';
import type { ComponentProps, JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { Gap } from '../../lib/common-props.ts';
import { ArrowRight } from '../../icons/index.ts';
import { Badge } from '../badge/badge.tsx';
import {
  aliasChainArrowVariants,
  aliasChainChipPadding,
  aliasChainItemVariants,
  aliasChainResolvedClass,
  aliasChainVariants,
} from './alias-chain.variants.ts';

export interface AliasChainProps extends Omit<ComponentProps<'ol'>, 'children'> {
  /** Names from the starting token to the resolved one (at least one). */
  items: string[];
  /** Chip height and type, and the arrow size: xs 20 / sm 24 / md 28 / lg 32. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Space between an arrow and the chip it leads into: auto 6 or a gap token none / xs 4 / sm 8 / md 12 / lg 16 / xl 24. */
  gap?: Gap;
  /** Accessible name of the chain. */
  'aria-label': string;
}

const ARROW_PX = { xs: 12, sm: 12, md: 14, lg: 16 } as const;

/** Shows how a token resolves: the names it passes through as token chips (the token Badge) joined by an arrow,
 *  ending on the primitive (a stronger edge, medium weight). Read-only. */
export function AliasChain({
  items,
  size = 'md',
  gap,
  className,
  ...props
}: AliasChainProps): JSX.Element {
  // The first occurrence of a name keys by the name; repeats get a counter, so duplicate names never share a key.
  const seen = new Map<string, number>();
  const keys = items.map((name) => {
    const n = seen.get(name) ?? 0;
    seen.set(name, n + 1);
    return n === 0 ? name : `${name}#${n}`;
  });
  return (
    <ol
      data-slot="alias-chain"
      role="list"
      className={cn(aliasChainVariants(), className)}
      {...props}
    >
      {items.map((name, i) => {
        const last = i === items.length - 1;
        return (
          <li
            key={keys[i]}
            data-slot={last ? 'alias-chain-resolved' : 'alias-chain-item'}
            aria-current={last ? 'true' : undefined}
            className={aliasChainItemVariants({ gap })}
          >
            {i === 0 ? null : (
              <span data-slot="alias-chain-arrow" aria-hidden className={aliasChainArrowVariants()}>
                <ArrowRight size={ARROW_PX[size]} />
              </span>
            )}
            <Badge
              token
              size={size}
              data-slot="alias-chain-name"
              className={cn(aliasChainChipPadding[size], last && aliasChainResolvedClass)}
            >
              {name}
            </Badge>
          </li>
        );
      })}
    </ol>
  );
}
