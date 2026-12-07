'use client';
import { Check } from '../../icons/index.ts';
import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type JSX,
} from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Shadow, Size, Variant } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import {
  themeGalleryActionsVariants,
  themeGalleryActionVariants,
  themeGalleryCaptionVariants,
  themeGalleryCheckVariants,
  themeGalleryHeadingBarVariants,
  themeGalleryItemVariants,
  themeGalleryMainVariants,
  themeGalleryMetaVariants,
  themeGalleryNameVariants,
  themeGalleryPanelLineVariants,
  themeGalleryPanelVariants,
  themeGalleryPreviewVariants,
  themeGallerySidebarItemVariants,
  themeGallerySidebarVariants,
  themeGallerySwatchesVariants,
  themeGallerySwatchVariants,
  themeGalleryVariants,
} from './theme-gallery.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

/** The card emphasis: outline (the hairline, default), solid, soft or ghost. */
type CardVariant = Exclude<Variant, 'subtle'>;

interface Ctx {
  value: string;
  select: (id: string) => void;
  stop: string | null | undefined;
  variant?: CardVariant | undefined;
  radius?: BlockRadius | undefined;
  shadow?: Shadow | undefined;
}
const GalleryCtx = createContext<Ctx | null>(null);

export interface ThemeGalleryProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange'
> {
  value?: string;
  defaultValue?: string;
  /** Called when a different theme is picked. It previews; the consumer applies. */
  onValueChange?: (value: string) => void;
  /** Card emphasis, set on every card: outline (default), solid, soft or ghost. */
  variant?: CardVariant | undefined;
  /** Card corner: none, xs, sm, md (default), lg or xl. */
  radius?: BlockRadius | undefined;
  /** Card elevation: none (default, the hairline stays), sm, md or lg. */
  shadow?: Shadow | undefined;
  /** Gap between the cards: xs, sm, md (default) or lg. */
  size?: Exclude<Size, 'xl'> | undefined;
}

/** A radiogroup of theme cards: each is a miniature app drawn from the theme's own colors and radius. */
export function ThemeGallery({
  value,
  defaultValue = '',
  onValueChange,
  variant,
  radius,
  shadow,
  size,
  onKeyDown,
  className,
  ref: forwardedRef,
  ...props
}: ThemeGalleryProps): JSX.Element {
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const ref = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(ref, forwardedRef);
  const [stop, setStop] = useState<string | null | undefined>(undefined);
  const measure = () => {
    const items = [
      ...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)') ?? []),
    ];
    const next =
      (items.find((el) => el.dataset.value === current) ?? items[0])?.dataset.value ?? null;
    if (next !== stop) setStop(next);
  };
  useLayoutEffect(() => {
    measure();
  });
  const galleryCtx = useMemo(
    () => ({ value: current, select: setCurrent, stop, variant, radius, shadow }),
    [current, setCurrent, stop, variant, radius, shadow],
  );
  // Arrow keys and Home/End select synchronously and move focus, so selection never lags behind roving focus.
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step && e.key !== 'Home' && e.key !== 'End') return;
    const items = [
      ...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)') ?? []),
    ];
    if (!items.length) return;
    const i = items.findIndex((el) => el === document.activeElement);
    const next =
      e.key === 'Home'
        ? items[0]
        : e.key === 'End'
          ? items[items.length - 1]
          : items[(i + (step ?? 0) + items.length) % items.length];
    e.preventDefault();
    next?.focus();
    if (next?.dataset.value !== undefined) setCurrent(next.dataset.value);
  };
  return (
    <GalleryCtx.Provider value={galleryCtx}>
      <div
        role="radiogroup"
        data-slot="theme-gallery"
        className={cn(themeGalleryVariants({ size }), className)}
        {...props}
        ref={mergedRef}
        onKeyDown={handleKeyDown}
      />
    </GalleryCtx.Provider>
  );
}

export interface ThemeGalleryPreview {
  background: string;
  surface: string;
  accent: string;
  ink: string;
  muted: string;
  /** Button radius as a CSS length. */
  radius: string;
}

export interface ThemeGalleryItemProps extends Omit<
  ComponentProps<'button'>,
  'value' | 'children'
> {
  /** Identity of the theme (the radio value). */
  themeId: string;
  /** Theme name. */
  name: string;
  /** One-line description. */
  description?: string;
  preview: ThemeGalleryPreview;
  /** State hook for fixtures; normally derived from the group's value. */
  checked?: boolean;
}

export function ThemeGalleryItem({
  themeId,
  name,
  description,
  preview,
  checked,
  disabled,
  className,
  style,
  onClick,
  ...props
}: ThemeGalleryItemProps): JSX.Element {
  const ctx = useContext(GalleryCtx);
  const selected = checked ?? ctx?.value === themeId;
  const tabStop =
    ctx?.stop !== undefined
      ? ctx.stop === themeId && !disabled
      : selected || (!ctx?.value && !disabled);
  // The name names the card and the caption describes it (the mini app and the dots are aria-hidden).
  const nameId = useId();
  const captionId = useId();
  return (
    <button
      type="button"
      role="radio"
      data-slot="theme-gallery-item"
      data-value={themeId}
      data-state={selected ? 'checked' : 'unchecked'}
      aria-checked={selected}
      aria-labelledby={nameId}
      aria-describedby={description !== null && description !== undefined ? captionId : undefined}
      tabIndex={tabStop ? 0 : -1}
      disabled={disabled}
      className={cn(
        themeGalleryItemVariants({
          variant: ctx?.variant,
          radius: ctx?.radius,
          shadow: ctx?.shadow,
        }),
        className,
      )}
      {...props}
      style={{
        ...cssVars({
          '--m-bg': preview.background,
          '--m-surf': preview.surface,
          '--m-acc': preview.accent,
          '--m-ink': preview.ink,
          '--m-muted': preview.muted,
          '--m-r': preview.radius,
        }),
        ...style,
      }}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) ctx?.select(themeId);
      }}
    >
      {selected && (
        <span
          data-slot="theme-gallery-check"
          aria-hidden="true"
          className={themeGalleryCheckVariants()}
        >
          <Check />
        </span>
      )}
      <div
        data-slot="theme-gallery-preview"
        aria-hidden="true"
        className={themeGalleryPreviewVariants()}
      >
        <div data-slot="theme-gallery-sidebar" className={themeGallerySidebarVariants()}>
          {[0, 1, 2, 3].map((n) => (
            <i
              key={n}
              data-slot="theme-gallery-sidebar-item"
              className={themeGallerySidebarItemVariants()}
            />
          ))}
        </div>
        <div data-slot="theme-gallery-main" className={themeGalleryMainVariants()}>
          <span
            data-slot="theme-gallery-heading-bar"
            className={themeGalleryHeadingBarVariants()}
          />
          <div data-slot="theme-gallery-panel" className={themeGalleryPanelVariants()}>
            <i data-slot="theme-gallery-panel-line" className={themeGalleryPanelLineVariants()} />
            <i data-slot="theme-gallery-panel-line" className={themeGalleryPanelLineVariants()} />
          </div>
          <div data-slot="theme-gallery-actions" className={themeGalleryActionsVariants()}>
            <b data-slot="theme-gallery-action" className={themeGalleryActionVariants()} />
            <b data-slot="theme-gallery-action" className={themeGalleryActionVariants()} />
          </div>
        </div>
      </div>
      <div data-slot="theme-gallery-meta" className={themeGalleryMetaVariants()}>
        <div className="grid min-w-0 flex-1">
          <b id={nameId} data-slot="theme-gallery-name" className={themeGalleryNameVariants()}>
            {name}
          </b>
          {description !== null && description !== undefined && (
            <span
              id={captionId}
              data-slot="theme-gallery-caption"
              className={themeGalleryCaptionVariants()}
            >
              {description}
            </span>
          )}
        </div>
        <span
          data-slot="theme-gallery-swatches"
          aria-hidden="true"
          className={themeGallerySwatchesVariants()}
        >
          <i
            data-slot="theme-gallery-swatch"
            className={cn(themeGallerySwatchVariants(), 'bg-(--m-acc)')}
          />
          <i
            data-slot="theme-gallery-swatch"
            className={cn(themeGallerySwatchVariants(), 'bg-(--m-ink)')}
          />
          <i
            data-slot="theme-gallery-swatch"
            className={cn(themeGallerySwatchVariants(), 'bg-(--m-bg)')}
          />
        </span>
      </div>
    </button>
  );
}
