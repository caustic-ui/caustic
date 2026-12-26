'use client';
import * as Popover from '@radix-ui/react-popover';
import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  type JSX,
  type ReactNode,
  type RefObject,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { usePortalContainer } from '../../lib/portal-container.ts';
import { useKeyReveal } from '../../hooks/use-key-reveal.ts';
import { ANCHOR_GAP, EDGE_GAP } from '../../lib/floating.ts';
import {
  comboboxBadgeVariants,
  comboboxDescriptionVariants,
  comboboxEmptyVariants,
  comboboxFooterVariants,
  comboboxGroupVariants,
  comboboxLabelVariants,
  comboboxLeadingVariants,
  comboboxListboxVariants,
  comboboxMetaVariants,
  comboboxOptionVariants,
  comboboxTextVariants,
} from '../combobox/combobox.variants.ts';
import type { ComboboxGroupData, ComboboxOptionData } from '../combobox/combobox.tsx';
import {
  menuHeadingVariants,
  menuItemVariants,
  menuSeparatorVariants,
  menuSurfaceVariants,
} from '../menu/menu.variants.ts';

/** The attributes a text field needs so a screen reader links it to the list. */
export interface SuggestionInputProps {
  /** Only for an input: a textarea has no allowed combobox role, so it stays a textbox with autocomplete. */
  role?: 'combobox';
  'aria-expanded'?: boolean;
  'aria-haspopup': 'listbox';
  'aria-autocomplete': 'list';
  'aria-controls': string | undefined;
  'aria-activedescendant': string | undefined;
}

/**
 * Props for the text field the list is attached to: spread them on the textarea or input. DOM focus stays in the field; the
 * active option is announced through aria-activedescendant. `listId` is the `id` given to SuggestionList. A single-line
 * `input` becomes a combobox (`field: 'input'`); a `textarea` (the default) stays a textbox, because ARIA allows no
 * combobox role on it, and still announces the list through aria-controls and aria-activedescendant.
 */
export function suggestionInputProps({
  listId,
  open,
  activeIndex,
  field = 'textarea',
}: {
  listId: string;
  open: boolean;
  activeIndex: number;
  field?: 'textarea' | 'input';
}): SuggestionInputProps {
  return {
    ...(field === 'input' ? { role: 'combobox' as const, 'aria-expanded': open } : {}),
    'aria-haspopup': 'listbox',
    'aria-autocomplete': 'list',
    'aria-controls': open ? listId : undefined,
    'aria-activedescendant':
      open && activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined,
  };
}

/** What chose an option: the Enter key, the Tab key or a pointer press on the row. */
export type SuggestionSelectTrigger = 'enter' | 'tab' | 'press';

export interface SuggestionListProps {
  /** The text field (a textarea, an input) the list is attached to and keeps focus. */
  anchor: RefObject<HTMLElement | null>;
  /** Whether the list is shown. Controlled by the caller, so the trigger rule (typing "/") stays in the app. */
  open: boolean;
  /** Fires when the list asks to close (Escape, a press outside the field and the list). */
  onOpenChange?: (open: boolean) => void;
  /** Flat suggestions, as Combobox options (label, leading, description, meta, badge, disabled). Optional when groups is passed. */
  options?: readonly ComboboxOptionData[];
  /** Grouped suggestions with section headings and dividers. Indices flatten in document order for activeIndex. */
  groups?: readonly ComboboxGroupData[];
  /** Index of the active option across flattened options, or -1 for none. Controlled. */
  activeIndex: number;
  /** Fires when the arrow keys, Home or End move the active option, or the pointer hovers one. */
  onActiveIndexChange: (index: number) => void;
  /** Fires with the chosen option and what chose it: plain Enter, plain Tab or a press. */
  onSelect: (option: ComboboxOptionData, trigger: SuggestionSelectTrigger) => void;
  /** Shown when there are no options. Without it (and without notice/footer) the list closes when empty. */
  emptyMessage?: ReactNode;
  /** Non-selectable status or hint notice rendered outside role="listbox" (never receives activeIndex). */
  notice?: ReactNode;
  /** Non-selectable footer rendered below the listbox outside role="listbox". */
  footer?: ReactNode;
  /** The `id` of the listbox, used for aria-controls. Default is generated; pass it to suggestionInputProps. */
  id?: string;
  /** Accessible name of the listbox. */
  label: string;
  /** Side of the field the list opens on. Default top (above the field, with collision flip). */
  side?: 'top' | 'bottom';
  className?: string;
}

type IndexedSection = {
  label?: ReactNode;
  items: { option: ComboboxOptionData; index: number }[];
};

/**
 * A listbox for suggestions (slash commands, mentions) that appears beside a text field while the user types in it. The
 * field keeps DOM focus: this component listens for Up, Down, Home, End, Enter, Tab and Escape on the field itself and
 * reports them, and the caller spreads suggestionInputProps on the field for the combobox semantics. Enter and Tab choose the
 * active option and are kept from the field (a Composer does not send); with no active option they pass through. Enter
 * with Shift, Meta or Ctrl, Shift+Tab and the Enter that commits an IME composition are left to the field.
 */
export function SuggestionList({
  anchor,
  open,
  onOpenChange,
  options,
  groups,
  activeIndex,
  onActiveIndexChange,
  onSelect,
  emptyMessage,
  notice,
  footer,
  id,
  label,
  side = 'top',
  className,
}: SuggestionListProps): JSX.Element | null {
  const portalContainer = usePortalContainer();
  const generated = useId();
  const listId = id ?? generated;

  const { flatOptions, sections, grouped } = useMemo(() => {
    const flat: ComboboxOptionData[] = [];
    const secs: IndexedSection[] = [];
    if (groups && groups.length > 0) {
      for (const g of groups) {
        if (g.options.length === 0) continue;
        const items = g.options.map((option) => {
          const index = flat.length;
          flat.push(option);
          return { option, index };
        });
        secs.push({ label: g.label, items });
      }
      return { flatOptions: flat, sections: secs, grouped: secs.length > 0 };
    }
    const list = options ?? [];
    const items = list.map((option, index) => {
      flat.push(option);
      return { option, index };
    });
    if (items.length > 0) secs.push({ items });
    return { flatOptions: flat, sections: secs, grouped: false };
  }, [groups, options]);

  const empty = flatOptions.length === 0;
  const hasNotice = notice !== null && notice !== undefined && notice !== false;
  const hasFooter = footer !== null && footer !== undefined && footer !== false;
  const hasEmpty = emptyMessage !== null && emptyMessage !== undefined && emptyMessage !== false;
  const shown = open && (!empty || hasEmpty || hasNotice || hasFooter);

  // Latest values for the native key listener, so it is attached once per field and never stale.
  const { byKey, byPointer, activeRef } = useKeyReveal();
  const live = useRef({
    flatOptions,
    activeIndex,
    onActiveIndexChange,
    onSelect,
    onOpenChange,
    shown,
  });
  useEffect(() => {
    live.current = { flatOptions, activeIndex, onActiveIndexChange, onSelect, onOpenChange, shown };
  });

  useEffect(() => {
    const field = anchor.current;
    if (!field) return undefined;
    const step = (from: number, dir: 1 | -1): number => {
      const { flatOptions: list } = live.current;
      for (let n = 1; n <= list.length; n += 1) {
        const at = (((from + dir * n) % list.length) + list.length) % list.length;
        if (!list[at]?.disabled) return at;
      }
      return -1;
    };
    const firstEnabled = (fromEnd: boolean): number => {
      const { flatOptions: list } = live.current;
      if (fromEnd) {
        for (let i = list.length - 1; i >= 0; i -= 1) {
          if (!list[i]?.disabled) return i;
        }
        return -1;
      }
      for (let i = 0; i < list.length; i += 1) {
        if (!list[i]?.disabled) return i;
      }
      return -1;
    };
    const onKey = (e: KeyboardEvent) => {
      const now = live.current;
      // keyCode 229: WebKit sends the Enter that commits an IME composition after compositionend, with isComposing false.
      if (!now.shown || e.isComposing || e.keyCode === 229) return;
      const swallow = () => {
        e.preventDefault();
        e.stopPropagation();
      };
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (now.flatOptions.length === 0) return;
        swallow();
        byKey();
        now.onActiveIndexChange(step(now.activeIndex, e.key === 'ArrowDown' ? 1 : -1));
      } else if (e.key === 'Home' || e.key === 'End') {
        if (now.flatOptions.length === 0) return;
        swallow();
        byKey();
        now.onActiveIndexChange(firstEnabled(e.key === 'End'));
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        // Shift+Enter (new line), Meta/Ctrl+Enter (send) and Shift+Tab (focus back) belong to the field.
        if (e.key === 'Enter' ? e.shiftKey || e.metaKey || e.ctrlKey : e.shiftKey) return;
        const option = now.flatOptions[now.activeIndex];
        if (!option || option.disabled) return;
        swallow();
        now.onSelect(option, e.key === 'Enter' ? 'enter' : 'tab');
      } else if (e.key === 'Escape') {
        swallow();
        now.onOpenChange?.(false);
      }
    };
    // A listener on the field itself runs before React's root listener, so a chosen Enter never reaches the field's own
    // handlers (a Composer's Enter to send).
    field.addEventListener('keydown', onKey);
    return () => field.removeEventListener('keydown', onKey);
  }, [anchor, byKey]);

  if (!shown) return null;

  const renderOption = ({ option: o, index: i }: { option: ComboboxOptionData; index: number }) => {
    const off = o.disabled === true;
    const active = i === activeIndex;
    return (
      <button
        key={o.value}
        ref={active ? activeRef : undefined}
        id={`${listId}-option-${i}`}
        type="button"
        role="option"
        tabIndex={-1}
        aria-selected={active}
        aria-disabled={off || undefined}
        data-slot="suggestion-list-option"
        data-highlighted={active ? '' : undefined}
        data-disabled={off ? '' : undefined}
        className={cn('group', menuItemVariants({ size: 'md' }), comboboxOptionVariants())}
        onMouseDown={(e) => e.preventDefault()}
        onMouseMove={() => {
          byPointer();
          if (!off && !active) onActiveIndexChange(i);
        }}
        onClick={() => {
          if (!off) onSelect(o, 'press');
        }}
      >
        {o.leading !== null && o.leading !== undefined && (
          <span aria-hidden="true" className={comboboxLeadingVariants()}>
            {o.leading}
          </span>
        )}
        <span className={comboboxTextVariants()}>
          <span className={comboboxLabelVariants()}>{o.label}</span>
          {o.description !== null && o.description !== undefined && (
            <span className={comboboxDescriptionVariants()}>{o.description}</span>
          )}
        </span>
        {o.meta !== null && o.meta !== undefined && (
          <span className={comboboxMetaVariants()}>{o.meta}</span>
        )}
        {o.badge !== null && o.badge !== undefined && (
          <span data-slot="suggestion-list-badge" className={comboboxBadgeVariants()}>
            {o.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <Popover.Root open onOpenChange={(next) => onOpenChange?.(next)}>
      <Popover.Anchor virtualRef={anchor} />
      <Popover.Portal container={portalContainer}>
        <Popover.Content
          data-slot="suggestion-list"
          side={side}
          align="start"
          sideOffset={ANCHOR_GAP}
          collisionPadding={EDGE_GAP}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            const target = e.target;
            if (target instanceof Node && anchor.current?.contains(target)) e.preventDefault();
          }}
          className={cn(
            menuSurfaceVariants(),
            'z-60 max-h-(--radix-popover-content-available-height) w-[var(--radix-popover-trigger-width)] origin-(--radix-popover-content-transform-origin) scroll-py-4 overflow-y-auto overscroll-contain',
            className,
          )}
        >
          {hasNotice && (
            <div
              role="status"
              aria-live="polite"
              data-slot="suggestion-list-notice"
              className="border-b border-border-subtle px-12 py-8 text-caption text-text-secondary"
            >
              {notice}
            </div>
          )}
          <div
            id={listId}
            role="listbox"
            aria-label={label}
            data-slot="suggestion-list-listbox"
            className={comboboxListboxVariants({ mode: 'popup', grouped })}
          >
            {empty ? (
              hasEmpty ? (
                <div
                  role="option"
                  aria-disabled="true"
                  aria-selected="false"
                  data-slot="suggestion-list-empty"
                  className={comboboxEmptyVariants({ size: 'md' })}
                >
                  {emptyMessage}
                </div>
              ) : null
            ) : (
              sections.map((s, si) => {
                if (s.label === undefined) {
                  return <Fragment key="options">{s.items.map(renderOption)}</Fragment>;
                }
                const headingId = `${listId}-g${si}`;
                return (
                  <Fragment key={headingId}>
                    {si > 0 && (
                      <div
                        role="presentation"
                        data-slot="suggestion-list-separator"
                        className={menuSeparatorVariants()}
                      />
                    )}
                    <div
                      role="group"
                      aria-labelledby={headingId}
                      data-slot="suggestion-list-group"
                      className={comboboxGroupVariants()}
                    >
                      <div
                        id={headingId}
                        data-slot="suggestion-list-heading"
                        className={cn(
                          menuHeadingVariants({ caps: true, size: 'md' }),
                          'tracking-kicker',
                        )}
                      >
                        {s.label}
                      </div>
                      {s.items.map(renderOption)}
                    </div>
                  </Fragment>
                );
              })
            )}
          </div>
          {hasFooter && (
            <div data-slot="suggestion-list-footer" className={comboboxFooterVariants()}>
              {footer}
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
