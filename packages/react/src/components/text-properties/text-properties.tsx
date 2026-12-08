'use client';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowUpToLine,
  Baseline,
  FoldVertical,
  Info,
  SlidersHorizontal,
  Space,
  Type,
} from '../../icons/index.ts';
import { useRef, useState, type ComponentProps, type KeyboardEvent, type JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Size, Variant } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFieldContract } from '../../hooks/use-field-contract.ts';
import { Button } from '../button/button.tsx';
import { PickerTrigger, PickerTriggerChevron } from '../picker-trigger/picker-trigger.tsx';
import { NumberField, type NumberFieldDraft } from '../number-field/number-field.tsx';
import { Select, SelectOption } from '../select/select.tsx';
import { SegmentedControl, SegmentedControlItem } from '../segmented-control/segmented-control.tsx';
import {
  textPropertiesNoticeIconVariants,
  textPropertiesNoticeVariants,
  textPropertiesRowVariants,
  textPropertiesTwoColumnVariants,
  textPropertiesVariants,
} from './text-properties.variants.ts';

export type TextAlign = 'left' | 'center' | 'right' | 'justify';
export type TextVAlign = 'top' | 'middle' | 'bottom';
export type TextResize = 'fixed' | 'auto-h' | 'auto-w' | 'truncate';
export type TextCase = 'none' | 'upper' | 'lower' | 'title';
export interface TextPropertiesValue {
  weight: string;
  size: number;
  /** In the unit of units.lineHeight (percent by default). null is the automatic value. */
  lineHeight: number | null;
  /** In the unit of units.letterSpacing (percent by default). null is the automatic value. */
  letterSpacing: number | null;
  /** Shown as a toggle when defined. */
  italic?: boolean | undefined;
  align: TextAlign;
  valign: TextVAlign;
  resize: TextResize;
  case: TextCase;
}

export type TextPropertiesField =
  | 'weight'
  | 'size'
  | 'lineHeight'
  | 'letterSpacing'
  | 'italic'
  | 'align'
  | 'valign'
  | 'resize'
  | 'case';
export type TextPropertiesFieldFlags = Partial<Record<TextPropertiesField, boolean>>;
export type TextPropertiesDraftField = 'size' | 'lineHeight' | 'letterSpacing';
export interface TextPropertiesDraft extends NumberFieldDraft {
  field: TextPropertiesDraftField;
}
type TextPropertiesChange =
  | { field: TextPropertiesDraftField; value: number | null }
  | { field: 'weight'; value: string }
  | { field: 'italic'; value: boolean }
  | { field: 'align' | 'valign' | 'resize' | 'case'; value: string };
interface TextPropertiesLimit {
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
}
export interface TextPropertiesLabels {
  /** aria-label of the weight select. */
  weight: string;
  size: string;
  lineHeight: string;
  letterSpacing: string;
  align: Record<TextAlign, string>;
  alignGroup: string;
  valign: Record<TextVAlign, string>;
  valignGroup: string;
  resize: Record<TextResize, string>;
  resizeGroup: string;
  /** aria-label of each case item. */
  case: Record<TextCase, string>;
  /** Visible sample of each case item. */
  caseSamples: Record<TextCase, string>;
  caseGroup: string;
  details: string;
  italic?: string | undefined;
  /** Placeholder of an automatic (null) line height or letter spacing. */
  auto?: string | undefined;
  notice: (styleRuns: number) => string;
  mixed: string;
}

export interface TextPropertiesProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange'
> {
  /** Section emphasis: ghost (default, no fill), soft (sunken) or outline (hairline). */
  variant?: Exclude<Variant, 'subtle' | 'solid'> | undefined;
  /** Corner of the section: none (default), xs, sm, md, lg or xl. */
  radius?: BlockRadius | undefined;
  /** Row gap of the section: xs, sm, md (default) or lg. */
  size?: Exclude<Size, 'xl'> | undefined;
  value?: TextPropertiesValue | undefined;
  defaultValue?: TextPropertiesValue | undefined;
  /** Number of style runs in the layer; the notice is shown when it is greater than 1. */
  styleRuns?: number | undefined;
  /** Look of the style-runs notice: warning (default) or neutral. */
  noticeStatus?: 'warning' | 'neutral' | undefined;
  /** true disables every control; a record disables the named fields (the Details button follows true only). */
  disabled?:
    | boolean
    | Partial<
        Record<
          | 'weight'
          | 'size'
          | 'lineHeight'
          | 'letterSpacing'
          | 'italic'
          | 'align'
          | 'valign'
          | 'resize'
          | 'case',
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
          | 'weight'
          | 'size'
          | 'lineHeight'
          | 'letterSpacing'
          | 'italic'
          | 'align'
          | 'valign'
          | 'resize'
          | 'case',
          boolean
        >
      >
    | undefined;
  /** Fields being written or held by another window. */
  readOnly?:
    | Partial<
        Record<
          | 'weight'
          | 'size'
          | 'lineHeight'
          | 'letterSpacing'
          | 'italic'
          | 'align'
          | 'valign'
          | 'resize'
          | 'case',
          boolean
        >
      >
    | undefined;
  /** Every text and accessible name; no English default. */
  labels: TextPropertiesLabels;
  onValueChange?: ((value: TextPropertiesValue) => void) | undefined;
  /** The weight select was pressed (not raised while weight is readOnly). */
  onWeightClick?: (() => void) | undefined;
  onDetailsClick?: (() => void) | undefined;
  /** A numeric field text changed. */
  onDraftChange?: ((draft: TextPropertiesDraft) => void) | undefined;
  /** release mode: a scrub is in progress with the value being previewed; null when it ends or is cancelled. */
  onPreviewChange?: ((value: TextPropertiesValue | null) => void) | undefined;
  /** Fields the owner marks invalid. */
  invalid?: TextPropertiesFieldFlags | undefined;
  /** Id of the owner error text per field. */
  describedBy?: Partial<Record<TextPropertiesField, string>> | undefined;
  /** Per-field range and step. */
  limits?: Partial<Record<TextPropertiesDraftField, TextPropertiesLimit>> | undefined;
  /** Unit of line height and letter spacing. */
  units?:
    | { lineHeight?: 'percent' | 'px' | undefined; letterSpacing?: 'percent' | 'px' | undefined }
    | undefined;
  /** A blank draft commits null (automatic) for these fields. */
  clearable?: Partial<Record<'lineHeight' | 'letterSpacing', boolean>> | undefined;
  /** Weight as a Select over these options. */
  weightOptions?: { value: string; label: string }[] | undefined;
  /** False hides the Details button. */
  showDetails?: boolean | undefined;
  onFieldFocus?: ((event: { field: TextPropertiesField }) => void) | undefined;
  onFieldBlur?: ((event: { field: TextPropertiesField; dirty: boolean }) => void) | undefined;
  /** One field commits; return false to reject the change. */
  onFieldCommit?: ((change: TextPropertiesChange) => boolean | void) | undefined;
}

const DEFAULT_TEXT: TextPropertiesValue = {
  weight: 'Semibold',
  size: 28,
  lineHeight: 120,
  letterSpacing: -2,
  align: 'left',
  valign: 'middle',
  resize: 'fixed',
  case: 'none',
};
const ALIGNS = ['left', 'center', 'right', 'justify'] as const;
const VALIGNS = ['top', 'middle', 'bottom'] as const;
const RESIZES = ['fixed', 'auto-h', 'auto-w', 'truncate'] as const;
const CASES = ['none', 'upper', 'lower', 'title'] as const;
const alignIcons = {
  left: <AlignLeft />,
  center: <AlignCenter />,
  right: <AlignRight />,
  justify: <AlignJustify />,
} as const;
const valignIcons = {
  top: <ArrowUpToLine />,
  middle: <FoldVertical />,
  bottom: <ArrowDownToLine />,
} as const;

const flagged = (
  flags: boolean | TextPropertiesFieldFlags | undefined,
  field: TextPropertiesField,
) => flags === true || (typeof flags === 'object' && flags[field] === true);
/** The option a control reports, narrowed from its string; undefined for text that is not one of the options. */
const optionOf = <T extends string>(options: readonly T[], text: string): T | undefined =>
  options.find((option) => option === text);
/** Attributes of a control whose field is being written elsewhere. */
const busy = { 'aria-busy': true, 'aria-readonly': true, 'data-readonly': true } as const;

/** The text section of the inspector: weight, size, spacing, alignment, resize, case and Details. */
export function TextProperties({
  value,
  defaultValue = DEFAULT_TEXT,
  styleRuns = 1,
  noticeStatus = 'warning',
  disabled = false,
  commitMode = 'live',
  mixed,
  readOnly,
  labels,
  onValueChange,
  onWeightClick,
  onDetailsClick,
  onDraftChange,
  onPreviewChange,
  invalid,
  describedBy,
  limits,
  units,
  clearable,
  weightOptions,
  showDetails = true,
  onFieldFocus,
  onFieldBlur,
  onFieldCommit,
  variant,
  radius,
  size,
  className,
  children,
  ...props
}: TextPropertiesProps): JSX.Element {
  const contract = useFieldContract<TextPropertiesChange, TextPropertiesField>({
    invalid,
    describedBy,
    onFieldFocus,
    onFieldBlur,
    onFieldCommit,
  });
  const typed = useRef<Record<string, string>>({});
  const [v, setV] = useControllableState<TextPropertiesValue>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [previewing, setPreviewing] = useState<TextPropertiesValue | null>(null);
  const shown = previewing ?? v;
  const patch = (p: Partial<TextPropertiesValue>) => setV({ ...v, ...p });
  const isReadOnly = (f: TextPropertiesField) => flagged(readOnly, f);
  const isMixed = (f: TextPropertiesField) => flagged(mixed, f);
  const isDisabled = (f: TextPropertiesField) => flagged(disabled, f);
  /** The slot wrapper of a field being written elsewhere carries the busy state as well. */
  const wrap = (f: TextPropertiesField) => ({
    ...contract.wrapAttrs(f),
    ...(isReadOnly(f) ? { 'aria-busy': true as const, 'data-readonly': true as const } : {}),
  });
  const guard =
    (f: 'align' | 'valign' | 'resize' | 'case', set: (next: string) => void) => (next: string) => {
      if (!isReadOnly(f)) contract.commit(f, { field: f, value: next }, () => set(next));
    };
  /** Attributes and focus reporting of a discrete control. */
  const disc = (f: TextPropertiesField) => ({
    ...contract.attrs(f),
    onFocus: () => {
      if (!isReadOnly(f) && !isDisabled(f)) contract.focus(f);
    },
    onBlur: () => {
      if (!isReadOnly(f) && !isDisabled(f)) contract.blur(f);
    },
  });
  /** The props every numeric field shares: value model, mixed, readOnly and the draft report. */
  const field = (name: TextPropertiesDraftField) => {
    const auto = name !== 'size' && shown[name] === null;
    const canClear = name !== 'size' && clearable?.[name] === true;
    const blank = () => {
      if (canClear && typed.current[name] === '' && v[name] !== null)
        contract.commit(name, { field: name, value: null }, () => patch({ [name]: null }));
    };
    return {
      value: isMixed(name) || auto ? null : (shown[name] ?? null),
      placeholder: isMixed(name) ? labels.mixed : (labels.auto ?? labels.mixed),
      disabled: isDisabled(name),
      readOnly: isReadOnly(name),
      commitMode,
      ...(name === 'size' ? { min: 1 } : {}),
      ...limits?.[name],
      ...contract.inputProps(name, isReadOnly(name) || isDisabled(name)),
      onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing) blank();
      },
      onBlur: () => {
        blank();
        if (!isReadOnly(name) && !isDisabled(name)) contract.blur(name);
      },
      onValueChange: (n: number) => {
        contract.commit(name, { field: name, value: n }, () => patch({ [name]: n }));
      },
      onDraftChange: (d: NumberFieldDraft) => {
        typed.current[name] = d.text.trim();
        contract.draft(name, d);
        onDraftChange?.({ ...d, field: name });
      },
      onPreviewChange: (n: number | null) => {
        const next = n === null ? null : { ...v, [name]: n };
        setPreviewing(next);
        onPreviewChange?.(next);
      },
    };
  };
  const unit = (name: 'lineHeight' | 'letterSpacing') => (units?.[name] === 'px' ? 'px' : '%');
  const weightMixed = isMixed('weight');

  return (
    <div
      data-slot="text-properties"
      className={cn(textPropertiesVariants({ variant, size, radius }), className)}
      {...props}
    >
      <div data-slot="text-properties-type-row" className={textPropertiesTwoColumnVariants()}>
        {weightOptions ? (
          <Select
            data-slot="text-properties-weight"
            aria-label={labels.weight}
            disabled={isDisabled('weight')}
            data-mixed={weightMixed || undefined}
            value={weightMixed ? '' : v.weight}
            placeholder={labels.mixed}
            onValueChange={(next) => {
              if (!isReadOnly('weight'))
                contract.commit('weight', { field: 'weight', value: next }, () =>
                  patch({ weight: next }),
                );
            }}
            {...disc('weight')}
            {...(isReadOnly('weight') ? busy : {})}
          >
            {weightOptions.map((option) => (
              <SelectOption key={option.value} value={option.value}>
                {option.label}
              </SelectOption>
            ))}
          </Select>
        ) : (
          <PickerTrigger
            variant="outline"
            trailing={<PickerTriggerChevron kind="dropdown" />}
            data-slot="text-properties-weight"
            aria-label={labels.weight}
            disabled={isDisabled('weight')}
            data-mixed={weightMixed || undefined}
            onClick={() => {
              if (!isReadOnly('weight')) onWeightClick?.();
            }}
            {...contract.attrs('weight')}
            {...(isReadOnly('weight') ? busy : {})}
          >
            {weightMixed ? labels.mixed : v.weight}
          </PickerTrigger>
        )}
        <span data-slot="text-properties-size" className="min-w-0" {...wrap('size')}>
          <NumberField label={<Type />} aria-label={labels.size} {...field('size')} />
        </span>
      </div>
      <div data-slot="text-properties-spacing-row" className={textPropertiesTwoColumnVariants()}>
        <span data-slot="text-properties-line-height" className="min-w-0" {...wrap('lineHeight')}>
          <NumberField
            key={shown.lineHeight === null ? 'auto' : 'value'}
            label={<Baseline />}
            suffix={unit('lineHeight')}
            aria-label={labels.lineHeight}
            {...field('lineHeight')}
          />
        </span>
        <span
          data-slot="text-properties-letter-spacing"
          className="min-w-0"
          {...wrap('letterSpacing')}
        >
          <NumberField
            key={shown.letterSpacing === null ? 'auto' : 'value'}
            label={<Space />}
            suffix={unit('letterSpacing')}
            aria-label={labels.letterSpacing}
            {...field('letterSpacing')}
          />
        </span>
      </div>
      <div data-slot="text-properties-align-row" className={textPropertiesRowVariants()}>
        <SegmentedControl
          data-slot="text-properties-align"
          size="xs"
          aria-label={labels.alignGroup}
          disabled={isDisabled('align')}
          value={isMixed('align') ? '' : v.align}
          onValueChange={guard('align', (align) => {
            const next = optionOf(ALIGNS, align);
            if (next !== undefined) patch({ align: next });
          })}
          {...disc('align')}
          {...(isReadOnly('align') ? busy : {})}
        >
          {ALIGNS.map((a) => (
            <SegmentedControlItem
              key={a}
              value={a}
              aria-label={labels.align[a]}
              icon={alignIcons[a]}
            />
          ))}
        </SegmentedControl>
        <SegmentedControl
          data-slot="text-properties-valign"
          size="xs"
          aria-label={labels.valignGroup}
          disabled={isDisabled('valign')}
          value={isMixed('valign') ? '' : v.valign}
          onValueChange={guard('valign', (valign) => {
            const next = optionOf(VALIGNS, valign);
            if (next !== undefined) patch({ valign: next });
          })}
          {...disc('valign')}
          {...(isReadOnly('valign') ? busy : {})}
        >
          {VALIGNS.map((a) => (
            <SegmentedControlItem
              key={a}
              value={a}
              aria-label={labels.valign[a]}
              icon={valignIcons[a]}
            />
          ))}
        </SegmentedControl>
      </div>
      <div data-slot="text-properties-resize-row" className={textPropertiesRowVariants()}>
        <SegmentedControl
          data-slot="text-properties-resize"
          size="xs"
          aria-label={labels.resizeGroup}
          disabled={isDisabled('resize')}
          value={isMixed('resize') ? '' : v.resize}
          onValueChange={guard('resize', (resize) => {
            const next = optionOf(RESIZES, resize);
            if (next !== undefined) patch({ resize: next });
          })}
          {...disc('resize')}
          {...(isReadOnly('resize') ? busy : {})}
        >
          {RESIZES.map((r) => (
            <SegmentedControlItem key={r} value={r}>
              {labels.resize[r]}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
      <div data-slot="text-properties-case-row" className={textPropertiesRowVariants()}>
        <SegmentedControl
          data-slot="text-properties-case"
          size="xs"
          aria-label={labels.caseGroup}
          disabled={isDisabled('case')}
          value={isMixed('case') ? '' : v.case}
          onValueChange={guard('case', (c) => {
            const next = optionOf(CASES, c);
            if (next !== undefined) patch({ case: next });
          })}
          {...disc('case')}
          {...(isReadOnly('case') ? busy : {})}
        >
          {CASES.map((c) => (
            <SegmentedControlItem key={c} value={c} aria-label={labels.case[c]}>
              {labels.caseSamples[c]}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        {showDetails && (
          <Button
            data-slot="text-properties-details"
            variant="ghost"
            size="xs"
            aria-haspopup="dialog"
            disabled={disabled === true}
            iconStart={<SlidersHorizontal aria-hidden />}
            onClick={() => onDetailsClick?.()}
          >
            {labels.details}
          </Button>
        )}
      </div>
      {v.italic !== undefined && labels.italic !== undefined && (
        <div data-slot="text-properties-italic-row" className={textPropertiesRowVariants()}>
          <Button
            data-slot="text-properties-italic"
            variant="soft"
            size="xs"
            aria-pressed={isMixed('italic') ? 'mixed' : v.italic}
            disabled={isDisabled('italic')}
            onClick={() => {
              if (!isReadOnly('italic'))
                contract.commit('italic', { field: 'italic', value: !v.italic }, () =>
                  patch({ italic: !v.italic }),
                );
            }}
            {...disc('italic')}
            {...(isReadOnly('italic') ? busy : {})}
          >
            {labels.italic}
          </Button>
        </div>
      )}
      {styleRuns > 1 ? (
        <div
          data-slot="text-properties-notice"
          role="note"
          className={textPropertiesNoticeVariants({ status: noticeStatus })}
        >
          <span
            data-slot="text-properties-notice-icon"
            aria-hidden
            className={textPropertiesNoticeIconVariants({ status: noticeStatus })}
          >
            <Info />
          </span>
          <span data-slot="text-properties-notice-text">{labels.notice(styleRuns)}</span>
        </div>
      ) : null}
      {children}
    </div>
  );
}
