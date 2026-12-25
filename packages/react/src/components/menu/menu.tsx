'use client';
import * as DM from '@radix-ui/react-dropdown-menu';
import { Check } from '../../icons/index.ts';
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type ComponentProps,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  type JSX,
} from 'react';
import { markAutomaticFocus } from '../../lib/automatic-focus.ts';
import { cn } from '../../lib/cn.ts';
import { usePortalContainer } from '../../lib/portal-container.ts';
import type { BlockRadius, Shadow } from '../../lib/common-props.ts';
import { defined } from '../../lib/defined.ts';
import { EDGE_GAP } from '../../lib/floating.ts';
import { AnimatePresence, motion, motionStyle, useIsPresent } from '../../lib/motion.ts';
import {
  surfaceItemVariantsOf,
  surfaceVariantsOf,
  useMotionReduced,
} from '../../lib/motion-presets.tsx';
import { ToneScopeContext } from '../../lib/tone-scope.ts';
import { useRovingItems } from '../../hooks/use-roving-items.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import {
  menuCheckVariants,
  menuDescriptionVariants,
  menuEndVariants,
  menuFloatingBound,
  menuHeadingVariants,
  menuIconVariants,
  menuTextVariants,
  menuItemVariants,
  menuSeparatorVariants,
  menuSurfaceVariants,
} from './menu.variants.ts';

/** Item height and type of every MenuItem: xs, sm, md, lg. */
type MenuSize = 'xs' | 'sm' | 'md' | 'lg';

interface MenuContextValue {
  inline: boolean;
  close: () => void;
  size: MenuSize;
  reduced: boolean;
}
const MenuContext = createContext<MenuContextValue>({
  inline: false,
  close: () => {},
  size: 'xs',
  reduced: false,
});
interface MenuGroupContextValue {
  defaultId: string;
  setHeadingId: Dispatch<SetStateAction<string | undefined>>;
}
const GroupContext = createContext<MenuGroupContextValue | null>(null);

export interface MenuItemProps extends Omit<ComponentProps<'button'>, 'onSelect' | 'color'> {
  /** Marks the chosen item (fill-selected); sets aria-checked on radio / checkbox roles, which also draw a trailing check (an empty box when not chosen, so the end content lines up). */
  selected?: boolean;
  /** Destructive item: the label and icon take the danger text colour; the hover and highlight take danger-wash. */
  danger?: boolean;
  /** Not activatable; label, icon and end take the disabled-text colour and the danger colour drops. */
  disabled?: boolean;
  /** Leading icon or swatch. */
  icon?: ReactNode;
  /** One line after the label on the same baseline (caption, tertiary), cut with an ellipsis before the label. The row keeps its height; for a longer explanation use the `end` slot or a Popover. */
  description?: ReactNode;
  /** Trailing meta text or Kbd chord. */
  end?: ReactNode;
  /** Activated by pointer, Enter or Space. Call preventDefault() to keep the menu open. */
  onSelect?: (event: Event) => void;
}

export interface MenuProps extends Omit<ComponentProps<'div'>, 'onSelect' | 'dir'> {
  /** Corner radius of the surface. Default md. */
  radius?: BlockRadius;
  /** Elevation of the surface. Default md. */
  shadow?: Shadow;
  /** Height and type of every MenuItem. Default md. */
  size?: MenuSize;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the menu (rendered with asChild). A field-looking trigger is a PickerTrigger. */
  trigger?: ReactNode;
  side?: 'top' | 'bottom';
  align?: 'start' | 'center' | 'end';
  /** Render the surface in place, open, without portal, positioning or outside-press dismissal. */
  inline?: boolean;
}

const ITEMS = '[role^="menuitem"]:not([aria-disabled="true"])';

/**
 * The inline surface. It reads its exit state from the AnimatePresence above it: while it fades out it is inert and
 * hidden from assistive tech. Motion's own drag handlers are left out, since they would replace the DOM ones.
 */
function InlineSurface({
  children,
  style,
  ...props
}: Omit<ComponentProps<'div'>, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'>) {
  const present = useIsPresent();
  const reduced = useMotionReduced();
  return (
    <motion.div
      variants={surfaceVariantsOf(reduced)}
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

/** Floating menu. radius and shadow style the matte raised surface; size sets the item height of every MenuItem. */
export function Menu({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  side = 'bottom',
  align = 'start',
  inline = false,
  radius,
  shadow,
  size = 'md',
  className,
  children,
  onDrag: _onDrag,
  onDragStart: _onDragStart,
  onDragEnd: _onDragEnd,
  onAnimationStart: _onAnimationStart,
  ...props
}: MenuProps): JSX.Element {
  const portalContainer = usePortalContainer();
  // A floating menu starts closed, as Radix does. An inline one (a specimen) starts open.
  const [isOpen, setOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen ?? inline,
    onChange: onOpenChange,
  });
  const reduced = useMotionReduced();
  const close = useCallback(() => setOpen(false), [setOpen]);
  const onKeyDown = useRovingItems({
    selector: ITEMS,
    onEscape: close,
    onTab: close,
    onKeyDown: props.onKeyDown,
  });
  // motion/react animates the surface, so its CSS enter is off.
  const surface = menuSurfaceVariants({
    radius,
    shadow,
    enter: 'none',
  });

  const floatingContext = useMemo<MenuContextValue>(
    () => ({ inline: false, close: () => {}, size, reduced }),
    [size, reduced],
  );
  const inlineContext = useMemo<MenuContextValue>(
    () => ({ inline: true, close, size, reduced }),
    [close, size, reduced],
  );

  if (!inline) {
    return (
      <MenuContext.Provider value={floatingContext}>
        <DM.Root open={isOpen} onOpenChange={setOpen}>
          {trigger !== null && trigger !== undefined && <DM.Trigger asChild>{trigger}</DM.Trigger>}
          {/* The portal and the content stay mounted while the exit plays. AnimatePresence removes the content when the exit ends. */}
          <DM.Portal forceMount container={portalContainer}>
            <AnimatePresence>
              {isOpen && (
                <DM.Content
                  key="menu"
                  forceMount
                  asChild
                  side={side}
                  align={align}
                  sideOffset={6}
                  collisionPadding={EDGE_GAP}
                  onCloseAutoFocus={markAutomaticFocus}
                  {...props}
                >
                  <motion.div
                    data-slot="menu"
                    variants={surfaceVariantsOf(reduced)}
                    initial="hidden"
                    animate="shown"
                    exit="gone"
                    className={cn(
                      surface,
                      menuFloatingBound,
                      'z-60 flex flex-col gap-4 origin-(--radix-dropdown-menu-content-transform-origin)',
                      className,
                    )}
                  >
                    <ToneScopeContext value={null}>{children}</ToneScopeContext>
                  </motion.div>
                </DM.Content>
              )}
            </AnimatePresence>
          </DM.Portal>
        </DM.Root>
      </MenuContext.Provider>
    );
  }

  return (
    <MenuContext.Provider value={inlineContext}>
      <AnimatePresence>
        {isOpen && (
          <InlineSurface
            key="menu"
            role="menu"
            aria-orientation="vertical"
            tabIndex={-1}
            data-slot="menu"
            data-inline=""
            className={cn(
              surface,
              'flex flex-col gap-4 data-[state=closed]:pointer-events-none',
              className,
            )}
            {...props}
            onKeyDown={onKeyDown}
          >
            {children}
          </InlineSurface>
        )}
      </AnimatePresence>
    </MenuContext.Provider>
  );
}

/** One action or choice. Compose inside Menu. */
export function MenuItem({
  selected = false,
  danger = false,
  disabled = false,
  icon,
  description,
  end,
  onSelect,
  onClick,
  role = 'menuitem',
  className,
  style,
  children,
  onDrag: _onDrag,
  onDragStart: _onDragStart,
  onDragEnd: _onDragEnd,
  onAnimationStart: _onAnimationStart,
  ...props
}: MenuItemProps): JSX.Element {
  const ctx = useContext(MenuContext);
  const [highlighted, setHighlighted] = useState(false);
  const checkable = role === 'menuitemradio' || role === 'menuitemcheckbox';
  // The item has no initial or animate of its own: it follows the surface above it and rises in the surface's stagger.
  const itemMotion = surfaceItemVariantsOf(ctx.reduced);
  const shared = {
    'data-danger': danger ? '' : undefined,
    'data-selected': selected ? '' : undefined,
    'aria-checked': checkable ? selected : undefined,
    className: cn('group', menuItemVariants({ danger, size: ctx.size }), className),
  };
  const body = (
    <>
      {icon !== null && icon !== undefined && (
        <span data-slot="menu-icon" aria-hidden="true" className={menuIconVariants({ danger })}>
          {icon}
        </span>
      )}
      {description !== null && description !== undefined ? (
        <span data-slot="menu-text" className={menuTextVariants()}>
          <span data-slot="menu-label" className="max-w-full shrink-0 truncate">
            {children}
          </span>
          <span data-slot="menu-description" className={menuDescriptionVariants()}>
            {description}
          </span>
        </span>
      ) : (
        <span data-slot="menu-label" className="min-w-0 truncate">
          {children}
        </span>
      )}
      {end !== null && end !== undefined && (
        <span data-slot="menu-end" className={menuEndVariants()}>
          {end}
        </span>
      )}
      {checkable && (
        <span
          data-slot="menu-check"
          aria-hidden="true"
          className={menuCheckVariants({ end: end !== null && end !== undefined })}
        >
          {selected && <Check />}
        </span>
      )}
    </>
  );

  if (!ctx.inline) {
    return (
      <DM.Item asChild {...defined({ disabled, onSelect })}>
        <motion.button
          type="button"
          role={role}
          data-slot="menu-item"
          {...defined({ variants: itemMotion, style: motionStyle(style) })}
          onClick={onClick}
          {...shared}
          {...defined(props)}
        >
          {body}
        </motion.button>
      </DM.Item>
    );
  }
  const { onFocus, onBlur, onPointerMove, ...inlineProps } = props;
  return (
    <motion.button
      type="button"
      role={role}
      data-slot="menu-item"
      {...defined({ variants: itemMotion, style: motionStyle(style) })}
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? '' : undefined}
      data-highlighted={highlighted ? '' : undefined}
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
        if (disabled || e.defaultPrevented) return;
        const ev = e.nativeEvent;
        onSelect?.(ev);
        if (!ev.defaultPrevented) ctx.close();
      }}
      {...shared}
      {...defined(inlineProps)}
    >
      {body}
    </motion.button>
  );
}

/** Group heading label (non-interactive). Use inside MenuGroup so the group is labelled by it. */
export function MenuHeading({ className, id, ...props }: ComponentProps<'div'>): JSX.Element {
  const group = useContext(GroupContext);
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
      data-slot="menu-heading"
      id={resolvedId}
      className={cn(
        menuHeadingVariants({ caps: true, size: useContext(MenuContext).size }),
        className,
      )}
      {...props}
    />
  );
}

export function MenuGroup({ className, children, ...props }: ComponentProps<'div'>): JSX.Element {
  const defaultId = useId();
  const [headingId, setHeadingId] = useState<string | undefined>(undefined);
  const groupCtx = useMemo<MenuGroupContextValue>(() => ({ defaultId, setHeadingId }), [defaultId]);
  return (
    <GroupContext.Provider value={groupCtx}>
      <div
        role="group"
        aria-labelledby={headingId}
        className={cn('flex flex-col gap-options', className)}
        {...props}
      >
        {children}
      </div>
    </GroupContext.Provider>
  );
}

export function MenuSeparator({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      data-slot="menu-separator"
      className={cn(menuSeparatorVariants(), className)}
      {...props}
    />
  );
}
