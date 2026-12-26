'use client';
import { ArrowRight, Minus, Pencil, Plus } from '../../icons/index.ts';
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

type Kind = 'mod' | 'add' | 'del';

/** One change as plain text, for its accessible name. */
export interface ChangeDetailChange {
  kind: 'mod' | 'add' | 'del';
  /** The path, its separators read as spaces. */
  path: string;
  from?: string | undefined;
  to?: string | undefined;
}

export interface ChangeDetailLabels {
  /** Tag text of a modified row, a short word such as "MOD". Default: none, the tag shows a pencil. */
  mod: string;
  /** Tag text of an added row. Default: none, the tag shows a plus. */
  add: string;
  /** Tag text of a deleted row. Default: none, the tag shows a minus. */
  del: string;
  /** Accessible name of a row. Default "Modified <path>, from <from> to <to>", with Added and Deleted for the other kinds. */
  change: (change: ChangeDetailChange) => string;
}

/** variant / size / labels of the list, read by every item. */
const ChangeDetailContext = createContext<{
  labels?: Partial<ChangeDetailLabels>;
  variant?: Exclude<Variant, 'solid'>;
  size?: Exclude<Size, 'xl'>;
}>({});

export interface ChangeDetailProps extends ComponentProps<'ul'> {
  variant?: Exclude<Variant, 'solid'>;
  radius?: BlockRadius;
  size?: Exclude<Size, 'xl'>;
  /** Accessible name of the list. */
  'aria-label'?: string;
  /** Tag text of each kind and the accessible name of a row; a key left out keeps its default. */
  labels?: Partial<ChangeDetailLabels>;
}

/** The changes of one revision: kind, layer path and old / new values. Machine output, read-only. */
export function ChangeDetail({
  variant,
  radius,
  size,
  labels,
  className,
  ...props
}: ChangeDetailProps): JSX.Element {
  const contextValue = useMemo(() => defined({ variant, size, labels }), [variant, size, labels]);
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

const KIND_GLYPH = { mod: Pencil, add: Plus, del: Minus } as const;
const KIND_WORD: Record<Kind, string> = { mod: 'Modified', add: 'Added', del: 'Deleted' };

export interface ChangeDetailItemProps extends Omit<ComponentProps<'li'>, 'children'> {
  /** Kind of change; selects the tag mark (or its text, see labels of ChangeDetail) and tint. */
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

const defaultChange = ({ kind, path, from, to }: ChangeDetailChange) =>
  `${KIND_WORD[kind]} ${path}${from !== undefined ? `, from ${from}` : ''}${
    to !== undefined ? `${from !== undefined ? ' to' : ', to'} ${to}` : ''
  }`;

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
  const { variant, size, labels } = useContext(ChangeDetailContext);
  const word = labels?.[kind];
  const Glyph = KIND_GLYPH[kind];
  const p = text(path),
    f = text(from),
    t = text(to);
  const label =
    p === null
      ? undefined
      : (labels?.change ?? defaultChange)({
          kind,
          path: p.replace(/\s*›\s*/g, ' '),
          from: f ?? undefined,
          to: t ?? undefined,
        });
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
          className={cn(changeDetailKindVariants({ kind, variant, size }), word && 'min-w-40')}
        >
          {word || <Glyph />}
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
