'use client';
import * as P from '@radix-ui/react-popover';
import {
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type JSX,
} from 'react';
import { X } from '../../icons/index.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import { markAutomaticFocus } from '../../lib/automatic-focus.ts';
import { cn } from '../../lib/cn.ts';
import { usePortalContainer } from '../../lib/portal-container.ts';
import type { BlockRadius, Shadow } from '../../lib/common-props.ts';
import { defined } from '../../lib/defined.ts';
import { EDGE_GAP } from '../../lib/floating.ts';
import { ToneScopeContext } from '../../lib/tone-scope.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { usePresence } from '../../hooks/use-presence.ts';
import {
  popoverArrow,
  popoverBody,
  popoverPanelBound,
  popoverVariants,
  type PopoverSize,
} from './popover.variants.ts';
import { SurfaceScopeContext } from '../../lib/surface-scope.ts';

type Side = 'top' | 'bottom' | 'left' | 'right';
type Align = 'start' | 'center' | 'end';

export interface PopoverProps extends Omit<ComponentProps<'div'>, 'children' | 'title'> {
  /** Corner radius of the panel. Default md. */
  radius?: BlockRadius;
  /** Elevation of the panel. Default md. */
  shadow?: Shadow;
  /** Panel width and inset, and the space between the blocks inside. The space follows the inset. Default md. */
  size?: PopoverSize;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The element the panel hangs from (rendered with asChild). */
  anchor?: ReactNode;
  side?: Side;
  align?: Align;
  /** Header title: a medium heading that names the panel, with the close button at its end. A panel without one holds only its content. */
  title?: ReactNode;
  /** Close button at the end of the header. Needs closeLabel; without it no button is rendered. */
  showClose?: boolean;
  /** aria-label of the close button; supplied by the consumer. */
  closeLabel?: string;
  /** Show the pointer arrow. Off by default: a panel floats clear of its anchor (a tooltip is the one that points). */
  arrow?: boolean;
  /** Render the surface in place, open, directly after the anchor; no portal or positioning. */
  inline?: boolean;
  /** Content rendered inside the popover panel. */
  children?: ReactNode;
}

interface TitleCtx {
  id: string;
  register: (on: boolean) => void;
}
const TitleContext = createContext<TitleCtx | null>(null);

const GAP = 10;

/** Non-modal floating panel anchored to an element; opens on press. Hover previews belong to Tooltip. */
export function Popover({
  size,
  radius,
  shadow,
  open,
  defaultOpen,
  onOpenChange,
  anchor,
  side = 'bottom',
  align = 'start',
  title,
  showClose = false,
  closeLabel,
  arrow = false,
  inline = false,
  className,
  children,
  onKeyDown,
  ...props
}: PopoverProps): JSX.Element {
  const portalContainer = usePortalContainer();
  const id = useId();
  const [titled, setTitled] = useState(false);
  const ctx: TitleCtx = useMemo(() => ({ id, register: setTitled }), [id]);
  const [shown, setShown] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen ?? true,
    onChange: onOpenChange,
  });
  // Inline: the panel stays mounted while it exits (data-state closed, inert), then leaves the DOM.
  const presence = usePresence(inline && shown ? ['popover'] : [], (key) => key);
  const entry = presence.entries[0];
  const classes = cn(
    popoverVariants({
      size,
      radius,
      shadow,
    }),
    popoverPanelBound,
    className,
  );
  const withContent = (close: ReactNode) => (
    <TitleContext.Provider value={ctx}>
      {((title !== null && title !== undefined) || (close !== null && close !== undefined)) && (
        <div data-slot="popover-header" className="flex items-center gap-header-items">
          {title !== null && title !== undefined ? (
            <PopoverTitle className="min-w-0 flex-1">{title}</PopoverTitle>
          ) : (
            <span aria-hidden className="flex-1" />
          )}
          {close}
        </div>
      )}
      <div data-slot="popover-body" className={popoverBody({ size })}>
        {children}
      </div>
      {arrow && <span data-slot="popover-arrow" aria-hidden className={popoverArrow()} />}
    </TitleContext.Provider>
  );
  const closeButton = (onClick?: () => void) => (
    <IconButton
      data-slot="popover-close"
      size="xs"
      label={closeLabel ?? ''}
      {...(onClick ? { onClick } : {})}
    >
      <X />
    </IconButton>
  );
  const canClose = showClose && closeLabel !== undefined;
  const common = {
    'data-size': size ?? 'md',
    'aria-labelledby': titled ? id : undefined,
    className: classes,
    ...props,
  };

  if (inline) {
    const keys = (e: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);
      if (e.key === 'Escape') setShown(false);
    };
    const inlineAnchor = isValidElement<{
      onClick?: (e: MouseEvent) => void;
      'aria-expanded'?: boolean;
    }>(anchor)
      ? cloneElement(anchor, {
          'aria-expanded': shown,
          onClick: (e: MouseEvent) => {
            anchor.props.onClick?.(e);
            if (!e.defaultPrevented) setShown(!shown);
          },
        })
      : anchor;
    return (
      <>
        {inlineAnchor}
        {entry && (
          <div
            data-slot="popover"
            role="dialog"
            tabIndex={-1}
            data-side={side}
            data-align={align}
            data-state={entry.present ? 'open' : 'closed'}
            inert={!entry.present || undefined}
            aria-hidden={!entry.present || undefined}
            {...common}
            className={cn(classes, 'data-[state=closed]:pointer-events-none')}
            onAnimationEnd={(e) => {
              props.onAnimationEnd?.(e);
              if (!entry.present && e.target === e.currentTarget) presence.exited(entry.key);
            }}
            onKeyDown={keys}
          >
            <SurfaceScopeContext value="inset">
              {withContent(canClose ? closeButton(() => setShown(false)) : null)}
            </SurfaceScopeContext>
          </div>
        )}
      </>
    );
  }

  return (
    <P.Root {...defined({ open, defaultOpen, onOpenChange })}>
      {anchor !== null && anchor !== undefined && <P.Trigger asChild>{anchor}</P.Trigger>}
      <P.Portal container={portalContainer}>
        <P.Content
          data-slot="popover"
          side={side}
          align={align}
          sideOffset={GAP}
          collisionPadding={EDGE_GAP}
          onKeyDown={onKeyDown}
          onOpenAutoFocus={markAutomaticFocus}
          onCloseAutoFocus={markAutomaticFocus}
          {...common}
        >
          <ToneScopeContext value={null}>
            <SurfaceScopeContext value="inset">
              {withContent(canClose ? <P.Close asChild>{closeButton()}</P.Close> : null)}
            </SurfaceScopeContext>
          </ToneScopeContext>
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}

/** Medium heading; names the panel (aria-labelledby). */
export function PopoverTitle({ className, ...props }: ComponentProps<'b'>): JSX.Element {
  const t = useContext(TitleContext);
  const register = t?.register;
  useEffect(() => {
    register?.(true);
    return () => register?.(false);
  }, [register]);
  return (
    <b
      id={t?.id}
      data-slot="popover-title"
      className={cn('text-body font-medium text-balance text-text', className)}
      {...props}
    />
  );
}

/** Secondary supporting text. */
export function PopoverDescription({ className, ...props }: ComponentProps<'p'>): JSX.Element {
  return (
    <p
      data-slot="popover-description"
      className={cn(
        'm-0 max-w-measure-narrow text-body text-pretty text-text-secondary [&_:is(b,strong)]:text-text',
        className,
      )}
      {...props}
    />
  );
}
