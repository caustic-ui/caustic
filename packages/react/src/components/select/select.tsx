'use client';
import * as RS from '@radix-ui/react-select';
import { Check } from '../../icons/index.ts';
import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  type JSX,
} from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import { usePortalContainer } from '../../lib/portal-container.ts';
import { defined } from '../../lib/defined.ts';
import { ANCHOR_GAP } from '../../lib/floating.ts';
import type { Size } from '../../lib/common-props.ts';
import type { FieldVariant } from '../../lib/field-face.ts';
import type { Variants } from 'motion/react';
import { AnimatePresence, DUR, EASE, motion, motionStyle, useIsPresent } from '../../lib/motion.ts';
import { surfaceVariantsOf, useMotionReduced } from '../../lib/motion-presets.tsx';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useRovingItems } from '../../hooks/use-roving-items.ts';
import {
  menuHeadingVariants,
  menuItemVariants,
  menuSeparatorVariants,
  menuSurfaceVariants,
} from '../menu/menu.variants.ts';
import { useFieldContext } from '../field/field-context.ts';
import { PickerTrigger, PickerTriggerChevron } from '../picker-trigger/picker-trigger.tsx';
import {
  selectCheckVariants,
  selectOptionVariants,
  selectTriggerVariants,
} from './select.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** The field-family sizes: trigger heights sm 32, md 36, lg 40. */
type SelectSize = Extract<Size, 'sm' | 'md' | 'lg'>;
type SelectVariant = FieldVariant;
interface SelectContextValue {
  inline: boolean;
  value: string;
  choose: (value: string) => void;
  size: SelectSize | undefined;
  reduced: boolean;
}
const SelectContext = createContext<SelectContextValue>({
  inline: false,
  value: '',
  choose: () => {},
  size: undefined,
  reduced: false,
});
interface SelectGroupContextValue {
  defaultId: string;
  setHeadingId: Dispatch<SetStateAction<string | undefined>>;
}
const GroupContext = createContext<SelectGroupContextValue | null>(null);

export interface SelectOptionProps extends Omit<ComponentProps<'div'>, 'children' | 'onSelect'> {
  /** Option value committed when selected. */
  value: string;
  /** Marks the option as chosen regardless of the Select value (fixtures use it on the first option). */
  selected?: boolean;
  /** Prevents selecting or navigating to the option. */
  disabled?: boolean;
  /** Option label content. */
  children?: ReactNode;
}

/** variant styles the trigger as a field; size steps its height. The listbox is the Menu surface in every case. */
export interface SelectProps extends Omit<
  ComponentProps<'button'>,
  'value' | 'defaultValue' | 'onChange' | 'placeholder' | 'name' | 'children'
> {
  /** Field face, as in Input: soft (default), ghost, or outline. Unset inside a Field = the Field's variant. */
  variant?: SelectVariant | undefined;
  /** Trigger height: sm 32, md 36 (default), lg 40. */
  size?: SelectSize | undefined;
  /** The chosen option value. null = no selection: the trigger shows the placeholder. */
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Shown in the trigger while there is no value (e.g. Select a country). */
  placeholder?: ReactNode;
  disabled?: boolean;
  /** Danger trigger edge. */
  invalid?: boolean;
  /** Form field name for the hidden native select. */
  name?: string;
  /** Render the listbox in place, directly after the trigger, without portal or positioning. */
  inline?: boolean;
  /** SelectOption prop used by fixtures; ignored on Select itself. */
  selected?: boolean;
  /** Class names for the listbox surface (props and className otherwise go to the trigger). */
  listboxClassName?: string;
  /** SelectOption and SelectGroup children. */
  children?: ReactNode;
}

/**
 * The listbox enter and exit. The surface opens from the trigger side (its transform-origin follows the Radix placement, so it
 * grows from the trigger whether it opens below or above) with a short fade and a 4% scale, and the options are already in
 * place: there is no stagger, so the list never shows an empty box. The exit is the shorter fade. Reduced motion: the
 * shared preset, which shows and hides the list at once.
 */
function listboxVariantsOf(reduced: boolean): Variants {
  if (reduced) return surfaceVariantsOf(true);
  return {
    hidden: { opacity: 0, scale: 0.96 },
    shown: { opacity: 1, scale: 1, transition: { duration: DUR.enter, ease: EASE.enter } },
    gone: { opacity: 0, transition: { duration: DUR.exit, ease: EASE.exit } },
  };
}

const OPTIONS = '[role="option"]:not([aria-disabled="true"])';

/** The props an option element is read by: its value and its label. */
interface OptionElementProps {
  value?: string;
  children?: ReactNode;
}

/** Text of the option whose value is `value`, found in the static children tree (inline mode only). */
function labelOf(children: ReactNode, value: string): ReactNode {
  let found: ReactNode = null;
  const walk = (nodes: ReactNode) =>
    Children.forEach(nodes, (node) => {
      if ((found !== null && found !== undefined) || !isValidElement<OptionElementProps>(node))
        return;
      if (typeof node.props.value === 'string' && node.props.value === value)
        found = node.props.children;
      else walk(node.props.children);
    });
  walk(children);
  return found;
}

/**
 * The inline listbox. It reads its exit state from the AnimatePresence above it: while it fades out it is inert and
 * hidden from assistive tech. Motion's own drag handlers are left out, since they would replace the DOM ones.
 */
function InlineListbox({
  children,
  style,
  ...props
}: Omit<ComponentProps<'div'>, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'>) {
  const present = useIsPresent();
  const reduced = useMotionReduced();
  return (
    <motion.div
      variants={listboxVariantsOf(reduced)}
      initial="hidden"
      animate="shown"
      exit="gone"
      {...defined(props)}
      {...defined({ style: motionStyle(style) })}
      data-state={present ? 'open' : 'closed'}
      inert={!present || undefined}
      aria-hidden={!present || undefined}
    >
      {children}
    </motion.div>
  );
}

/** Chooses one value from a short list. The listbox is the Menu surface with role="option" items. */
export function Select({
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  placeholder,
  disabled,
  invalid,
  name,
  inline = false,
  selected: _selected,
  listboxClassName,
  variant,
  size: sizeProp,
  className,
  children,
  onClick,
  id,
  ref,
  ...props
}: SelectProps): JSX.Element {
  const portalContainer = usePortalContainer();
  const [val, setVal] = useControllableState<string>({
    value: value === null ? '' : value,
    defaultValue: defaultValue ?? '',
    onChange: onValueChange,
  });
  const [isOpen, setOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const reduced = useMotionReduced();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  // motion/react animates the listbox, so its CSS enter and exit are off.
  const surface = menuSurfaceVariants({ enter: 'none' });
  const field = useFieldContext();
  const size = sizeProp ?? field?.size;
  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = disabled ?? field?.disabled ?? false;
  const mergedTriggerRef = useMergedRefs(triggerRef, ref);
  const trigger = selectTriggerVariants({
    variant: variant ?? field?.variant ?? emphasisDefault.Select,
    size,
  });
  const onKeyDown = useRovingItems({
    selector: OPTIONS,
    onEscape: () => {
      setOpen(false);
      triggerRef.current?.focus();
    },
    onTab: () => setOpen(false),
  });
  const choose = useCallback(
    (next: string) => {
      setVal(next);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [setVal, setOpen],
  );
  const ctxValue = useMemo<SelectContextValue>(
    () => ({ inline, value: val, choose, size, reduced }),
    [inline, val, choose, size, reduced],
  );

  if (!inline) {
    return (
      <SelectContext.Provider value={ctxValue}>
        {/* The Select owns the value (controlled or not), so the trigger label follows every choice even while the listbox is unmounted. */}
        <RS.Root
          {...defined({ disabled: isDisabled, name })}
          value={val}
          onValueChange={setVal}
          open={isOpen}
          onOpenChange={setOpen}
        >
          <RS.Trigger asChild>
            <PickerTrigger
              id={id ?? field?.id}
              data-slot="select-trigger"
              variant="bare"
              {...defined({ size })}
              trailing={<PickerTriggerChevron />}
              invalid={isInvalid}
              disabled={isDisabled}
              aria-describedby={field?.describedBy}
              aria-required={field?.required || undefined}
              className={cn(
                trigger,
                '[&[data-placeholder]_[data-slot=picker-trigger-value]]:text-text-tertiary',
                className,
              )}
              onClick={onClick}
              {...props}
              ref={mergedTriggerRef}
            >
              {/* The listbox mounts only while open (it animates in and out), so Radix cannot copy the chosen item's text
                  while closed. The label is read from the static children instead. */}
              <RS.Value placeholder={placeholder}>
                {val ? labelOf(children, val) : undefined}
              </RS.Value>
            </PickerTrigger>
          </RS.Trigger>
          <RS.Portal container={portalContainer}>
            {/* forceMount keeps the content mounted while the exit plays. AnimatePresence removes it when the exit ends. */}
            <AnimatePresence>
              {isOpen && (
                <RS.Content
                  key="select"
                  forceMount
                  asChild
                  position="popper"
                  sideOffset={ANCHOR_GAP}
                >
                  <motion.div
                    data-slot="select"
                    variants={listboxVariantsOf(reduced)}
                    initial="hidden"
                    animate="shown"
                    exit="gone"
                    className={cn(
                      surface,
                      'z-60 min-w-[var(--radix-select-trigger-width)] max-w-modal-sm max-h-(--radix-select-content-available-height) origin-(--radix-select-content-transform-origin) overflow-y-auto p-tray',
                      listboxClassName,
                    )}
                  >
                    <RS.Viewport className="flex flex-col gap-options">{children}</RS.Viewport>
                  </motion.div>
                </RS.Content>
              )}
            </AnimatePresence>
          </RS.Portal>
        </RS.Root>
      </SelectContext.Provider>
    );
  }

  const label = val ? labelOf(children, val) : null;
  return (
    <SelectContext.Provider value={ctxValue}>
      <PickerTrigger
        id={id ?? field?.id}
        data-slot="select-trigger"
        variant="bare"
        {...defined({ size })}
        role="combobox"
        trailing={<PickerTriggerChevron />}
        open={isOpen}
        invalid={isInvalid}
        disabled={isDisabled}
        aria-haspopup="listbox"
        aria-controls={isOpen ? listId : undefined}
        aria-describedby={field?.describedBy}
        aria-required={field?.required || undefined}
        placeholder={placeholder}
        className={cn(trigger, className)}
        {...props}
        ref={mergedTriggerRef}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) setOpen(!isOpen);
        }}
      >
        {label}
      </PickerTrigger>
      <AnimatePresence>
        {isOpen && (
          <InlineListbox
            key="select"
            id={listId}
            role="listbox"
            tabIndex={-1}
            data-slot="select"
            data-inline=""
            aria-label={typeof props['aria-label'] === 'string' ? props['aria-label'] : undefined}
            className={cn(
              surface,
              'flex flex-col gap-options p-tray data-[state=closed]:pointer-events-none',
              listboxClassName,
            )}
            onKeyDown={onKeyDown}
          >
            {children}
          </InlineListbox>
        )}
      </AnimatePresence>
    </SelectContext.Provider>
  );
}

/** One choice (menu item anatomy, role option). */
export function SelectOption({
  value,
  selected,
  disabled = false,
  className,
  children,
  onFocus,
  onBlur,
  onPointerMove,
  onClick,
  onKeyDown,
  ...props
}: SelectOptionProps): JSX.Element {
  const ctx = useContext(SelectContext);
  const [highlighted, setHighlighted] = useState(false);
  const chosen = selected ?? (ctx.value !== '' && ctx.value === value);
  // Option rows share the trigger's size name: field and option row heights match (32 / 36 / 40 / 44).
  const classes = cn(
    menuItemVariants({ size: ctx.size ?? 'md' }),
    selectOptionVariants(),
    className,
  );
  if (!ctx.inline) {
    return (
      <RS.Item
        asChild
        data-slot="select-option"
        value={value}
        disabled={disabled}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        onPointerMove={onPointerMove}
        data-selected={chosen ? '' : undefined}
        title={typeof children === 'string' ? children : undefined}
        {...props}
      >
        <div className={cn(classes, 'group')}>
          <RS.ItemText>
            <span data-slot="select-option-label" className="block min-w-0 truncate">
              {children}
            </span>
          </RS.ItemText>
          {selected ? (
            <span
              data-slot="select-check"
              aria-hidden="true"
              className={selectCheckVariants({ size: ctx.size })}
            >
              <Check />
            </span>
          ) : (
            <RS.ItemIndicator
              data-slot="select-check"
              aria-hidden="true"
              className={selectCheckVariants({ size: ctx.size })}
            >
              <Check />
            </RS.ItemIndicator>
          )}
        </div>
      </RS.Item>
    );
  }
  const choose = () => {
    if (!disabled) ctx.choose(value);
  };
  return (
    <div
      role="option"
      tabIndex={-1}
      aria-selected={chosen}
      aria-disabled={disabled || undefined}
      data-slot="select-option"
      data-selected={chosen ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-highlighted={highlighted ? '' : undefined}
      className={cn(classes, 'group')}
      onFocus={(e) => {
        setHighlighted(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setHighlighted(false);
        onBlur?.(e);
      }}
      onPointerMove={(e) => {
        if (!disabled && document.activeElement !== e.currentTarget) e.currentTarget.focus();
        onPointerMove?.(e);
      }}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) choose();
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          choose();
        }
      }}
      {...props}
    >
      <span
        data-slot="select-option-label"
        className="min-w-0 truncate"
        title={typeof children === 'string' ? children : undefined}
      >
        {children}
      </span>
      {chosen && (
        <span
          data-slot="select-check"
          aria-hidden="true"
          className={selectCheckVariants({ size: ctx.size })}
        >
          <Check />
        </span>
      )}
    </div>
  );
}

export function SelectGroup({ children, ...props }: ComponentProps<'div'>): JSX.Element {
  const defaultId = useId();
  const [headingId, setHeadingId] = useState<string | undefined>(undefined);
  const ctx = useContext(SelectContext);
  const groupCtx = useMemo<SelectGroupContextValue>(
    () => ({ defaultId, setHeadingId }),
    [defaultId],
  );
  return (
    <GroupContext.Provider value={groupCtx}>
      {ctx.inline ? (
        <div role="group" aria-labelledby={headingId} data-slot="select-group" {...props}>
          {children}
        </div>
      ) : (
        <RS.Group data-slot="select-group" aria-labelledby={headingId} {...props}>
          {children}
        </RS.Group>
      )}
    </GroupContext.Provider>
  );
}

export function SelectHeading({ className, id, ...props }: ComponentProps<'div'>): JSX.Element {
  const group = useContext(GroupContext);
  const ctx = useContext(SelectContext);
  const resolvedId = id ?? group?.defaultId;
  useLayoutEffect(() => {
    if (!group || !resolvedId) return undefined;
    group.setHeadingId(resolvedId);
    return () => {
      group.setHeadingId((prev) => (prev === resolvedId ? undefined : prev));
    };
  }, [group, resolvedId]);
  return (
    <div
      data-slot="select-heading"
      id={resolvedId}
      className={cn(menuHeadingVariants({ size: ctx.size ?? 'md' }), 'text-small', className)}
      {...props}
    />
  );
}

export function SelectSeparator({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  return (
    <div
      aria-hidden="true"
      data-slot="select-separator"
      className={cn(menuSeparatorVariants(), className)}
      {...props}
    />
  );
}
