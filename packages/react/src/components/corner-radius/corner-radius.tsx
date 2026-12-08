'use client';
import { Link2, Spline, Unlink } from '../../icons/index.ts';
import { useState, type ComponentProps, type JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { Size } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFieldContract } from '../../hooks/use-field-contract.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import { NumberField, type NumberFieldDraft } from '../number-field/number-field.tsx';
import {
  cornerRadiusCorners,
  cornerRadiusFields,
  cornerRadiusGlyph,
  cornerRadiusShape,
  cornerRadiusStage,
  cornerRadiusVariants,
} from './corner-radius.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

export interface CornerValues {
  tl: number;
  tr: number;
  bl: number;
  br: number;
}
export interface CornerRadiusValue {
  radius: number;
  smoothing: number;
  corners: CornerValues;
}
export type CornerRadiusField = 'radius' | 'smoothing' | 'independent' | 'tl' | 'tr' | 'bl' | 'br';
export type CornerRadiusFieldFlags = Partial<Record<CornerRadiusField, boolean>>;
type CornerRadiusDraftField = 'radius' | 'smoothing' | 'tl' | 'tr' | 'bl' | 'br';
export interface CornerRadiusDraft extends NumberFieldDraft {
  field: CornerRadiusDraftField;
}
type CornerRadiusChange =
  | { field: CornerRadiusDraftField; value: number }
  | { field: 'independent'; value: boolean };
interface CornerRadiusLimit {
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
}
export interface CornerRadiusLabels {
  radius: string;
  smoothing: string;
  independent: string;
  topLeft: string;
  topRight: string;
  bottomLeft: string;
  bottomRight: string;
  mixed: string;
}

const DEFAULT_VALUE: CornerRadiusValue = {
  radius: 16,
  smoothing: 60,
  corners: { tl: 16, tr: 16, bl: 4, br: 16 },
};

export interface CornerRadiusProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange'
> {
  /** Controlled value. radius is the all-corners value; corners holds the four individual values. */
  value?: CornerRadiusValue | undefined;
  /** Uncontrolled initial value: the specimen state. */
  defaultValue?: CornerRadiusValue | undefined;
  onValueChange?: ((value: CornerRadiusValue) => void) | undefined;
  /** Controlled independent-corners state. */
  independent?: boolean | undefined;
  /** Uncontrolled initial independent-corners state. */
  defaultIndependent?: boolean | undefined;
  onIndependentChange?: ((independent: boolean) => void) | undefined;
  /** Shows the preview stage above the fields. */
  preview?: boolean | undefined;
  /** true disables every control; a record disables the named fields. */
  disabled?:
    | boolean
    | Partial<Record<'radius' | 'smoothing' | 'independent' | 'tl' | 'tr' | 'bl' | 'br', boolean>>
    | undefined;
  /** live (default): each change commits as it happens. release: the NumberField value model and one commit per gesture. */
  commitMode?: 'live' | 'release' | undefined;
  /** Fields whose selection values differ; each shows labels.mixed instead of a value. */
  mixed?:
    | Partial<Record<'radius' | 'smoothing' | 'independent' | 'tl' | 'tr' | 'bl' | 'br', boolean>>
    | undefined;
  /** Fields being written or held by another window. */
  readOnly?:
    | Partial<Record<'radius' | 'smoothing' | 'independent' | 'tl' | 'tr' | 'bl' | 'br', boolean>>
    | undefined;
  /** Every accessible name and the mixed text; no English default. */
  labels: CornerRadiusLabels;
  /** A numeric field text changed. */
  onDraftChange?: ((draft: CornerRadiusDraft) => void) | undefined;
  /** release mode: a scrub is in progress with the value being previewed; null when it ends or is cancelled. */
  onPreviewChange?: ((value: CornerRadiusValue | null) => void) | undefined;
  /** Fields the owner marks invalid. */
  invalid?: CornerRadiusFieldFlags | undefined;
  /** Id of the owner error text per field. */
  describedBy?: Partial<Record<CornerRadiusField, string>> | undefined;
  /** Per-field range and step. */
  limits?: Partial<Record<CornerRadiusDraftField, CornerRadiusLimit>> | undefined;
  onFieldFocus?: ((event: { field: CornerRadiusField }) => void) | undefined;
  onFieldBlur?: ((event: { field: CornerRadiusField; dirty: boolean }) => void) | undefined;
  /** One field commits; return false to reject the change. */
  onFieldCommit?: ((change: CornerRadiusChange) => boolean | void) | undefined;
  /** false drops the smoothing field and the smoothing of the preview, for shapes that only have a radius. Default true. */
  smoothing?: boolean | undefined;
  /** Unit suffix of the radius fields. Default px; a unit-less radius passes null. */
  unit?: string | null | undefined;
  /** Stack gap step (xs 8, sm 12, md 14, lg 16); the fields keep their control size. */
  size?: Exclude<Size, 'xl'> | undefined;
}

const flagged = (flags: boolean | CornerRadiusFieldFlags | undefined, field: CornerRadiusField) =>
  flags === true || (typeof flags === 'object' && flags[field] === true);

/** Corner radius of a shape: one value, smoothing and four independent corners. */
export function CornerRadius({
  value,
  defaultValue = DEFAULT_VALUE,
  onValueChange,
  independent,
  defaultIndependent = false,
  onIndependentChange,
  preview = false,
  disabled = false,
  commitMode = 'live',
  mixed,
  readOnly,
  labels,
  onDraftChange,
  onPreviewChange,
  invalid,
  describedBy,
  limits,
  onFieldFocus,
  onFieldBlur,
  onFieldCommit,
  smoothing: withSmoothing = true,
  unit = 'px',
  size,
  className,
  children,
  ...props
}: CornerRadiusProps): JSX.Element {
  const contract = useFieldContract<CornerRadiusChange, CornerRadiusField>({
    invalid,
    describedBy,
    onFieldFocus,
    onFieldBlur,
    onFieldCommit,
  });
  const [v, setV] = useControllableState<CornerRadiusValue>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [ind, setInd] = useControllableState<boolean>({
    value: independent,
    defaultValue: defaultIndependent,
    onChange: onIndependentChange,
  });
  const [previewing, setPreviewing] = useState<CornerRadiusValue | null>(null);
  const shown = previewing ?? v;
  const { tl, tr, bl, br } = shown.corners;
  const radius = ind ? `${tl}px ${tr}px ${br}px ${bl}px` : `${shown.radius}px`;
  // Smoothing is drawn: 0 % is a circular corner, more turns it into a superellipse (CSS corner-shape). 60 % (the iOS
  // and canvas default) is superellipse(2), the system squircle; 100 % is superellipse(2.67). Without corner-shape support
  // (Safari, Firefox) the corner stays circular.
  const shape =
    withSmoothing && shown.smoothing > 0
      ? `superellipse(${Math.round((1 + shown.smoothing / 60) * 100) / 100})`
      : 'round';
  // The corner field that has focus: the stage rings that corner in accent.
  const [editing, setEditing] = useState<keyof CornerValues | null>(null);
  /** The value of a field: null while the selection's values differ (the field is empty and shows the mixed label). */
  const val = (name: CornerRadiusDraftField, n: number) => (flagged(mixed, name) ? null : n);
  /** The props every numeric field shares: value model, mixed label, read-only and the draft report. */
  const field = (name: CornerRadiusDraftField, build: (n: number) => CornerRadiusValue) => ({
    disabled: flagged(disabled, name),
    readOnly: flagged(readOnly, name),
    placeholder: labels.mixed,
    commitMode,
    ...limits?.[name],
    ...contract.inputProps(name, flagged(readOnly, name) || flagged(disabled, name)),
    onDraftChange: (d: NumberFieldDraft) => {
      contract.draft(name, d);
      onDraftChange?.({ ...d, field: name });
    },
    onPreviewChange: (n: number | null) => {
      const next = n === null ? null : build(n);
      setPreviewing(next);
      onPreviewChange?.(next);
    },
    onValueChange: (n: number) => {
      contract.commit(name, { field: name, value: n }, () => setV(build(n)));
    },
  });
  /** The slot wrapper of a field being written elsewhere carries the busy state as well. */
  const wrap = (name: CornerRadiusDraftField) => ({
    ...contract.wrapAttrs(name),
    ...(flagged(readOnly, name)
      ? { 'aria-busy': true as const, 'data-readonly': true as const }
      : {}),
  });
  const corners: { key: keyof CornerValues; label: string }[] = [
    { key: 'tl', label: labels.topLeft },
    { key: 'tr', label: labels.topRight },
    { key: 'bl', label: labels.bottomLeft },
    { key: 'br', label: labels.bottomRight },
  ];
  const indReadOnly = flagged(readOnly, 'independent');
  const indMixed = flagged(mixed, 'independent');
  return (
    <div
      data-slot="corner-radius"
      data-disabled={disabled === true || undefined}
      className={cn(cornerRadiusVariants({ size }), className)}
      {...props}
    >
      {preview && (
        <div data-slot="corner-radius-stage" className={cornerRadiusStage()}>
          <div
            data-slot="corner-radius-shape"
            aria-hidden
            data-editing={editing ?? undefined}
            className={cn(cornerRadiusShape())}
            style={cssVars({ '--r': radius, '--shape': shape })}
          />
        </div>
      )}
      <div
        data-slot="corner-radius-fields"
        className={cornerRadiusFields({ smoothing: withSmoothing })}
      >
        <div data-slot="corner-radius-radius" className="min-w-0" {...wrap('radius')}>
          <NumberField
            size="sm"
            aria-label={labels.radius}
            label={
              <span data-slot="corner-radius-glyph" aria-hidden className={cornerRadiusGlyph()} />
            }
            min={0}
            {...(unit === null ? {} : { suffix: unit })}
            value={val('radius', v.radius)}
            {...field('radius', (n) => ({
              ...v,
              radius: n,
              corners: { tl: n, tr: n, bl: n, br: n },
            }))}
          />
        </div>
        {withSmoothing && (
          <div data-slot="corner-radius-smoothing" className="min-w-0" {...wrap('smoothing')}>
            <NumberField
              size="sm"
              aria-label={labels.smoothing}
              label={<Spline />}
              suffix="%"
              min={0}
              max={100}
              value={val('smoothing', v.smoothing)}
              {...field('smoothing', (n) => ({ ...v, smoothing: n }))}
            />
          </div>
        )}
        <IconButton
          data-slot="corner-radius-independent"
          label={labels.independent}
          size="md"
          pressed={ind}
          onPressedChange={(p) => {
            if (!indReadOnly)
              contract.commit('independent', { field: 'independent', value: p }, () => setInd(p));
          }}
          disabled={flagged(disabled, 'independent')}
          {...contract.attrs('independent')}
          onFocus={() => {
            if (!indReadOnly && !flagged(disabled, 'independent')) contract.focus('independent');
          }}
          onBlur={() => {
            if (!indReadOnly && !flagged(disabled, 'independent')) contract.blur('independent');
          }}
          {...(indMixed ? { 'aria-pressed': 'mixed' as const } : {})}
          {...(indReadOnly
            ? { 'aria-busy': true, 'aria-readonly': true, 'data-readonly': true }
            : {})}
        >
          {ind ? <Unlink /> : <Link2 />}
        </IconButton>
      </div>
      {ind && (
        <div data-slot="corner-radius-corners" className={cornerRadiusCorners()}>
          {corners.map((c) => (
            <div
              key={c.key}
              data-slot="corner-radius-corner"
              className="min-w-0"
              {...wrap(c.key)}
              onFocus={() => setEditing(c.key)}
              onBlur={() => setEditing((e) => (e === c.key ? null : e))}
            >
              <NumberField
                size="sm"
                aria-label={c.label}
                label={<span aria-hidden className={cornerRadiusGlyph({ corner: c.key })} />}
                min={0}
                {...(unit === null ? {} : { suffix: unit })}
                value={val(c.key, v.corners[c.key])}
                {...field(c.key, (n) => ({ ...v, corners: { ...v.corners, [c.key]: n } }))}
              />
            </div>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}
