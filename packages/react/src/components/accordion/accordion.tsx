'use client';
import * as A from '@radix-ui/react-accordion';
import { ChevronDown, ChevronRight } from '../../icons/index.ts';
import {
  createContext,
  useContext,
  useMemo,
  type ComponentProps,
  type ReactNode,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Gap, Shadow, Size } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useReveal, useRevealQueue, type RevealOn } from '../../hooks/use-reveal.ts';
import { Collapse } from '../../lib/motion-presets.tsx';
import {
  accordionContentVariants,
  accordionGlyphClass,
  accordionHeaderVariants,
  accordionIconVariants,
  accordionItemVariants,
  accordionTriggerVariants,
  accordionVariants,
  type AccordionVariant,
} from './accordion.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';
import { SurfaceScopeContext } from '../../lib/surface-scope.ts';

/** Header row sizes: xs 28, sm 32, md 44, lg 48 with larger type. */
type AccordionSize = Exclude<Size, 'xl'>;

interface AccordionLook {
  variant: AccordionVariant;
  size?: AccordionSize | undefined;
  radius?: BlockRadius | undefined;
  shadow?: Shadow | undefined;
  /** Open item values. The accordion keeps them (controlled or not) so each item and body knows its own state. */
  open: string[];
  /** An item asks to be opened (its revealOn was set). */
  reveal: (value: string, reason: RevealOn) => void;
}
const LookCtx = createContext<AccordionLook>({
  variant: 'flush',
  open: [],
  reveal: () => {},
});
const ItemCtx = createContext<{ open: boolean }>({ open: false });

/** A single value, a list, or undefined, as one list of open items (an empty string means none open). */
function toOpenList(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  if (typeof value === 'string') return value === '' ? [] : [value];
  return value;
}

export interface AccordionProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'dir' | 'onChange'
> {
  /** flush = hairline rows (default); separated = borderless matte surface card per item. */
  variant?: AccordionVariant;
  /** Item corner radius. Unset: none on flush rows, md on cards. */
  radius?: BlockRadius;
  /** Item elevation. Unset keeps none. */
  shadow?: Shadow;
  /** Header row height and type: xs 28, sm 32, md 48 (default), lg 56 with larger type. */
  size?: AccordionSize;
  /** Space between the items: auto (8 on cards, none on flush rows) or a gap token. */
  gap?: Gap;
  /** single keeps at most one item open; multiple allows any number. */
  type?: 'single' | 'multiple';
  /** Controlled open item value(s): string for single, string[] for multiple. */
  value?: string | string[];
  /** Uncontrolled initially open item value(s). */
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  /** In single mode, lets the open item be closed again. */
  collapsible?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}

/** Collapsible sections: flush hairline rows or cards. Compose with AccordionItem, AccordionTrigger and AccordionContent. */
export function Accordion({
  type = 'single',
  variant,
  radius,
  shadow,
  size,
  gap,
  value,
  defaultValue,
  onValueChange,
  collapsible = true,
  disabled = false,
  className,
  children,
  ...props
}: AccordionProps): JSX.Element {
  const v = variant ?? emphasisDefault.Accordion;
  const [open, setOpen] = useControllableState<string[]>({
    value: value === undefined ? undefined : toOpenList(value),
    defaultValue: toOpenList(defaultValue),
    onChange: (next) => onValueChange?.(type === 'multiple' ? next : (next[0] ?? '')),
  });
  const reveal = useRevealQueue((reveals) =>
    setOpen((prev) => {
      const closed = reveals.filter((r) => !prev.includes(r.id));
      if (type === 'multiple')
        return closed.length === 0 ? prev : [...prev, ...closed.map((r) => r.id)];
      // One item at a time. Following a link is the person's own move, so it takes the place of the open item as a press
      // does. A call for attention is not, so it never closes what the person has open.
      const next =
        closed.findLast((r) => r.reason === 'navigate') ??
        (prev.length === 0 ? closed[0] : undefined);
      return next === undefined ? prev : [next.id];
    }),
  );
  const look = useMemo<AccordionLook>(
    () => ({ variant: v, size, radius, shadow, open, reveal }),
    [v, size, radius, shadow, open, reveal],
  );
  const root = cn(accordionVariants({ variant: v, gap }), className);
  return (
    <LookCtx.Provider value={look}>
      {type === 'multiple' ? (
        <A.Root
          type="multiple"
          data-slot="accordion"
          data-variant={v}
          className={root}
          disabled={disabled}
          value={open}
          onValueChange={(next) => setOpen(next)}
          {...props}
        >
          {children}
        </A.Root>
      ) : (
        <A.Root
          type="single"
          data-slot="accordion"
          data-variant={v}
          className={root}
          disabled={disabled}
          collapsible={collapsible}
          value={open[0] ?? ''}
          onValueChange={(next) => setOpen(next === '' ? [] : [next])}
          {...props}
        >
          {children}
        </A.Root>
      )}
    </LookCtx.Provider>
  );
}

export interface AccordionItemProps extends ComponentProps<typeof A.Item> {
  /** Opens the item when it is set: `attention` for something that waits for the person or failed, `navigate` for a link or a search result inside. It never closes it. In an accordion that keeps one item open, `attention` leaves an item that is already open alone. */
  revealOn?: RevealOn | undefined;
}

export function AccordionItem({
  value,
  revealOn,
  className,
  ...props
}: AccordionItemProps): JSX.Element {
  const { variant, radius, shadow, open, reveal } = useContext(LookCtx);
  useReveal(props.disabled ? undefined : revealOn, (reason) => reveal(value, reason));
  const isOpen = open.includes(value);
  const itemCtx = useMemo(() => ({ open: isOpen }), [isOpen]);
  return (
    <ItemCtx.Provider value={itemCtx}>
      <A.Item
        value={value}
        data-slot="accordion-item"
        className={cn(
          accordionItemVariants({
            variant,
            radius: radius ?? (variant === 'flush' ? 'none' : 'md'),
            shadow,
          }),
          className,
        )}
        {...props}
      />
    </ItemCtx.Provider>
  );
}

export interface AccordionTriggerProps extends ComponentProps<typeof A.Trigger> {
  /** Leading icon, scaled with the trigger size. */
  icon?: ReactNode;
  /** Inline count or Badge after the label. */
  accessory?: ReactNode;
  /** Where the chevron sits: end (default, turns 180 degrees) or start, before the label (a right chevron that turns 90 degrees; the Disclosure look). */
  chevron?: 'start' | 'end';
}

export function AccordionTrigger({
  icon,
  accessory,
  chevron = 'end',
  className,
  children,
  ...props
}: AccordionTriggerProps): JSX.Element {
  const { size, variant } = useContext(LookCtx);
  return (
    <A.Header className={accordionHeaderVariants({ variant })}>
      <A.Trigger
        data-slot="accordion-trigger"
        className={cn(
          accordionTriggerVariants({ size, variant }),
          'hover:[&_[data-slot=accordion-chevron]]:text-text-secondary',
          className,
        )}
        {...props}
      >
        {chevron === 'start' ? (
          <span className={accordionIconVariants({ size })}>
            <ChevronRight
              data-slot="accordion-chevron"
              aria-hidden
              className={cn(
                'transition-[rotate] duration-base ease-out group-data-[state=open]:rotate-90',
                accordionGlyphClass,
              )}
            />
          </span>
        ) : null}
        {icon ? (
          <span
            data-slot="accordion-icon"
            aria-hidden
            className={cn(accordionIconVariants({ size }), accordionGlyphClass)}
          >
            {icon}
          </span>
        ) : null}
        {children}
        {/* A Badge accessory drops its fill and colour with the disabled trigger: every badge takes the disabled fill and text,
            and an outline badge keeps no fill and takes the disabled border. */}
        {accessory ? (
          <span
            data-slot="accordion-accessory"
            className={cn(
              'inline-flex h-lh shrink-0 items-center',
              'group-disabled:[&_[data-slot=badge]]:bg-surface-muted group-disabled:[&_[data-slot=badge]]:text-text-disabled',
              'group-disabled:[&_[data-slot=badge][data-variant=outline]]:bg-transparent group-disabled:[&_[data-slot=badge][data-variant=outline]]:shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]',
            )}
          >
            {accessory}
          </span>
        ) : null}
        {chevron === 'end' ? (
          <span className={cn('ms-auto', accordionIconVariants({ size }))}>
            <ChevronDown
              data-slot="accordion-chevron"
              aria-hidden
              className={cn(
                'transition-[rotate] duration-base ease-out group-data-[state=open]:rotate-180',
                accordionGlyphClass,
              )}
            />
          </span>
        ) : null}
      </A.Trigger>
    </A.Header>
  );
}

export interface AccordionContentProps extends ComponentProps<typeof A.Content> {}

/** The body. Radix keeps the region mounted (forceMount) so the close can run; the Collapse preset animates its height from
 *  the motion presets (open: layout duration, panel ease; close: exit-layout duration, standard ease) and unmounts the body
 *  once closed. Reduced motion switches at once. */
export function AccordionContent({
  className,
  children,
  ...props
}: AccordionContentProps): JSX.Element {
  const { variant } = useContext(LookCtx);
  const { open } = useContext(ItemCtx);
  const outer = useContext(SurfaceScopeContext);
  return (
    <A.Content forceMount {...props}>
      <Collapse open={open}>
        <div
          data-slot="accordion-content"
          className={cn(accordionContentVariants({ variant }), className)}
        >
          <SurfaceScopeContext value={variant === 'separated' ? 'inset' : outer}>
            {children}
          </SurfaceScopeContext>
        </div>
      </Collapse>
    </A.Content>
  );
}
