'use client';
import { Check, Copy, RotateCcw } from '../../icons/index.ts';
import { useEffect, useState, type ComponentProps, type ReactNode, type JSX } from 'react';
import { DotOrb } from '../../icons/dot-orb.tsx';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Size, Variant } from '../../lib/common-props.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  messageActionsVariants,
  messageBodyVariants,
  messageOrbVariants,
  messageVariants,
} from './message.variants.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

/** Message steps sm, md (default) and lg. */
type MessageSize = Extract<Size, 'sm' | 'md' | 'lg'>;

/** The looks of a message: three bubbles and ghost (plain prose, no face, edge or inset). */
type MessageVariant = Extract<Variant, 'soft' | 'outline' | 'ghost'> | 'subtle';

export interface MessageProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Look of the message: soft (default), ghost (no face, edge or inset: prose on the page, such as an agent reply) or outline. subtle is deprecated and renders like soft. */
  variant?: MessageVariant;
  /** Corner radius of the bubble. Default md. */
  radius?: BlockRadius;
  /** Type and inset of the bubble. */
  size?: MessageSize;
  /** The message is still being written this message: aria-busy while true, and the mark moves. */
  streaming?: boolean;
  /** Summary text of the meta row. */
  meta?: ReactNode;
  /** Shows the copy IconButton. */
  onCopy?: () => void;
  /** Shows the retry IconButton. */
  onRetry?: () => void;
  /** aria-label of the copy button; required with onCopy. */
  copyLabel?: string | undefined;
  /** aria-label of the retry button; required with onRetry. */
  retryLabel?: string | undefined;
  /** Paragraphs (`<p>`), inline text and MessageCode. */
  children: ReactNode;
}

/** How long the copied check stays before the copy icon returns (feedback, not a motion token). */
const COPIED_FOR_MS = 1500;

/** One turn of the transcript: a bubble with prose, and an optional meta row with copy and retry. */
export function Message({
  variant,
  radius,
  size,
  streaming = false,
  meta,
  onCopy,
  onRetry,
  copyLabel,
  retryLabel,
  className,
  children,
  ...props
}: MessageProps): JSX.Element {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), COPIED_FOR_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const busy = streaming ? true : undefined;
  const hasMeta =
    (meta !== null && meta !== undefined) || onCopy !== undefined || onRetry !== undefined;
  return (
    <div
      data-slot="message"
      data-variant={variant ?? emphasisDefault.Message}
      aria-busy={busy}
      className={cn('group/message', messageVariants({ variant, radius, size }), className)}
      {...props}
    >
      <div
        data-slot="message-body"
        data-streaming={streaming || undefined}
        className={messageBodyVariants({ streaming, size })}
      >
        {children}
      </div>
      {hasMeta && (
        <div
          data-slot="message-meta"
          className="flex items-start gap-chips text-caption tabular-nums tracking-[var(--cs-text-prose-tracking)] text-text-tertiary"
        >
          {/* The identity mark is the ink DotOrb: it moves while the turn streams and stays still when done. */}
          <span data-slot="message-orb" aria-hidden className={messageOrbVariants()}>
            <DotOrb state="working" tone="ink" kind="progress" size={12} live={streaming} />
          </span>
          {meta !== null && meta !== undefined && <span data-slot="message-summary">{meta}</span>}
          {(onCopy !== undefined || onRetry !== undefined) && (
            <span data-slot="message-actions" className={messageActionsVariants()}>
              {onCopy !== undefined && (
                <IconButton
                  data-slot="message-copy"
                  size="xs"
                  label={copyLabel ?? ''}
                  onClick={() => {
                    onCopy();
                    setCopied(true);
                  }}
                >
                  {copied ? <Check className="animate-pop" /> : <Copy />}
                </IconButton>
              )}
              {onRetry !== undefined && (
                <IconButton
                  data-slot="message-retry"
                  size="xs"
                  label={retryLabel ?? ''}
                  onClick={() => onRetry()}
                >
                  <RotateCcw />
                </IconButton>
              )}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export type MessageCodeProps = ComponentProps<'code'>;

/** Inline code inside agent prose. */
export function MessageCode({ className, ...props }: MessageCodeProps): JSX.Element {
  return (
    <code
      data-slot="message-code"
      className={cn('rounded-sm bg-fill-pressed px-4 py-2 font-mono text-code', className)}
      {...props}
    />
  );
}
