'use client';
import { Copy } from '../../icons/index.ts';
import { createContext, useContext, type ComponentProps, type ReactNode, type JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius } from '../../lib/common-props.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  listDescriptionAction,
  listDescriptionFrameVariants,
  listDescriptionRow,
  listDescriptionTerm,
  listDescriptionValue,
  listDescriptionValueText,
  listDescriptionVariants,
  type ListDescriptionVariant,
} from './list-description.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { useAlignedRows, useContainerVariant } from '../../lib/surface-scope.ts';

/** Row scale: minimum height 32, 36, 44, 52 (xs, sm, md, lg). */
type ListDescriptionSize = 'xs' | 'sm' | 'md' | 'lg';

/** Whether the list lets values wrap, read by its rows. */
const WrapContext = createContext<boolean>(false);

type CopyLabel = string | ((term: ReactNode) => string);

/** The name of the copy buttons, read by its rows. */
const CopyLabelContext = createContext<CopyLabel | undefined>(undefined);

/** The list size, read by its rows. */
const SizeContext = createContext<ListDescriptionSize | undefined>(undefined);

/** Whether the rows line up with the surface around the list, read by its rows. */
const AlignedContext = createContext<boolean>(false);

export interface ListDescriptionRowProps extends Omit<
  ComponentProps<'div'>,
  'children' | 'onCopy'
> {
  /** The label. */
  term: ReactNode;
  /** The value content. */
  children: ReactNode;
  /** Set the value with tabular digits at the code size (ids, hashes, counts). */
  code?: boolean;
  /** Text to copy; adds the action column with a copy IconButton xs (aria-label "Copy <term>"). */
  copyValue?: string;
  /** The copy button was activated; the argument is copyValue. The value is also written to the clipboard when available. */
  onCopy?: (value: string) => void;
  /** Accessible name of the copy button: a string, or a function of the term (overrides the list). Unset is "Copy <term>" ("Copy" when the term is not a string). */
  copyLabel?: CopyLabel;
  /** Let this value wrap over several lines (overrides the list). */
  valueWrap?: boolean;
}

export interface ListDescriptionProps extends ComponentProps<'dl'> {
  /** Surface emphasis: surface (default, matte bg-surface container) or ghost (bare rows). */
  variant?: ListDescriptionVariant;
  /** Corner radius of the surface; unset keeps md. */
  radius?: BlockRadius;
  /** Whole-row size: minimum height, the padding above and below the separator, and the type. */
  size?: ListDescriptionSize;
  /** Width of the term column: auto (140, default), xs 64, sm 96, md 128, lg 160. */
  termWidth?: 'auto' | 'xs' | 'sm' | 'md' | 'lg';
  /** Values wrap over several lines instead of truncating to one, and each term aligns to the first line of its value. Default false. */
  valueWrap?: boolean;
  /** Accessible name of every copy button in the list, as a function of the term. Set it to translate the default "Copy <term>". A row can override it. */
  copyLabel?: CopyLabel;
  /**
   * Settings-page look: no surface (variant ghost unless set), no corner and no inline padding on the rows, so the terms
   * line up with the page content. The row dividers stay.
   */
  flush?: boolean;
  /** Accessible name of the list when it needs one. */
  'aria-label'?: string;
}

/**
 * Label and value pairs on the grouped surface. Compose with ListDescriptionRow.
 */
export function ListDescription({
  variant,
  radius,
  size,
  termWidth,
  valueWrap = false,
  copyLabel,
  flush = false,
  className,
  children,
  ...props
}: ListDescriptionProps): JSX.Element {
  const look = useContainerVariant('ListDescription', variant, emphasisDefault.ListDescription);
  // flush already starts the rows on the line, without a fill past it.
  const aligned = useAlignedRows(look) && !flush;
  return (
    <SizeContext.Provider value={size}>
      <WrapContext.Provider value={valueWrap}>
        <dl
          data-slot="list-description"
          className={cn(
            listDescriptionVariants({
              variant: variant ?? (flush ? 'ghost' : look),
              termWidth,
              flush,
              aligned,
            }),
            listDescriptionFrameVariants({ radius: radius ?? (flush ? 'none' : undefined) }),
            className,
          )}
          {...props}
        >
          <CopyLabelContext.Provider value={copyLabel}>
            <AlignedContext.Provider value={aligned}>{children}</AlignedContext.Provider>
          </CopyLabelContext.Provider>
        </dl>
      </WrapContext.Provider>
    </SizeContext.Provider>
  );
}

/** One term/value group; the third column holds the copy button when copyValue is set. */
export function ListDescriptionRow({
  term,
  code = false,
  copyValue,
  onCopy,
  copyLabel: rowCopyLabel,
  valueWrap: rowWrap,
  className,
  children,
  ...props
}: ListDescriptionRowProps): JSX.Element {
  const size = useContext(SizeContext);
  const listWrap = useContext(WrapContext);
  const aligned = useContext(AlignedContext);
  const valueWrap = rowWrap ?? listWrap;
  const listCopyLabel = useContext(CopyLabelContext);
  const copyLabel = rowCopyLabel ?? listCopyLabel;
  const copy = () => {
    if (copyValue === null || copyValue === undefined) return;
    onCopy?.(copyValue);
    try {
      void globalThis.navigator?.clipboard?.writeText(copyValue)?.catch(() => {});
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <div
      data-slot="list-description-row"
      className={cn(listDescriptionRow({ size, valueWrap, aligned }), className)}
      {...props}
    >
      <dt data-slot="list-description-term" className={listDescriptionTerm()}>
        {term}
      </dt>
      <dd
        data-slot="list-description-value"
        data-code={code || undefined}
        className={listDescriptionValue({ code, valueWrap })}
      >
        <div
          data-slot="list-description-value-text"
          className={listDescriptionValueText({ valueWrap })}
        >
          {children}
        </div>
        {copyValue !== null && copyValue !== undefined && (
          <div
            data-slot="list-description-action"
            role="none"
            className={listDescriptionAction({ valueWrap })}
          >
            <IconButton
              size="xs"
              label={
                typeof copyLabel === 'function'
                  ? copyLabel(term)
                  : (copyLabel ?? (typeof term === 'string' ? `Copy ${term}` : 'Copy'))
              }
              onClick={copy}
            >
              <Copy />
            </IconButton>
          </div>
        )}
      </dd>
    </div>
  );
}
