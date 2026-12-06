'use client';
import { Check } from '../../icons/index.ts';
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { DotOrb, type DotOrbSize, type DotOrbTone } from '../../icons/dot-orb.tsx';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Gap, Size, Variant } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFlip } from '../../hooks/use-flip.ts';
import {
  timelineBodyVariants,
  timelineCheckVariants,
  timelineDetailVariants,
  timelineDotVariants,
  timelineIconVariants,
  timelineItemVariants,
  timelineListVariants,
  timelineMarkerBodyVariants,
  timelineMarkerItemVariants,
  timelineMarkerSpineVariants,
  timelineMarkerTimeVariants,
  timelineMarkerVariants,
  timelineNodeVariants,
  timelineQuoteVariants,
  timelineRowDetailVariants,
  timelineRowListVariants,
  timelineRowNodeVariants,
  timelineRowSpineVariants,
  timelineRowTimeVariants,
  timelineRowTitleVariants,
  timelineRowVariants,
  timelineSpineVariants,
  timelineStrongVariants,
  timelineTimeVariants,
  timelineTitleVariants,
  timelineVariants,
} from './timeline.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

/** The timeline sizes: the four steps of the timeline scale (xl is not drawn). */
type TimelineSize = Exclude<Size, 'xl'>;

/** The space between entries in px, by gap token. */
const GAP_PX: Record<Exclude<Gap, 'auto'>, number> = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};
/** The unset itemGap of each layout, by size: node entries and feed entries step with the size; rows keep a 4px gap. */
const NODE_GAP: Record<TimelineSize, number> = { xs: 8, sm: 12, md: 16, lg: 24 };
const MARKER_GAP: Record<TimelineSize, number> = { xs: 12, sm: 16, md: 24, lg: 24 };
const ROW_GAP = 4;
const gapVar = (px: number): CSSProperties => cssVars({ '--timeline-gap': `${px}px` });

interface Ctx {
  itemGap?: Gap | undefined;
  variant?: Variant | undefined;
  size?: TimelineSize | undefined;
  single: boolean;
  value: string;
  stop: string | null | undefined;
  select: (id: string) => void;
  /** False until the list has painted once: entries mounted before that do not rise in. */
  settled: { readonly current: boolean };
}
const TimelineContext = createContext<Ctx>({
  single: false,
  value: '',
  stop: undefined,
  select: () => {},
  settled: { current: true },
});

export interface TimelineProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  /** Accessible name of the list. */
  'aria-label': string;
  /** none = a read-only list (default); single = the entries are a single-choice listbox (selection follows focus). */
  selectionMode?: 'none' | 'single';
  /** Controlled id (TimelineItem itemId) of the chosen entry. */
  value?: string;
  defaultValue?: string;
  /** A different entry is chosen (selectionMode="single"). */
  onValueChange?: (id: string) => void;
  /** Emphasis of the selected mark, the same look in every layout: solid, subtle, soft, outline or ghost. In selectionMode="single" it is the look of the chosen row. */
  variant?: Variant;
  /** Corner radius of the frame. Unset there is no frame: the spine is the structure. */
  radius?: BlockRadius;
  /** Space between entries: a gap token (none 0, xs 4, sm 8, md 12, lg 16, xl 24). auto (default) follows the layout and size. The spine bridges it. */
  itemGap?: Gap;
  /** Size of every entry. */
  size?: TimelineSize;
}

/** A history timeline, newest first: checkpoints, revisions or an activity feed on one spine. Compose with TimelineItem. */
export function Timeline({
  'aria-label': ariaLabel,
  selectionMode = 'none',
  value,
  defaultValue = '',
  onValueChange,
  variant,
  radius,
  itemGap,
  size,
  className,
  children,
  ...props
}: TimelineProps): JSX.Element {
  const single = selectionMode === 'single';
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const listRef = useRef<HTMLOListElement>(null);
  const settled = useRef(false);
  const [stop, setStop] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    settled.current = true;
  }, []);
  const measure = () => {
    if (!single) return;
    const items = [
      ...(listRef.current?.querySelectorAll<HTMLElement>(
        '[role="option"]:not([aria-disabled="true"]):not(:disabled)',
      ) ?? []),
    ];
    const next =
      (items.find((el) => el.dataset.itemId === current) ?? items[0])?.dataset.itemId ?? null;
    if (next !== stop) setStop(next);
  };
  useLayoutEffect(() => {
    measure();
  });
  // Entries that appear or disappear slide their neighbours. Entries without an itemId are not tracked.
  useFlip(listRef, '[data-slot="timeline-item"][data-item-id]:not([data-item-id=""])', 'itemId');
  // Selection follows focus: arrows and Home/End choose the entry they move to.
  const onKeyDown = (e: KeyboardEvent<HTMLOListElement>) => {
    const items = [...(listRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
    if (!items.length) return;
    const i = items.findIndex((el) => el === document.activeElement);
    const next =
      e.key === 'ArrowDown'
        ? items[(i + 1) % items.length]
        : e.key === 'ArrowUp'
          ? items[(i - 1 + items.length) % items.length]
          : e.key === 'Home'
            ? items[0]
            : e.key === 'End'
              ? items[items.length - 1]
              : undefined;
    if (!next) return;
    e.preventDefault();
    next.focus();
    if (next.dataset.itemId !== undefined) setCurrent(next.dataset.itemId);
  };
  const ctxValue = useMemo(
    () => ({ itemGap, variant, size, single, value: current, stop, select: setCurrent, settled }),
    [itemGap, variant, size, single, current, stop, setCurrent, settled],
  );
  return (
    <TimelineContext.Provider value={ctxValue}>
      <div
        data-slot="timeline"
        data-selection-mode={selectionMode}
        className={cn(timelineVariants({ radius }), className)}
        {...props}
      >
        <ol
          ref={listRef}
          role={single ? 'listbox' : undefined}
          aria-label={ariaLabel}
          data-slot="timeline-list"
          style={
            single
              ? gapVar(
                  itemGap === null || itemGap === undefined || itemGap === 'auto'
                    ? ROW_GAP
                    : GAP_PX[itemGap],
                )
              : undefined
          }
          className={cn(timelineListVariants(), single && timelineRowListVariants())}
          onKeyDown={single ? onKeyDown : undefined}
        >
          {children}
        </ol>
      </div>
    </TimelineContext.Provider>
  );
}

export interface TimelineItemProps extends Omit<ComponentProps<'li'>, 'title'> {
  /** Identity of the entry: the value in selectionMode="single"; rendered as data-item-id. */
  itemId?: string;
  /** An Avatar (person or agent) in the marker column; the entry then reads as a feed sentence. */
  marker?: ReactNode;
  /** Glyph for an icon disc in the marker column (system events); use instead of marker. */
  icon?: ReactNode;
  /** Title, for example "Caustic: spacing and radius". */
  title?: ReactNode;
  /** One-line summary. */
  detail?: ReactNode;
  /** Quoted comment under the sentence. */
  quote?: ReactNode;
  /** Time label. */
  time?: ReactNode;
  /** ISO value for the time element. */
  dateTime?: string;
  /** The entry is in progress now: its status dot moves (DotOrb working, live). Static otherwise. */
  running?: boolean;
  /** The entry being previewed (aria-current; in selectionMode="single" normally derived from value). */
  selected?: boolean;
  /** The sentence of a feed entry; wrap the actor and the object in TimelineStrong. */
  children?: ReactNode;
}

/** The DotOrb tone of a mark: ink, or the text colour (current) on a filled mark. */
function orbToneOf(onFill: boolean): DotOrbTone {
  return onFill ? 'current' : 'ink';
}

export function TimelineItem(props: TimelineItemProps): JSX.Element {
  const ctx = useContext(TimelineContext);
  if (ctx.single) return <RowItem {...props} />;
  if (
    (props.marker !== null && props.marker !== undefined) ||
    (props.icon !== null && props.icon !== undefined)
  )
    return <MarkerItem {...props} />;
  return <NodeItem {...props} />;
}

/** Node layout: node dot, title and detail, trailing time. */
function NodeItem({
  itemId,
  marker: _marker,
  icon: _icon,
  title,
  detail,
  quote,
  time,
  dateTime,
  running = false,
  selected: selectedProp,
  children,
  className,
  style,
  ...props
}: TimelineItemProps) {
  const ctx = useContext(TimelineContext);
  const variant = ctx.variant ?? 'outline';
  const size = ctx.size ?? 'md';
  const selected =
    selectedProp ?? (itemId !== null && itemId !== undefined && ctx.value === itemId);
  const onFill = selected && variant === 'solid';
  // The selected dot is 14 on the medium node and the large node; the rest stay 12 (DotOrb sizes 12, 14, 20).
  const dotSize: DotOrbSize = size === 'lg' || (selected && size === 'md') ? 14 : 12;
  const [rise] = useState(() => ctx.settled.current);
  return (
    <li
      data-slot="timeline-item"
      data-layout="node"
      data-item-id={itemId}
      aria-current={selected ? 'true' : undefined}
      className={cn(timelineItemVariants({ size, rise }), className)}
      {...props}
      style={{
        ...cssVars({
          '--timeline-gap': `${
            ctx.itemGap === null || ctx.itemGap === undefined || ctx.itemGap === 'auto'
              ? NODE_GAP[size]
              : GAP_PX[ctx.itemGap]
          }px`,
        }),
        ...style,
      }}
    >
      <span
        data-slot="timeline-spine"
        aria-hidden="true"
        className={cn(timelineSpineVariants({ size }))}
      />
      <span
        data-slot="timeline-node"
        aria-hidden="true"
        className={cn(timelineNodeVariants({ selected, variant, size }))}
      >
        <span data-slot="timeline-dot" className={cn(timelineDotVariants({ onFill }))}>
          <DotOrb
            state={running ? 'working' : 'listening'}
            tone={orbToneOf(onFill)}
            kind="progress"
            size={dotSize}
            live={running}
          />
        </span>
      </span>
      <div data-slot="timeline-body" className={cn(timelineBodyVariants())}>
        {title !== null && title !== undefined && (
          <b data-slot="timeline-title" className={cn(timelineTitleVariants({ size }))}>
            {title}
          </b>
        )}
        {detail !== null && detail !== undefined && (
          <span data-slot="timeline-detail" className={cn(timelineDetailVariants({ size }))}>
            {detail}
          </span>
        )}
        {children !== null && children !== undefined && (
          <div className="text-pretty">{children}</div>
        )}
        {quote !== null && quote !== undefined && (
          <div data-slot="timeline-quote" className={cn(timelineQuoteVariants())}>
            {quote}
          </div>
        )}
      </div>
      {time !== null && time !== undefined && (
        <time
          data-slot="timeline-time"
          dateTime={dateTime}
          className={cn(timelineTimeVariants({ size }))}
        >
          {time}
        </time>
      )}
    </li>
  );
}

/** Row layout (was RevisionHistory): an option of the single-choice listbox; the chosen entry inverts and shows the check. */
function RowItem({
  itemId = '',
  marker: _marker,
  icon: _icon,
  title,
  detail,
  quote,
  time,
  dateTime,
  running = false,
  selected: selectedProp,
  children,
  className,
  onClick,
  onKeyDown,
  ...props
}: TimelineItemProps) {
  const ctx = useContext(TimelineContext);
  const variant = ctx.variant ?? 'solid';
  const size = ctx.size ?? 'md';
  const chosen = selectedProp ?? ctx.value === itemId;
  const itemDisabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const tabStop =
    ctx.stop !== undefined
      ? ctx.stop === itemId && !itemDisabled
      : chosen || (!ctx.value && !itemDisabled);
  // The chosen row's orb is drawn in the row's text colour, so it follows the title in every variant (solid inverts both).
  const [rise] = useState(() => ctx.settled.current);
  return (
    <li
      role="option"
      tabIndex={tabStop ? 0 : -1}
      aria-selected={chosen}
      data-slot="timeline-item"
      data-layout="row"
      data-item-id={itemId}
      className={cn(timelineRowVariants({ variant, size, rise }), className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) ctx.select(itemId);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          ctx.select(itemId);
        }
      }}
      {...props}
    >
      <span
        data-slot="timeline-spine"
        aria-hidden="true"
        className={cn(timelineRowSpineVariants())}
      />
      <span data-slot="timeline-node" aria-hidden="true" className={cn(timelineRowNodeVariants())}>
        <span data-slot="timeline-dot" className={cn(timelineDotVariants())}>
          <DotOrb
            state={running ? 'working' : 'listening'}
            tone={chosen ? 'current' : 'ink'}
            kind="progress"
            size={12}
            live={running}
          />
        </span>
      </span>
      <div data-slot="timeline-body" className="grid min-w-0 gap-4">
        {title !== null && title !== undefined && (
          <b data-slot="timeline-title" className={cn(timelineRowTitleVariants({ size }))}>
            {title}
          </b>
        )}
        {detail !== null && detail !== undefined && (
          <span data-slot="timeline-detail" className={cn(timelineRowDetailVariants({ size }))}>
            {detail}
          </span>
        )}
        {children !== null && children !== undefined && (
          <div className="text-pretty">{children}</div>
        )}
        {quote !== null && quote !== undefined && (
          <div data-slot="timeline-quote" className={cn(timelineQuoteVariants())}>
            {quote}
          </div>
        )}
      </div>
      {time !== null && time !== undefined ? (
        <time
          data-slot="timeline-time"
          dateTime={dateTime}
          className={cn(timelineRowTimeVariants({ size }))}
        >
          {time}
        </time>
      ) : (
        <span />
      )}
      <span data-slot="timeline-check" aria-hidden="true" className={cn(timelineCheckVariants())}>
        {chosen && <Check />}
      </span>
    </li>
  );
}

/** Marker layout (was ListActivity): an Avatar or an icon disc, the sentence, an optional quote and the time under it. */
function MarkerItem({
  itemId,
  marker,
  icon,
  title,
  detail,
  quote,
  time,
  dateTime,
  running: _running,
  selected: selectedProp,
  children,
  className,
  style,
  ...props
}: TimelineItemProps) {
  const ctx = useContext(TimelineContext);
  const variant = ctx.variant ?? 'soft';
  const size = ctx.size ?? 'md';
  const selected =
    selectedProp ?? (itemId !== null && itemId !== undefined && ctx.value === itemId);
  const [rise] = useState(() => ctx.settled.current);
  return (
    <li
      data-slot="timeline-item"
      data-layout="marker"
      data-item-id={itemId}
      aria-current={selected ? 'true' : undefined}
      className={cn(timelineMarkerItemVariants({ size, rise }), className)}
      {...props}
      style={{
        ...cssVars({
          '--timeline-gap': `${
            ctx.itemGap === null || ctx.itemGap === undefined || ctx.itemGap === 'auto'
              ? MARKER_GAP[size]
              : GAP_PX[ctx.itemGap]
          }px`,
        }),
        ...style,
      }}
    >
      <span
        data-slot="timeline-spine"
        aria-hidden="true"
        className={cn(timelineMarkerSpineVariants({ size }))}
      />
      <span data-slot="timeline-marker" className={cn(timelineMarkerVariants({ size }))}>
        {marker !== null && marker !== undefined ? (
          marker
        ) : (
          <span
            data-slot="timeline-icon"
            aria-hidden="true"
            className={cn(timelineIconVariants({ variant, size }))}
          >
            {icon}
          </span>
        )}
      </span>
      <div
        data-slot="timeline-body"
        className={cn(
          timelineMarkerBodyVariants({ size, hasQuote: quote !== null && quote !== undefined }),
        )}
      >
        {title !== null && title !== undefined && (
          <b data-slot="timeline-title" className={cn(timelineTitleVariants({ size }))}>
            {title}
          </b>
        )}
        {detail !== null && detail !== undefined && (
          <span data-slot="timeline-detail" className={cn(timelineDetailVariants({ size }))}>
            {detail}
          </span>
        )}
        {children !== null && children !== undefined && (
          <div className="text-pretty">{children}</div>
        )}
        {quote !== null && quote !== undefined && (
          <div data-slot="timeline-quote" className={cn(timelineQuoteVariants())}>
            {quote}
          </div>
        )}
        {time !== null && time !== undefined && (
          <time
            data-slot="timeline-time"
            dateTime={dateTime}
            className={cn(timelineMarkerTimeVariants())}
          >
            {time}
          </time>
        )}
      </div>
    </li>
  );
}

/** The actor or the object inside a feed sentence. */
export function TimelineStrong({ className, ...props }: ComponentProps<'strong'>): JSX.Element {
  return (
    <strong
      data-slot="timeline-strong"
      className={cn(timelineStrongVariants(), className)}
      {...props}
    />
  );
}
