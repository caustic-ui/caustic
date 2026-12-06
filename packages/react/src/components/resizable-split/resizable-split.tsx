'use client';

import {
  Children,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type Dispatch,
  type SetStateAction,
  type JSX,
} from 'react';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { cn } from '../../lib/cn.ts';
import { cssVars } from '../../lib/css-vars.ts';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { ResizeHandle } from '../resize-handle/index.ts';
import {
  resizableSplitHandleVariants,
  resizableSplitPanelVariants,
  resizableSplitVariants,
  type ResizableSplitDirection,
  type ResizableSplitGap,
  type ResizableSplitStackBelow,
} from './resizable-split.variants.ts';

interface ResizableSplitContextValue {
  primaryId: string;
  collapsed: boolean;
  setCustomPrimaryId: Dispatch<SetStateAction<string | undefined>>;
}

const ResizableSplitContext = createContext<ResizableSplitContextValue>({
  primaryId: '',
  collapsed: false,
  setCustomPrimaryId: () => {},
});

const FALLBACK_TRACK_PX = 1000;
const HANDLE_SIZE_PX = 8;

function roundRatio(value: number): number {
  return Math.round(value * 10000) / 10000;
}

export interface ResizableSplitProps extends ComponentProps<'div'> {
  /** Split axis: horizontal (default, side-by-side panels) or vertical (top and bottom panels). */
  direction?: ResizableSplitDirection;
  /** Controlled primary panel ratio between 0 and 1. */
  ratio?: number;
  /** Initial uncontrolled primary panel ratio (0 to 1). Default 0.4. Also used as the double-click reset target. */
  defaultRatio?: number;
  /** Fires whenever pointer drag, keyboard arrows or double-click reset changes the split ratio. */
  onRatioChange?: (ratio: number) => void;
  /** Minimum primary panel ratio (0 to 1). Default 0.2. */
  minRatio?: number;
  /** Maximum primary panel ratio (0 to 1). Default 0.8. */
  maxRatio?: number;
  /** Allow collapsing the primary panel to 0 when dragged or stepped below minRatio. Default false. */
  collapsible?: boolean;
  /** Optional localStorage key used to persist and restore the uncontrolled split ratio on the client. */
  storageKey?: string;
  /** Viewport breakpoint below which horizontal panels stack into one column: sm (640px), md (900px, default), or none. */
  stackBelow?: ResizableSplitStackBelow;
  /** Gap around the resize handle between panels: none (default), sm (8px), or md (12px). */
  gap?: ResizableSplitGap;
  /** Accessible name for the splitter handle. Default "Resize panels". */
  handleLabel?: string;
}

/**
 * Interactive two-panel split layout with pointer drag, keyboard arrow resizing, double-click reset
 * and optional localStorage persistence. Compose with ResizableSplitPrimary and ResizableSplitSecondary.
 */
export function ResizableSplit({
  direction,
  ratio,
  defaultRatio = 0.4,
  onRatioChange,
  minRatio = 0.2,
  maxRatio = 0.8,
  collapsible = false,
  storageKey,
  stackBelow,
  gap,
  handleLabel = 'Resize panels',
  className,
  style,
  ref,
  children,
  ...props
}: ResizableSplitProps): JSX.Element {
  const dir = direction ?? 'horizontal';
  const sb = stackBelow ?? 'md';
  const g = gap ?? 'none';

  const safeMin = Math.min(Math.max(0.05, minRatio), 0.95);
  const safeMax = Math.max(safeMin, Math.min(0.95, maxRatio));

  const clampRatio = useCallback(
    (value: number): number => {
      if (collapsible && value <= 0) return 0;
      return roundRatio(Math.min(safeMax, Math.max(safeMin, value)));
    },
    [collapsible, safeMin, safeMax],
  );

  const clampedDefault = clampRatio(defaultRatio);

  const [rawRatio, setRatio] = useControllableState<number>({
    value: ratio,
    defaultValue: clampedDefault,
    onChange: onRatioChange,
  });

  const currentRatio = clampRatio(rawRatio);
  const isCollapsed = collapsible && currentRatio === 0;

  const generatedPrimaryId = useId();
  const [customPrimaryId, setCustomPrimaryId] = useState<string | undefined>(undefined);
  const primaryId = customPrimaryId ?? generatedPrimaryId;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [containerPx, setContainerPx] = useState(0);

  const attachRef = useMergedRefs(rootRef, ref);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;

    const measure = () => {
      const next = dir === 'horizontal' ? el.clientWidth : el.clientHeight;
      setContainerPx((prev) => (prev === next ? prev : next));
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [dir]);

  useEffect(() => {
    if (!storageKey || ratio !== undefined) return;
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (stored === null) return;
      const parsed = Number(stored);
      if (Number.isFinite(parsed)) {
        setRatio(clampRatio(parsed));
      }
    } catch {
      // Storage may be unavailable in private browsing or restricted contexts.
    }
  }, [storageKey, ratio, clampRatio, setRatio]);

  const effectiveSize =
    containerPx > HANDLE_SIZE_PX ? containerPx - HANDLE_SIZE_PX : FALLBACK_TRACK_PX;
  const handleMin = collapsible ? 0 : Math.round(safeMin * effectiveSize);
  const handleMax = Math.round(safeMax * effectiveSize);
  const handleValue = Math.round(currentRatio * effectiveSize);
  const handleReset = Math.round(clampedDefault * effectiveSize);
  const handleStep = Math.max(1, Math.round(effectiveSize * 0.02));
  const handleLargeStep = Math.max(2, Math.round(effectiveSize * 0.1));

  const persistRatio = useCallback(
    (next: number) => {
      setRatio(next);
      if (!storageKey) return;
      try {
        window.localStorage.setItem(storageKey, String(next));
      } catch {
        // Storage writes may fail when quota is exceeded or storage is disabled.
      }
    },
    [setRatio, storageKey],
  );

  const handleResizeChange = useCallback(
    (nextPx: number) => {
      const raw = nextPx / effectiveSize;
      const minPx = Math.round(safeMin * effectiveSize);
      let next: number;

      if (collapsible) {
        if (draggingRef.current) {
          if (raw < safeMin) {
            next = raw < safeMin / 2 ? 0 : safeMin;
          } else {
            next = Math.min(safeMax, raw);
          }
        } else if (nextPx === handleReset) {
          next = clampedDefault;
        } else if (currentRatio === 0 && nextPx > 0) {
          next = safeMin;
        } else if (currentRatio > 0 && nextPx < minPx) {
          next = 0;
        } else {
          next = Math.min(safeMax, Math.max(safeMin, raw));
        }
      } else {
        next = Math.min(safeMax, Math.max(safeMin, raw));
      }

      persistRatio(roundRatio(next));
    },
    [
      effectiveSize,
      safeMin,
      safeMax,
      collapsible,
      handleReset,
      clampedDefault,
      currentRatio,
      persistRatio,
    ],
  );

  const formatValueText = useCallback(
    (px: number) => {
      if (collapsible && px <= 0) return 'Collapsed';
      return `${Math.round((px / effectiveSize) * 100)}%`;
    },
    [collapsible, effectiveSize],
  );

  const ctx = useMemo<ResizableSplitContextValue>(
    () => ({ primaryId, collapsed: isCollapsed, setCustomPrimaryId }),
    [primaryId, isCollapsed],
  );

  const splitPct = Math.round(currentRatio * 10000) / 100;
  const items = Children.toArray(children);

  const handle = (
    <ResizeHandle
      orientation={dir === 'horizontal' ? 'vertical' : 'horizontal'}
      value={handleValue}
      min={handleMin}
      max={handleMax}
      step={handleStep}
      largeStep={handleLargeStep}
      resetValue={handleReset}
      label={handleLabel}
      controls={primaryId}
      formatValueText={formatValueText}
      className={resizableSplitHandleVariants({ direction: dir, stackBelow: sb })}
      onResizeStart={() => {
        draggingRef.current = true;
      }}
      onResizeEnd={() => {
        draggingRef.current = false;
      }}
      onValueChange={handleResizeChange}
    />
  );

  return (
    <ResizableSplitContext.Provider value={ctx}>
      <div
        ref={attachRef}
        data-slot="resizable-split"
        data-direction={dir}
        data-stack-below={sb}
        data-gap={g}
        data-collapsed={isCollapsed ? '' : undefined}
        className={cn(
          resizableSplitVariants({ direction: dir, stackBelow: sb, gap: g }),
          className,
        )}
        style={{
          ...style,
          ...cssVars({ '--split-size': `${splitPct}%` }),
        }}
        {...props}
      >
        {items.length >= 2 ? (
          <>
            {items[0]}
            {handle}
            {items.slice(1)}
          </>
        ) : (
          children
        )}
      </div>
    </ResizableSplitContext.Provider>
  );
}

export type ResizableSplitPrimaryProps = ComponentProps<'div'>;

/** Primary (start or top) panel of a ResizableSplit. Receives the controlled split ratio and becomes inert when collapsed. */
export function ResizableSplitPrimary({
  id,
  className,
  ...props
}: ResizableSplitPrimaryProps): JSX.Element {
  const { primaryId, collapsed, setCustomPrimaryId } = useContext(ResizableSplitContext);
  useLayoutEffect(() => {
    setCustomPrimaryId(id);
    return () => {
      setCustomPrimaryId((prev) => (prev === id ? undefined : prev));
    };
  }, [id, setCustomPrimaryId]);
  return (
    <div
      id={id ?? primaryId}
      data-slot="resizable-split-primary"
      data-collapsed={collapsed ? '' : undefined}
      inert={collapsed || undefined}
      className={cn(resizableSplitPanelVariants({ collapsed }), className)}
      {...props}
    />
  );
}

export type ResizableSplitSecondaryProps = ComponentProps<'div'>;

/** Secondary (end or bottom) panel of a ResizableSplit. Expands to fill the remaining track. */
export function ResizableSplitSecondary({
  className,
  ...props
}: ResizableSplitSecondaryProps): JSX.Element {
  return (
    <div
      data-slot="resizable-split-secondary"
      className={cn(resizableSplitPanelVariants({ collapsed: false }), className)}
      {...props}
    />
  );
}
