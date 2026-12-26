'use client';
import { ChevronRight, FlipHorizontal2, Link2, Minus, Plus, RotateCw } from '../../icons/index.ts';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type SyntheticEvent,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { cssVars } from '../../lib/css-vars.ts';
import type { Size } from '../../lib/common-props.ts';
import type { FieldVariant } from '../../lib/field-face.ts';
import { clamp } from '../../lib/color-math.ts';
import {
  axisAngle,
  axisLength,
  defaultGradient,
  gradientCss,
  newStopColor,
  positionOnAxis,
  rotateAxis,
  snapAxis,
  type BoxSize,
  type GradientPoint,
  type GradientStopData,
  type GradientType,
  type GradientValue,
} from '../../lib/gradient-math.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFieldContract } from '../../hooks/use-field-contract.ts';
import { useFlip } from '../../hooks/use-flip.ts';
import { usePresence } from '../../hooks/use-presence.ts';
import { AngleDial } from '../angle-dial/angle-dial.tsx';
import { ColorWell } from '../color-well/color-well.tsx';
import { hexInputClass, useHexInput, type HexInputDraft } from '../../hooks/use-hex-input.ts';
import { Input } from '../input/input.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { NumberField, type NumberFieldDraft } from '../number-field/number-field.tsx';
import { SegmentedControl, SegmentedControlItem } from '../segmented-control/segmented-control.tsx';
import {
  gradientCanvasVariants,
  gradientControlsVariants,
  gradientDotVariants,
  gradientEditorVariants,
  gradientGuideVariants,
  gradientHandleVariants,
  gradientPreviewVariants,
  gradientReadoutVariants,
  gradientRowVariants,
  gradientSectionTitleVariants,
  gradientStopsVariants,
  gradientStripSlotVariants,
  gradientSummaryVariants,
} from './gradient-editor.variants.ts';
import { GradientEditorStrip } from './gradient-editor-strip.tsx';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

export {
  GradientEditorStrip,
  type GradientEditorStripProps,
  type GradientStop,
} from './gradient-editor-strip.tsx';

export type { GradientValue, GradientType, GradientPoint, GradientStopData };
/** Diamond is painted like radial in the preview. */
type GradientEditorType = GradientType | 'diamond';
interface GradientEditorValue extends Omit<GradientValue, 'type'> {
  type: GradientEditorType;
}
type GradientChange =
  | { field: 'angle' | 'startX' | 'startY' | 'endX' | 'endY'; value: number }
  | { field: 'stopPosition'; index: number; value: number }
  | { field: 'stopColor'; index: number; value: string }
  | { field: 'type'; value: GradientEditorType }
  | { field: 'start' | 'end'; value: GradientPoint }
  | { field: 'stops'; value: GradientStopData[] };
interface GradientEditorLimit {
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
}

export type GradientEditorField =
  | 'type'
  | 'start'
  | 'end'
  | 'angle'
  | 'stopPosition'
  | 'stopColor'
  | 'stops'
  | 'startX'
  | 'startY'
  | 'endX'
  | 'endY';
export type GradientEditorFieldFlags = Partial<Record<GradientEditorField, boolean>>;
/** What the owner is told about the text of a numeric field or of a stop hex field. */
export interface GradientEditorDraft {
  field: 'angle' | 'stopPosition' | 'stopColor' | 'startX' | 'startY' | 'endX' | 'endY';
  /** The stop row, for stopPosition and stopColor. */
  index?: number | undefined;
  text: string;
  /** The number, the uppercase hex digits of a stop color, or null when the text is not usable. */
  value: number | string | null;
  error: 'empty' | 'syntax' | 'range' | null;
  dirty: boolean;
}
export interface GradientEditorLabels {
  handleStart: string;
  handleEnd: string;
  handleValueText: (x: number, y: number) => string;
  typesGroup: string;
  types: Record<GradientType, string> & { diamond?: string | undefined };
  dial: string;
  dialValueText: (degrees: number) => string;
  angle: string;
  rotate: string;
  flip: string;
  stops: string;
  add: string;
  stop: (index: number) => string;
  position: string;
  color: string;
  remove: string;
  details: string;
  startX: string;
  startY: string;
  endX: string;
  endY: string;
  startXShort: string;
  startYShort: string;
  endXShort: string;
  endYShort: string;
  radiusReadout: (px: number) => string;
  mixed: string;
}

export interface GradientEditorProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange'
> {
  /** Controlled gradient. start and end are percentages of the preview box; stops are position 0-100 and a CSS color. */
  value?: GradientEditorValue | undefined;
  defaultValue?: GradientEditorValue | undefined;
  /** Controlled index of the selected stop. */
  selected?: number | undefined;
  /** Uncontrolled selected stop. */
  defaultSelected?: number | undefined;
  /** true disables every control; a record disables the named fields (stops covers add and remove). */
  disabled?:
    | boolean
    | Partial<
        Record<
          | 'type'
          | 'start'
          | 'end'
          | 'angle'
          | 'stopPosition'
          | 'stopColor'
          | 'stops'
          | 'startX'
          | 'startY'
          | 'endX'
          | 'endY',
          boolean
        >
      >
    | undefined;
  /** live (default): each change commits as it happens. release: the NumberField value model and one commit per gesture. */
  commitMode?: 'live' | 'release' | undefined;
  /** Fields whose selection values differ; each shows labels.mixed instead of a value. */
  mixed?:
    | Partial<
        Record<
          | 'type'
          | 'start'
          | 'end'
          | 'angle'
          | 'stopPosition'
          | 'stopColor'
          | 'stops'
          | 'startX'
          | 'startY'
          | 'endX'
          | 'endY',
          boolean
        >
      >
    | undefined;
  /** Fields being written or held by another window. */
  readOnly?:
    | Partial<
        Record<
          | 'type'
          | 'start'
          | 'end'
          | 'angle'
          | 'stopPosition'
          | 'stopColor'
          | 'stops'
          | 'startX'
          | 'startY'
          | 'endX'
          | 'endY',
          boolean
        >
      >
    | undefined;
  /** Every text and accessible name; no English default. */
  labels: GradientEditorLabels;
  onValueChange?: ((value: GradientEditorValue) => void) | undefined;
  onSelectedChange?: ((index: number) => void) | undefined;
  /** A numeric field text, or the hex text of a stop, changed. */
  onDraftChange?: ((draft: GradientEditorDraft) => void) | undefined;
  /** release mode: a gesture is in progress with the value being previewed; null when it ends. */
  onPreviewChange?: ((value: GradientEditorValue | null) => void) | undefined;
  /** Fields the owner marks invalid; indexed fields accept "stopPosition:<index>" and "stopColor:<index>". */
  invalid?:
    | Partial<
        Record<GradientEditorField | `stopPosition:${number}` | `stopColor:${number}`, boolean>
      >
    | undefined;
  /** Id of the owner error text per field. */
  describedBy?:
    | Partial<
        Record<GradientEditorField | `stopPosition:${number}` | `stopColor:${number}`, string>
      >
    | undefined;
  /** Per-field range and step. */
  limits?:
    | Partial<
        Record<
          'angle' | 'stopPosition' | 'startX' | 'startY' | 'endX' | 'endY',
          GradientEditorLimit
        >
      >
    | undefined;
  /** False hides the type switch. */
  showTypeSwitch?: boolean | undefined;
  /** True lets a stop move past its neighbors and keeps the stops sorted; false clamps a stop position between its neighbors. */
  reorderStops?: boolean | undefined;
  onFieldFocus?: ((event: { field: GradientEditorField; index?: number }) => void) | undefined;
  onFieldBlur?:
    | ((event: { field: GradientEditorField; index?: number; dirty: boolean }) => void)
    | undefined;
  /** One field commits; return false to reject the change. */
  onFieldCommit?: ((change: GradientChange) => boolean | void) | undefined;
  /** Face of every field inside the editor (the angle, the stop positions and colors, the start and end): soft (default), ghost, or outline, the Input faces. */
  variant?: FieldVariant | undefined;
  /** Gap between the canvas and the stop list: xs 8, sm 12, md 16, lg 20; the controls keep their size. */
  size?: Exclude<Size, 'xl'> | undefined;
}

const wrapAngle = (n: number) => ((Math.round(n) % 360) + 360) % 360;
const isHexColor = (c: string) => /^#[0-9a-fA-F]{3,8}$/.test(c);
const handleKeys: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
const gestureKeys: ReadonlySet<string> = new Set([
  'ArrowRight',
  'ArrowLeft',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);
const types: GradientType[] = ['linear', 'radial', 'angular'];
const gradientEditorTypes: readonly GradientEditorType[] = [
  'linear',
  'radial',
  'angular',
  'diamond',
];
const isGradientEditorType = (v: string): v is GradientEditorType =>
  gradientEditorTypes.some((t) => t === v);
const radialLike = (t: GradientEditorType) => t === 'radial' || t === 'diamond';
const paintable = (v: GradientEditorValue): GradientValue => ({
  ...v,
  type: v.type === 'diamond' ? 'radial' : v.type,
});
const hatch =
  'repeating-linear-gradient(135deg, var(--cs-color-fill-selected) 0 6px, transparent 6px 12px)';

const flagged = (
  flags: boolean | GradientEditorFieldFlags | undefined,
  field: GradientEditorField,
) => flags === true || (typeof flags === 'object' && flags[field] === true);
const fkey = (name: string, index?: number) => (index === undefined ? name : `${name}:${index}`);
const handleField = (which: 'start' | 'end'): GradientEditorField => which;
const vars = (p: GradientPoint) => cssVars({ '--hx': `${p.x}%`, '--hy': `${p.y}%` });
/** Attributes of a control whose field is being written elsewhere. */
const busy = { 'aria-busy': true, 'aria-readonly': true, 'data-readonly': true } as const;

interface StopHexFieldProps {
  variant: FieldVariant;
  label: string;
  placeholder: string | undefined;
  color: string;
  mixed: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  dirty: boolean;
  describedBy: string | undefined;
  commitMode: 'live' | 'release' | undefined;
  onFocus: () => void;
  onBlur: () => void;
  onValueChange: (hex: string) => void;
  onDraftChange: (draft: HexInputDraft) => void;
}

/** The colour of a stop: its hex digits behind a "#", or the bound token's path (read-only) when the colour is a token. */
function StopHexField({
  variant,
  label,
  placeholder,
  color,
  mixed,
  disabled,
  readOnly,
  invalid,
  dirty,
  describedBy,
  commitMode,
  onFocus,
  onBlur,
  onValueChange,
  onDraftChange,
}: StopHexFieldProps) {
  const bound = !isHexColor(color);
  const field = useHexInput({
    value: bound ? undefined : color.slice(1).toUpperCase(),
    mixed,
    invalid,
    disabled,
    readOnly,
    commitMode,
    onValueChange,
    onDraftChange,
  });
  if (bound)
    return (
      <Input
        aria-label={label}
        variant={variant}
        size="sm"
        prefix={<Link2 />}
        readOnly
        disabled={disabled}
        value={color}
        data-field="stopColor"
        aria-describedby={describedBy}
        onFocus={onFocus}
        onBlur={onBlur}
      />
    );
  return (
    <Input
      aria-label={label}
      variant={variant}
      size="sm"
      prefix="#"
      className={hexInputClass}
      disabled={disabled}
      invalid={field.invalid}
      placeholder={placeholder}
      aria-describedby={describedBy}
      data-field="stopColor"
      data-dirty={dirty || undefined}
      {...field.inputProps}
      onFocus={onFocus}
      onBlur={() => {
        field.inputProps.onBlur();
        onBlur();
      }}
    />
  );
}

/** The stop list last rendered, its row ids, and the largest id minted so far. */
interface StopKeys {
  stops: GradientStopData[];
  ids: number[];
  last: number;
}
const sameStop = (a: GradientStopData, b: GradientStopData) =>
  a.position === b.position && a.color === b.color;
/** The first index where two stop lists part (the shorter length when they agree up to it). `longer` is never shorter than `shorter`. */
const parts = (longer: GradientStopData[], shorter: GradientStopData[]): number => {
  let k = 0;
  while (k < shorter.length) {
    const a = longer[k];
    const b = shorter[k];
    if (a === undefined || b === undefined)
      throw new Error('GradientEditor: stopKeysFor compared a stop list past its end');
    if (!sameStop(a, b)) break;
    k++;
  }
  return k;
};
const sameStops = (a: GradientStopData[], b: GradientStopData[]): boolean =>
  a.length === b.length && parts(a, b) === a.length;
/**
 * The keys of a stop list after a change: one id per stop, so a row keeps its identity when the list changes around it. A stop
 * added in the list mints an id where it sits, a removed one drops its id, and the rest keep theirs (an edit in place keeps every
 * id). Other changes fall back to position. Pure: it returns the new keys and does not touch the previous ones.
 */
function stopKeysFor(prev: StopKeys, stops: GradientStopData[]): StopKeys {
  if (stops.length === prev.stops.length + 1) {
    const k = parts(stops, prev.stops);
    const minted = prev.last + 1;
    return { stops, ids: [...prev.ids.slice(0, k), minted, ...prev.ids.slice(k)], last: minted };
  }
  if (stops.length === prev.stops.length - 1) {
    const k = parts(prev.stops, stops);
    return { stops, ids: prev.ids.filter((_, j) => j !== k), last: prev.last };
  }
  const ids: number[] = [];
  let last = prev.last;
  for (let j = 0; j < stops.length; j++) {
    const kept = prev.ids[j];
    if (kept !== undefined) {
      ids.push(kept);
    } else {
      last += 1;
      ids.push(last);
    }
  }
  return { stops, ids, last };
}

/**
 * Edits a gradient the way a design tool does: handles and stops on the preview, a strip, type, angle and a stop list.
 * The strip is its part GradientEditor.Strip (also exported as GradientEditorStrip).
 */
export function GradientEditor({
  value,
  defaultValue = defaultGradient,
  selected,
  defaultSelected = 1,
  disabled = false,
  commitMode = 'live',
  mixed,
  readOnly,
  labels,
  onValueChange,
  onSelectedChange,
  onDraftChange,
  onPreviewChange,
  invalid,
  describedBy,
  limits,
  showTypeSwitch = true,
  reorderStops = true,
  onFieldFocus,
  onFieldBlur,
  onFieldCommit,
  variant = emphasisDefault.GradientEditor,
  size,
  className,
  children,
  ...props
}: GradientEditorProps): JSX.Element {
  const contract = useFieldContract<GradientChange, GradientEditorField>({
    invalid,
    describedBy,
    onFieldFocus,
    onFieldBlur,
    onFieldCommit,
  });
  const [grad, setGrad] = useControllableState<GradientEditorValue>({
    value,
    defaultValue,
    onChange: (v) => onValueChange?.(v),
  });
  const [sel, setSel] = useControllableState<number>({
    value: selected,
    defaultValue: defaultSelected,
    onChange: (i) => onSelectedChange?.(i),
  });
  const [previewing, setPreviewing] = useState<GradientEditorValue | null>(null);
  const gesture = useRef<GradientEditorValue | null>(null);
  const gestureChange = useRef<{ key: string; change: GradientChange } | null>(null);
  const stripDown = useRef(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<BoxSize>({ w: 0, h: 0 });
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return undefined;
    const measure = () =>
      setBox((b) =>
        b.w === el.clientWidth && b.h === el.clientHeight
          ? b
          : { w: el.clientWidth, h: el.clientHeight },
      );
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const release = commitMode === 'release';
  const shown = previewing ?? grad;
  const { start, end, stops, type } = shown;
  // Stop rows are keyed by stop identity, not index. The rows present at first render stay still; a row added later rises,
  // a removed one plays its exit (usePresence) and the rows below it slide up (useFlip).
  // The keys live in state and are advanced during render when the stop list changed by value, the usual way to adjust state to a
  // changed input. The React state keeps the new keys, so the next render compares against them and does not set state again.
  const [keys, setKeys] = useState<StopKeys>({ stops: [], ids: [], last: 0 });
  const nextKeys = stopKeysFor(keys, stops);
  if (!sameStops(keys.stops, stops)) setKeys(nextKeys);
  // The kept ids while the stops are unchanged, so the row items below keep their identity between renders (usePresence).
  const ids = sameStops(keys.stops, stops) ? keys.ids : nextKeys.ids;
  const [initial] = useState<ReadonlySet<number>>(() => new Set(ids));
  const rowsRef = useRef<HTMLDivElement>(null);
  useFlip(rowsRef, '[data-slot="gradient-editor-row"]', 'stopId');
  const stopItems = useMemo(
    () =>
      stops.map((stop, index) => {
        const id = ids[index];
        if (id === undefined) throw new Error('GradientEditor: a stop has no row id');
        return { id, stop, index };
      }),
    [stops, ids],
  );
  const { entries: stopRows, exited } = usePresence(stopItems, (r) => String(r.id));
  const isReadOnly = (f: GradientEditorField) => flagged(readOnly, f);
  const isMixed = (f: GradientEditorField) => flagged(mixed, f);
  const isDisabled = (f: GradientEditorField) => flagged(disabled, f);
  /** The slot wrapper of a field being written elsewhere carries the busy state as well. */
  const wrap = (f: GradientEditorField) =>
    isReadOnly(f) ? { 'aria-busy': true as const, 'data-readonly': true as const } : {};
  /** The wrapper of a typed or chosen field: the readOnly state plus the field contract attributes. */
  const fwrap = (f: GradientEditorField, key: string = f) => ({
    ...wrap(f),
    ...contract.wrapAttrs(key),
  });
  const neighbors = (i: number) =>
    reorderStops ? {} : { min: stops[i - 1]?.position ?? 0, max: stops[i + 1]?.position ?? 100 };
  /** A readOnly gesture control never receives the pointer or the keys that move it. */
  const block = (f: GradientEditorField) =>
    isReadOnly(f)
      ? {
          onPointerDownCapture: (e: SyntheticEvent) => e.stopPropagation(),
          onKeyDownCapture: (e: KeyboardEvent) => {
            if (gestureKeys.has(e.key)) e.stopPropagation();
          },
        }
      : {};
  const inert = (f: GradientEditorField) => isDisabled(f) || isReadOnly(f);

  const angle = axisAngle(start, end, box);
  const angleInt = wrapAngle(angle);
  const length = axisLength(start, end, box);
  const css = isMixed('stops') ? hatch : gradientCss(paintable(shown), box);
  const radial = radialLike(type);
  const startMixed = isMixed('start');
  const endMixed = isMixed('end');
  const angleMixed = isMixed('angle');
  const stopsMixed = isMixed('stops');

  /** A discrete change of one field: onFieldCommit first, the value only when it is accepted. */
  const commit = (next: GradientEditorValue, key: string, change: GradientChange) => {
    contract.commit(key, change, () => setGrad(next));
  };
  /** A gesture step: previewed in release mode, committed at once in live mode. */
  const step = (next: GradientEditorValue, key: string, change: GradientChange) => {
    gestureChange.current = { key, change };
    if (release) {
      gesture.current = next;
      setPreviewing(next);
      onPreviewChange?.(next);
    } else commit(next, key, change);
  };
  /** The end of a gesture: one commit in release mode. */
  const finish = () => {
    const next = gesture.current;
    const info = gestureChange.current;
    gesture.current = null;
    gestureChange.current = null;
    if (!release || next === null) return;
    setPreviewing(null);
    if (info) commit(next, info.key, info.change);
    else setGrad(next);
    onPreviewChange?.(null);
  };
  const cancel = () => {
    if (gesture.current === null) return;
    gesture.current = null;
    setPreviewing(null);
    onPreviewChange?.(null);
  };
  /** The preview reported by a NumberField scrub (the field commits itself). */
  const preview = (next: GradientEditorValue | null) => {
    setPreviewing(next);
    onPreviewChange?.(next);
  };

  const setStops = (next: GradientStopData[]) =>
    commit({ ...shown, stops: next }, 'stops', { field: 'stops', value: next });
  const select = (i: number) => {
    if (i !== sel) setSel(i);
  };

  const pointAt = (e: PointerEvent<HTMLElement>): GradientPoint => {
    const r = previewRef.current?.getBoundingClientRect();
    if (!r || r.width === 0 || r.height === 0) return { x: 0, y: 0 };
    return {
      x: clamp(((e.clientX - r.left) / r.width) * 100, 0, 100),
      y: clamp(((e.clientY - r.top) / r.height) * 100, 0, 100),
    };
  };
  const moveHandle = (which: 'start' | 'end', p: GradientPoint) =>
    step({ ...shown, [which]: p }, which, { field: which, value: p });
  const handleDown = (which: 'start' | 'end') => (e: PointerEvent<HTMLButtonElement>) => {
    if (inert(handleField(which))) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true });
  };
  const handleMove = (which: 'start' | 'end') => (e: PointerEvent<HTMLButtonElement>) => {
    if (inert(handleField(which)) || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    let p = pointAt(e);
    if (e.shiftKey) p = snapAxis(p, which === 'start' ? end : start, box);
    moveHandle(which, p);
  };
  const handleUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    finish();
  };
  const handleCancel = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    cancel();
  };
  const handleKey = (which: 'start' | 'end') => (e: KeyboardEvent<HTMLButtonElement>) => {
    const d = handleKeys[e.key];
    if (!d || inert(handleField(which))) return;
    e.preventDefault();
    const m = e.shiftKey ? 10 : 1;
    const p = which === 'start' ? start : end;
    const moved = { x: clamp(p.x + d[0] * m, 0, 100), y: clamp(p.y + d[1] * m, 0, 100) };
    commit({ ...shown, [which]: moved }, which, { field: which, value: moved });
  };
  const dotDown = (i: number) => (e: PointerEvent<HTMLSpanElement>) => {
    if (inert('stopPosition')) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    select(i);
  };
  const dotMove = (i: number) => (e: PointerEvent<HTMLSpanElement>) => {
    if (inert('stopPosition') || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = previewRef.current?.getBoundingClientRect();
    if (!r) return;
    const raw = positionOnAxis({ x: e.clientX - r.left, y: e.clientY - r.top }, start, end, box);
    const bounds = neighbors(i);
    const position = clamp(raw, bounds.min ?? 0, bounds.max ?? 100);
    if (position !== stops[i]?.position)
      step(
        { ...shown, stops: stops.map((s, k) => (k === i ? { ...s, position } : s)) },
        fkey('stopPosition', i),
        { field: 'stopPosition', index: i, value: position },
      );
  };
  const dotUp = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    finish();
  };
  const dotCancel = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    cancel();
  };

  const rotated = (deg: number): GradientEditorValue => ({
    ...shown,
    ...rotateAxis(start, end, deg, box),
  });
  const addStop = () => {
    if (inert('stops')) return;
    const next = [...stops, { position: 75, color: newStopColor }];
    commit({ ...shown, stops: next }, 'stops', { field: 'stops', value: next });
    setSel(stops.length);
  };
  const removeStop = (i: number) => {
    if (inert('stops') || stops.length <= 2) return;
    const next = stops.filter((_, k) => k !== i);
    commit({ ...shown, stops: next }, 'stops', { field: 'stops', value: next });
    setSel(0);
  };
  const patchStop = (i: number, patch: Partial<GradientStopData>) => {
    const next = stops.map((s, k) => (k === i ? { ...s, ...patch } : s));
    if (patch.position !== undefined)
      commit({ ...shown, stops: next }, fkey('stopPosition', i), {
        field: 'stopPosition',
        index: i,
        value: patch.position,
      });
    else if (patch.color !== undefined)
      commit({ ...shown, stops: next }, fkey('stopColor', i), {
        field: 'stopColor',
        index: i,
        value: patch.color,
      });
    else setStops(next);
  };
  const pointWith = (key: 'start' | 'end', axis: 'x' | 'y', v: number): GradientEditorValue => ({
    ...shown,
    [key]: { ...(key === 'start' ? start : end), [axis]: clamp(v, 0, 100) },
  });

  /** The props every numeric field shares: value model, mixed, readOnly and the draft report. */
  const numeric = (
    name: GradientEditorField,
    draft: GradientEditorDraft['field'],
    index?: number,
  ) => ({
    placeholder: labels.mixed,
    disabled: isDisabled(name),
    readOnly: isReadOnly(name),
    commitMode,
    ...(draft === 'stopPosition' && index !== undefined ? neighbors(index) : {}),
    ...(draft !== 'stopColor' ? limits?.[draft] : {}),
    ...contract.inputProps(fkey(name, index), isReadOnly(name) || isDisabled(name)),
    onDraftChange: (d: NumberFieldDraft) => {
      contract.draft(fkey(name, index), d);
      onDraftChange?.({ ...d, field: draft, ...(index === undefined ? {} : { index }) });
    },
  });

  // Strip: a press on the bar adds a stop, a handle drag moves one. GradientEditor.Strip has no release callback, so the editor sees the pointer up on its root.
  const stripBlock = (e: SyntheticEvent) => {
    stripDown.current = true;
    const onStop =
      e.target instanceof Element &&
      e.target.closest('[data-slot="gradient-editor-strip-stop"]') !== null;
    if (isReadOnly('stopPosition') || (!onStop && inert('stops'))) e.stopPropagation();
  };
  const stripUp = () => {
    stripDown.current = false;
    finish();
  };
  const stripStops = (next: GradientStopData[]) => {
    if (next.length !== stops.length) {
      if (!inert('stops')) setStops(next);
      return;
    }
    if (inert('stopPosition')) return;
    if (stripDown.current)
      step({ ...shown, stops: next }, 'stops', { field: 'stops', value: next });
    else setStops(next);
  };

  // A stop at 0 % or 100 % sits exactly under the start or end handle. The handle then shrinks to a mark inside the
  // stop diamond (its hit area stays 16px), so the two shapes no longer overlap into a broken outline.
  const startOnStop = !stopsMixed && stops.some((s) => s.position <= 0);
  const endOnStop = !stopsMixed && stops.some((s) => s.position >= 100);
  const a = { x: (start.x / 100) * box.w, y: (start.y / 100) * box.h };
  const b = { x: (end.x / 100) * box.w, y: (end.y / 100) * box.h };

  return (
    <div
      data-slot="gradient-editor"
      data-disabled={disabled === true || undefined}
      className={cn(gradientEditorVariants({ size }), className)}
      {...props}
    >
      <div data-slot="gradient-editor-canvas" className={gradientCanvasVariants()}>
        <div
          ref={previewRef}
          data-slot="gradient-editor-preview"
          data-type={type}
          data-mixed={stopsMixed || undefined}
          className={cn(gradientPreviewVariants())}
          style={cssVars({ '--gradient': css })}
        >
          <svg data-slot="gradient-editor-guide" aria-hidden className={gradientGuideVariants()}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
            {radial ? <circle cx={a.x} cy={a.y} r={length} /> : null}
          </svg>
          {stopsMixed
            ? null
            : stops.map((s, i) => (
                <span
                  key={ids[i]}
                  data-slot="gradient-editor-dot"
                  data-selected={sel === i || undefined}
                  data-disabled={isDisabled('stopPosition') || undefined}
                  {...wrap('stopPosition')}
                  onPointerDown={dotDown(i)}
                  onPointerMove={dotMove(i)}
                  onPointerUp={dotUp}
                  onPointerCancel={dotCancel}
                  className={gradientDotVariants()}
                  style={cssVars({
                    '--dx': `${start.x + ((end.x - start.x) * s.position) / 100}%`,
                    '--dy': `${start.y + ((end.y - start.y) * s.position) / 100}%`,
                    '--stop-color': s.color,
                  })}
                />
              ))}
          <button
            type="button"
            role="slider"
            data-slot="gradient-editor-handle-start"
            data-disabled={isDisabled('start') || undefined}
            data-mixed={startMixed || undefined}
            aria-label={labels.handleStart}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(start.x)}
            aria-valuetext={
              startMixed
                ? labels.mixed
                : labels.handleValueText(Math.round(start.x), Math.round(start.y))
            }
            onPointerDown={handleDown('start')}
            onPointerMove={handleMove('start')}
            onPointerUp={handleUp}
            onPointerCancel={handleCancel}
            onKeyDown={handleKey('start')}
            data-on-stop={startOnStop || undefined}
            className={gradientHandleVariants({ end: false, mixed: startMixed })}
            style={vars(start)}
            {...(isReadOnly('start') ? busy : {})}
          />
          <button
            type="button"
            role="slider"
            data-slot="gradient-editor-handle-end"
            data-disabled={isDisabled('end') || undefined}
            data-mixed={endMixed || undefined}
            aria-label={labels.handleEnd}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(end.x)}
            aria-valuetext={
              endMixed ? labels.mixed : labels.handleValueText(Math.round(end.x), Math.round(end.y))
            }
            onPointerDown={handleDown('end')}
            onPointerMove={handleMove('end')}
            onPointerUp={handleUp}
            onPointerCancel={handleCancel}
            onKeyDown={handleKey('end')}
            data-on-stop={endOnStop || undefined}
            className={gradientHandleVariants({ end: true, mixed: endMixed })}
            style={vars(end)}
            {...(isReadOnly('end') ? busy : {})}
          />
          <span
            data-slot="gradient-editor-readout"
            aria-hidden
            className={gradientReadoutVariants()}
            style={cssVars({
              '--rx': `${(start.x + end.x) / 2}%`,
              '--ry': `${(start.y + end.y) / 2}%`,
            })}
          >
            {angleMixed
              ? labels.mixed
              : radial
                ? labels.radiusReadout(Math.round(length))
                : `${angleInt}°`}
          </span>
        </div>
        <GradientEditorStrip
          data-mixed={stopsMixed || undefined}
          className={gradientStripSlotVariants()}
          {...wrap('stopPosition')}
          onPointerDownCapture={stripBlock}
          onPointerUp={stripUp}
          onPointerCancel={stripUp}
          onKeyDownCapture={(e) => {
            if (isReadOnly('stopPosition') && gestureKeys.has(e.key)) e.stopPropagation();
          }}
          aria-label={labels.stops}
          stopLabel={labels.stop}
          stops={stopsMixed ? [] : stops}
          selected={sel}
          disabled={isDisabled('stopPosition')}
          onStopsChange={stripStops}
          onSelectedChange={select}
        />
        <div data-slot="gradient-editor-controls" className={gradientControlsVariants()}>
          {showTypeSwitch ? (
            <div data-slot="gradient-editor-type" className="inline-flex" {...fwrap('type')}>
              <SegmentedControl
                aria-label={labels.typesGroup}
                size="xs"
                value={isMixed('type') ? '' : type}
                disabled={isDisabled('type')}
                onValueChange={(t) => {
                  if (!isReadOnly('type') && isGradientEditorType(t))
                    commit({ ...shown, type: t }, 'type', { field: 'type', value: t });
                }}
                onFocus={() => {
                  if (!inert('type')) contract.focus('type');
                }}
                onBlur={() => {
                  if (!inert('type')) contract.blur('type');
                }}
                {...(isReadOnly('type') ? busy : {})}
              >
                {types.map((t) => (
                  <SegmentedControlItem key={t} value={t}>
                    {labels.types[t]}
                  </SegmentedControlItem>
                ))}
                {labels.types.diamond !== undefined && type === 'diamond' ? (
                  <SegmentedControlItem value="diamond">
                    {labels.types.diamond}
                  </SegmentedControlItem>
                ) : null}
              </SegmentedControl>
            </div>
          ) : (
            <span />
          )}
          <div data-slot="gradient-editor-angle" className="flex items-center gap-4">
            <div
              data-slot="gradient-editor-dial"
              className="inline-flex"
              data-mixed={angleMixed || undefined}
              {...wrap('angle')}
              {...block('angle')}
            >
              <AngleDial
                label={labels.dial}
                valueText={angleMixed ? () => labels.mixed : labels.dialValueText}
                value={angleInt}
                disabled={isDisabled('angle')}
                onValueChange={(deg) =>
                  step(rotated(deg), 'angle', { field: 'angle', value: wrapAngle(deg) })
                }
                onValueCommit={() => finish()}
              />
            </div>
            <div
              data-slot="gradient-editor-angle-field"
              className="w-gradient-angle-w"
              {...fwrap('angle')}
            >
              <NumberField
                variant={variant}
                size="sm"
                aria-label={labels.angle}
                suffix="°"
                value={isMixed('angle') ? null : angleInt}
                onValueChange={(v) =>
                  commit(rotated(wrapAngle(v)), 'angle', { field: 'angle', value: wrapAngle(v) })
                }
                onPreviewChange={(n) => preview(n === null ? null : rotated(wrapAngle(n)))}
                {...numeric('angle', 'angle')}
              />
            </div>
            <div data-slot="gradient-editor-rotate" className="inline-flex" {...wrap('angle')}>
              <IconButton
                label={labels.rotate}
                size="xs"
                disabled={isDisabled('angle')}
                onClick={() => {
                  if (!isReadOnly('angle'))
                    commit(rotated(angleInt + 90), 'angle', {
                      field: 'angle',
                      value: wrapAngle(angleInt + 90),
                    });
                }}
                {...(isReadOnly('angle') ? busy : {})}
              >
                <RotateCw />
              </IconButton>
            </div>
            <div data-slot="gradient-editor-flip" className="inline-flex" {...wrap('start')}>
              <IconButton
                label={labels.flip}
                size="xs"
                disabled={isDisabled('start') || isDisabled('end')}
                onClick={() => {
                  if (!isReadOnly('start') && !isReadOnly('end'))
                    commit({ ...shown, start: end, end: start }, 'start', {
                      field: 'start',
                      value: end,
                    });
                }}
                {...(isReadOnly('start') || isReadOnly('end') ? busy : {})}
              >
                <FlipHorizontal2 />
              </IconButton>
            </div>
          </div>
        </div>
      </div>
      <div data-slot="gradient-editor-stops" className={gradientStopsVariants()}>
        <div
          data-slot="gradient-editor-stops-head"
          className="flex items-center justify-between gap-8 pb-4"
        >
          <span data-slot="gradient-editor-stops-title" className={gradientSectionTitleVariants()}>
            {labels.stops}
          </span>
          <div data-slot="gradient-editor-add" className="inline-flex" {...wrap('stops')}>
            <IconButton
              label={labels.add}
              size="xs"
              disabled={isDisabled('stops')}
              onClick={addStop}
              {...(isReadOnly('stops') ? busy : {})}
            >
              <Plus />
            </IconButton>
          </div>
        </div>
        <div
          ref={rowsRef}
          data-slot="gradient-editor-rows"
          className="grid gap-4"
          {...wrap('stops')}
        >
          {stopsMixed ? (
            <div data-slot="gradient-editor-row" data-mixed className={gradientRowVariants()}>
              <span
                data-slot="gradient-editor-row-mixed"
                className="col-span-3 flex items-center gap-8 px-8 text-small italic text-text-secondary"
              >
                <ColorWell size="sm" color={null} aria-hidden />
                {labels.mixed}
              </span>
            </div>
          ) : (
            stopRows.map(({ key, present, item: { id, stop: s, index: i } }) => (
              <div
                key={key}
                data-slot="gradient-editor-row"
                data-stop-id={key}
                data-state={present ? undefined : 'closed'}
                data-selected={(present && sel === i) || undefined}
                inert={!present || undefined}
                aria-hidden={!present || undefined}
                onPointerDownCapture={() => select(i)}
                onFocusCapture={() => select(i)}
                onAnimationEnd={(e) => {
                  if (!present && e.target === e.currentTarget) exited(key);
                }}
                className={gradientRowVariants({ enter: !initial.has(id), leaving: !present })}
              >
                <div
                  data-slot="gradient-editor-row-position"
                  className="min-w-0"
                  {...fwrap('stopPosition', fkey('stopPosition', i))}
                >
                  <NumberField
                    variant={variant}
                    size="sm"
                    aria-label={labels.position}
                    suffix="%"
                    min={0}
                    max={100}
                    value={isMixed('stopPosition') ? null : s.position}
                    onValueChange={(position) => patchStop(i, { position })}
                    onPreviewChange={(n) =>
                      preview(
                        n === null
                          ? null
                          : {
                              ...shown,
                              stops: stops.map((t, k) => (k === i ? { ...t, position: n } : t)),
                            },
                      )
                    }
                    {...numeric('stopPosition', 'stopPosition', i)}
                    onFocus={() => {
                      select(i);
                      if (!inert('stopPosition')) contract.focus(fkey('stopPosition', i));
                    }}
                  />
                </div>
                <div
                  data-slot="gradient-editor-row-well"
                  className="inline-flex"
                  {...wrap('stopColor')}
                >
                  <ColorWell size="sm" color={isMixed('stopColor') ? null : s.color} aria-hidden />
                </div>
                <div
                  data-slot="gradient-editor-row-hex"
                  className="min-w-0"
                  {...fwrap('stopColor', fkey('stopColor', i))}
                >
                  <StopHexField
                    variant={variant}
                    label={labels.color}
                    placeholder={isMixed('stopColor') ? labels.mixed : undefined}
                    disabled={isDisabled('stopColor')}
                    readOnly={isReadOnly('stopColor')}
                    commitMode={commitMode}
                    mixed={isMixed('stopColor')}
                    invalid={contract.isInvalid(fkey('stopColor', i))}
                    describedBy={contract.describedBy(fkey('stopColor', i))}
                    dirty={contract.isDirty(fkey('stopColor', i))}
                    onFocus={() => {
                      select(i);
                      if (!inert('stopColor')) contract.focus(fkey('stopColor', i));
                    }}
                    onBlur={() => {
                      if (!inert('stopColor')) contract.blur(fkey('stopColor', i));
                    }}
                    color={s.color}
                    onValueChange={(hex) => patchStop(i, { color: `#${hex}` })}
                    onDraftChange={(d) => {
                      contract.draft(fkey('stopColor', i), d);
                      onDraftChange?.({
                        field: 'stopColor',
                        index: i,
                        text: d.text,
                        value: d.value,
                        error: d.error,
                        dirty: d.dirty,
                      });
                    }}
                  />
                </div>
                <div
                  data-slot="gradient-editor-row-remove"
                  className="inline-flex"
                  {...wrap('stops')}
                >
                  <IconButton
                    label={labels.remove}
                    size="xs"
                    disabled={isDisabled('stops') || stops.length <= 2}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeStop(i);
                    }}
                    {...(isReadOnly('stops') ? busy : {})}
                  >
                    <Minus />
                  </IconButton>
                </div>
              </div>
            ))
          )}
        </div>
        <details data-slot="gradient-editor-details" open className="group">
          <summary data-slot="gradient-editor-summary" className={gradientSummaryVariants()}>
            <ChevronRight
              data-slot="gradient-editor-summary-chevron"
              aria-hidden
              className="size-icon-caption shrink-0 stroke-[1.75] transition-[rotate] duration-base ease-out group-open:rotate-90"
            />
            {labels.details}
          </summary>
          <div data-slot="gradient-editor-details-body" className="grid grid-cols-2 gap-8 pt-8">
            <div data-slot="gradient-editor-coord" {...fwrap('startX')}>
              <NumberField
                variant={variant}
                size="sm"
                label={labels.startXShort}
                suffix="%"
                aria-label={labels.startX}
                min={0}
                max={100}
                value={isMixed('startX') ? null : Math.round(start.x)}
                onValueChange={(v) =>
                  commit(pointWith('start', 'x', v), 'startX', { field: 'startX', value: v })
                }
                onPreviewChange={(n) => preview(n === null ? null : pointWith('start', 'x', n))}
                {...numeric('startX', 'startX')}
              />
            </div>
            <div data-slot="gradient-editor-coord" {...fwrap('startY')}>
              <NumberField
                variant={variant}
                size="sm"
                label={labels.startYShort}
                suffix="%"
                aria-label={labels.startY}
                min={0}
                max={100}
                value={isMixed('startY') ? null : Math.round(start.y)}
                onValueChange={(v) =>
                  commit(pointWith('start', 'y', v), 'startY', { field: 'startY', value: v })
                }
                onPreviewChange={(n) => preview(n === null ? null : pointWith('start', 'y', n))}
                {...numeric('startY', 'startY')}
              />
            </div>
            <div data-slot="gradient-editor-coord" {...fwrap('endX')}>
              <NumberField
                variant={variant}
                size="sm"
                label={labels.endXShort}
                suffix="%"
                aria-label={labels.endX}
                min={0}
                max={100}
                value={isMixed('endX') ? null : Math.round(end.x)}
                onValueChange={(v) =>
                  commit(pointWith('end', 'x', v), 'endX', { field: 'endX', value: v })
                }
                onPreviewChange={(n) => preview(n === null ? null : pointWith('end', 'x', n))}
                {...numeric('endX', 'endX')}
              />
            </div>
            <div data-slot="gradient-editor-coord" {...fwrap('endY')}>
              <NumberField
                variant={variant}
                size="sm"
                label={labels.endYShort}
                suffix="%"
                aria-label={labels.endY}
                min={0}
                max={100}
                value={isMixed('endY') ? null : Math.round(end.y)}
                onValueChange={(v) =>
                  commit(pointWith('end', 'y', v), 'endY', { field: 'endY', value: v })
                }
                onPreviewChange={(n) => preview(n === null ? null : pointWith('end', 'y', n))}
                {...numeric('endY', 'endY')}
              />
            </div>
          </div>
        </details>
        {children}
      </div>
    </div>
  );
}

export declare namespace GradientEditor {
  export var Strip: typeof GradientEditorStrip;
}

GradientEditor.Strip = GradientEditorStrip;
