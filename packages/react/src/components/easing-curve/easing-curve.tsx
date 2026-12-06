'use client';
import {
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import type { Size } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFieldContract } from '../../hooks/use-field-contract.ts';
import { NumberField, type NumberFieldDraft } from '../number-field/number-field.tsx';
import {
  easingCurveBezierFieldVariants,
  easingCurveBezierInputVariants,
  easingCurveBezierVariants,
  easingCurveDiagonalVariants,
  easingCurveEndpointVariants,
  easingCurveFieldVariants,
  easingCurveGraphVariants,
  easingCurveGridLineVariants,
  easingCurveHandleLineVariants,
  easingCurveHandleVariants,
  easingCurvePathVariants,
  easingCurveSvgVariants,
  easingCurveVariants,
} from './easing-curve.variants.ts';

export type Bezier = [number, number, number, number];
export interface EasingValue {
  bezier: Bezier;
  duration: number;
}
export type EasingCurveField = 'bezier' | 'duration';
export type EasingCurveFieldFlags = Partial<Record<EasingCurveField, boolean>>;
export interface EasingCurveDraft extends NumberFieldDraft {
  field: 'duration';
}
type EasingCurveChange = { field: 'bezier'; value: Bezier } | { field: 'duration'; value: number };
export interface EasingCurveLabels {
  graph: string;
  handle1: string;
  handle2: string;
  handleValueText: (x: number, y: number) => string;
  /** Accessible names of the four control point fields: x1, y1, x2, y2. */
  bezierFields: [string, string, string, string];
  duration: string;
  mixed: string;
}

export interface EasingCurveProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  value?: EasingValue | undefined;
  defaultValue?: EasingValue | undefined;
  /** Shorthand for the initial control points. */
  defaultBezier?: Bezier | undefined;
  /** true disables the handles and the field; a record disables the named parts. */
  disabled?: boolean | EasingCurveFieldFlags | undefined;
  /** live (default): each change commits as it happens. release: a handle drag previews and commits on release. */
  commitMode?: 'live' | 'release' | undefined;
  /** Parts whose selection values differ; each shows labels.mixed instead of a value. */
  mixed?: EasingCurveFieldFlags | undefined;
  /** Parts being written or held by another window. */
  readOnly?: EasingCurveFieldFlags | undefined;
  /** Every accessible name and the mixed text; no English default. */
  labels: EasingCurveLabels;
  onValueChange?: ((value: EasingValue) => void) | undefined;
  /** The duration text changed. */
  onDraftChange?: ((draft: EasingCurveDraft) => void) | undefined;
  /** release mode: a drag or scrub is in progress with the value being previewed; null when it ends or is cancelled. */
  onPreviewChange?: ((value: EasingValue | null) => void) | undefined;
  /** Fields the owner marks invalid. */
  invalid?: EasingCurveFieldFlags | undefined;
  /** Id of the owner error text per field. */
  describedBy?: Partial<Record<EasingCurveField, string>> | undefined;
  /** Range and step of the duration field. */
  limits?:
    | {
        duration?:
          | { min?: number | undefined; max?: number | undefined; step?: number | undefined }
          | undefined;
      }
    | undefined;
  onFieldFocus?: ((event: { field: EasingCurveField }) => void) | undefined;
  onFieldBlur?: ((event: { field: EasingCurveField; dirty: boolean }) => void) | undefined;
  /** One field commits; return false to reject the change. */
  onFieldCommit?: ((change: EasingCurveChange) => boolean | void) | undefined;
  /** Stack gap step (xs 8, sm 12, md 14, lg 16); the graph and the field keep their size. */
  size?: Exclude<Size, 'xl'> | undefined;
}

/** The four control point fields in bezier order: k is the index of the coordinate in the bezier. */
const POINT_FIELDS = [
  { k: 0, name: 'x1' },
  { k: 1, name: 'y1' },
  { k: 2, name: 'x2' },
  { k: 3, name: 'y2' },
] as const;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number, n: number) => Math.round(v * 10 ** n) / 10 ** n;
const X = (v: number) => v * 100;
const Y = (v: number) => 100 - v * 100;
const flagged = (flags: boolean | EasingCurveFieldFlags | undefined, field: EasingCurveField) =>
  flags === true || (typeof flags === 'object' && flags[field] === true);
/** The x and y of handle i (0 or 1), the first or the second control point of a bezier. */
const handleOf = (c: Bezier, i: number): { x: number; y: number } => {
  const [x1, y1, x2, y2] = c;
  return i === 0 ? { x: x1, y: y1 } : { x: x2, y: y2 };
};
/** A pointer position on the graph in bezier units: x across the graph (0 to 1), y upward (0 at the bottom edge). */
const toPoint = (e: PointerEvent<SVGSVGElement>): { x: number; y: number } | null => {
  const svg = e.currentTarget;
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const ctm = svg.getScreenCTM();
  if (ctm === null) return null;
  try {
    const q = pt.matrixTransform(ctm.inverse());
    return { x: q.x / 100, y: (100 - q.y) / 100 };
  } catch {
    return null;
  }
};
/** A copy of base with handle i moved to (x, y), each clamped to its range and rounded to three places. */
const nextBezier = (i: number, x: number, y: number, base: Bezier): Bezier => {
  const px = round(clamp(x, 0, 1), 3);
  const py = round(clamp(y, -0.4, 1.4), 3);
  const [x1, y1, x2, y2] = base;
  return i === 0 ? [px, py, x2, y2] : [x1, y1, px, py];
};
/** Attributes of a control whose part is being written elsewhere. */
const busy = { 'aria-busy': true, 'aria-readonly': true, 'data-readonly': true } as const;

/** A cubic-bezier easing edited by dragging two handles on the curve graph, and its duration in one field below. */
export function EasingCurve({
  value,
  defaultValue,
  defaultBezier,
  disabled = false,
  commitMode = 'live',
  mixed,
  readOnly,
  labels,
  onValueChange,
  onDraftChange,
  onPreviewChange,
  invalid,
  describedBy,
  limits,
  onFieldFocus,
  onFieldBlur,
  onFieldCommit,
  size,
  className,
  ...props
}: EasingCurveProps): JSX.Element {
  const contract = useFieldContract<EasingCurveChange, EasingCurveField>({
    invalid,
    describedBy,
    onFieldFocus,
    onFieldBlur,
    onFieldCommit,
  });
  const initial: EasingValue = {
    bezier: defaultBezier ?? defaultValue?.bezier ?? [0.4, 0, 1, 1],
    duration: defaultValue?.duration ?? 320,
  };
  const [current, setCurrent] = useControllableState<EasingValue>({
    value,
    defaultValue: initial,
    onChange: onValueChange,
  });
  const release = commitMode === 'release';
  const [preview, setPreview] = useState<EasingValue | null>(null);
  const previewRef = useRef<EasingValue | null>(null);
  const view = preview ?? current;
  const { bezier: b } = view;
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<number | null>(null);
  const bezierMixed = flagged(mixed, 'bezier');
  const bezierReadOnly = flagged(readOnly, 'bezier');
  const bezierOff = flagged(disabled, 'bezier');
  const bezierInert = bezierOff || bezierReadOnly;
  const durationReadOnly = flagged(readOnly, 'duration');

  const commitBezier = (next: Bezier) => {
    contract.commit('bezier', { field: 'bezier', value: next }, () => {
      setCurrent({ ...current, bezier: next });
    });
  };
  const showPreview = (next: EasingValue | null) => {
    previewRef.current = next;
    setPreview(next);
    onPreviewChange?.(next);
  };
  /** A pointer drag: live commits every move, release previews until the pointer is released. */
  const dragTo = (i: number, x: number, y: number) => {
    if (bezierInert) return;
    const next = nextBezier(i, x, y, previewRef.current?.bezier ?? current.bezier);
    if (release) showPreview({ ...current, bezier: next });
    else commitBezier(next);
  };
  const endDrag = (commit: boolean) => {
    if (drag.current === null) return;
    drag.current = null;
    const pv = previewRef.current;
    if (!release || !pv) return;
    previewRef.current = null;
    setPreview(null);
    if (commit) commitBezier(pv.bezier);
    onPreviewChange?.(null);
  };
  const onKey = (i: number) => (e: KeyboardEvent<SVGCircleElement>) => {
    if (bezierInert) return;
    if (e.key === 'Escape') {
      if (drag.current !== null) {
        e.preventDefault();
        endDrag(false);
      }
      return;
    }
    const step = e.shiftKey ? 0.1 : 0.01;
    const { x, y } = handleOf(b, i);
    const delta: Record<string, [number, number]> = {
      ArrowRight: [step, 0],
      ArrowLeft: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const d = delta[e.key];
    if (d) {
      e.preventDefault();
      commitBezier(nextBezier(i, x + d[0], y + d[1], current.bezier));
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitBezier(nextBezier(i, 0, y, current.bezier));
    } else if (e.key === 'End') {
      e.preventDefault();
      commitBezier(nextBezier(i, 1, y, current.bezier));
    }
  };

  const handle = (i: number) => {
    const { x, y } = handleOf(b, i);
    return (
      <circle
        key={i}
        data-slot="easing-curve-handle"
        role="slider"
        tabIndex={bezierOff ? -1 : 0}
        aria-disabled={bezierOff || undefined}
        aria-label={i === 0 ? labels.handle1 : labels.handle2}
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={x}
        aria-valuetext={labels.handleValueText(round(x, 2), round(y, 2))}
        cx={X(x)}
        cy={Y(y)}
        r={5}
        strokeWidth={2}
        className={easingCurveHandleVariants()}
        onKeyDown={onKey(i)}
        data-field="bezier"
        data-invalid={contract.isInvalid('bezier') || undefined}
        aria-describedby={contract.describedBy('bezier')}
        onFocus={() => {
          if (!bezierInert) contract.focus('bezier');
        }}
        onBlur={() => {
          if (!bezierInert) contract.blur('bezier');
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || bezierInert) return;
          e.preventDefault();
          drag.current = i;
          svgRef.current?.setPointerCapture(e.pointerId);
          e.currentTarget.focus();
        }}
        {...(bezierReadOnly ? busy : {})}
      />
    );
  };

  return (
    <div
      data-slot="easing-curve"
      className={cn(easingCurveVariants({ size }), className)}
      {...props}
    >
      <div
        data-slot="easing-curve-graph"
        data-field="bezier"
        data-invalid={contract.isInvalid('bezier') || undefined}
        className={easingCurveGraphVariants()}
      >
        <svg
          ref={svgRef}
          viewBox="-10 -40 120 180"
          role="group"
          aria-label={labels.graph}
          className={easingCurveSvgVariants()}
          onPointerDown={(e) => {
            // A mixed selection draws no handles; pressing the graph creates one curve for the whole selection.
            if (e.button !== 0 || !bezierMixed || bezierInert) return;
            const q = toPoint(e);
            if (!q) return;
            drag.current = q.x < 0.5 ? 0 : 1;
            e.currentTarget.setPointerCapture(e.pointerId);
            dragTo(drag.current, q.x, q.y);
          }}
          onPointerMove={(e) => {
            if (drag.current === null) return;
            const q = toPoint(e);
            if (!q) return;
            dragTo(drag.current, q.x, q.y);
          }}
          onPointerUp={() => endDrag(true)}
          onPointerCancel={() => endDrag(false)}
        >
          {[0, 25, 50, 75, 100].map((t) => (
            <line
              key={t}
              data-slot="easing-curve-grid-line"
              x1={0}
              x2={100}
              y1={t}
              y2={t}
              strokeWidth={1}
              className={easingCurveGridLineVariants()}
            />
          ))}
          <line
            data-slot="easing-curve-diagonal"
            x1={0}
            y1={100}
            x2={100}
            y2={0}
            strokeWidth={1}
            strokeDasharray="3 4"
            className={easingCurveDiagonalVariants()}
          />
          {!bezierMixed && (
            <line
              data-slot="easing-curve-handle-line"
              x1={0}
              y1={100}
              x2={X(b[0])}
              y2={Y(b[1])}
              strokeWidth={1.25}
              className={easingCurveHandleLineVariants()}
            />
          )}
          {!bezierMixed && (
            <line
              data-slot="easing-curve-handle-line"
              x1={100}
              y1={0}
              x2={X(b[2])}
              y2={Y(b[3])}
              strokeWidth={1.25}
              className={easingCurveHandleLineVariants()}
            />
          )}
          {!bezierMixed && (
            <path
              data-slot="easing-curve-path"
              d={`M0 100 C ${X(b[0])} ${Y(b[1])}, ${X(b[2])} ${Y(b[3])}, 100 0`}
              strokeWidth={2.5}
              className={easingCurvePathVariants()}
            />
          )}
          <circle
            data-slot="easing-curve-endpoint"
            cx={0}
            cy={100}
            r={3}
            className={easingCurveEndpointVariants()}
          />
          <circle
            data-slot="easing-curve-endpoint"
            cx={100}
            cy={0}
            r={3}
            className={easingCurveEndpointVariants()}
          />
          {!bezierMixed && handle(0)}
          {!bezierMixed && handle(1)}
        </svg>
      </div>
      <div
        data-slot="easing-curve-bezier"
        className={easingCurveBezierVariants()}
        {...contract.wrapAttrs('bezier', true)}
        {...(bezierReadOnly ? busy : {})}
      >
        {POINT_FIELDS.map(({ k, name }) => (
          <NumberField
            key={name}
            size="xs"
            label={name}
            aria-label={labels.bezierFields[k]}
            step={0.01}
            {...(k % 2 === 0 ? { min: 0, max: 1 } : { min: -0.4, max: 1.4 })}
            containerClassName={easingCurveBezierFieldVariants()}
            className={easingCurveBezierInputVariants()}
            value={bezierMixed ? null : b[k]}
            placeholder={labels.mixed}
            invalid={contract.isInvalid('bezier')}
            disabled={bezierOff}
            readOnly={bezierReadOnly}
            data-field="bezier"
            formatValue={(n) => String(round(n, 3))}
            onValueChange={(v) => {
              const i = k >> 1;
              const base = bezierMixed ? current.bezier : b;
              const { x, y } = handleOf(base, i);
              commitBezier(nextBezier(i, k % 2 === 0 ? v : x, k % 2 === 0 ? y : v, current.bezier));
            }}
          />
        ))}
      </div>
      <div
        data-slot="easing-curve-duration"
        className={easingCurveFieldVariants()}
        {...contract.wrapAttrs('duration')}
        {...(durationReadOnly
          ? { 'aria-busy': true as const, 'data-readonly': true as const }
          : {})}
      >
        <NumberField
          size="xs"
          aria-label={labels.duration}
          suffix="ms"
          min={0}
          containerClassName="w-full"
          value={flagged(mixed, 'duration') ? null : current.duration}
          disabled={flagged(disabled, 'duration')}
          readOnly={durationReadOnly}
          placeholder={labels.mixed}
          commitMode={commitMode}
          {...limits?.duration}
          {...contract.inputProps('duration', durationReadOnly || flagged(disabled, 'duration'))}
          onValueChange={(v) => {
            contract.commit('duration', { field: 'duration', value: v }, () =>
              setCurrent({ ...current, duration: v }),
            );
          }}
          onDraftChange={(d) => {
            contract.draft('duration', d);
            onDraftChange?.({ ...d, field: 'duration' });
          }}
          onPreviewChange={(n) => showPreview(n === null ? null : { ...current, duration: n })}
        />
      </div>
    </div>
  );
}
