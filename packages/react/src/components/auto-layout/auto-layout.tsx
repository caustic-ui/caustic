'use client';
import {
  ArrowDown,
  ArrowRight,
  Check,
  LayoutGrid,
  Move,
  MoveHorizontal,
  MoveVertical,
  Plus,
  Space,
} from '../../icons/index.ts';
import {
  useId,
  useState,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { cssVars } from '../../lib/css-vars.ts';
import type { Size } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFieldContract } from '../../hooks/use-field-contract.ts';
import { usePresence } from '../../hooks/use-presence.ts';
import { Button } from '../button/button.tsx';
import {
  AlignmentPad,
  isAlignmentPosition,
  type AlignmentCellLabels,
} from '../alignment-pad/alignment-pad.tsx';
import { GridTracks, type TrackList } from '../grid-tracks/grid-tracks.tsx';
import { PickerTrigger, PickerTriggerChevron } from '../picker-trigger/picker-trigger.tsx';
import { NumberField, type NumberFieldDraft } from '../number-field/number-field.tsx';
import { SegmentedControl, SegmentedControlItem } from '../segmented-control/segmented-control.tsx';
import { Switch } from '../switch/switch.tsx';
import {
  autoLayoutColumn,
  autoLayoutHeading,
  autoLayoutPreview,
  autoLayoutPreviewItem,
  autoLayoutRow,
  autoLayoutVariants,
} from './auto-layout.variants.ts';

export type LayoutFlow = 'free' | 'row' | 'column' | 'grid';
export type PaddingMode = 'all' | 'axes' | 'sides';
export type LayoutDistribution = 'packed' | 'space-between';
export interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}
export interface AutoLayoutValue {
  flow: LayoutFlow;
  /** An AlignmentPad value such as "middle-left". */
  align: string;
  gap: number;
  distribution: LayoutDistribution;
  wrap: boolean;
  paddingMode: PaddingMode;
  padding: Padding;
  clip: boolean;
  /** With flow grid and both present, Column gap and Row gap replace the single gap field. */
  columnGap?: number | undefined;
  rowGap?: number | undefined;
  tracks: TrackList;
}

export type AutoLayoutField =
  | 'flow'
  | 'align'
  | 'gap'
  | 'columnGap'
  | 'rowGap'
  | 'distribution'
  | 'wrap'
  | 'paddingMode'
  | 'paddingTop'
  | 'paddingRight'
  | 'paddingBottom'
  | 'paddingLeft'
  | 'clip'
  | 'tracks';
export type AutoLayoutFieldFlags = Partial<Record<AutoLayoutField, boolean>>;
export type AutoLayoutDraftField =
  | 'gap'
  | 'columnGap'
  | 'rowGap'
  | 'paddingTop'
  | 'paddingRight'
  | 'paddingBottom'
  | 'paddingLeft';
export interface AutoLayoutDraft extends NumberFieldDraft {
  field: AutoLayoutDraftField;
}
type AutoLayoutChange =
  | { field: 'gap' | 'columnGap' | 'rowGap'; value: number }
  | {
      field: 'paddingTop' | 'paddingRight' | 'paddingBottom' | 'paddingLeft';
      value: number;
      sides: (keyof Padding)[];
    }
  | { field: 'flow' | 'align' | 'distribution' | 'paddingMode'; value: string }
  | { field: 'wrap' | 'clip'; value: boolean }
  /** unit is a marker that only exposes the literal union to the type check; it is never set. */
  | {
      field: 'tracks';
      value: { size: number | null; unit: 'fr' | 'px' | 'auto' }[];
      unit?: 'fr' | 'px' | 'auto';
    };
interface AutoLayoutLimit {
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
}
export interface AutoLayoutLabels {
  flowGroup: string;
  flow: Record<LayoutFlow, string>;
  pad: string;
  padCells: AlignmentCellLabels;
  gap: string;
  columnGap?: string | undefined;
  rowGap?: string | undefined;
  distribution: string;
  distributionOptions: Record<LayoutDistribution, string>;
  wrap: string;
  paddingTitle: string;
  paddingModeGroup: string;
  paddingMode: Record<PaddingMode, string>;
  paddingAll: string;
  paddingHorizontal: string;
  paddingVertical: string;
  paddingTop: string;
  paddingRight: string;
  paddingBottom: string;
  paddingLeft: string;
  /** Letters shown in the four side fields. Default T, R, B, L. */
  paddingTopShort?: string | undefined;
  paddingRightShort?: string | undefined;
  paddingBottomShort?: string | undefined;
  paddingLeftShort?: string | undefined;
  clip: string;
  tracksHeading: string;
  addTrack: string;
  track: (index: number) => string;
  trackUnit: (index: number) => string;
  trackRemove: (index: number) => string;
  trackAuto: string;
  mixed: string;
}

export const defaultAutoLayout: AutoLayoutValue = {
  flow: 'row',
  align: 'middle-left',
  gap: 8,
  distribution: 'packed',
  wrap: false,
  paddingMode: 'axes',
  padding: { top: 12, right: 16, bottom: 12, left: 16 },
  clip: true,
  tracks: [
    { size: 1, unit: 'fr' },
    { size: 240, unit: 'px' },
    { size: null, unit: 'auto' },
  ],
};

const FLOWS: readonly LayoutFlow[] = ['free', 'row', 'column', 'grid'];
const PADDING_MODES: readonly PaddingMode[] = ['all', 'axes', 'sides'];
const DISTRIBUTIONS: readonly LayoutDistribution[] = ['packed', 'space-between'];
const FREE_ITEMS = [
  { height: 'a', x: '14px', y: '10px' },
  { height: 'b', x: '70px', y: '40px' },
  { height: 'c', x: '130px', y: '20px' },
] as const;
const isLayoutFlow = (v: string): v is LayoutFlow => FLOWS.some((flow) => flow === v);
const isPaddingMode = (v: string): v is PaddingMode => PADDING_MODES.some((mode) => mode === v);

const flagged = (flags: boolean | AutoLayoutFieldFlags | undefined, field: AutoLayoutField) =>
  flags === true || (typeof flags === 'object' && flags[field] === true);
const anyFlagged = (flags: boolean | AutoLayoutFieldFlags | undefined, fields: AutoLayoutField[]) =>
  fields.some((f) => flagged(flags, f));
/** Attributes of a control whose field is being written elsewhere. */
const busy = { 'aria-busy': true, 'aria-readonly': true, 'data-readonly': true } as const;
/** Attributes of a switch that shows a mixed selection: a pressed-state button, since a switch has no mixed state. */
const mixedSwitch = { role: 'button', 'aria-pressed': 'mixed', 'aria-checked': undefined } as const;

/** The bare block (no face of its own); size steps its spacing. */
export interface AutoLayoutProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  /** Spacing between and inside the columns. Unset keeps md (16 / 12). */
  size?: Exclude<Size, 'xl'> | undefined;
  /** Controlled layout. */
  value?: AutoLayoutValue | undefined;
  /** Uncontrolled initial layout: the specimen state. */
  defaultValue?: AutoLayoutValue | undefined;
  onValueChange?: ((value: AutoLayoutValue) => void) | undefined;
  /** Shows the live preview above the tracks. */
  preview?: boolean | undefined;
  /** true disables every control; a record disables the named fields. */
  disabled?:
    | boolean
    | Partial<
        Record<
          | 'flow'
          | 'align'
          | 'gap'
          | 'columnGap'
          | 'rowGap'
          | 'distribution'
          | 'wrap'
          | 'paddingMode'
          | 'paddingTop'
          | 'paddingRight'
          | 'paddingBottom'
          | 'paddingLeft'
          | 'clip'
          | 'tracks',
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
          | 'flow'
          | 'align'
          | 'gap'
          | 'columnGap'
          | 'rowGap'
          | 'distribution'
          | 'wrap'
          | 'paddingMode'
          | 'paddingTop'
          | 'paddingRight'
          | 'paddingBottom'
          | 'paddingLeft'
          | 'clip'
          | 'tracks',
          boolean
        >
      >
    | undefined;
  /** Fields being written or held by another window. */
  readOnly?:
    | Partial<
        Record<
          | 'flow'
          | 'align'
          | 'gap'
          | 'columnGap'
          | 'rowGap'
          | 'distribution'
          | 'wrap'
          | 'paddingMode'
          | 'paddingTop'
          | 'paddingRight'
          | 'paddingBottom'
          | 'paddingLeft'
          | 'clip'
          | 'tracks',
          boolean
        >
      >
    | undefined;
  /** Every text and accessible name; no English default, except the letters of the side fields. */
  labels: AutoLayoutLabels;
  /** A numeric field text changed. */
  onDraftChange?: ((draft: AutoLayoutDraft) => void) | undefined;
  /** release mode: a scrub is in progress with the value being previewed; null when it ends or is cancelled. */
  onPreviewChange?: ((value: AutoLayoutValue | null) => void) | undefined;
  /** Fields the owner marks invalid. */
  invalid?: AutoLayoutFieldFlags | undefined;
  /** Id of the owner error text per field. */
  describedBy?: Partial<Record<AutoLayoutField, string>> | undefined;
  /** Per-field range and step. */
  limits?: Partial<Record<AutoLayoutDraftField, AutoLayoutLimit>> | undefined;
  onFieldFocus?: ((event: { field: AutoLayoutField }) => void) | undefined;
  onFieldBlur?: ((event: { field: AutoLayoutField; dirty: boolean }) => void) | undefined;
  /** One field commits; return false to reject the change. */
  onFieldCommit?: ((change: AutoLayoutChange) => boolean | void) | undefined;
}

/** The auto-layout block of the inspector: flow, alignment pad, gap, distribution, wrap, padding, clip and grid tracks. */
export function AutoLayout({
  value,
  defaultValue = defaultAutoLayout,
  onValueChange,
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
  size,
  className,
  children,
  ...props
}: AutoLayoutProps): JSX.Element {
  const contract = useFieldContract<AutoLayoutChange, AutoLayoutField>({
    invalid,
    describedBy,
    onFieldFocus,
    onFieldBlur,
    onFieldCommit,
  });
  const [v, setV] = useControllableState<AutoLayoutValue>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [previewing, setPreviewing] = useState<AutoLayoutValue | null>(null);
  const shown = previewing ?? v;
  const patch = (next: Partial<AutoLayoutValue>) => setV({ ...v, ...next });
  const padded = (sides: (keyof Padding)[], n: number): AutoLayoutValue => ({
    ...v,
    padding: { ...v.padding, ...Object.fromEntries(sides.map((s) => [s, n])) },
  });

  const isReadOnly = (f: AutoLayoutField) => flagged(readOnly, f);
  const isMixed = (f: AutoLayoutField) => flagged(mixed, f);
  const isDisabled = (f: AutoLayoutField) => flagged(disabled, f);
  /** The slot wrapper of a field being written elsewhere carries the busy state as well. */
  const wrap = (f: AutoLayoutField, report = false) => ({
    ...contract.wrapAttrs(f, report),
    ...(isReadOnly(f) ? { 'aria-busy': true as const, 'data-readonly': true as const } : {}),
  });
  /** A discrete field: readOnly ones ignore the choice, the others commit the change through onFieldCommit first and apply it after. */
  const commitChoice = (change: AutoLayoutChange, apply: () => void) => {
    if (!isReadOnly(change.field)) contract.commit(change.field, change, apply);
  };
  /** Attributes and focus reporting of a discrete control. */
  const disc = (f: AutoLayoutField) => ({
    ...contract.attrs(f),
    onFocus: () => {
      if (!isReadOnly(f) && !isDisabled(f)) contract.focus(f);
    },
    onBlur: () => {
      if (!isReadOnly(f) && !isDisabled(f)) contract.blur(f);
    },
  });

  const [row = 'middle', col = 'left'] = shown.align.split('-');
  const column = shown.flow === 'column';
  const main = column ? row : col;
  const cross = column ? col : row;
  const edge: Record<string, 'start' | 'center' | 'end'> = {
    top: 'start',
    left: 'start',
    middle: 'center',
    center: 'center',
    bottom: 'end',
    right: 'end',
  };
  const justify = shown.distribution === 'space-between' ? 'between' : (edge[main] ?? 'start');
  const align = edge[cross] ?? 'center';

  const modeMixed = isMixed('paddingMode');
  /** The props of one numeric padding field. A field that edits several sides is flagged when any of them is. */
  const padField = (
    names: AutoLayoutField[],
    sides: [keyof Padding, ...(keyof Padding)[]],
    draft: 'paddingTop' | 'paddingRight' | 'paddingBottom' | 'paddingLeft',
  ) => ({
    min: 0,
    value: modeMixed || anyFlagged(mixed, names) ? null : shown.padding[sides[0]],
    placeholder: labels.mixed,
    disabled: anyFlagged(disabled, names),
    readOnly: anyFlagged(readOnly, names),
    commitMode,
    ...limits?.[draft],
    ...contract.inputProps(draft, anyFlagged(readOnly, names) || anyFlagged(disabled, names)),
    onValueChange: (n: number) => {
      contract.commit(draft, { field: draft, value: n, sides }, () => setV(padded(sides, n)));
    },
    onDraftChange: (d: NumberFieldDraft) => {
      contract.draft(draft, d);
      onDraftChange?.({ ...d, field: draft });
    },
    onPreviewChange: (n: number | null) => {
      const next = n === null ? null : padded(sides, n);
      setPreviewing(next);
      onPreviewChange?.(next);
    },
  });

  const split =
    shown.flow === 'grid' && shown.columnGap !== undefined && shown.rowGap !== undefined;
  /** One gap field: the single gap, or the column or row gap of a grid. */
  const gapField = (name: 'gap' | 'columnGap' | 'rowGap', label: string, icon: ReactNode) => (
    <NumberField
      aria-label={label}
      label={icon}
      suffix="px"
      min={0}
      value={isMixed(name) ? null : (shown[name] ?? 0)}
      placeholder={labels.mixed}
      disabled={isDisabled(name)}
      readOnly={isReadOnly(name)}
      commitMode={commitMode}
      {...limits?.[name]}
      {...contract.inputProps(name, isReadOnly(name) || isDisabled(name))}
      onValueChange={(n) => {
        contract.commit(name, { field: name, value: n }, () => patch({ [name]: n }));
      }}
      onDraftChange={(d) => {
        contract.draft(name, d);
        onDraftChange?.({ ...d, field: name });
      }}
      onPreviewChange={(n) => {
        const next = n === null ? null : { ...v, [name]: n };
        setPreviewing(next);
        onPreviewChange?.(next);
      }}
    />
  );
  const flowIcons = {
    free: <Move />,
    row: <ArrowRight />,
    column: <ArrowDown />,
    grid: <LayoutGrid />,
  } as const;
  const padMixed = isMixed('align');
  const padInert = isDisabled('align') || v.flow === 'free';
  const tracksInert = isDisabled('tracks');

  return (
    <div
      data-slot="auto-layout"
      aria-disabled={disabled === true || undefined}
      className={cn(autoLayoutVariants({ size }), className)}
      {...props}
    >
      <div data-slot="auto-layout-controls" className={autoLayoutColumn({ size })}>
        <SegmentedControl
          data-slot="auto-layout-flow"
          aria-label={labels.flowGroup}
          className="w-full"
          value={isMixed('flow') ? '' : v.flow}
          disabled={isDisabled('flow')}
          onValueChange={(flow: string) => {
            if (isLayoutFlow(flow))
              commitChoice({ field: 'flow', value: flow }, () => patch({ flow }));
          }}
          {...disc('flow')}
          {...(isReadOnly('flow') ? busy : {})}
        >
          {FLOWS.map((f) => (
            <SegmentedControlItem
              key={f}
              value={f}
              aria-label={labels.flow[f]}
              icon={flowIcons[f]}
              className="flex-1"
            />
          ))}
        </SegmentedControl>
        <div data-slot="auto-layout-arrange" className="flex items-start gap-10">
          <AlignmentPad
            data-slot="auto-layout-pad"
            label={labels.pad}
            cellLabels={labels.padCells}
            orientation={v.flow === 'row' ? 'row' : 'column'}
            value={padMixed || !isAlignmentPosition(v.align) ? null : v.align}
            disabled={padInert}
            onValueChange={(next: string) =>
              commitChoice({ field: 'align', value: next }, () => patch({ align: next }))
            }
            {...(padMixed ? { 'data-mixed': true } : {})}
            {...disc('align')}
            {...(isReadOnly('align') ? busy : {})}
          />
          <div data-slot="auto-layout-options" className="grid min-w-0 flex-1 gap-8">
            {split ? (
              <div data-slot="auto-layout-gap" className="grid min-w-0 grid-cols-2 gap-6">
                <div className="min-w-0" {...wrap('columnGap')}>
                  {gapField('columnGap', labels.columnGap ?? labels.gap, <MoveHorizontal />)}
                </div>
                <div className="min-w-0" {...wrap('rowGap')}>
                  {gapField('rowGap', labels.rowGap ?? labels.gap, <MoveVertical />)}
                </div>
              </div>
            ) : (
              <div data-slot="auto-layout-gap" className="min-w-0" {...wrap('gap')}>
                {gapField('gap', labels.gap, <Space />)}
              </div>
            )}
            <div data-slot="auto-layout-distribution" className="min-w-0">
              <LayoutChoice
                label={labels.distribution}
                options={DISTRIBUTIONS.map((d) => [d, labels.distributionOptions[d]] as const)}
                value={v.distribution}
                mixed={isMixed('distribution')}
                mixedLabel={labels.mixed}
                disabled={isDisabled('distribution')}
                readOnly={isReadOnly('distribution')}
                onValueChange={(distribution: LayoutDistribution) =>
                  commitChoice({ field: 'distribution', value: distribution }, () =>
                    patch({ distribution }),
                  )
                }
                extra={disc('distribution')}
              />
            </div>
            <div data-slot="auto-layout-wrap" className={autoLayoutRow()} {...wrap('wrap')}>
              <span>{labels.wrap}</span>
              <Switch
                size="sm"
                aria-label={labels.wrap}
                checked={isMixed('wrap') ? false : v.wrap}
                disabled={isDisabled('wrap')}
                onCheckedChange={(next: boolean) =>
                  commitChoice({ field: 'wrap', value: next }, () => patch({ wrap: next }))
                }
                {...disc('wrap')}
                {...(isMixed('wrap') ? mixedSwitch : {})}
                {...(isReadOnly('wrap') ? busy : {})}
              />
            </div>
          </div>
        </div>
        <div data-slot="auto-layout-padding" className="grid gap-6">
          <div className="flex items-center justify-between">
            <span data-slot="auto-layout-padding-title" className={autoLayoutHeading()}>
              {labels.paddingTitle}
            </span>
            <SegmentedControl
              data-slot="auto-layout-padding-mode"
              aria-label={labels.paddingModeGroup}
              size="xs"
              value={modeMixed ? '' : v.paddingMode}
              disabled={isDisabled('paddingMode')}
              onValueChange={(mode: string) => {
                if (isPaddingMode(mode))
                  commitChoice({ field: 'paddingMode', value: mode }, () =>
                    patch({ paddingMode: mode }),
                  );
              }}
              {...disc('paddingMode')}
              {...(isReadOnly('paddingMode') ? busy : {})}
            >
              {PADDING_MODES.map((m) => (
                <SegmentedControlItem key={m} value={m}>
                  {labels.paddingMode[m]}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </div>
          <div data-slot="auto-layout-padding-fields" className="grid grid-cols-2 gap-6">
            {v.paddingMode === 'all' && (
              <NumberField
                aria-label={labels.paddingAll}
                label={<Space />}
                {...padField(
                  ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'],
                  ['top', 'right', 'bottom', 'left'],
                  'paddingTop',
                )}
              />
            )}
            {v.paddingMode === 'axes' && (
              <>
                <NumberField
                  aria-label={labels.paddingHorizontal}
                  label={<MoveHorizontal />}
                  {...padField(['paddingLeft', 'paddingRight'], ['left', 'right'], 'paddingLeft')}
                />
                <NumberField
                  aria-label={labels.paddingVertical}
                  label={<MoveVertical />}
                  {...padField(['paddingTop', 'paddingBottom'], ['top', 'bottom'], 'paddingTop')}
                />
              </>
            )}
            {v.paddingMode === 'sides' && (
              <>
                <NumberField
                  aria-label={labels.paddingTop}
                  label={labels.paddingTopShort ?? 'T'}
                  {...padField(['paddingTop'], ['top'], 'paddingTop')}
                />
                <NumberField
                  aria-label={labels.paddingRight}
                  label={labels.paddingRightShort ?? 'R'}
                  {...padField(['paddingRight'], ['right'], 'paddingRight')}
                />
                <NumberField
                  aria-label={labels.paddingBottom}
                  label={labels.paddingBottomShort ?? 'B'}
                  {...padField(['paddingBottom'], ['bottom'], 'paddingBottom')}
                />
                <NumberField
                  aria-label={labels.paddingLeft}
                  label={labels.paddingLeftShort ?? 'L'}
                  {...padField(['paddingLeft'], ['left'], 'paddingLeft')}
                />
              </>
            )}
          </div>
        </div>
        <div data-slot="auto-layout-clip" className={autoLayoutRow()} {...wrap('clip')}>
          <span>{labels.clip}</span>
          <Switch
            size="sm"
            aria-label={labels.clip}
            checked={isMixed('clip') ? false : v.clip}
            disabled={isDisabled('clip')}
            onCheckedChange={(next: boolean) =>
              commitChoice({ field: 'clip', value: next }, () => patch({ clip: next }))
            }
            {...disc('clip')}
            {...(isMixed('clip') ? mixedSwitch : {})}
            {...(isReadOnly('clip') ? busy : {})}
          />
        </div>
        {children}
      </div>
      <div data-slot="auto-layout-side" className={cn(autoLayoutColumn({ size }), 'content-start')}>
        {preview && (
          <div
            data-slot="auto-layout-preview"
            aria-hidden
            className={autoLayoutPreview({ flow: shown.flow, justify, align })}
            style={cssVars({ '--gap': `${shown.gap}px` })}
          >
            {FREE_ITEMS.map(({ height, x, y }) => (
              <span
                key={height}
                data-slot="auto-layout-preview-item"
                className={autoLayoutPreviewItem({ height, free: shown.flow === 'free' })}
                style={cssVars({ '--x': x, '--y': y })}
              />
            ))}
          </div>
        )}
        <div
          data-slot="auto-layout-tracks"
          data-mixed={isMixed('tracks') || undefined}
          className="grid gap-6"
          {...wrap('tracks', true)}
        >
          {isMixed('tracks') && (
            <span
              data-slot="auto-layout-tracks-mixed"
              className={cn(
                'text-caption italic text-text-secondary group-aria-disabled/auto-layout:text-text-disabled',
                tracksInert && 'text-text-disabled',
              )}
            >
              {labels.mixed}
            </span>
          )}
          <GridTracks
            heading={labels.tracksHeading}
            trackLabel={labels.track}
            unitLabel={labels.trackUnit}
            footer={
              <Button
                data-slot="auto-layout-add-track"
                variant="soft"
                size="sm"
                iconStart={<Plus />}
                className="w-full"
                disabled={isDisabled('tracks') || isMixed('tracks')}
                onClick={() => {
                  const tracks: TrackList = [...v.tracks, { size: 1, unit: 'fr' }];
                  commitChoice({ field: 'tracks', value: tracks }, () => patch({ tracks }));
                }}
              >
                {labels.addTrack}
              </Button>
            }
            removeLabel={labels.trackRemove}
            autoLabel={labels.trackAuto}
            tracks={isMixed('tracks') ? [] : v.tracks}
            disabled={isDisabled('tracks')}
            onTracksChange={(tracks) =>
              commitChoice({ field: 'tracks', value: tracks }, () => patch({ tracks }))
            }
          />
        </div>
      </div>
    </div>
  );
}

interface LayoutChoiceProps<T extends string> {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  mixed: boolean;
  mixedLabel: string;
  disabled: boolean;
  readOnly: boolean;
  onValueChange: (value: T) => void;
  /** Attributes and focus handlers of the field. */
  extra?: (object & { onBlur?: (() => void) | undefined }) | undefined;
}

/** A soft (inspector) PickerTrigger with a small in-place listbox; a mixed value shows the mixed label and a readOnly one does not open. */
function LayoutChoice<T extends string>({
  label,
  options,
  value,
  mixed,
  mixedLabel,
  disabled,
  readOnly,
  onValueChange,
  extra,
}: LayoutChoiceProps<T>) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const text = mixed ? mixedLabel : (options.find(([v]) => v === value)?.[1] ?? '');
  const isOpen = open && !readOnly;
  // The list stays mounted while it exits (data-state closed, inert), then leaves the DOM.
  const presence = usePresence(isOpen ? [listId] : [], (id) => id);
  const list = presence.entries[0];
  const blur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  };
  // Escape closes; ArrowUp / ArrowDown move between the options of the open list (the listbox pattern).
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!isOpen || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    const items = [
      ...e.currentTarget.querySelectorAll<HTMLElement>('[data-slot=auto-layout-option]'),
    ];
    if (items.length === 0) return;
    e.preventDefault();
    const active = document.activeElement;
    const at = items.findIndex((item) => item === active);
    const next =
      at < 0
        ? e.key === 'ArrowDown'
          ? 0
          : items.length - 1
        : (at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };
  return (
    <div
      className="relative"
      {...extra}
      onBlur={(e) => {
        blur(e);
        extra?.onBlur?.();
      }}
      onKeyDown={key}
      {...(readOnly ? { 'aria-busy': true, 'data-readonly': true } : {})}
    >
      <PickerTrigger
        variant="outline"
        trailing={<PickerTriggerChevron kind="dropdown" />}
        aria-label={`${label}, ${text}`}
        aria-controls={isOpen ? listId : undefined}
        open={isOpen}
        disabled={disabled}
        data-mixed={mixed || undefined}
        onClick={() => {
          if (!readOnly) setOpen((o) => !o);
        }}
        {...(readOnly ? busy : {})}
      >
        {text}
      </PickerTrigger>
      {list && (
        <div
          id={listId}
          data-slot="auto-layout-listbox"
          role="listbox"
          aria-label={label}
          data-state={list.present ? 'open' : 'closed'}
          inert={!list.present || undefined}
          aria-hidden={!list.present || undefined}
          onAnimationEnd={(e) => {
            if (!list.present && e.target === e.currentTarget) presence.exited(list.key);
          }}
          className="absolute inset-x-0 top-full z-10 mt-4 grid gap-px rounded-md bg-surface p-4 text-small font-medium text-text shadow-md data-[state=open]:animate-enter data-[state=closed]:animate-exit data-[state=closed]:pointer-events-none enter-scale origin-top"
        >
          {options.map(([v, name]) => (
            <button
              key={v}
              type="button"
              data-slot="auto-layout-option"
              role="option"
              aria-selected={!mixed && v === value}
              className="flex h-control-md cursor-pointer items-center justify-between gap-8 rounded-sm bg-transparent px-8 text-left outline-none not-aria-selected:hover:bg-fill-hover focus-visible:focus-ring aria-selected:not-disabled:selected transition-control press"
              onClick={() => {
                onValueChange(v);
                setOpen(false);
              }}
            >
              {name}
              {!mixed && v === value && (
                <Check
                  data-slot="auto-layout-option-check"
                  aria-hidden
                  className="size-icon-small shrink-0 stroke-[1.75] animate-pop"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
