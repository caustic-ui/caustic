'use client';
import * as P from '@radix-ui/react-popover';
import { ChevronDown, Image as ImageIcon, Pipette, Plus, X } from '../../icons/index.ts';
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
  type JSX,
} from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import { usePortalContainer } from '../../lib/portal-container.ts';
import { cssVars } from '../../lib/css-vars.ts';
import {
  blockRadiusClass,
  shadowClass,
  type BlockRadius,
  type Shadow,
  type Size,
  type Variant,
} from '../../lib/common-props.ts';
import { defined } from '../../lib/defined.ts';
import { EDGE_GAP } from '../../lib/floating.ts';
import { markAutomaticFocus } from '../../lib/automatic-focus.ts';
import { cssColor, hsvToHex, parseHex, rgbToHsv } from '../../lib/color-math.ts';
import { resolveCssColor } from '../../lib/color-resolve.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFieldContract } from '../../hooks/use-field-contract.ts';
import { hexInputClass, useHexInput } from '../../hooks/use-hex-input.ts';
import { Input } from '../input/input.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import { SegmentedControl, SegmentedControlItem } from '../segmented-control/segmented-control.tsx';
import { ColorTrackSlider } from '../../lib/color-track-slider.tsx';
import {
  colorPickerBodyVariants,
  colorPickerFieldsVariants,
  colorPickerFootVariants,
  colorPickerFormatVariants,
  colorPickerGlyphVariants,
  colorPickerHeaderVariants,
  colorPickerPreviewFillVariants,
  colorPickerPreviewVariants,
  colorPickerSlidersVariants,
  colorPickerTracksVariants,
  colorPickerTypesVariants,
  colorPickerTypeVariants,
  colorPickerVariants,
} from './color-picker.variants.ts';
import { ColorPickerPlane } from './color-picker-plane.tsx';
import { ColorPickerSwatches, type SwatchItem } from './color-picker-swatches.tsx';

export {
  ColorPickerPlane,
  type ColorPickerPlaneProps,
  type PlaneValue,
} from './color-picker-plane.tsx';
export {
  ColorPickerSwatches,
  type ColorPickerSwatchesProps,
  type SwatchItem,
} from './color-picker-swatches.tsx';

export interface ColorValue {
  h: number;
  s: number;
  v: number;
  a: number;
}
export type PaintType = 'solid' | 'linear' | 'radial' | 'angular' | 'diamond' | 'image';
export type PickerMode = 'custom' | 'tokens';
export type ColorPickerField =
  | 'plane'
  | 'hue'
  | 'alpha'
  | 'hex'
  | 'alphaField'
  | 'hsvH'
  | 'hsvS'
  | 'hsvV'
  | 'paintType'
  | 'mode'
  | 'eyedropper'
  | 'swatches';
type ColorPickerSection =
  | 'types'
  | 'plane'
  | 'hue'
  | 'alpha'
  | 'eyedropper'
  | 'fields'
  | 'hsv'
  | 'swatches';
type ColorPickerChange =
  | { field: 'plane'; value: { s: number; v: number } }
  | { field: 'hue' | 'alpha'; value: number }
  | { field: 'hex'; value: string }
  | { field: 'alphaField' | 'hsvH' | 'hsvS' | 'hsvV'; value: number }
  | { field: 'paintType'; value: string }
  | { field: 'swatches'; value: string };
export type ColorPickerFieldFlags = Partial<Record<ColorPickerField, boolean>>;
/** What the owner is told about the text of the hex or alpha field. */
export interface ColorPickerDraft {
  field: 'hex' | 'alphaField' | 'hsvH' | 'hsvS' | 'hsvV';
  text: string;
  /** Uppercase digits for hex, the number for the alpha field, or null when the text is not usable. */
  value: string | number | null;
  error: 'empty' | 'syntax' | 'range' | null;
  dirty: boolean;
}
export interface ColorPickerLabels {
  /** aria-label of the dialog. */
  dialog: string;
  tabsGroup: string;
  tabs: Record<PickerMode, string>;
  close: string;
  typesGroup: string;
  types: Record<PaintType, string>;
  /** aria-label of the plane thumb. */
  plane: string;
  planeValueText: (saturation: number, brightness: number) => string;
  eyedropper: string;
  hue: string;
  alpha: string;
  /** aria-label of the format button; its visible text is labels.hex. */
  format: string;
  hex: string;
  alphaField: string;
  swatchesTitle: string;
  addSwatch: string;
  /** Names of the H, S and V fields (aria-label and visible letter); required with the hsv section. */
  hsv?:
    | { h: string; s: string; v: string; hShort: string; sShort: string; vShort: string }
    | undefined;
  mixed: string;
}

/**
 * Common props (lib/common-props.ts): variant = the surface (default solid = the thick floating material; embedded
 * pickers default to ghost), size = the body padding and gaps (xs 6, sm 8, md 10, lg 12; the width stays 268), radius =
 * the corners (default md), shadow = the elevation (default lg).
 */
export interface ColorPickerProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'children'
> {
  /** Emphasis of the surface: solid (default, the thick glass material), soft, outline or ghost (the embedded default). */
  variant?: Variant | undefined;
  /** Corner radius, by radius token (default md). */
  radius?: BlockRadius | undefined;
  /** Elevation, by shadow token (default lg). */
  shadow?: Shadow | undefined;
  /** Body padding and gaps: xs, sm, md (default) or lg. */
  size?: Exclude<Size, 'xl'> | undefined;

  /** Controlled color: hue 0-360, saturation and brightness 0-1, alpha 0-1. null is a mixed selection. */
  value?: ColorValue | null | undefined;
  /** Uncontrolled initial color. */
  defaultValue?: ColorValue | undefined;
  /** Selected paint type. When omitted no type is selected. */
  paintType?: PaintType | undefined;
  /** Colors used on the page, shown in the footer strip. */
  swatches?: SwatchItem[] | undefined;
  /** Header tab. */
  mode?: PickerMode | undefined;
  /** true disables every control; a record disables the named parts. */
  disabled?:
    | boolean
    | Partial<
        Record<
          | 'plane'
          | 'hue'
          | 'alpha'
          | 'hex'
          | 'alphaField'
          | 'hsvH'
          | 'hsvS'
          | 'hsvV'
          | 'paintType'
          | 'mode'
          | 'eyedropper'
          | 'swatches',
          boolean
        >
      >
    | undefined;
  /** live (default): each change commits as it happens. release: the NumberField value model and one commit per gesture. */
  commitMode?: 'live' | 'release' | undefined;
  /** Parts whose selection values differ; each shows labels.mixed instead of a value. */
  mixed?:
    | Partial<
        Record<
          | 'plane'
          | 'hue'
          | 'alpha'
          | 'hex'
          | 'alphaField'
          | 'hsvH'
          | 'hsvS'
          | 'hsvV'
          | 'paintType'
          | 'mode'
          | 'eyedropper'
          | 'swatches',
          boolean
        >
      >
    | undefined;
  /** Parts being written or held by another window. */
  readOnly?:
    | Partial<
        Record<
          | 'plane'
          | 'hue'
          | 'alpha'
          | 'hex'
          | 'alphaField'
          | 'hsvH'
          | 'hsvS'
          | 'hsvV'
          | 'paintType'
          | 'mode'
          | 'eyedropper'
          | 'swatches',
          boolean
        >
      >
    | undefined;
  /** Every text and accessible name; no English default. */
  labels: ColorPickerLabels;
  /** Called when the color changes. */
  onValueChange?: ((value: ColorValue) => void) | undefined;
  /** Called when the paint type changes. */
  onPaintTypeChange?: ((type: PaintType) => void) | undefined;
  /** Called when the picker mode changes. */
  onModeChange?: ((mode: PickerMode) => void) | undefined;
  /** A numeric field text changed. */
  onDraftChange?: ((draft: ColorPickerDraft) => void) | undefined;
  /** release mode: a drag is in progress with the color being previewed; null when it ends. */
  onPreviewChange?: ((value: ColorValue | null) => void) | undefined;
  /** The close button is pressed, or Escape. */
  onClose?: (() => void) | undefined;
  /** Render in the flow of an owner surface instead of as a floating dialog. */
  embedded?: boolean | undefined;
  /** Which blocks render. */
  sections?: ColorPickerSection[] | undefined;
  /** Fields the owner marks invalid. */
  invalid?: Partial<Record<'hex' | 'alphaField' | 'hsvH' | 'hsvS' | 'hsvV', boolean>> | undefined;
  /** Id of the owner error text per field. */
  describedBy?:
    | Partial<Record<'hex' | 'alphaField' | 'hsvH' | 'hsvS' | 'hsvV', string>>
    | undefined;
  /** Called when a numeric or hex field receives focus. */
  onFieldFocus?:
    | ((event: { field: 'hex' | 'alphaField' | 'hsvH' | 'hsvS' | 'hsvV' }) => void)
    | undefined;
  /** Called when a numeric or hex field loses focus. */
  onFieldBlur?:
    | ((event: { field: 'hex' | 'alphaField' | 'hsvH' | 'hsvS' | 'hsvV'; dirty: boolean }) => void)
    | undefined;
  /** One field commits; return false to reject the change. */
  onFieldCommit?: ((change: ColorPickerChange) => boolean | void) | undefined;
}

const fallback: ColorValue = { h: 22, s: 0.72, v: 0.89, a: 1 };
const paintTypes: PaintType[] = ['solid', 'linear', 'radial', 'angular', 'diamond', 'image'];
const pickerModes: readonly PickerMode[] = ['custom', 'tokens'];
const isPickerMode = (v: string): v is PickerMode => pickerModes.some((mode) => mode === v);
const hueStops = [0, 60, 120, 180, 240, 300, 360];
const hueRamp = `linear-gradient(90deg, ${hueStops.map((h) => `hsl(${h} 100% 50%)`).join(', ')})`;
const DIALOG_SECTIONS: ColorPickerSection[] = [
  'types',
  'plane',
  'hue',
  'alpha',
  'eyedropper',
  'fields',
  'swatches',
];
const EMBEDDED_SECTIONS: ColorPickerSection[] = ['plane', 'hue', 'alpha', 'fields'];
const gestureKeys = new Set([
  'ArrowRight',
  'ArrowLeft',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);
const NO_SWATCHES: SwatchItem[] = [];
/** The EyeDropper API is read from the window, which never changes, so nothing subscribes. */
const subscribeNothing = () => () => undefined;

const flagged = (flags: boolean | ColorPickerFieldFlags | undefined, field: ColorPickerField) =>
  flags === true || (typeof flags === 'object' && flags[field] === true);
/** Attributes of a control whose part is being written elsewhere. */
const busy = { 'aria-busy': true, 'aria-readonly': true, 'data-readonly': true } as const;

interface EyeDropperApi {
  new (): { open: () => Promise<{ sRGBHex: string }> };
}
const isEyeDropperApi = (v: unknown): v is EyeDropperApi => typeof v === 'function';

/** Gives the thumb of the slider inside `ref` the mixed text as its value text while the selection is mixed. */
function useMixedValueText(ref: RefObject<HTMLElement | null>, mixed: boolean, text: string) {
  useEffect(() => {
    const thumb = ref.current?.querySelector('[role="slider"]');
    if (!thumb) return;
    if (mixed) thumb.setAttribute('aria-valuetext', text);
    else thumb.removeAttribute('aria-valuetext');
  }, [ref, mixed, text]);
}

/**
 * The popover that edits one paint: type row, plane, hue and alpha, hex and alpha fields and page swatches. The plane
 * and the swatches are its parts, ColorPicker.Plane and ColorPicker.Swatches (also exported as ColorPickerPlane and
 * ColorPickerSwatches); `sections` decides which parts render.
 */
export function ColorPicker({
  value,
  defaultValue = fallback,
  paintType,
  swatches = NO_SWATCHES,
  mode,
  disabled = false,
  commitMode = 'live',
  mixed,
  readOnly,
  labels,
  onValueChange,
  onPaintTypeChange,
  onModeChange,
  onDraftChange,
  onPreviewChange,
  onClose,
  embedded = false,
  sections,
  invalid,
  describedBy,
  onFieldFocus,
  onFieldBlur,
  onFieldCommit,
  variant,
  radius,
  shadow,
  size,
  className,
  onKeyDown,
  ref,
  ...props
}: ColorPickerProps): JSX.Element {
  const contract = useFieldContract<
    ColorPickerChange,
    'hex' | 'alphaField' | 'hsvH' | 'hsvS' | 'hsvV'
  >({ invalid, describedBy, onFieldFocus, onFieldBlur, onFieldCommit });
  const has = (s: ColorPickerSection) =>
    (sections ?? (embedded ? EMBEDDED_SECTIONS : DIALOG_SECTIONS)).includes(s);
  const [current, setCurrent] = useControllableState<ColorValue | null>({
    value,
    defaultValue,
    onChange: (v) => {
      if (v) onValueChange?.(v);
    },
  });
  const [type, setType] = useControllableState<PaintType | undefined>({
    value: paintType,
    defaultValue: undefined,
    onChange: (t) => {
      if (t) onPaintTypeChange?.(t);
    },
  });
  const [tab, setTab] = useControllableState<PickerMode>({
    value: mode,
    defaultValue: 'custom',
    onChange: onModeChange,
  });
  const [added, setAdded] = useState<SwatchItem[]>([]);
  // The server and the first hydrating render treat the eyedropper as available, as the state did before the mount check.
  const canPick = useSyncExternalStore(
    subscribeNothing,
    () => 'EyeDropper' in window,
    () => true,
  );
  const [previewing, setPreviewing] = useState<ColorValue | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const typesRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const alphaRef = useRef<HTMLDivElement>(null);
  const mergedRootRef = useMergedRefs(rootRef, ref);

  const release = commitMode === 'release';
  /** A null value is a mixed selection: the plane, hex and alpha show no value. */
  const wholeMixed = current === null;
  const color = current ?? defaultValue;
  const shown = previewing ?? color;
  const isMixed = (f: ColorPickerField) =>
    flagged(mixed, f) || (wholeMixed && (f === 'plane' || f === 'hex' || f === 'alpha'));
  const isReadOnly = (f: ColorPickerField) => flagged(readOnly, f);
  const isDisabled = (f: ColorPickerField) => flagged(disabled, f);
  /** The slot wrapper of a part being written elsewhere carries the busy state as well. */
  const wrap = (f: ColorPickerField) =>
    isReadOnly(f) ? { 'aria-busy': true as const, 'data-readonly': true as const } : {};
  /** A readOnly gesture control never receives the pointer or the keys that move it. */
  const block = (f: ColorPickerField) =>
    isReadOnly(f)
      ? {
          onPointerDownCapture: (e: SyntheticEvent) => e.stopPropagation(),
          onKeyDownCapture: (e: KeyboardEvent) => {
            if (gestureKeys.has(e.key)) e.stopPropagation();
          },
        }
      : {};

  const hex = hsvToHex(shown);
  const opaque = `#${hex}`;
  const alphaPct = Math.round(shown.a * 100);
  const items = [...swatches, ...added];
  const picked = isMixed('swatches')
    ? ''
    : (items.find(
        (i) =>
          /^#[0-9a-fA-F]{6}$/.test(i.color) &&
          i.color.slice(1).toUpperCase() === hex &&
          color.a === 1 &&
          !wholeMixed,
      )?.id ?? '');
  useMixedValueText(hueRef, isMixed('hue'), labels.mixed);
  useMixedValueText(alphaRef, isMixed('alpha'), labels.mixed);

  /** A drag step: previewed in release mode, committed at once in live mode. */
  const change = (field: 'plane' | 'hue' | 'alpha', next: ColorValue): ColorPickerChange =>
    field === 'plane'
      ? { field, value: { s: next.s, v: next.v } }
      : { field, value: field === 'hue' ? next.h : next.a };
  const commitTo = (key: string, c: ColorPickerChange, next: ColorValue) => {
    contract.commit(key, c, () => setCurrent(next));
  };
  const step = (field: 'plane' | 'hue' | 'alpha', next: ColorValue) => {
    if (isReadOnly(field)) return;
    if (release) {
      setPreviewing(next);
      onPreviewChange?.(next);
    } else commitTo(field, change(field, next), next);
  };
  /** The end of a drag: one commit in release mode. */
  const finish = (field: 'plane' | 'hue' | 'alpha', next: ColorValue) => {
    if (isReadOnly(field) || !release) return;
    setPreviewing(null);
    commitTo(field, change(field, next), next);
    onPreviewChange?.(null);
  };

  const setHex = (digits: string) => {
    if (isReadOnly('hex')) return;
    const rgb = parseHex(digits);
    if (!rgb) return;
    const hsv = rgbToHsv(rgb);
    commitTo(
      'hex',
      { field: 'hex', value: digits.toUpperCase() },
      {
        h: hsv.s === 0 || hsv.v === 0 ? color.h : hsv.h,
        s: hsv.s,
        v: hsv.v,
        a: digits.length === 8 ? rgb.a / 100 : color.a,
      },
    );
  };
  const hexField = useHexInput({
    value: hex,
    mixed: isMixed('hex'),
    invalid: contract.isInvalid('hex'),
    disabled: isDisabled('hex'),
    readOnly: isReadOnly('hex'),
    commitMode,
    onValueChange: setHex,
    onDraftChange: (d) => {
      contract.draft('hex', d);
      onDraftChange?.({
        field: 'hex',
        text: d.text,
        value: d.value,
        error: d.error,
        dirty: d.dirty,
      });
    },
  });
  const pickSwatch = (id: string) => {
    if (isReadOnly('swatches')) return;
    const item = items.find((i) => i.id === id);
    const rgb = item ? resolveCssColor(item.color, rootRef.current) : null;
    if (!rgb) return;
    const hsv = rgbToHsv(rgb);
    commitTo(
      'swatches',
      { field: 'swatches', value: id },
      { h: hsv.s === 0 || hsv.v === 0 ? color.h : hsv.h, s: hsv.s, v: hsv.v, a: rgb.a / 100 },
    );
  };
  const eyedrop = async () => {
    if (isReadOnly('eyedropper')) return;
    const Api =
      'EyeDropper' in window && isEyeDropperApi(window.EyeDropper) ? window.EyeDropper : undefined;
    if (!Api) return;
    try {
      const rgb = parseHex((await new Api().open()).sRGBHex.slice(1));
      if (!rgb || isReadOnly('eyedropper')) return;
      const hsv = rgbToHsv(rgb);
      setCurrent({
        h: hsv.s === 0 || hsv.v === 0 ? color.h : hsv.h,
        s: hsv.s,
        v: hsv.v,
        a: color.a,
      });
    } catch {
      /* cancelled */
    }
  };
  const typeKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (isDisabled('paintType') || isReadOnly('paintType')) return;
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!delta) return;
    const nodes = [
      ...(typesRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? []),
    ];
    const at = nodes.findIndex((n) => n === document.activeElement);
    const next = nodes[(Math.max(at, 0) + delta + nodes.length) % nodes.length];
    if (!next) return;
    e.preventDefault();
    next.focus();
    const chosen = paintTypes.find((paint) => paint === next.dataset.type);
    if (chosen !== undefined)
      contract.commit('paintType', { field: 'paintType', value: chosen }, () => setType(chosen));
  };
  const keyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.key === 'Escape' && !e.defaultPrevented) onClose?.();
  };
  const withDropper = has('eyedropper');
  const showSliders = has('hue') || has('alpha') || withDropper;
  const typeMixed = isMixed('paintType');
  const previewMixed = isMixed('plane') || isMixed('hex');
  const tabbable = typeMixed ? 'solid' : (type ?? 'solid');
  const alphaFieldMixed = isMixed('alphaField') || isMixed('alpha');
  const alphaFieldDisabled = isDisabled('alphaField') || isDisabled('alpha');
  const alphaFieldReadOnly = isReadOnly('alphaField') || isReadOnly('alpha');
  const surface = variant ?? (embedded ? 'ghost' : 'solid');
  const rootClass = cn(
    colorPickerVariants({ embedded, variant: surface, shadow, size }),
    surface !== 'solid' && shadow && shadow !== 'lg' && shadowClass[shadow],
    radius && radius !== 'md' && blockRadiusClass[radius],
    className,
  );

  return (
    <div
      data-slot="color-picker"
      role={embedded ? 'group' : 'dialog'}
      aria-label={labels.dialog}
      data-embedded={embedded || undefined}
      className={rootClass}
      {...props}
      ref={mergedRootRef}
      {...(embedded ? defined({ onKeyDown }) : { tabIndex: -1, onKeyDown: keyDown })}
    >
      {!embedded && (
        <div data-slot="color-picker-header" className={colorPickerHeaderVariants()}>
          <div data-slot="color-picker-tabs" className="inline-flex" {...wrap('mode')}>
            <SegmentedControl
              aria-label={labels.tabsGroup}
              size="xs"
              value={isMixed('mode') ? '' : tab}
              disabled={isDisabled('mode')}
              onValueChange={(v) => {
                if (!isReadOnly('mode') && isPickerMode(v)) setTab(v);
              }}
              {...(isReadOnly('mode') ? busy : {})}
            >
              <SegmentedControlItem value="custom">{labels.tabs.custom}</SegmentedControlItem>
              <SegmentedControlItem value="tokens">{labels.tabs.tokens}</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <div data-slot="color-picker-close" className="ml-auto inline-flex">
            <IconButton label={labels.close} size="xs" onClick={() => onClose?.()}>
              <X />
            </IconButton>
          </div>
        </div>
      )}
      {tab === 'custom' || embedded ? (
        <>
          {has('types') && (
            <div
              ref={typesRef}
              data-slot="color-picker-types"
              role="radiogroup"
              aria-label={labels.typesGroup}
              onKeyDown={typeKeys}
              className={colorPickerTypesVariants()}
              data-mixed={typeMixed || undefined}
              {...wrap('paintType')}
            >
              {paintTypes.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  data-slot="color-picker-type"
                  data-type={t}
                  aria-checked={!typeMixed && type === t}
                  aria-label={labels.types[t]}
                  tabIndex={t === tabbable ? 0 : -1}
                  disabled={isDisabled('paintType')}
                  onClick={() => {
                    if (!isReadOnly('paintType'))
                      contract.commit('paintType', { field: 'paintType', value: t }, () =>
                        setType(t),
                      );
                  }}
                  className={colorPickerTypeVariants()}
                  {...(isReadOnly('paintType') ? busy : {})}
                >
                  {t === 'image' ? (
                    <ImageIcon aria-hidden />
                  ) : (
                    <span
                      data-slot="color-picker-glyph"
                      aria-hidden
                      className={colorPickerGlyphVariants({ kind: t })}
                    />
                  )}
                </button>
              ))}
            </div>
          )}
          <div
            data-slot="color-picker-body"
            className={colorPickerBodyVariants({ embedded, bodySize: size })}
          >
            {has('plane') && (
              <ColorPickerPlane
                data-mixed={isMixed('plane') || undefined}
                className="data-[mixed]:[&_[role=slider]]:opacity-0 data-[mixed]:[&_[role=slider]:focus-visible]:opacity-100"
                {...wrap('plane')}
                {...block('plane')}
                label={labels.plane}
                valueText={isMixed('plane') ? () => labels.mixed : labels.planeValueText}
                hue={shown.h}
                value={{ s: shown.s, v: shown.v }}
                pickedColor={opaque}
                disabled={isDisabled('plane')}
                onValueChange={(sv) => step('plane', { ...color, ...sv })}
                onValueCommit={(sv) => finish('plane', { ...color, ...sv })}
              />
            )}
            {showSliders && (
              <div
                data-slot="color-picker-sliders"
                className={colorPickerSlidersVariants({ picker: withDropper })}
              >
                {withDropper && (
                  <div
                    data-slot="color-picker-eyedropper"
                    className="inline-flex"
                    {...wrap('eyedropper')}
                  >
                    <IconButton
                      label={labels.eyedropper}
                      size="sm"
                      disabled={!canPick || isDisabled('eyedropper')}
                      data-mixed={isMixed('eyedropper') || undefined}
                      onClick={eyedrop}
                      {...(isReadOnly('eyedropper') ? busy : {})}
                    >
                      <Pipette />
                    </IconButton>
                  </div>
                )}
                <div data-slot="color-picker-tracks" className={colorPickerTracksVariants()}>
                  {has('hue') && (
                    <div
                      ref={hueRef}
                      data-slot="color-picker-hue"
                      data-mixed={isMixed('hue') || undefined}
                      className="flex"
                      {...wrap('hue')}
                      {...block('hue')}
                    >
                      <ColorTrackSlider
                        aria-label={labels.hue}
                        size="sm"
                        min={0}
                        max={360}
                        value={isMixed('hue') ? 0 : shown.h}
                        disabled={isDisabled('hue')}
                        gradient={hueRamp}
                        thumbColor={`hsl(${Math.round(shown.h)} 100% 50%)`}
                        onValueChange={(h) => step('hue', { ...color, h })}
                        onValueCommit={(h) => finish('hue', { ...color, h })}
                      />
                    </div>
                  )}
                  {has('alpha') && (
                    <div
                      ref={alphaRef}
                      data-slot="color-picker-alpha"
                      data-mixed={isMixed('alpha') || undefined}
                      className="flex"
                      {...wrap('alpha')}
                      {...block('alpha')}
                    >
                      <ColorTrackSlider
                        aria-label={labels.alpha}
                        alpha
                        size="sm"
                        min={0}
                        max={100}
                        value={isMixed('alpha') ? 0 : alphaPct}
                        disabled={isDisabled('alpha')}
                        gradient={`linear-gradient(90deg, transparent, ${opaque})`}
                        thumbColor={cssColor(hex, alphaPct)}
                        onValueChange={(a) => step('alpha', { ...color, a: a / 100 })}
                        onValueCommit={(a) => finish('alpha', { ...color, a: a / 100 })}
                      />
                    </div>
                  )}
                </div>
                <span
                  data-slot="color-picker-preview"
                  aria-hidden
                  data-mixed={previewMixed || undefined}
                  className={colorPickerPreviewVariants()}
                >
                  <span
                    className={colorPickerPreviewFillVariants({ mixed: previewMixed })}
                    style={cssVars({ '--picked': cssColor(hex, alphaPct) })}
                  />
                </span>
              </div>
            )}
            {has('fields') && (
              <div data-slot="color-picker-fields" className={colorPickerFieldsVariants()}>
                <button
                  data-slot="color-picker-format"
                  type="button"
                  aria-label={labels.format}
                  className={colorPickerFormatVariants()}
                >
                  {labels.hex}
                  <ChevronDown aria-hidden />
                </button>
                <div
                  data-slot="color-picker-hex"
                  className="min-w-0"
                  {...wrap('hex')}
                  {...contract.wrapAttrs('hex')}
                >
                  <Input
                    aria-label={labels.hex}
                    variant="outline"
                    prefix="#"
                    className={hexInputClass}
                    disabled={isDisabled('hex')}
                    invalid={hexField.invalid}
                    placeholder={isMixed('hex') ? labels.mixed : undefined}
                    aria-describedby={contract.describedBy('hex')}
                    data-field="hex"
                    data-dirty={contract.isDirty('hex') || undefined}
                    {...hexField.inputProps}
                    onFocus={() => {
                      if (!isReadOnly('hex') && !isDisabled('hex')) contract.focus('hex');
                    }}
                    onBlur={() => {
                      hexField.inputProps.onBlur();
                      if (!isReadOnly('hex') && !isDisabled('hex')) contract.blur('hex');
                    }}
                  />
                </div>
                <div
                  data-slot="color-picker-alpha-field"
                  className="w-picker-alpha-w"
                  {...wrap(isReadOnly('alphaField') ? 'alphaField' : 'alpha')}
                  {...contract.wrapAttrs('alphaField')}
                >
                  <NumberField
                    aria-label={labels.alphaField}
                    suffix="%"
                    min={0}
                    max={100}
                    value={alphaFieldMixed ? null : alphaPct}
                    placeholder={labels.mixed}
                    disabled={alphaFieldDisabled}
                    readOnly={alphaFieldReadOnly}
                    commitMode={commitMode}
                    {...contract.inputProps('alphaField', alphaFieldReadOnly || alphaFieldDisabled)}
                    onValueChange={(a) => {
                      commitTo(
                        'alphaField',
                        { field: 'alphaField', value: a },
                        { ...color, a: a / 100 },
                      );
                    }}
                    onDraftChange={(d) => {
                      contract.draft('alphaField', d);
                      onDraftChange?.({
                        field: 'alphaField',
                        text: d.text,
                        value: d.value,
                        error: d.error,
                        dirty: d.dirty,
                      });
                    }}
                    onPreviewChange={(a) => {
                      const next = a === null ? null : { ...color, a: a / 100 };
                      setPreviewing(next);
                      onPreviewChange?.(next);
                    }}
                  />
                </div>
              </div>
            )}
            {has('hsv') && labels.hsv !== undefined && (
              <div data-slot="color-picker-hsv" className="grid grid-cols-3 gap-4">
                {(
                  [
                    [
                      'hsvH',
                      labels.hsv.h,
                      labels.hsv.hShort,
                      shown.h,
                      360,
                      '°',
                      (n: number) => ({ ...color, h: n }),
                    ],
                    [
                      'hsvS',
                      labels.hsv.s,
                      labels.hsv.sShort,
                      shown.s * 100,
                      100,
                      '%',
                      (n: number) => ({ ...color, s: n / 100 }),
                    ],
                    [
                      'hsvV',
                      labels.hsv.v,
                      labels.hsv.vShort,
                      shown.v * 100,
                      100,
                      '%',
                      (n: number) => ({ ...color, v: n / 100 }),
                    ],
                  ] as const
                ).map(([key, name, letter, shownValue, max, unit, build]) => (
                  <div key={key} className="min-w-0" {...wrap(key)} {...contract.wrapAttrs(key)}>
                    <NumberField
                      aria-label={name}
                      label={letter}
                      suffix={unit}
                      min={0}
                      max={max}
                      value={wholeMixed || isMixed(key) ? null : Math.round(shownValue)}
                      placeholder={labels.mixed}
                      disabled={isDisabled(key)}
                      readOnly={isReadOnly(key)}
                      commitMode={commitMode}
                      {...contract.inputProps(key, isReadOnly(key) || isDisabled(key))}
                      onValueChange={(n) => {
                        commitTo(key, { field: key, value: n }, build(n));
                      }}
                      onDraftChange={(d) => {
                        contract.draft(key, d);
                        onDraftChange?.({
                          field: key,
                          text: d.text,
                          value: d.value,
                          error: d.error,
                          dirty: d.dirty,
                        });
                      }}
                      onPreviewChange={(n) => {
                        const next = n === null ? null : build(n);
                        setPreviewing(next);
                        onPreviewChange?.(next);
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
          {has('swatches') && (
            <div data-slot="color-picker-foot" className={colorPickerFootVariants()}>
              <div
                data-slot="color-picker-foot-head"
                className="flex items-center justify-between gap-8"
              >
                <span
                  data-slot="color-picker-foot-title"
                  className="text-caption font-medium text-text-tertiary"
                >
                  {labels.swatchesTitle}
                </span>
                <div data-slot="color-picker-add" className="inline-flex">
                  <IconButton
                    label={labels.addSwatch}
                    size="xs"
                    disabled={isDisabled('swatches')}
                    onClick={() => {
                      if (!isReadOnly('swatches'))
                        setAdded((a) => [
                          ...a,
                          { id: `added-${a.length + 1}`, color: opaque, label: opaque },
                        ]);
                    }}
                    {...(isReadOnly('swatches') ? busy : {})}
                  >
                    <Plus />
                  </IconButton>
                </div>
              </div>
              <ColorPickerSwatches
                data-mixed={isMixed('swatches') || undefined}
                data-disabled={isDisabled('swatches') || undefined}
                className="data-[disabled]:pointer-events-none data-[disabled]:[&_[role=radio]]:inset-ring data-[disabled]:[&_[role=radio]]:inset-ring-border-subtle data-[disabled]:[&_[data-slot=color-picker-swatch-dot]]:bg-text-disabled"
                inert={isDisabled('swatches') || undefined}
                {...wrap('swatches')}
                items={items}
                columns={9}
                value={picked}
                onValueChange={pickSwatch}
                aria-label={labels.swatchesTitle}
              />
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}

export declare namespace ColorPicker {
  export var Plane: typeof ColorPickerPlane;
  export var Swatches: typeof ColorPickerSwatches;
}

ColorPicker.Plane = ColorPickerPlane;
ColorPicker.Swatches = ColorPickerSwatches;

export interface ColorPickerPopoverProps extends ColorPickerProps {
  /** The element the picker hangs from, usually a ColorWell (rendered with asChild). */
  anchor: ReactNode;
  /** Controlled open state of the popover. */
  open?: boolean | undefined;
  /** Uncontrolled initial open state of the popover. */
  defaultOpen?: boolean | undefined;
  /** Called when the popover open state changes. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Preferred side of the anchor to place the popover. */
  side?: 'top' | 'bottom' | 'left' | 'right' | undefined;
  /** Alignment of the popover relative to the anchor. */
  align?: 'start' | 'center' | 'end' | undefined;
}

/** ColorPicker anchored to an element: opens on press, closes on Escape or outside press. */
export function ColorPickerPopover({
  anchor,
  open,
  defaultOpen,
  onOpenChange,
  side = 'bottom',
  align = 'start',
  onClose,
  className,
  ...props
}: ColorPickerPopoverProps): JSX.Element {
  const portalContainer = usePortalContainer();
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  return (
    <P.Root open={isOpen} onOpenChange={setIsOpen}>
      <P.Trigger asChild>{anchor}</P.Trigger>
      <P.Portal container={portalContainer}>
        <P.Content
          asChild
          side={side}
          align={align}
          sideOffset={10}
          collisionPadding={EDGE_GAP}
          onOpenAutoFocus={markAutomaticFocus}
          onCloseAutoFocus={markAutomaticFocus}
        >
          <ColorPicker
            {...props}
            className={cn(
              'max-h-(--radix-popover-content-available-height) overflow-y-auto overscroll-contain',
              className,
            )}
            onClose={() => {
              onClose?.();
              setIsOpen(false);
            }}
          />
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}
