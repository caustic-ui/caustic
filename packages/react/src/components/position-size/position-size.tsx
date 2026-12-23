'use client';
import {
  ChevronDown,
  FlipHorizontal2,
  FlipVertical2,
  Link,
  Maximize2,
  Minimize2,
  MoveHorizontal,
  MoveVertical,
  RotateCw,
  SlidersHorizontal,
} from '../../icons/index.ts';
import { useState, type ComponentProps, type ReactNode, type JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFieldContract } from '../../hooks/use-field-contract.ts';
import { Chip } from '../chip/chip.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { Menu, MenuItem } from '../menu/menu.tsx';
import { NumberField, type NumberFieldDraft } from '../number-field/number-field.tsx';
import { Select, SelectOption } from '../select/select.tsx';
import {
  positionSizeFlip,
  positionSizeMode,
  positionSizeRow,
  positionSizeTurnRow,
  positionSizeVariants,
} from './position-size.variants.ts';

export interface Geometry {
  x: number | null;
  y: number | null;
  width: number | null;
  height: number | null;
  rotation: number | null;
}
export type SizingMode = 'fixed' | 'hug' | 'fill';
export type SizeAxis = 'width' | 'height';
export type PositionSizeField =
  | 'x'
  | 'y'
  | 'width'
  | 'height'
  | 'rotation'
  | 'widthMode'
  | 'heightMode'
  | 'lockRatio'
  | 'flipX'
  | 'flipY'
  | 'constraints';
export type PositionSizeFieldFlags = Partial<Record<PositionSizeField, boolean>>;
type PositionSizeDraftField = 'x' | 'y' | 'width' | 'height' | 'rotation';
export interface PositionSizeDraft extends NumberFieldDraft {
  field: PositionSizeDraftField;
}
type PositionSizeChange =
  | { field: PositionSizeDraftField; value: number }
  | { field: 'widthMode' | 'heightMode'; value: SizingMode }
  | { field: 'lockRatio' | 'flipX' | 'flipY'; value: boolean };
interface PositionSizeLimit {
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
}
export interface PositionSizeLabels {
  x: string;
  y: string;
  width: string;
  height: string;
  rotation: string;
  xShort: string;
  yShort: string;
  widthShort: string;
  heightShort: string;
  lockRatio: string;
  flipX: string;
  flipY: string;
  flipXShort: string;
  flipYShort: string;
  constraints: string;
  mode: Record<SizingMode, string>;
  widthSizing: (mode: SizingMode) => string;
  heightSizing: (mode: SizingMode) => string;
  mixed: string;
}

export interface PositionSizeProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange'
> {
  /** Controlled geometry. null shows the mixed label in that field. */
  value?: Geometry | undefined;
  /** Uncontrolled initial geometry. */
  defaultValue?: Geometry | undefined;
  onValueChange?: ((value: Geometry) => void) | undefined;
  /** Horizontal sizing. hug and fill show the pill and make the field read-only. null is mixed. */
  widthMode?: SizingMode | null | undefined;
  /** Vertical sizing. null is mixed. */
  heightMode?: SizingMode | null | undefined;
  onModeChange?: ((change: { axis: SizeAxis; mode: SizingMode }) => void) | undefined;
  /** A sizing-mode pill was pressed. */
  onModeOpen?: ((axis: SizeAxis) => void) | undefined;
  /** Aspect-ratio lock. null is mixed. */
  lockRatio?: boolean | null | undefined;
  onLockChange?: ((on: boolean) => void) | undefined;
  flipX?: boolean | null | undefined;
  flipY?: boolean | null | undefined;
  onFlipChange?: ((change: { axis: 'x' | 'y'; on: boolean }) => void) | undefined;
  onConstraintsClick?: (() => void) | undefined;
  /** true disables every control; a record disables the named fields. */
  disabled?: boolean | PositionSizeFieldFlags | undefined;
  /** live (default): each change commits as it happens. release: the NumberField value model and one commit per gesture. */
  commitMode?: 'live' | 'release' | undefined;
  /** Fields whose selection values differ; each shows labels.mixed instead of a value. */
  mixed?: PositionSizeFieldFlags | undefined;
  /** Fields being written or held by another window. */
  readOnly?: PositionSizeFieldFlags | undefined;
  /** Every text and accessible name; no English default. */
  labels: PositionSizeLabels;
  /** A numeric field text changed. */
  onDraftChange?: ((draft: PositionSizeDraft) => void) | undefined;
  /** release mode: a scrub is in progress with the value being previewed; null when it ends or is cancelled. */
  onPreviewChange?: ((value: Geometry | null) => void) | undefined;
  /** Fields the owner marks invalid. */
  invalid?: PositionSizeFieldFlags | undefined;
  /** Id of the owner error text per field. */
  describedBy?: Partial<Record<PositionSizeField, string>> | undefined;
  /** Per-field range and step. */
  limits?: Partial<Record<PositionSizeDraftField, PositionSizeLimit>> | undefined;
  /** The sizing modes offered per axis (the current mode is always listed). */
  sizingModes?: Partial<Record<SizeAxis, SizingMode[]>> | undefined;
  /** Pill (default) or a Select under the field. */
  modeControl?: 'pill' | 'select' | undefined;
  /** Hug and fill make the number read-only (default). */
  derivedReadOnly?: boolean | undefined;
  onFieldFocus?: ((event: { field: PositionSizeField }) => void) | undefined;
  onFieldBlur?: ((event: { field: PositionSizeField; dirty: boolean }) => void) | undefined;
  /** One field commits; return false to reject the change. */
  onFieldCommit?: ((change: PositionSizeChange) => boolean | void) | undefined;
}

const EMPTY: Geometry = { x: null, y: null, width: null, height: null, rotation: null };

const flagged = (flags: boolean | PositionSizeFieldFlags | undefined, field: PositionSizeField) =>
  flags === true || (typeof flags === 'object' && flags[field] === true);
/** Attributes of a toggle or button whose field is being written elsewhere. */
const busy = { 'aria-busy': true, 'aria-readonly': true, 'data-readonly': true } as const;
const allSizingModes: readonly SizingMode[] = ['fixed', 'hug', 'fill'];
const isSizingMode = (v: string): v is SizingMode => allSizingModes.some((mode) => mode === v);

/** Geometry block of the inspector: X Y and rotation, W H with sizing modes and aspect lock, then flips and constraints. */
export function PositionSize({
  value,
  defaultValue = EMPTY,
  onValueChange,
  widthMode = 'fixed',
  heightMode = 'fixed',
  onModeChange,
  onModeOpen,
  lockRatio,
  onLockChange,
  flipX,
  flipY,
  onFlipChange,
  onConstraintsClick,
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
  sizingModes,
  modeControl = 'pill',
  derivedReadOnly = true,
  onFieldFocus,
  onFieldBlur,
  onFieldCommit,
  className,
  children,
  ...props
}: PositionSizeProps): JSX.Element {
  const contract = useFieldContract<PositionSizeChange, PositionSizeField>({
    invalid,
    describedBy,
    onFieldFocus,
    onFieldBlur,
    onFieldCommit,
  });
  const [geo, setGeo] = useControllableState<Geometry>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [lock, setLock] = useControllableState<boolean | null>({
    value: lockRatio,
    defaultValue: false,
    onChange: (on) => {
      if (on !== null) onLockChange?.(on);
    },
  });
  const [fx, setFx] = useControllableState<boolean | null>({
    value: flipX,
    defaultValue: false,
    onChange: (on) => {
      if (on !== null) onFlipChange?.({ axis: 'x', on });
    },
  });
  const [fy, setFy] = useControllableState<boolean | null>({
    value: flipY,
    defaultValue: false,
    onChange: (on) => {
      if (on !== null) onFlipChange?.({ axis: 'y', on });
    },
  });
  const [previewing, setPreviewing] = useState<Geometry | null>(null);
  const shown = previewing ?? geo;

  /** The geometry after `key` becomes `n`; with the ratio lock the paired size follows in the same payload. */
  const build = (key: keyof Geometry, n: number): Geometry => {
    const next: Geometry = { ...geo, [key]: n };
    if (lock === true && (key === 'width' || key === 'height') && geo.width && geo.height) {
      if (key === 'width') next.height = Math.round((n * geo.height) / geo.width);
      else next.width = Math.round((n * geo.width) / geo.height);
    }
    return next;
  };
  const field = (key: PositionSizeDraftField, fixed = false) => ({
    value: geo[key] === null || flagged(mixed, key) ? null : shown[key],
    placeholder: labels.mixed,
    disabled: flagged(disabled, key),
    readOnly: fixed || flagged(readOnly, key),
    commitMode,
    ...limits?.[key],
    ...contract.inputProps(key, flagged(readOnly, key) || flagged(disabled, key)),
    onValueChange: (n: number) => {
      contract.commit(key, { field: key, value: n }, () => setGeo(build(key, n)));
    },
    onDraftChange: (d: NumberFieldDraft) => {
      contract.draft(key, d);
      onDraftChange?.({ ...d, field: key });
    },
    onPreviewChange: (n: number | null) => {
      const next = n === null ? null : build(key, n);
      setPreviewing(next);
      onPreviewChange?.(next);
    },
  });

  const mode = (axis: SizeAxis, m: SizingMode | null): ReactNode => {
    const key = axis === 'width' ? 'widthMode' : 'heightMode';
    const isMixed = m === null || flagged(mixed, key);
    const offers = (x: SizingMode) =>
      x === m || (sizingModes?.[axis] ?? ['fixed', 'hug', 'fill']).includes(x);
    if (modeControl === 'select') return undefined;
    if (m === 'fixed' && !isMixed) return undefined;
    const fixedIcon = axis === 'width' ? <MoveHorizontal /> : <MoveVertical />;
    const pick = (next: SizingMode) => () => {
      contract.commit(key, { field: key, value: next }, () => onModeChange?.({ axis, mode: next }));
    };
    const sizing = axis === 'width' ? labels.widthSizing : labels.heightSizing;
    const isReadOnly = flagged(readOnly, key);
    const shownMode = isMixed ? 'mixed' : m === 'fill' ? 'fill' : 'hug';
    const pill = (
      <button
        type="button"
        data-slot="position-size-mode"
        data-mode={shownMode}
        aria-label={isMixed || m === null ? labels.mixed : sizing(m)}
        aria-haspopup="menu"
        disabled={flagged(disabled, key)}
        className={positionSizeMode({ mode: shownMode })}
        onClick={() => {
          if (!isReadOnly) onModeOpen?.(axis);
        }}
        {...(isReadOnly ? busy : {})}
      >
        {shownMode === 'fill' ? (
          <Maximize2
            data-slot="position-size-mode-icon"
            aria-hidden
            className="size-icon-caption"
          />
        ) : null}
        {shownMode === 'hug' ? (
          <Minimize2
            data-slot="position-size-mode-icon"
            aria-hidden
            className="size-icon-caption"
          />
        ) : null}
        {isMixed || m === null ? labels.mixed : labels.mode[m]}
        <ChevronDown
          data-slot="position-size-mode-chevron"
          aria-hidden
          className="size-icon-caption"
        />
      </button>
    );
    if (isReadOnly) return pill;
    return (
      <Menu trigger={pill} aria-label={labels[axis]} align="end">
        {offers('fixed') && (
          <MenuItem
            icon={fixedIcon}
            end={<span className="tabular-nums">{geo[axis]}</span>}
            onSelect={pick('fixed')}
          >
            {labels.mode.fixed}
          </MenuItem>
        )}
        {offers('hug') && (
          <MenuItem icon={<Minimize2 />} onSelect={pick('hug')}>
            {labels.mode.hug}
          </MenuItem>
        )}
        {offers('fill') && (
          <MenuItem icon={<Maximize2 />} onSelect={pick('fill')}>
            {labels.mode.fill}
          </MenuItem>
        )}
      </Menu>
    );
  };

  /** The sizing mode as a Select under the field (role combobox), always rendered. */
  const modeSelect = (axis: SizeAxis, m: SizingMode | null): ReactNode => {
    if (modeControl !== 'select') return null;
    const key = axis === 'width' ? 'widthMode' : 'heightMode';
    const isMixed = m === null || flagged(mixed, key);
    const sizing = axis === 'width' ? labels.widthSizing : labels.heightSizing;
    const allowed = sizingModes?.[axis] ?? ['fixed', 'hug', 'fill'];
    const options = allSizingModes.filter((x) => x === m || allowed.includes(x));
    const isReadOnly = flagged(readOnly, key);
    return (
      <Select
        data-slot="position-size-mode"
        data-mode={isMixed ? 'mixed' : m}
        aria-label={sizing(m ?? 'fixed')}
        value={isMixed || m === null ? '' : m}
        placeholder={labels.mixed}
        disabled={flagged(disabled, key) || options.length < 2}
        onValueChange={(next) => {
          if (!isReadOnly && isSizingMode(next))
            contract.commit(key, { field: key, value: next }, () =>
              onModeChange?.({ axis, mode: next }),
            );
        }}
        {...contract.attrs(key)}
        {...(isReadOnly ? busy : {})}
      >
        {options.map((option) => (
          <SelectOption key={option} value={option}>
            {labels.mode[option]}
          </SelectOption>
        ))}
      </Select>
    );
  };

  const toggle = (name: 'lockRatio' | 'flipX' | 'flipY', state: boolean | null) => ({
    ...contract.attrs(name),
    onFocus: () => {
      if (!flagged(readOnly, name) && !flagged(disabled, name)) contract.focus(name);
    },
    onBlur: () => {
      if (!flagged(readOnly, name) && !flagged(disabled, name)) contract.blur(name);
    },
    pressed: state === true,
    disabled: flagged(disabled, name),
    ...(flagged(mixed, name) || state === null ? { 'aria-pressed': 'mixed' as const } : {}),
    ...(flagged(readOnly, name) ? busy : {}),
  });
  /** The slot wrapper of a field being written elsewhere carries the busy state as well. */
  const wrap = (name: PositionSizeDraftField) => ({
    ...contract.wrapAttrs(name),
    ...(flagged(readOnly, name)
      ? { 'aria-busy': true as const, 'data-readonly': true as const }
      : {}),
  });
  const guard =
    (name: 'lockRatio' | 'flipX' | 'flipY', set: (on: boolean) => void) => (on: boolean) => {
      if (!flagged(readOnly, name))
        contract.commit(name, { field: name, value: on }, () => set(on));
    };

  return (
    <div
      data-slot="position-size"
      aria-disabled={disabled === true || undefined}
      className={cn(positionSizeVariants(), className)}
      {...props}
    >
      <div data-slot="position-size-position" className={positionSizeRow({ row: 'position' })}>
        <div data-slot="position-size-x" className="min-w-0" {...wrap('x')}>
          <NumberField aria-label={labels.x} label={labels.xShort} {...field('x')} />
        </div>
        <div data-slot="position-size-y" className="min-w-0" {...wrap('y')}>
          <NumberField aria-label={labels.y} label={labels.yShort} {...field('y')} />
        </div>
        <div data-slot="position-size-rotation" className="min-w-0" {...wrap('rotation')}>
          <NumberField
            aria-label={labels.rotation}
            label={<RotateCw />}
            suffix="°"
            {...field('rotation')}
          />
        </div>
      </div>
      <div data-slot="position-size-size" className={positionSizeRow({ row: 'size' })}>
        <div
          data-slot="position-size-width"
          className={modeControl === 'select' ? 'grid min-w-0 gap-4' : 'min-w-0'}
          {...wrap('width')}
        >
          <NumberField
            aria-label={labels.width}
            label={labels.widthShort}
            suffix={mode('width', widthMode)}
            {...field('width', derivedReadOnly && (widthMode === 'hug' || widthMode === 'fill'))}
          />
          {modeSelect('width', widthMode)}
        </div>
        <div
          data-slot="position-size-height"
          className={modeControl === 'select' ? 'grid min-w-0 gap-4' : 'min-w-0'}
          {...wrap('height')}
        >
          <NumberField
            aria-label={labels.height}
            label={labels.heightShort}
            suffix={mode('height', heightMode)}
            {...field('height', derivedReadOnly && (heightMode === 'hug' || heightMode === 'fill'))}
          />
          {modeSelect('height', heightMode)}
        </div>
        <IconButton
          data-slot="position-size-lock"
          label={labels.lockRatio}
          size="xs"
          onPressedChange={guard('lockRatio', setLock)}
          {...toggle('lockRatio', lock)}
        >
          <Link />
        </IconButton>
      </div>
      <div data-slot="position-size-turn" className={positionSizeTurnRow()}>
        <div data-slot="position-size-flip" className="flex items-center gap-4">
          <Chip
            data-slot="position-size-flip-x"
            variant="soft"
            size="sm"
            aria-label={labels.flipX}
            icon={<FlipHorizontal2 />}
            className={positionSizeFlip()}
            onPressedChange={guard('flipX', setFx)}
            {...toggle('flipX', fx)}
          >
            {labels.flipXShort}
          </Chip>
          <Chip
            data-slot="position-size-flip-y"
            variant="soft"
            size="sm"
            aria-label={labels.flipY}
            icon={<FlipVertical2 />}
            className={positionSizeFlip()}
            onPressedChange={guard('flipY', setFy)}
            {...toggle('flipY', fy)}
          >
            {labels.flipYShort}
          </Chip>
        </div>
        <IconButton
          data-slot="position-size-constraints"
          size="xs"
          label={labels.constraints}
          disabled={flagged(disabled, 'constraints')}
          data-mixed={flagged(mixed, 'constraints') || undefined}
          onClick={() => {
            if (!flagged(readOnly, 'constraints')) onConstraintsClick?.();
          }}
          {...(flagged(readOnly, 'constraints') ? busy : {})}
        >
          <SlidersHorizontal />
        </IconButton>
      </div>
      {children}
    </div>
  );
}
