'use client';
import { ArrowRight } from '../../icons/index.ts';
import {
  createContext,
  useContext,
  useMemo,
  type ComponentProps,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { defined } from '../../lib/defined.ts';
import type { BlockRadius, Size, Variant } from '../../lib/common-props.ts';
import {
  changeDetailArrowVariants,
  changeDetailFromVariants,
  changeDetailItemVariants,
  changeDetailKindVariants,
  changeDetailPathVariants,
  changeDetailShapeVariants,
  changeDetailSwatchVariants,
  changeDetailToVariants,
  changeDetailValuesVariants,
  changeDetailVariants,
} from './change-detail.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

/** variant / size of the list, read by every item. */
const ChangeDetailContext = createContext<{
  variant?: Exclude<Variant, 'subtle' | 'solid'>;
  size?: Exclude<Size, 'xl'>;
}>({});

export interface ChangeDetailProps extends ComponentProps<'ul'> {
  variant?: Exclude<Variant, 'subtle' | 'solid'>;
  radius?: BlockRadius;
  size?: Exclude<Size, 'xl'>;
  /** Accessible name of the list. */
  'aria-label'?: string;
}

/** The changes of one revision: kind, layer path and old / new values. Machine output, read-only. */
export function ChangeDetail({
  variant,
  radius,
  size,
  className,
  ...props
}: ChangeDetailProps): JSX.Element {
  const contextValue = useMemo(() => defined({ variant, size }), [variant, size]);
  return (
    <ChangeDetailContext.Provider value={contextValue}>
      <ul
        data-slot="change-detail"
        className={cn(
          changeDetailVariants({ variant, size }),
          changeDetailShapeVariants({ radius }),
          className,
        )}
        {...props}
      />
    </ChangeDetailContext.Provider>
  );
}

type Kind = 'mod' | 'add' | 'del';
const KIND_TEXT: Record<Kind, string> = { mod: 'MOD', add: 'ADD', del: 'DEL' };
const KIND_WORD: Record<Kind, string> = { mod: 'Modified', add: 'Added', del: 'Deleted' };

export interface ChangeDetailItemProps extends Omit<ComponentProps<'li'>, 'children'> {
  /** Kind of change; selects the tag text and tint. */
  kind?: Kind;
  /** Where the change is. */
  path: ReactNode;
  /** Old value (mod, del). */
  from?: ReactNode;
  /** New value (mod, add). */
  to?: ReactNode;
  /** Swatch before the old value: a CSS color (set as --swatch) or a ready element. */
  fromSwatch?: ReactNode;
  /** Swatch before the new value: a CSS color (set as --swatch) or a ready element. */
  toSwatch?: ReactNode;
}

const swatch = (value: ReactNode) =>
  typeof value === 'string' ? (
    <span
      data-slot="change-detail-swatch"
      aria-hidden="true"
      className={changeDetailSwatchVariants()}
      style={cssVars({ '--swatch': value })}
    />
  ) : (
    value
  );

const text = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number' ? String(node) : null;

export function ChangeDetailItem({
  kind = 'mod',
  path,
  from,
  to,
  fromSwatch,
  toSwatch,
  className,
  ...props
}: ChangeDetailItemProps): JSX.Element {
  const { variant, size } = useContext(ChangeDetailContext);
  const p = text(path),
    f = text(from),
    t = text(to);
  const label =
    p === null || p === undefined
      ? undefined
      : `${KIND_WORD[kind]} ${p.replace(/\s*›\s*/g, ' ')}${f !== null && f !== undefined ? `, from ${f}` : ''}${t !== null && t !== undefined ? `${f !== null && f !== undefined ? ' to' : ', to'} ${t}` : ''}`;
  return (
    <li
      data-slot="change-detail-item"
      data-kind={kind}
      aria-label={label}
      className={cn(changeDetailItemVariants({ size }), className)}
      {...props}
    >
      <span
        className={cn(
          changeDetailPathVariants({ size }),
          'inline-flex h-lh items-center self-start',
        )}
      >
        <span
          data-slot="change-detail-kind"
          data-kind={kind}
          aria-hidden="true"
          className={cn(changeDetailKindVariants({ kind, variant, size }))}
        >
          {KIND_TEXT[kind]}
        </span>
      </span>
      <span data-slot="change-detail-path" className={cn(changeDetailPathVariants({ size }))}>
        {path}
      </span>
      <span data-slot="change-detail-values" className={cn(changeDetailValuesVariants({ size }))}>
        {from !== null && from !== undefined && (
          <del data-slot="change-detail-from" className={changeDetailFromVariants()}>
            {swatch(fromSwatch)}
            {from}
          </del>
        )}
        {from !== null && from !== undefined && to !== null && to !== undefined && (
          <span
            data-slot="change-detail-arrow"
            aria-hidden="true"
            className={cn(changeDetailArrowVariants({ size }))}
          >
            <ArrowRight />
          </span>
        )}
        {to !== null && to !== undefined && (
          <ins data-slot="change-detail-to" className={changeDetailToVariants()}>
            {swatch(toSwatch)}
            {to}
          </ins>
        )}
      </span>
    </li>
  );
}
