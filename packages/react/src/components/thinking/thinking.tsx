'use client';
import { ChevronRight } from '../../icons/index.ts';
import { useId, type ComponentProps, type JSX } from 'react';
import { DotOrb } from '../../icons/dot-orb.tsx';
import { ShimmerText } from '../../effects/shimmer-text.tsx';
import { cn } from '../../lib/cn.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useReveal, type RevealOn } from '../../hooks/use-reveal.ts';
import {
  thinkingBodyVariants,
  thinkingBodyWrapVariants,
  thinkingGlyphVariants,
  thinkingHeadVariants,
  thinkingPreviewVariants,
  thinkingVariants,
  thinkingVerbVariants,
} from './thinking.variants.ts';

export interface ThinkingProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Opens the thought when it is set: `attention` for something the person has to see, `navigate` for a link or a search result inside. The end of the thinking never opens or closes it, and nothing but the person closes it. */
  revealOn?: RevealOn | undefined;
  /** thinking = the agent is still reasoning (the orb moves, the label shimmers); done = the thought is finished. */
  status?: 'thinking' | 'done';
  /** The word of the head. Default: none, the orb or the chevron stands alone. */
  label?: string;
  /** Hidden word that names the head while it has no label. Default "Thinking". */
  statusLabel?: string;
  /** The thought text. Without it the line is only the waiting indicator and cannot be opened. */
  children?: string;
}

/** The first non-blank line of the thought, cut at 160 characters. */
function previewLine(text: string): string {
  const line =
    text
      .trim()
      .split('\n')
      .find((l) => l.trim() !== '') ?? '';
  return line.length > 160 ? `${line.slice(0, 160)}…` : line;
}

/** The agent reasoning as one quiet line that opens into the thought. While the agent thinks, a small orb moves and the label, if any, shimmers. */
export function Thinking({
  open,
  defaultOpen = false,
  onOpenChange,
  revealOn,
  status = 'done',
  label,
  statusLabel = 'Thinking',
  className,
  children,
  ...props
}: ThinkingProps): JSX.Element {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen || revealOn !== undefined,
    onChange: onOpenChange,
  });
  useReveal(revealOn, () => setOpen(true));
  const bodyId = useId();
  const live = status === 'thinking';
  const openable = children !== undefined && children !== '';
  const head = (
    <>
      <span data-slot="thinking-glyph" aria-hidden className={thinkingGlyphVariants()}>
        {live ? (
          <DotOrb
            state="connecting"
            tone="ink"
            size={20}
            kind="progress"
            live
            className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2"
          />
        ) : (
          <ChevronRight
            className={cn('transition-[rotate] duration-quick ease-out', isOpen && 'rotate-90')}
          />
        )}
      </span>
      {!label ? (
        <span className="sr-only">{statusLabel}</span>
      ) : live ? (
        <ShimmerText className="shrink-0 font-medium text-balance tabular-nums">
          {label}
        </ShimmerText>
      ) : (
        <span data-slot="thinking-label" className={thinkingVerbVariants()}>
          {label}
        </span>
      )}
      {!live && !isOpen && openable && (
        <span data-slot="thinking-preview" className={thinkingPreviewVariants()}>
          {previewLine(children)}
        </span>
      )}
    </>
  );
  return (
    <div
      data-slot="thinking"
      data-state={isOpen ? 'open' : 'closed'}
      data-status={status}
      className={cn(thinkingVariants(), className)}
      {...props}
    >
      {openable ? (
        <button
          type="button"
          data-slot="thinking-head"
          aria-expanded={isOpen}
          aria-controls={isOpen ? bodyId : undefined}
          onClick={() => setOpen(!isOpen)}
          className={thinkingHeadVariants()}
        >
          {head}
        </button>
      ) : (
        <div
          data-slot="thinking-head"
          role={live ? 'status' : undefined}
          className={thinkingHeadVariants()}
        >
          {head}
        </div>
      )}
      {openable && (
        // Kept mounted and opened by reveal; the clip has no margin or padding, so a closed body takes no height.
        <div
          data-state={isOpen ? 'open' : 'closed'}
          inert={!isOpen || undefined}
          aria-hidden={!isOpen || undefined}
          className="reveal"
        >
          <div>
            <div className={thinkingBodyWrapVariants()}>
              <div id={bodyId} data-slot="thinking-body" className={thinkingBodyVariants()}>
                {children}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
