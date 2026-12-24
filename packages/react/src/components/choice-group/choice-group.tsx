'use client';
import { Check } from '../../icons/index.ts';
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Gap } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import {
  choiceGroupAnswerDescriptionVariants,
  choiceGroupAnswerIndicatorVariants,
  choiceGroupAnswerVariants,
  choiceGroupCardDescriptionVariants,
  choiceGroupCardIndicatorVariants,
  choiceGroupCardIndicatorWrapVariants,
  choiceGroupCardTitleVariants,
  choiceGroupCardVariants,
  choiceGroupIconVariants,
  choiceGroupPriceUnitVariants,
  choiceGroupPriceVariants,
  choiceGroupQuestionVariants,
  choiceGroupVariants,
  type ChoiceGroupVariant,
  type ChoiceLayout,
  type ChoiceSelection,
} from './choice-group.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

type ChoiceType = 'single' | 'multiple';
type Columns = 'auto' | '1' | '2' | '3' | '4' | '5';
/** The item sizes: the padding and type steps of a card, tile or answer. */
type ChoiceSize = 'xs' | 'sm' | 'md' | 'lg';

interface Ctx {
  layout: ChoiceLayout;
  type: ChoiceType;
  value: string | string[];
  select: (v: string) => void;
  disabled: boolean;
  variant: ChoiceGroupVariant | undefined;
  radius: BlockRadius | undefined;
  size: ChoiceSize | undefined;
  selection: ChoiceSelection;
}
const GroupCtx = createContext<Ctx>({
  layout: 'answer',
  type: 'single',
  value: '',
  select: () => {},
  disabled: false,
  variant: undefined,
  radius: undefined,
  size: undefined,
  selection: 'invert',
});

/**
 * Common props (lib/common-props.ts) style every item, unset = the layout's own default: variant = the item face
 * (outline in every layout), size = padding and type (md), radius = item corners (md). A grid of equal tiles is
 * ChoiceTiles.
 */
export interface ChoiceGroupProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'dir'
> {
  /** answer (default) = rows of an indicator, a label and a hint under a question; card = whole-card options with a title, description and price. */
  layout?: ChoiceLayout;
  /** single = a radiogroup (one value); multiple = a group of checkboxes (a list of values). */
  type?: ChoiceType;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  /** Disables every item. */
  disabled?: boolean;
  /** Space between items: auto (the layout's own gap) or a gap token none / xs 4 / sm 8 / md 12 / lg 16 / xl 24. */
  gap?: Gap;
  /** Item face: surface (default, borderless matte bg-surface) or outline (1px schematic hairline). */
  variant?: ChoiceGroupVariant;
  /** How the chosen item is marked. invert (default): an ink face with paper text. tint: a soft wash with a stronger
   *  edge and no inversion, for a short list of choices where an ink block would be too loud. */
  selection?: ChoiceSelection;
  /** Equal columns. auto = the layout's own: card auto-fit at a 180px minimum, answer 1. */
  columns?: Columns;
  /** Corner radius of each item (default md). */
  radius?: BlockRadius;
  /** Padding and typography step for items (default md). */
  size?: ChoiceSize;
  /** Labels the group and renders above the items in the UI sans family (the prompt question). */
  question?: ReactNode;
}

const ARROWS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** One or several choices from a set, as answer rows or cards. One radiogroup (or checkbox group) with roving focus. */
export function ChoiceGroup({
  layout,
  type = 'single',
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  columns,
  gap,
  question,
  variant,
  radius,
  size,
  selection = 'invert',
  className,
  onKeyDown,
  children,
  ref: forwardedRef,
  ...props
}: ChoiceGroupProps): JSX.Element {
  const resolved: ChoiceLayout = layout ?? 'answer';
  const [current, setCurrent] = useControllableState<string | string[]>({
    value,
    defaultValue: defaultValue ?? (type === 'single' ? '' : []),
    onChange: onValueChange,
  });
  const ref = useRef<HTMLDivElement>(null);
  const questionId = useId();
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
  // Single: arrow keys choose the item they move to, so the selection never lags behind roving focus. Multiple: every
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
  const cols = columns ?? 'auto';
  const named =
    question !== null &&
    question !== undefined &&
    (props['aria-label'] === null || props['aria-label'] === undefined) &&
    (props['aria-labelledby'] === null || props['aria-labelledby'] === undefined);
  const group = useMemo(
    () => ({
      layout: resolved,
      type,
      value: current,
      select,
      disabled,
      variant,
      radius,
      size,
      selection,
    }),
    [resolved, type, current, select, disabled, variant, radius, size, selection],
  );
  const mergedRef = useMergedRefs(ref, forwardedRef);
  return (
    <GroupCtx.Provider value={group}>
      <div
        role={type === 'single' ? 'radiogroup' : 'group'}
        aria-disabled={disabled || undefined}
        aria-labelledby={named ? questionId : undefined}
        data-slot="choice-group"
        data-layout={resolved}
        data-type={type}
        data-columns={cols}
        className={cn(choiceGroupVariants({ layout: resolved, columns: cols, gap }), className)}
        {...props}
        ref={mergedRef}
        onKeyDown={handleKeyDown}
      >
        {question !== null && question !== undefined && (
          <span
            id={questionId}
            data-slot="choice-group-question"
            className={choiceGroupQuestionVariants()}
          >
            {question}
          </span>
        )}
        {children}
      </div>
    </GroupCtx.Provider>
  );
}

export interface ChoiceGroupItemProps extends Omit<
  ComponentProps<'button'>,
  'value' | 'title' | 'children' | 'type'
> {
  /** Identity of the option (the radio or checkbox value). */
  value: string;
  /** Option name: answer label, card title. */
  title: ReactNode;
  /** Answer: the hint under the label; card: one line under the title. */
  description?: ReactNode;
  /** Glyph before the title on a card. Decorative. */
  icon?: ReactNode;
  /** Card: large figure on its own row. */
  price?: ReactNode;
  /** Card: unit after the figure, e.g. " / month". */
  priceUnit?: ReactNode;
}

export function ChoiceGroupItem({
  value,
  title,
  description,
  icon,
  price,
  priceUnit,
  disabled,
  className,
  onClick,
  ...props
}: ChoiceGroupItemProps): JSX.Element {
  const ctx = useContext(GroupCtx);
  const multiple = ctx.type === 'multiple';
  const checked = multiple
    ? Array.isArray(ctx.value) && ctx.value.includes(value)
    : ctx.value === value;
  const off = disabled || ctx.disabled;
  const role = multiple ? 'checkbox' : 'radio';
  // Roving focus (single): the chosen item is the tab stop; with nothing chosen every item is.
  const tabIndex = multiple || checked || !ctx.value ? 0 : -1;
  const choose = (e: Parameters<NonNullable<ComponentProps<'button'>['onClick']>>[0]) => {
    onClick?.(e);
    if (!e.defaultPrevented) ctx.select(value);
  };
  const common = {
    'data-layout': ctx.layout,
    'data-value': value,
    disabled: off,
    tabIndex,
  } as const;
  const state = {
    role,
    'aria-checked': checked,
    'data-state': checked ? 'checked' : 'unchecked',
  } as const;

  if (ctx.layout === 'card') {
    return (
      <button
        type="button"
        data-slot="choice-group-item"
        {...common}
        {...state}
        data-type={role}
        data-variant={ctx.variant ?? emphasisDefault.ChoiceGroup}
        className={cn(
          choiceGroupCardVariants({
            variant: ctx.variant,
            size: ctx.size,
            radius: ctx.radius,
            selection: ctx.selection,
          }),
          className,
        )}
        onClick={choose}
        {...props}
      >
        <b
          data-slot="choice-group-title"
          className={cn(
            choiceGroupCardTitleVariants({ size: ctx.size, selection: ctx.selection }),
            icon !== null && icon !== undefined && 'flex items-center gap-icon-text',
          )}
        >
          {icon !== null && icon !== undefined && (
            <span
              data-slot="choice-group-icon"
              aria-hidden="true"
              className={choiceGroupIconVariants()}
            >
              {icon}
            </span>
          )}
          {title}
        </b>
        <span className={choiceGroupCardIndicatorWrapVariants({ size: ctx.size })}>
          <span
            aria-hidden
            data-slot="choice-group-indicator"
            className={choiceGroupCardIndicatorVariants({ selection: ctx.selection })}
          >
            <span
              data-slot="choice-group-indicator-dot"
              className="size-radio-dot rounded-full bg-current opacity-0 group-data-[state=checked]/choice:opacity-100 group-data-[state=checked]/choice:animate-pop group-data-[type=checkbox]/choice:hidden"
            />
            <Check className="hidden opacity-0 group-data-[type=checkbox]/choice:block group-data-[state=checked]/choice:opacity-100 group-data-[state=checked]/choice:animate-pop" />
          </span>
        </span>
        {description !== null && description !== undefined && (
          <span
            data-slot="choice-group-description"
            className={choiceGroupCardDescriptionVariants({
              size: ctx.size,
              selection: ctx.selection,
            })}
          >
            {description}
          </span>
        )}
        {price !== null && price !== undefined && (
          <span
            data-slot="choice-group-price"
            className={choiceGroupPriceVariants({ selection: ctx.selection })}
          >
            {price}
            {priceUnit !== null && priceUnit !== undefined && (
              <small
                data-slot="choice-group-price-unit"
                className={choiceGroupPriceUnitVariants({ selection: ctx.selection })}
              >
                {priceUnit}
              </small>
            )}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      data-slot="choice-group-item"
      {...common}
      {...state}
      className={cn(
        choiceGroupAnswerVariants({
          variant: ctx.variant,
          size: ctx.size,
          radius: ctx.radius,
          selection: ctx.selection,
        }),
        className,
      )}
      onClick={choose}
      {...props}
    >
      <span className="inline-flex h-lh shrink-0 items-center">
        <span
          data-slot="choice-group-indicator"
          aria-hidden="true"
          className={choiceGroupAnswerIndicatorVariants({
            type: ctx.type,
            selection: ctx.selection,
          })}
        >
          {checked &&
            (multiple ? (
              <Check aria-hidden className="size-icon-sm stroke-3 animate-pop" />
            ) : (
              <span className="size-radio-dot rounded-full bg-current animate-pop" />
            ))}
        </span>
      </span>
      <span data-slot="choice-group-title" className="block">
        {title}
        {description !== null && description !== undefined && (
          <span
            data-slot="choice-group-description"
            className={choiceGroupAnswerDescriptionVariants({
              size: ctx.size,
              selection: ctx.selection,
            })}
          >
            {description}
          </span>
        )}
      </span>
    </button>
  );
}
