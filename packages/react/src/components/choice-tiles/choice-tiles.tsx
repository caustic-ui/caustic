'use client';
import { Check } from '../../icons/index.ts';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Gap, Shadow } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import {
  choiceTilesCheckVariants,
  choiceTilesDescriptionVariants,
  choiceTilesIconVariants,
  choiceTilesItemVariants,
  choiceTilesVariants,
  type ChoiceTilesSelection,
  type ChoiceTilesVariant,
} from './choice-tiles.variants.ts';

type TilesType = 'single' | 'multiple';
type Columns = '1' | '2' | '3' | '4' | '5';
/** The tile sizes: height and type steps. */
type ChoiceTilesSize = 'xs' | 'sm' | 'md' | 'lg';

interface Ctx {
  type: TilesType;
  value: string | string[];
  select: (v: string) => void;
  disabled: boolean;
  check: boolean;
  variant: ChoiceTilesVariant | undefined;
  radius: BlockRadius | undefined;
  shadow: Shadow | undefined;
  size: ChoiceTilesSize | undefined;
  selection: ChoiceTilesSelection;
}
const TilesCtx = createContext<Ctx>({
  type: 'single',
  value: '',
  select: () => {},
  disabled: false,
  check: false,
  variant: undefined,
  radius: undefined,
  shadow: undefined,
  size: undefined,
  selection: 'invert',
});

/**
 * Common props (lib/common-props.ts) style every tile, unset = the tile default: variant = the tile face (outline), size = height and type (md), radius = corners (md), shadow = elevation (none).
 */
export interface ChoiceTilesProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'dir'
> {
  /** single = a radiogroup (one value); multiple = a group of checkboxes (a list of values). */
  type?: TilesType;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  /** Disables every tile. */
  disabled?: boolean;
  /** Space between tiles: auto (12) or a gap token none / xs 4 / sm 8 / md 12 / lg 16 / xl 24. */
  gap?: Gap;
  /** Tile face: surface (default, matte bg-surface) or outline (1px schematic tile). */
  variant?: ChoiceTilesVariant;
  /** How the chosen tile is marked. invert (default): an ink face with paper text. tint: a soft wash with a stronger edge. */
  selection?: ChoiceTilesSelection;
  /** Equal columns (default 4). */
  columns?: Columns;
  /** Corner check on the chosen tile. false (default): the inversion alone marks it; a chosen disabled tile always shows it. */
  check?: boolean;
  /** Corner radius of each tile (default md). */
  radius?: BlockRadius;
  /** Elevation shadow of each tile (default none). */
  shadow?: Shadow;
  /** Height and typography step for tiles (default md). */
  size?: ChoiceTilesSize;
}

const ARROWS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** One or several choices from a short set, as a grid of equal tiles that invert when chosen. One radiogroup (or checkbox group) with roving focus. */
export function ChoiceTiles({
  type = 'single',
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  columns = '4',
  check = false,
  gap,
  variant,
  radius,
  shadow,
  size,
  selection = 'invert',
  className,
  onKeyDown,
  children,
  ref: forwardedRef,
  ...props
}: ChoiceTilesProps): JSX.Element {
  const [current, setCurrent] = useControllableState<string | string[]>({
    value,
    defaultValue: defaultValue ?? (type === 'single' ? '' : []),
    onChange: onValueChange,
  });
  const ref = useRef<HTMLDivElement>(null);
  const select = useCallback(
    (v: string) => {
      if (type === 'single') setCurrent(v);
      else {
        const list = Array.isArray(current) ? current : [];
        setCurrent(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
      }
    },
    [type, current, setCurrent],
  );
  // Single: arrow keys choose the tile they move to, so the selection never lags behind roving focus. Multiple: every
  // checkbox is its own tab stop and Space toggles it.
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || type !== 'single' || disabled) return;
    const step = ARROWS[e.key];
    if (!step) return;
    const items = [
      ...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)') ?? []),
    ];
    if (!items.length) return;
    const i = items.findIndex((el) => el === document.activeElement);
    const next = items[(i + step + items.length) % items.length];
    e.preventDefault();
    next?.focus();
    if (next?.dataset.value !== undefined) setCurrent(next.dataset.value);
  };
  const tiles = useMemo(
    () => ({
      type,
      value: current,
      select,
      disabled,
      check,
      variant,
      radius,
      shadow,
      size,
      selection,
    }),
    [type, current, select, disabled, check, variant, radius, shadow, size, selection],
  );
  const mergedRef = useMergedRefs(ref, forwardedRef);
  return (
    <TilesCtx.Provider value={tiles}>
      <div
        role={type === 'single' ? 'radiogroup' : 'group'}
        aria-disabled={disabled || undefined}
        data-slot="choice-tiles"
        data-type={type}
        data-columns={columns}
        className={cn(choiceTilesVariants({ columns, gap }), className)}
        {...props}
        ref={mergedRef}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </TilesCtx.Provider>
  );
}

export interface ChoiceTilesItemProps extends Omit<
  ComponentProps<'button'>,
  'value' | 'title' | 'children' | 'type'
> {
  /** Identity of the option (the radio or checkbox value). */
  value: string;
  /** The tile name. */
  title: ReactNode;
  /** The caption under the name. */
  description?: ReactNode;
  /** Glyph above the name (the tile takes the glyph layout). Decorative. */
  icon?: ReactNode;
}

export function ChoiceTilesItem({
  value,
  title,
  description,
  icon,
  disabled,
  className,
  onClick,
  ...props
}: ChoiceTilesItemProps): JSX.Element {
  const ctx = useContext(TilesCtx);
  const multiple = ctx.type === 'multiple';
  const checked = multiple
    ? Array.isArray(ctx.value) && ctx.value.includes(value)
    : ctx.value === value;
  const off = disabled || ctx.disabled;
  // Roving focus (single): the chosen tile is the tab stop; with nothing chosen every tile is.
  const tabIndex = multiple || checked || !ctx.value ? 0 : -1;
  const choose = (e: Parameters<NonNullable<ComponentProps<'button'>['onClick']>>[0]) => {
    onClick?.(e);
    if (!e.defaultPrevented) ctx.select(value);
  };
  return (
    <button
      type="button"
      data-slot="choice-tiles-item"
      data-value={value}
      disabled={off}
      tabIndex={tabIndex}
      role={multiple ? 'checkbox' : 'radio'}
      aria-checked={checked}
      data-state={checked ? 'checked' : 'unchecked'}
      className={cn(
        choiceTilesItemVariants({
          glyph: icon !== null && icon !== undefined,
          variant: ctx.variant,
          radius: ctx.radius,
          shadow: ctx.shadow,
          size: ctx.size,
          selection: ctx.selection,
        }),
        className,
      )}
      onClick={choose}
      {...props}
    >
      {icon !== null && icon !== undefined && (
        <span
          data-slot="choice-tiles-icon"
          aria-hidden="true"
          className={choiceTilesIconVariants()}
        >
          {icon}
        </span>
      )}
      <span data-slot="choice-tiles-title" className="text-balance">
        {title}
      </span>
      {description !== null && description !== undefined && (
        <span
          data-slot="choice-tiles-description"
          className={choiceTilesDescriptionVariants({ selection: ctx.selection })}
        >
          {description}
        </span>
      )}
      {/* Under invert the inversion marks an enabled choice; a disabled tile drops it, so the check is its mark. */}
      {checked && (off || ctx.check) && (
        <span
          data-slot="choice-tiles-check"
          aria-hidden="true"
          className={choiceTilesCheckVariants()}
        >
          <Check />
        </span>
      )}
    </button>
  );
}
