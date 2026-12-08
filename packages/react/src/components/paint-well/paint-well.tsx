'use client';
import { Link2, Unlink } from '../../icons/index.ts';
import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn.ts';
import { defined } from '../../lib/defined.ts';
import type { BlockRadius, Size, Variant } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFieldContract } from '../../hooks/use-field-contract.ts';
import { Badge } from '../badge/badge.tsx';
import { ColorWell } from '../color-well/color-well.tsx';
import { hexInputClass, useHexInput } from '../../hooks/use-hex-input.ts';
import { Input } from '../input/input.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import {
  paintWellAlphaVariants,
  paintWellMessageVariants,
  paintWellSwatchVariants,
  paintWellRowVariants,
  paintWellTokenVariants,
  paintWellVariants,
} from './paint-well.variants.ts';

export interface PaintValue {
  hex: string;
  alpha: number;
}

/** Every accessible name and the mixed text of the row; no built-in English. */
export interface PaintWellLabels {
  /** aria-label of the well ("Fill color"). */
  well: string;
  /** aria-label of the hex field ("Fill hex"). */
  hex: string;
  /** aria-label of the alpha field ("Fill opacity"). */
  alpha: string;
  /** Name of the Detach button. */
  detach: string;
  /** Placeholder of the hex and alpha fields while mixed. */
  mixed: string;
}

export type PaintWellField = 'hex' | 'alpha' | 'well' | 'detach';
type PaintWellChange = { field: 'hex'; value: string } | { field: 'alpha'; value: number };
interface PaintWellLimit {
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
}

/** What the owner is told about the text of the hex or alpha field. */
export interface PaintWellDraft {
  field: 'hex' | 'alpha';
  text: string;
  /** Uppercase digits for hex, the number for alpha, or null when the text is not usable. */
  value: string | number | null;
  error: 'empty' | 'syntax' | 'range' | null;
  dirty: boolean;
}

export interface PaintWellProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  /** Emphasis of the panel the row sits on: ghost (default, bare), soft or outline. */
  variant?: Exclude<Variant, 'subtle' | 'solid'> | undefined;
  /** Corner of that panel. A composite takes no full corner. */
  radius?: BlockRadius | undefined;
  /** Height of the row and its swatch: xs, sm, md (default) or lg. */
  size?: Exclude<Size, 'xl'> | undefined;
  /** Controlled paint: hex digits without # and alpha 0-100. */
  value?: PaintValue | undefined;
  /** Uncontrolled initial paint. */
  defaultValue?: PaintValue | undefined;
  /** Token path the paint is bound to; shows the bound chip and Detach. */
  token?: string | undefined;
  /** CSS color of the bound token, painted in the well while bound. */
  tokenColor?: string | undefined;
  /** Every accessible name and the mixed text. */
  labels: PaintWellLabels;
  /** Differing paints in the selection: true marks the well, hex and alpha; a record marks only the named parts. */
  mixed?: boolean | Partial<Record<'hex' | 'alpha' | 'well', boolean>> | undefined;
  /** true marks the hex field (the typed hex is not 3, 4, 6 or 8 digits); a record marks the named field only. */
  invalid?: boolean | Partial<Record<'hex' | 'alpha', boolean>> | undefined;
  /** Id of the owner error text per field. */
  describedBy?: Partial<Record<'hex' | 'alpha', string>> | undefined;
  /** Which element receives the props a Popover (Radix Slot) merges onto this part. */
  anchor?: 'row' | 'well' | undefined;
  /** False hides Detach on a bound row. */
  detachable?: boolean | undefined;
  /** Text of the bound chip (a string); default the token path. */
  tokenLabel?: ReactNode;
  /** Range and step of the alpha field. */
  limits?: { alpha?: PaintWellLimit | undefined } | undefined;
  onFieldFocus?: ((event: { field: PaintWellField }) => void) | undefined;
  onFieldBlur?: ((event: { field: PaintWellField; dirty: boolean }) => void) | undefined;
  /** One field commits; return false to reject the change. */
  onFieldCommit?: ((change: PaintWellChange) => boolean | void) | undefined;
  /** Error text for an invalid row. */
  message?: ReactNode;
  /** true disables the row; a record disables the named parts. */
  disabled?: boolean | Partial<Record<PaintWellField, boolean>> | undefined;
  /** live (default): each change commits as it happens. release: NumberField value model, one commit per gesture, invalid hex draft kept. */
  commitMode?: 'live' | 'release' | undefined;
  /** Fields that are being written or held by another window: read-only, aria-busy, no event. */
  readOnly?: Partial<Record<PaintWellField, boolean>> | undefined;
  /** Message shown under the row while the hex draft is invalid in commitMode release. */
  invalidMessage?: ReactNode;
  onDraftChange?: ((draft: PaintWellDraft) => void) | undefined;
  onPreviewChange?: ((preview: PaintValue | null) => void) | undefined;
  onValueChange?: ((value: PaintValue) => void) | undefined;
  onWellClick?: (() => void) | undefined;
  onDetach?: (() => void) | undefined;
}

const fallback: PaintValue = { hex: 'E2763F', alpha: 100 };
const validHex = (v: string) => /^[0-9a-fA-F]+$/.test(v) && [3, 4, 6, 8].includes(v.length);

/** One solid paint in a row: color well, hex digits and alpha. Bound to a token, hex and alpha become one token chip row with Detach inside. */
export function PaintWell({
  value,
  defaultValue = fallback,
  token,
  tokenColor,
  labels,
  mixed = false,
  invalid: invalidProp = false,
  describedBy,
  anchor = 'row',
  detachable = true,
  tokenLabel,
  limits,
  message,
  disabled = false,
  commitMode = 'live',
  readOnly,
  invalidMessage,
  onDraftChange,
  onPreviewChange,
  onValueChange,
  onWellClick,
  onDetach,
  onFieldFocus,
  onFieldBlur,
  onFieldCommit,
  variant,
  radius,
  size,
  className,
  ...allProps
}: PaintWellProps): React.JSX.Element {
  const invalid =
    invalidProp === true || (typeof invalidProp === 'object' && invalidProp.hex === true);
  const contract = useFieldContract<PaintWellChange, PaintWellField>({
    invalid: typeof invalidProp === 'object' ? invalidProp : undefined,
    describedBy,
    onFieldFocus,
    onFieldBlur,
    onFieldCommit,
  });
  // As a Popover anchor the Radix trigger props belong to the well button, not to the row. The Popover also merges a data-state,
  // which the annotation names so that it is taken out of the row props.
  const {
    ref: anchorRef,
    onClick: anchorClick,
    onKeyDown: anchorKeyDown,
    onPointerDown: anchorPointerDown,
    id: anchorId,
    'aria-expanded': anchorExpanded,
    'aria-haspopup': anchorHaspopup,
    'aria-controls': anchorControls,
    'data-state': anchorState,
    ...rest
  }: typeof allProps & { 'data-state'?: unknown } = allProps;
  // The well is a button, so the trigger's click is typed for any HTMLElement rather than the row's div.
  const wellClick: React.MouseEventHandler<HTMLElement> | undefined = anchorClick;
  const props = anchor === 'well' ? rest : allProps;
  const wellProps =
    anchor === 'well'
      ? {
          ref: anchorRef,
          id: anchorId,
          onKeyDown: anchorKeyDown,
          onPointerDown: anchorPointerDown,
          'aria-expanded': anchorExpanded,
          'aria-haspopup': anchorHaspopup,
          'aria-controls': anchorControls,
          'data-state': anchorState,
        }
      : {};
  const [paint, setPaint] = useControllableState<PaintValue>({
    value,
    defaultValue,
    onChange: (v) => onValueChange?.(v),
  });
  const messageId = useId();
  // The last usable hex, kept while the draft is invalid. It is set during render (not in an effect), so this render already shows it.
  const [lastValid, setLastValid] = useState(fallback.hex);
  const [hexInvalid, setHexInvalid] = useState(false);
  const shownHex = validHex(paint.hex) ? paint.hex : lastValid;
  if (shownHex !== lastValid) setLastValid(shownHex);
  const bound = token !== null && token !== undefined;
  const isMixed = (k: 'hex' | 'alpha' | 'well') =>
    typeof mixed === 'object' ? mixed[k] === true : mixed;
  const isDisabled = (k: PaintWellField) =>
    typeof disabled === 'object' ? disabled[k] === true : disabled;
  const isReadOnly = (k: PaintWellField) => readOnly?.[k] === true;
  const fieldSize = size === 'xs' ? 'sm' : size;
  const wellMixed = isMixed('well');
  const solid = `#${shownHex}`;
  const translucent = !bound && !wellMixed && paint.alpha < 100;
  const wellColor = bound
    ? tokenColor
    : translucent
      ? `color-mix(in oklab, ${solid} ${paint.alpha}%, transparent)`
      : solid;
  const hexBad = invalid || contract.isInvalid('hex');
  const draftInvalid =
    commitMode === 'release' &&
    hexInvalid &&
    invalidMessage !== null &&
    invalidMessage !== undefined &&
    invalidMessage !== false;
  const ownerInvalid = hexBad && message !== null && message !== undefined && message !== false;
  const shownMessage = ownerInvalid ? message : draftInvalid ? invalidMessage : null;
  const hasMessage = shownMessage !== null && shownMessage !== undefined;
  const wellInert = isDisabled('well') || isReadOnly('well');
  const hexField = useHexInput({
    value: paint.hex,
    mixed: isMixed('hex'),
    invalid: hexBad,
    disabled: isDisabled('hex'),
    readOnly: isReadOnly('hex'),
    commitMode,
    onDraftChange: (d) => {
      contract.draft('hex', d);
      setHexInvalid(d.error !== null);
      onDraftChange?.({
        field: 'hex',
        text: d.text,
        value: d.value,
        error: d.error,
        dirty: d.dirty,
      });
    },
    onValueChange: (hex) => {
      contract.commit('hex', { field: 'hex', value: hex }, () => setPaint({ ...paint, hex }));
    },
  });
  return (
    <div
      data-slot="paint-well"
      data-bound={bound || undefined}
      data-mixed={isMixed('hex') || isMixed('alpha') || wellMixed || undefined}
      data-invalid={
        hexBad ||
        contract.isInvalid('alpha') ||
        (commitMode === 'release' && hexInvalid) ||
        undefined
      }
      className={cn(paintWellVariants({ variant, radius }), className)}
      {...props}
    >
      <div data-slot="paint-well-row" className={paintWellRowVariants({ size })}>
        <div
          data-slot="paint-well-well"
          aria-busy={isReadOnly('well') || undefined}
          data-disabled={isDisabled('well') || undefined}
          data-readonly={isReadOnly('well') || undefined}
          {...contract.wrapAttrs('well')}
          className="flex data-[disabled]:pointer-events-none"
        >
          <ColorWell
            aria-label={labels.well}
            className={paintWellSwatchVariants({ size })}
            aria-disabled={isDisabled('well') || undefined}
            aria-busy={isReadOnly('well') || undefined}
            color={wellMixed ? null : wellColor}
            {...wellProps}
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              if (!wellInert) {
                wellClick?.(e);
                onWellClick?.();
              }
            }}
          />
        </div>
        {bound ? (
          <div
            data-slot="paint-well-token"
            role="group"
            aria-label={labels.hex}
            aria-describedby={hasMessage ? messageId : contract.describedBy('hex')}
            aria-busy={isReadOnly('hex') || undefined}
            data-readonly={isReadOnly('hex') || undefined}
            data-disabled={isDisabled('hex') || undefined}
            className={paintWellTokenVariants()}
          >
            <Badge
              variant="soft"
              size={size === 'xs' ? 'xs' : size === 'sm' ? 'sm' : 'md'}
              icon={<Link2 />}
              className="min-w-0 shrink text-text [&_[data-slot=badge-label]]:truncate"
            >
              {tokenLabel ?? token}
            </Badge>
            {detachable ? (
              <div
                data-slot="paint-well-detach"
                aria-busy={isReadOnly('detach') || undefined}
                data-readonly={isReadOnly('detach') || undefined}
                className="ml-auto inline-flex shrink-0"
              >
                <IconButton
                  label={labels.detach}
                  size={size === 'lg' ? 'sm' : 'xs'}
                  disabled={isDisabled('detach')}
                  aria-busy={isReadOnly('detach') || undefined}
                  data-readonly={isReadOnly('detach') || undefined}
                  onClick={() => {
                    if (!isReadOnly('detach')) onDetach?.();
                  }}
                >
                  <Unlink />
                </IconButton>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <div
              data-slot="paint-well-hex"
              aria-busy={isReadOnly('hex') || undefined}
              data-readonly={isReadOnly('hex') || undefined}
              {...contract.wrapAttrs('hex')}
              className="min-w-0"
            >
              <Input
                aria-label={labels.hex}
                {...defined({ size: fieldSize })}
                variant="outline"
                prefix="#"
                className={hexInputClass}
                invalid={hexField.invalid}
                disabled={isDisabled('hex')}
                placeholder={isMixed('hex') ? labels.mixed : undefined}
                aria-describedby={hasMessage ? messageId : contract.describedBy('hex')}
                data-field="hex"
                data-dirty={contract.isDirty('hex') || undefined}
                {...hexField.inputProps}
                onFocus={() => {
                  if (!isReadOnly('hex') && !isDisabled('hex')) contract.focus('hex');
                }}
                onBlur={() => {
                  hexField.inputProps.onBlur();
                  if (!isReadOnly('hex') && !isDisabled('hex')) contract.blur('hex');
                }}
              />
            </div>
            <div
              data-slot="paint-well-alpha"
              aria-busy={isReadOnly('alpha') || undefined}
              data-readonly={isReadOnly('alpha') || undefined}
              {...contract.wrapAttrs('alpha')}
              className={paintWellAlphaVariants({ size })}
            >
              <NumberField
                aria-label={labels.alpha}
                size={fieldSize}
                variant="outline"
                suffix="%"
                min={0}
                max={100}
                placeholder={labels.mixed}
                disabled={isDisabled('alpha')}
                readOnly={isReadOnly('alpha')}
                commitMode={commitMode}
                {...limits?.alpha}
                {...contract.inputProps('alpha', isReadOnly('alpha') || isDisabled('alpha'))}
                aria-describedby={contract.describedBy('alpha')}
                invalid={
                  contract.isInvalid('alpha') ||
                  (typeof invalidProp === 'object' && invalidProp.alpha === true)
                }
                value={isMixed('alpha') ? null : paint.alpha}
                onValueChange={(alpha) => {
                  contract.commit('alpha', { field: 'alpha', value: alpha }, () =>
                    setPaint({ ...paint, alpha }),
                  );
                }}
                onDraftChange={(d) => {
                  contract.draft('alpha', d);
                  onDraftChange?.({
                    field: 'alpha',
                    text: d.text,
                    value: d.value,
                    error: d.error,
                    dirty: d.dirty,
                  });
                }}
                onPreviewChange={(v) =>
                  onPreviewChange?.(v === null ? null : { hex: paint.hex, alpha: v })
                }
              />
            </div>
          </>
        )}
      </div>
      {hasMessage ? (
        <span data-slot="paint-well-message" id={messageId} className={paintWellMessageVariants()}>
          {shownMessage}
        </span>
      ) : null}
    </div>
  );
}
