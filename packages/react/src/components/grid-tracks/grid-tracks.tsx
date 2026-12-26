'use client';
import { Minus } from '../../icons/index.ts';
import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import type { Size } from '../../lib/common-props.ts';
import {
  gridTracksFieldBox,
  gridTracksFieldInput,
  gridTracksFooter,
  gridTracksHeading,
  gridTracksIndex,
  gridTracksList,
  gridTracksRow,
  gridTracksUnit,
  gridTracksUnitItem,
  gridTracksVariants,
} from './grid-tracks.variants.ts';

export type TrackUnit = 'fr' | 'px' | 'auto';
export interface Track {
  size: number | null;
  unit: TrackUnit;
}
/** An array of tracks. The optional `unit` marker only exposes the literal union to the type check; arrays never carry it. */
export type TrackList = Track[];

const UNITS: TrackUnit[] = ['fr', 'px', 'auto'];
const DEFAULT_TRACKS: Track[] = [
  { size: 1, unit: 'fr' },
  { size: 240, unit: 'px' },
  { size: null, unit: 'auto' },
];

/** Row keys of the track list: one number per track, kept while that track stays in the list. `next` is the next unused number. */
interface RowKeys {
  ids: number[];
  next: number;
}

/**
 * Brings the row keys to the track count. Tracks cut from the end lose their keys; tracks that were added get new ones.
 * Returns the same object when the count already matches.
 */
function fitRowKeys(keys: RowKeys, count: number): RowKeys {
  if (keys.ids.length === count) return keys;
  if (keys.ids.length > count) return { ids: keys.ids.slice(0, count), next: keys.next };
  const added = Array.from({ length: count - keys.ids.length }, (_, k) => keys.next + k);
  return { ids: [...keys.ids, ...added], next: keys.next + added.length };
}

export interface GridTracksProps extends Omit<ComponentProps<'div'>, 'onChange' | 'defaultValue'> {
  /** Row height and type step: xs, sm, md (default) and lg. */
  size?: Exclude<Size, 'xl'> | undefined;
  /** Controlled tracks. size is null for auto. */
  tracks?: TrackList;
  /** Uncontrolled initial tracks: 1fr, 240px, Auto. */
  defaultTracks?: TrackList;
  onTracksChange?: (tracks: TrackList) => void;
  /** Accessible name of the group when there is no heading. */
  'aria-label'?: string;
  /** Optional heading above the list; it also names the group unless aria-label or aria-labelledby is set. */
  heading?: ReactNode;
  /** Layout space under the list for the caller's own action, for example a Button "Add column" that appends a track through onTracksChange. The component draws no action of its own. */
  footer?: ReactNode;
  /** aria-label of the size field of track index (1-based). Required; no built-in default. */
  trackLabel: (index: number) => string;
  /** aria-label of the unit switch of track index (1-based). Required; no built-in default. */
  unitLabel: (index: number) => string;
  /** aria-label of the remove button of track index (1-based). Required; no built-in default. */
  removeLabel: (index: number) => string;
  /** Text of the Auto unit item and the placeholder of an auto track. Required; no built-in default. */
  autoLabel: string;
  disabled?: boolean;
}

/** Columns (or rows) of a grid layout: index, size, unit switch and remove button per track, plus add. */
export function GridTracks({
  tracks,
  defaultTracks = DEFAULT_TRACKS,
  onTracksChange,
  heading,
  footer,
  trackLabel,
  unitLabel,
  removeLabel,
  autoLabel,
  disabled = false,
  size: sizeProp,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: GridTracksProps): JSX.Element {
  const size: Exclude<Size, 'xl'> = sizeProp ?? 'md';
  const headingId = useId();
  const headed = heading !== null && heading !== undefined;
  const [list, setList] = useControllableState<Track[]>({
    value: tracks,
    defaultValue: defaultTracks,
    onChange: onTracksChange,
  });
  const [rowKeys, setRowKeys] = useState<RowKeys>(() =>
    fitRowKeys({ ids: [], next: 0 }, list.length),
  );
  // A track the caller adds (footer) arrives as a longer list: fit the keys during render, so the new row has its key at once.
  const keys = fitRowKeys(rowKeys, list.length);
  if (keys !== rowKeys) setRowKeys(keys);
  const update = (i: number, next: Track) => setList(list.map((t, at) => (at === i ? next : t)));
  const chooseUnit = (i: number, unit: TrackUnit) =>
    update(i, {
      unit,
      size: unit === 'auto' ? null : (list[i]?.size ?? (unit === 'fr' ? 1 : 240)),
    });
  const removeTrack = (i: number) => {
    setRowKeys((prev) => ({ ids: prev.ids.filter((_, at) => at !== i), next: prev.next }));
    setList(list.filter((_, at) => at !== i));
  };
  return (
    <div
      data-slot="grid-tracks"
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={
        ariaLabelledBy ?? (headed && ariaLabel === undefined ? headingId : undefined)
      }
      aria-disabled={disabled || undefined}
      className={cn(gridTracksVariants({ size }), className)}
      {...props}
    >
      {headed && (
        <div data-slot="grid-tracks-heading" id={headingId} className={gridTracksHeading()}>
          {heading}
        </div>
      )}
      <div data-slot="grid-tracks-list" className={gridTracksList({ size })}>
        {list.map((track, i) => (
          <div key={keys.ids[i]} data-slot="grid-tracks-row" className={gridTracksRow({ size })}>
            <span data-slot="grid-tracks-index" aria-hidden className={gridTracksIndex({ size })}>
              {i + 1}
            </span>
            <div data-slot="grid-tracks-field" className="min-w-0 flex-1">
              <NumberField
                aria-label={trackLabel(i + 1)}
                size="sm"
                containerClassName={gridTracksFieldBox({ size })}
                className={gridTracksFieldInput({ size })}
                placeholder={track.unit === 'auto' ? autoLabel : undefined}
                value={track.size}
                readOnly={track.unit === 'auto'}
                disabled={disabled}
                min={0}
                onValueChange={(value) => update(i, { ...track, size: value })}
              />
            </div>
            <UnitSwitch
              label={unitLabel(i + 1)}
              autoLabel={autoLabel}
              unit={track.unit}
              disabled={disabled}
              size={size}
              onChoose={(unit) => chooseUnit(i, unit)}
            />
            <IconButton
              data-slot="grid-tracks-remove"
              size={size === 'lg' ? 'sm' : 'xs'}
              label={removeLabel(i + 1)}
              disabled={disabled}
              onClick={() => removeTrack(i)}
            >
              <Minus />
            </IconButton>
          </div>
        ))}
      </div>
      {footer !== null && footer !== undefined && (
        <div data-slot="grid-tracks-footer" className={gridTracksFooter()}>
          {footer}
        </div>
      )}
    </div>
  );
}

function UnitSwitch({
  label,
  autoLabel,
  unit,
  disabled,
  size,
  onChoose,
}: {
  label: string;
  autoLabel: string;
  unit: TrackUnit;
  disabled: boolean;
  size: Exclude<Size, 'xl'> | undefined;
  onChoose: (unit: TrackUnit) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Radio group keys: Right / Down next, Left / Up previous, wrapping.
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!step || disabled) return;
    e.preventDefault();
    const at = UNITS.indexOf(unit);
    const next = (at + step + UNITS.length) % UNITS.length;
    ref.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
    const target = UNITS[next];
    if (target !== undefined) onChoose(target);
  };
  return (
    <div
      ref={ref}
      data-slot="grid-tracks-unit"
      role="radiogroup"
      aria-label={label}
      className={gridTracksUnit({ size })}
      onKeyDown={key}
    >
      {UNITS.map((u) => (
        <button
          key={u}
          type="button"
          role="radio"
          data-slot="grid-tracks-unit-item"
          aria-checked={u === unit}
          tabIndex={u === unit ? 0 : -1}
          disabled={disabled}
          className={gridTracksUnitItem({ size })}
          onClick={() => onChoose(u)}
        >
          {u === 'auto' ? autoLabel : u}
        </button>
      ))}
    </div>
  );
}
