'use client';
import { isValidElement, type ComponentProps, type ReactNode, type JSX } from 'react';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Size, Tone } from '../../lib/common-props.ts';
import { Button, type ButtonProps } from '../button/index.ts';
import {
  emptyStateActions,
  emptyStateDescription,
  emptyStateIcon,
  emptyStateMedia,
  emptyStateText,
  emptyStateTitle,
  emptyStateVariants,
} from './empty-state.variants.ts';

/** One structured action: a Button with a label and an optional leading icon. Unset tone / variant follow its position. */
export interface EmptyStateAction extends Omit<ButtonProps, 'children' | 'iconStart'> {
  label: ReactNode;
  icon?: ReactNode;
}

/** One, two or three actions. */
export type EmptyStateActions =
  | [EmptyStateAction]
  | [EmptyStateAction, EmptyStateAction]
  | [EmptyStateAction, EmptyStateAction, EmptyStateAction];

/** Empty state has no xl step: the region takes the four control-family sizes. */
type EmptyStateSize = Exclude<Size, 'xl'>;
/** What sits above the title: the icon glyph (with `icon`), or any node drawn in the media row. */
export type EmptyStateMark = 'icon';
/** Outline of the region: plain (default, none) or dashed. */
export type EmptyStateVariant = 'plain' | 'dashed';

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Padding, icon, gaps and title step: xs inline, sm an empty list result, md (default) an empty page or panel, lg a hero. */
  size?: EmptyStateSize | undefined;
  /** Colour family of the icon glyph. neutral is text-text-secondary. */
  tone?: Tone | undefined;
  /** Outline of the region: plain (default, none) or dashed. Component-specific: it is the region's own look, not an emphasis ladder. */
  variant?: EmptyStateVariant | undefined;
  /** Corner radius of the region; unset = md. */
  radius?: BlockRadius | undefined;
  /** What sits above the title: 'icon' (the glyph of `icon`, in its tile), any element (drawn in the media row) or null (nothing). Unset is 'icon'. */
  mark?: EmptyStateMark | Exclude<ReactNode, string>;
  /** The glyph above the title, in a quiet matte tile (subtle edge, muted fill) that steps with size. */
  icon?: ReactNode;
  /** Replaces the icon: icons or images (one or several, a fragment) drawn bare in a centred row. Decorative images take alt="". */
  media?: ReactNode;
  /** Short statement of what is missing. */
  title: ReactNode;
  /** One or two sentences: the reason and what to do. */
  description?: ReactNode;
  /**
   * One to three actions. Button elements, or 1–3 action objects: the first is the primary Button (ink), the
   * second secondary (neutral soft), the third quiet (neutral ghost), at the size's button step. An object's own
   * tone / variant / size win.
   */
  actions?: ReactNode | EmptyStateActions;
}

/** Emphasis ladder for action objects: primary, secondary, quiet (at most one primary action). */
const LADDER: Pick<ButtonProps, 'tone' | 'variant'>[] = [
  { tone: 'neutral', variant: 'solid' },
  { tone: 'neutral', variant: 'soft' },
  { tone: 'neutral', variant: 'ghost' },
];
const BUTTON_SIZE: Record<EmptyStateSize, EmptyStateSize> = {
  xs: 'xs',
  sm: 'xs',
  md: 'sm',
  lg: 'md',
};

const isActionList = (a: EmptyStateProps['actions']): a is EmptyStateActions =>
  Array.isArray(a) &&
  a.length > 0 &&
  a.every(
    (x) =>
      x !== null && x !== undefined && typeof x === 'object' && !isValidElement(x) && 'label' in x,
  );

const shown = (n: ReactNode) => n !== null && n !== undefined && n !== false;

/**
 * Keys for the action objects, taken from their label text. An action whose label repeats an earlier one gets the next
 * occurrence number, so every key is unique and none is an array position.
 */
const actionKeys = (actions: EmptyStateAction[]): { key: string; action: EmptyStateAction }[] => {
  const seen = new Map<string, number>();
  return actions.map((action) => {
    const content = typeof action.label === 'string' ? action.label : '';
    const occurrence = seen.get(content) ?? 0;
    seen.set(content, occurrence + 1);
    return { key: `${content}#${occurrence}`, action };
  });
};

/** Fills a region that has no content yet, or no results: a mark (icon or media), title, reason and one to three next actions. */
export function EmptyState({
  size,
  tone,
  variant,
  radius,
  mark,
  icon,
  media,
  title,
  description,
  actions,
  className,
  ...props
}: EmptyStateProps): JSX.Element {
  const m = mark === undefined ? 'icon' : mark;
  const list = isActionList(actions) ? actions.slice(0, 3) : undefined;
  const markNode = shown(media) ? (
    <div data-slot="empty-state-media" className={emptyStateMedia({ size })}>
      {media}
    </div>
  ) : m === 'icon' ? (
    icon !== null && icon !== undefined ? (
      <span
        data-slot="empty-state-icon"
        aria-hidden="true"
        className={cn(emptyStateIcon({ size, tone }))}
      >
        {icon}
      </span>
    ) : null
  ) : shown(m) ? (
    <div data-slot="empty-state-media" className={emptyStateMedia({ size })}>
      {m}
    </div>
  ) : null;
  return (
    <div
      data-slot="empty-state"
      data-size={size ?? 'md'}
      data-variant={variant ?? 'plain'}
      className={cn(emptyStateVariants({ size, variant, radius }), className)}
      {...props}
    >
      {markNode}
      <div data-slot="empty-state-text" className={emptyStateText({ size })}>
        <b data-slot="empty-state-title" className={emptyStateTitle({ size })}>
          {title}
        </b>
        {description !== null && description !== undefined && (
          <p data-slot="empty-state-description" className={emptyStateDescription()}>
            {description}
          </p>
        )}
      </div>
      {actions !== null && actions !== undefined && (
        <div
          data-slot="empty-state-actions"
          data-count={list?.length}
          className={emptyStateActions({ size })}
        >
          {isActionList(actions)
            ? actionKeys(actions.slice(0, 3)).map(
                ({ key, action: { label, icon: glyph, ...a } }, i) => (
                  <Button
                    key={key}
                    size={BUTTON_SIZE[size ?? 'md']}
                    {...LADDER[i]}
                    {...a}
                    iconStart={glyph}
                  >
                    {label}
                  </Button>
                ),
              )
            : actions}
        </div>
      )}
    </div>
  );
}
