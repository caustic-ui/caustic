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
  type ResizableSplitSizedPane,
  type ResizableSplitStackBelow,
} from './resizable-split.variants.ts';

interface ResizableSplitContextValue {
  primaryId: string;
  secondaryId: string;
  primaryCollapsed: boolean;
  secondaryCollapsed: boolean;
  setCustomPrimaryId: Dispatch<SetStateAction<string | undefined>>;
  setCustomSecondaryId: Dispatch<SetStateAction<string | undefined>>;
}

const ResizableSplitContext = createContext<ResizableSplitContextValue>({
  primaryId: '',
  secondaryId: '',
  primaryCollapsed: false,
  secondaryCollapsed: false,
  setCustomPrimaryId: () => {},
  setCustomSecondaryId: () => {},
});

const FALLBACK_TRACK_PX = 1000;
const HANDLE_SIZE_PX = 8;
const GAP_PX: Record<ResizableSplitGap, number> = { none: 0, sm: 8, md: 12 };

function roundRatio(value: number): number {
  return Math.round(value * 10000) / 10000;
}

export interface ResizableSplitProps extends ComponentProps<'div'> {
  /** Split axis: horizontal (default, side-by-side panels) or vertical (top and bottom panels). */
  direction?: ResizableSplitDirection;
  /** Which panel owns the sized track and collapse target: primary (default) or secondary. */
  sizedPane?: ResizableSplitSizedPane;
  /** Controlled sized-panel ratio between 0 and 1 (used when sizePx/defaultSizePx are omitted). */
  ratio?: number;
  /** Initial uncontrolled sized-panel ratio (0 to 1). Default 0.4. Also used as the double-click reset target. */
  defaultRatio?: number;
  /** Fires whenever pointer drag, keyboard arrows or double-click reset changes the split ratio. */
  onRatioChange?: (ratio: number) => void;
  /** Minimum sized-panel ratio (0 to 1). Default 0.2. */
  minRatio?: number;
  /** Maximum sized-panel ratio (0 to 1). Default 0.8. */
  maxRatio?: number;
  /** Controlled sized-panel size in pixels (enables pixel sizing mode). */
  sizePx?: number;
  /** Initial uncontrolled sized-panel size in pixels (enables pixel sizing mode and sets the double-click reset target). */
  defaultSizePx?: number;
  /** Fires with the clamped pixel size of the sized panel whenever resized or reset. */
  onSizePxChange?: (px: number) => void;
  /** Minimum primary panel size in pixels. Applied in both ratio and pixel modes. */
  minPrimaryPx?: number;
  /** Maximum primary panel size in pixels. Applied in both ratio and pixel modes. */
  maxPrimaryPx?: number;
  /** Minimum secondary panel size in pixels. Applied in both ratio and pixel modes. */
  minSecondaryPx?: number;
  /** Maximum secondary panel size in pixels. Applied in both ratio and pixel modes. */
  maxSecondaryPx?: number;
  /** Allow collapsing the sized panel to 0 when dragged or stepped below its minimum. Default false. */
  collapsible?: boolean;
  /** Controlled collapsed state of the sized panel (keeps the other panel mounted without remounting). */
  collapsed?: boolean;
  /** Initial uncontrolled collapsed state of the sized panel. Default false. */
  defaultCollapsed?: boolean;
  /** Fires when the sized panel collapses or expands. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Optional localStorage key used to persist and restore the uncontrolled split size on the client. */
  storageKey?: string;
  /** Viewport breakpoint below which horizontal panels stack into one column: sm (640px), md (900px, default), or none. */
  stackBelow?: ResizableSplitStackBelow;
  /** Gap around the resize handle between panels: none (default), sm (8px), or md (12px). */
  gap?: ResizableSplitGap;
  /** Accessible name for the splitter handle. Default "Resize panels". */
  handleLabel?: string;
  /** Value text of the splitter handle while the sized panel is collapsed. Default "Collapsed". */
  collapsedLabel?: string;
}

/**
 * Interactive two-panel split layout with pointer drag, keyboard arrow resizing, double-click reset,
 * pixel or ratio bounds, primary or secondary collapse without remounting, and optional localStorage persistence.
 * Compose with ResizableSplitPrimary and ResizableSplitSecondary.
 */
export function ResizableSplit({
  direction,
  sizedPane = 'primary',
  ratio,
  defaultRatio = 0.4,
  onRatioChange,
  minRatio = 0.2,
  maxRatio = 0.8,
  sizePx,
  defaultSizePx,
  onSizePxChange,
  minPrimaryPx,
  maxPrimaryPx,
  minSecondaryPx,
  maxSecondaryPx,
  collapsible = false,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  storageKey,
  stackBelow,
  gap,
  handleLabel = 'Resize panels',
  collapsedLabel = 'Collapsed',
  className,
  style,
  ref,
  children,
  ...props
}: ResizableSplitProps): JSX.Element {
  const dir = direction ?? 'horizontal';
  const sb = stackBelow ?? 'md';
  const g = gap ?? 'none';
  const isPxMode = sizePx !== undefined || defaultSizePx !== undefined;
  const chromePx = HANDLE_SIZE_PX + GAP_PX[g] * 2;

  const [collapsedState, setCollapsedState] = useControllableState<boolean>({
    value: collapsed,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });

  const generatedPrimaryId = useId();
  const generatedSecondaryId = useId();
  const [customPrimaryId, setCustomPrimaryId] = useState<string | undefined>(undefined);
  const [customSecondaryId, setCustomSecondaryId] = useState<string | undefined>(undefined);
  const primaryId = customPrimaryId ?? generatedPrimaryId;
  const secondaryId = customSecondaryId ?? generatedSecondaryId;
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

  const hasMeasured = containerPx > chromePx;
  const effectiveSize = hasMeasured ? containerPx - chromePx : FALLBACK_TRACK_PX;

  // Compute effective pixel bounds for the sized pane, respecting both its own min/max and the opposite pane's min/max.
  const sizedOwnMinPx = sizedPane === 'primary' ? minPrimaryPx : minSecondaryPx;
  const sizedOwnMaxPx = sizedPane === 'primary' ? maxPrimaryPx : maxSecondaryPx;
  const otherMinPx = sizedPane === 'primary' ? minSecondaryPx : minPrimaryPx;
  const otherMaxPx = sizedPane === 'primary' ? maxSecondaryPx : maxPrimaryPx;

  const baseMinRatio = Math.min(Math.max(0.05, minRatio), 0.95);
  const baseMaxRatio = Math.max(baseMinRatio, Math.min(0.95, maxRatio));

  let minBoundPx = isPxMode ? (sizedOwnMinPx ?? 120) : Math.round(baseMinRatio * effectiveSize);
  let maxBoundPx = isPxMode
    ? (sizedOwnMaxPx ?? Math.max(minBoundPx, effectiveSize - (otherMinPx ?? 120)))
    : Math.round(baseMaxRatio * effectiveSize);

  if (sizedOwnMinPx !== undefined) minBoundPx = Math.max(minBoundPx, sizedOwnMinPx);
  if (hasMeasured && otherMaxPx !== undefined) {
    minBoundPx = Math.max(minBoundPx, effectiveSize - otherMaxPx);
  }
  if (sizedOwnMaxPx !== undefined) maxBoundPx = Math.min(maxBoundPx, sizedOwnMaxPx);
  if (hasMeasured && otherMinPx !== undefined) {
    maxBoundPx = Math.min(maxBoundPx, effectiveSize - otherMinPx);
  }
  minBoundPx = Math.max(0, Math.min(minBoundPx, effectiveSize));
  maxBoundPx = Math.max(minBoundPx, Math.min(maxBoundPx, effectiveSize));

  const safeMinRatio = hasMeasured
    ? roundRatio(Math.max(0, Math.min(1, minBoundPx / effectiveSize)))
    : baseMinRatio;
  const safeMaxRatio = hasMeasured
    ? roundRatio(Math.max(safeMinRatio, Math.min(1, maxBoundPx / effectiveSize)))
    : baseMaxRatio;

  const clampRatio = useCallback(
    (value: number): number => {
      if (collapsible && value <= 0) return 0;
      return roundRatio(Math.min(safeMaxRatio, Math.max(safeMinRatio, value)));
    },
    [collapsible, safeMinRatio, safeMaxRatio],
  );

  const clampPx = useCallback(
    (value: number): number => {
      if (collapsible && value <= 0) return 0;
      return Math.round(Math.min(maxBoundPx, Math.max(minBoundPx, value)));
    },
    [collapsible, minBoundPx, maxBoundPx],
  );

  const clampedDefaultRatio = clampRatio(defaultRatio);
  const clampedDefaultPx = clampPx(
    defaultSizePx ?? Math.round(clampedDefaultRatio * effectiveSize),
  );

  const [rawRatio, setRatio] = useControllableState<number>({
    value: ratio,
    defaultValue: clampedDefaultRatio,
    onChange: onRatioChange,
  });

  const [rawPx, setSizePx] = useControllableState<number>({
    value: sizePx,
    defaultValue: clampedDefaultPx,
    onChange: onSizePxChange,
  });

  useEffect(() => {
    if (!storageKey) return;
    if (isPxMode ? sizePx !== undefined : ratio !== undefined) return;
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (stored === null) return;
      const parsed = Number(stored);
      if (!Number.isFinite(parsed)) return;
      if (isPxMode) {
        setSizePx(clampPx(parsed));
      } else {
        setRatio(clampRatio(parsed));
      }
    } catch {
      // Storage may be unavailable in private browsing or restricted contexts.
    }
  }, [storageKey, isPxMode, sizePx, ratio, clampPx, clampRatio, setSizePx, setRatio]);

  const currentRatio = clampRatio(rawRatio);
  const currentPx = clampPx(rawPx);
  const isCollapsed =
    collapsedState || (collapsible && (isPxMode ? currentPx === 0 : currentRatio === 0));

  const handleMin = collapsible ? 0 : minBoundPx;
  const handleMax = maxBoundPx;
  const handleValue = isCollapsed
    ? 0
    : isPxMode
      ? currentPx
      : Math.round(currentRatio * effectiveSize);
  const handleReset = isPxMode ? clampedDefaultPx : Math.round(clampedDefaultRatio * effectiveSize);
  const handleStep = isPxMode ? 16 : Math.max(1, Math.round(effectiveSize * 0.02));
  const handleLargeStep = isPxMode ? 64 : Math.max(2, Math.round(effectiveSize * 0.1));

  const persistValue = useCallback(
    (nextPxVal: number, nextRatioVal: number) => {
      if (isPxMode) {
        setSizePx(nextPxVal);
        onRatioChange?.(nextRatioVal);
        if (storageKey) {
          try {
            window.localStorage.setItem(storageKey, String(nextPxVal));
          } catch {
            // Storage writes may fail when quota is exceeded or storage is disabled.
          }
        }
      } else {
        setRatio(nextRatioVal);
        onSizePxChange?.(nextPxVal);
        if (storageKey) {
          try {
            window.localStorage.setItem(storageKey, String(nextRatioVal));
          } catch {
            // Storage writes may fail when quota is exceeded or storage is disabled.
          }
        }
      }
    },
    [isPxMode, setSizePx, setRatio, onRatioChange, onSizePxChange, storageKey],
  );

  const handleResizeChange = useCallback(
    (nextPx: number) => {
      let resolvedPx: number;
      if (collapsible) {
        if (draggingRef.current) {
          if (nextPx < minBoundPx) {
            resolvedPx = nextPx < minBoundPx / 2 ? 0 : minBoundPx;
          } else {
            resolvedPx = Math.min(maxBoundPx, nextPx);
          }
        } else if (nextPx === handleReset) {
          resolvedPx = handleReset;
        } else if (isCollapsed && nextPx > 0) {
          resolvedPx = minBoundPx;
        } else if (!isCollapsed && nextPx < minBoundPx) {
          resolvedPx = 0;
        } else {
          resolvedPx = Math.min(maxBoundPx, Math.max(minBoundPx, nextPx));
        }
      } else {
        resolvedPx = Math.min(maxBoundPx, Math.max(minBoundPx, nextPx));
      }

      const nextCollapsed = collapsible && resolvedPx === 0;
      if (nextCollapsed !== collapsedState) {
        setCollapsedState(nextCollapsed);
      }
      const nextRatio = nextCollapsed
        ? 0
        : roundRatio(Math.min(safeMaxRatio, Math.max(safeMinRatio, resolvedPx / effectiveSize)));
      persistValue(Math.round(resolvedPx), nextRatio);
    },
    [
      collapsible,
      minBoundPx,
      maxBoundPx,
      handleReset,
      isCollapsed,
      collapsedState,
      setCollapsedState,
      safeMaxRatio,
      safeMinRatio,
      effectiveSize,
      persistValue,
    ],
  );

  const formatValueText = useCallback(
    (px: number) => {
      if ((collapsible || collapsed !== undefined) && px <= 0) return collapsedLabel;
      if (isPxMode) return `${Math.round(px)}px`;
      return `${Math.round((px / effectiveSize) * 100)}%`;
    },
    [collapsible, collapsed, collapsedLabel, isPxMode, effectiveSize],
  );

  const primaryCollapsed = sizedPane === 'primary' && isCollapsed;
  const secondaryCollapsed = sizedPane === 'secondary' && isCollapsed;

  const ctx = useMemo<ResizableSplitContextValue>(
    () => ({
      primaryId,
      secondaryId,
      primaryCollapsed,
      secondaryCollapsed,
      setCustomPrimaryId,
      setCustomSecondaryId,
    }),
    [primaryId, secondaryId, primaryCollapsed, secondaryCollapsed],
  );

  const items = Children.toArray(children);
  const hasSecondary = items.length >= 2;
  const singlePane = !hasSecondary;

  const splitSizeCss = isCollapsed
    ? '0px'
    : isPxMode
      ? `${currentPx}px`
      : `calc((100% - ${chromePx}px) * ${currentRatio})`;

  const handle = (
    <ResizeHandle
      orientation={dir === 'horizontal' ? 'vertical' : 'horizontal'}
      reverse={sizedPane === 'secondary'}
      value={handleValue}
      min={handleMin}
      max={handleMax}
      step={handleStep}
      largeStep={handleLargeStep}
      resetValue={handleReset}
      label={handleLabel}
      controls={sizedPane === 'primary' ? primaryId : secondaryId}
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
        data-sized-pane={sizedPane}
        data-stack-below={sb}
        data-gap={g}
        data-single-pane={singlePane ? '' : undefined}
        data-collapsed={isCollapsed ? '' : undefined}
        className={cn(
          resizableSplitVariants({
            direction: dir,
            stackBelow: sb,
            gap: g,
            sizedPane,
            singlePane,
          }),
          className,
        )}
        style={{
          ...style,
          ...cssVars({ '--split-size': splitSizeCss }),
        }}
        {...props}
      >
        {items[0] ?? null}
        {hasSecondary ? handle : null}
        {hasSecondary ? items.slice(1) : null}
      </div>
    </ResizableSplitContext.Provider>
  );
}

export type ResizableSplitPrimaryProps = ComponentProps<'div'>;

/** Primary (start or top) panel of a ResizableSplit. Receives the controlled split size when sizedPane is primary and becomes inert when collapsed. */
export function ResizableSplitPrimary({
  id,
  className,
  ...props
}: ResizableSplitPrimaryProps): JSX.Element {
  const { primaryId, primaryCollapsed, setCustomPrimaryId } = useContext(ResizableSplitContext);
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
      data-collapsed={primaryCollapsed ? '' : undefined}
      inert={primaryCollapsed || undefined}
      className={cn(resizableSplitPanelVariants({ collapsed: primaryCollapsed }), className)}
      {...props}
    />
  );
}

export type ResizableSplitSecondaryProps = ComponentProps<'div'>;

/** Secondary (end or bottom) panel of a ResizableSplit. Expands to fill the remaining track, or owns the sized track and collapse state when sizedPane is secondary. */
export function ResizableSplitSecondary({
  id,
  className,
  ...props
}: ResizableSplitSecondaryProps): JSX.Element {
  const { secondaryId, secondaryCollapsed, setCustomSecondaryId } =
    useContext(ResizableSplitContext);
  useLayoutEffect(() => {
    setCustomSecondaryId(id);
    return () => {
      setCustomSecondaryId((prev) => (prev === id ? undefined : prev));
    };
  }, [id, setCustomSecondaryId]);
  return (
    <div
      id={id ?? secondaryId}
      data-slot="resizable-split-secondary"
      data-collapsed={secondaryCollapsed ? '' : undefined}
      inert={secondaryCollapsed || undefined}
      className={cn(resizableSplitPanelVariants({ collapsed: secondaryCollapsed }), className)}
      {...props}
    />
  );
}
