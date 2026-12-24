'use client';
import { useEffect, useRef, useState, type ComponentProps, type JSX, type ReactNode } from 'react';
import { Check, Copy } from '../../icons/index.ts';
import { useScrollFocus } from '../../hooks/use-scroll-focus.ts';
import { cn } from '../../lib/cn.ts';
import type { BlockRadius, Radius } from '../../lib/common-props.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  codeBlockButtonVariants,
  codeBlockFrameVariants,
  codeBlockHeaderVariants,
  codeBlockTextVariants,
  copyLineText,
  copyLineVariants,
  type CopyLineVariant,
} from './copy-line.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';
import { emphasisDefault } from '../../lib/emphasis.generated.ts';

export type { CopyLineVariant } from './copy-line.variants.ts';

/** Field heights 28, 32, 36 and 40 for CopyLine; padding 8, 12, 16 and 24 for CodeBlock. */
export type CopyLineSize = 'xs' | 'sm' | 'md' | 'lg';

/** How long the copied state (Check and the copied label) lasts, in ms. */
const COPIED_MS = 1500;

/**
 * Copied state for a copy button. Each copy bumps a counter, which re-arms the timer; the cleanup clears a pending timer
 * on unmount. The text is also written to the clipboard when the API is available.
 */
function useCopied(text: string, onCopy: ((text: string) => void) | undefined) {
  const [copies, setCopies] = useState(0);
  useEffect(() => {
    if (copies === 0) return undefined;
    const timer = window.setTimeout(() => {
      setCopies(0);
    }, COPIED_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [copies]);
  const copy = () => {
    onCopy?.(text);
    try {
      void globalThis.navigator?.clipboard?.writeText(text)?.catch(() => {});
    } catch {
      /* clipboard unavailable */
    }
    setCopies((n) => n + 1);
  };
  return { copied: copies > 0, copy };
}

export interface CopyLineProps extends Omit<ComponentProps<'div'>, 'children' | 'onCopy'> {
  /** The text shown and copied: one command, URL or key name. It never wraps; it scrolls sideways. */
  text: string;
  /** Called with the text when the copy button is activated. The text is also written to the clipboard when available. */
  onCopy?: (text: string) => void;
  /** Accessible name of the copy button before a copy. */
  copyLabel?: string;
  /** Accessible name of the copy button after a copy, and the text the live region announces. */
  copiedLabel?: string;
  /** Field height: xs 28, sm 32, md 36 (default), lg 40. */
  size?: CopyLineSize;
  /** Well emphasis: soft (default, matte surface strip with subtle edge) or ghost (bare inline). */
  variant?: CopyLineVariant;
  /** Corner radius of the well. A single piece, so full (a pill) is allowed. */
  radius?: Radius;
}

/** One line of copyable text: a sunken well with mono text and a copy button at the end. */
export function CopyLine({
  text,
  onCopy,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  size = 'md',
  variant = emphasisDefault.CopyLine,
  radius = 'md',
  className,
  ...props
}: CopyLineProps): JSX.Element {
  const { copied, copy } = useCopied(text, onCopy);
  const line = useRef<HTMLElement>(null);
  const tabIndex = useScrollFocus(line);
  return (
    <div
      data-slot="copy-line"
      data-size={size}
      data-variant={variant}
      className={cn(copyLineVariants({ size, variant, radius }), className)}
      {...props}
    >
      <code
        ref={line}
        data-slot="copy-line-text"
        tabIndex={tabIndex}
        className={copyLineText({ size })}
      >
        {text}
      </code>
      <IconButton
        data-slot="copy-line-button"
        size={size === 'lg' ? 'sm' : 'xs'}
        variant="ghost"
        radius={radius === 'full' ? 'full' : 'sm'}
        label={copied ? copiedLabel : copyLabel}
        onClick={copy}
        className={size === 'xs' ? 'size-control-sm' : undefined}
      >
        {copied ? <Check /> : <Copy />}
      </IconButton>
      <span data-slot="copy-line-status" role="status" className="sr-only">
        {copied ? copiedLabel : ''}
      </span>
    </div>
  );
}

export interface CodeBlockProps extends Omit<ComponentProps<'div'>, 'onCopy'> {
  /** The code, one or more lines. It is what the copy button writes to the clipboard, and what is shown unless `children` is given. */
  text: string;
  /** What is shown inside the code element in place of `text`, for pre-highlighted code (syntax tokens in spans) or streamed output. `text` is still the clipboard source and stays required. */
  children?: ReactNode;
  /** Language name: shows a small header row (caption, tertiary) with the name, and the copy button moves into it. */
  language?: string;
  /** The code is still arriving (an unclosed fence): sets aria-busy on the region and holds back the copied announcement until it is false. */
  streaming?: boolean;
  /** Called with the text when the copy button is activated. The text is also written to the clipboard when available. */
  onCopy?: (text: string) => void;
  /** Accessible name of the copy button before a copy. */
  copyLabel?: string;
  /** Accessible name of the copy button after a copy, and the text the live region announces. */
  copiedLabel?: string;
  /** Padding 8, 12, 16 or 24 (xs, sm, md default, lg) and the matching code step. */
  size?: CopyLineSize;
  /** Well emphasis: soft (default, matte surface strip with subtle edge) or ghost (bare inline). */
  variant?: CopyLineVariant;
  /** Corner radius of the well. A block, so no full corner. */
  radius?: BlockRadius;
  /** false (default) keeps each line whole and scrolls sideways; true wraps the lines. */
  wrap?: boolean;
  /** Maximum height in px. Taller code scrolls vertically. Default 240. */
  maxHeight?: number;
  /** Accessible name of the scroll region that holds the code. Default Code. */
  'aria-label'?: string;
}

/** Several lines of copyable code in the same well, with a maximum height and the copy button floating at the top right. */
export function CodeBlock({
  text,
  children,
  language,
  streaming = false,
  onCopy,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  size = 'md',
  variant = emphasisDefault.CodeBlock,
  radius = 'md',
  wrap = false,
  maxHeight = 240,
  'aria-label': ariaLabel = 'Code',
  className,
  ...props
}: CodeBlockProps): JSX.Element {
  const { copied, copy } = useCopied(text, onCopy);
  const area = useRef<HTMLPreElement>(null);
  const tabIndex = useScrollFocus(area);
  const headed = language !== undefined && language !== '';
  const copyButton = (
    <IconButton
      data-slot="copy-line-code-block-button"
      size="xs"
      variant="ghost"
      radius="sm"
      label={copied ? copiedLabel : copyLabel}
      onClick={copy}
      className={headed ? undefined : codeBlockButtonVariants({ size })}
    >
      {copied ? <Check /> : <Copy />}
    </IconButton>
  );
  return (
    <div
      data-slot="copy-line-code-block"
      data-size={size}
      data-variant={variant}
      data-streaming={streaming || undefined}
      className={cn(codeBlockFrameVariants({ variant, radius }), className)}
      {...props}
    >
      {headed ? (
        <div data-slot="copy-line-code-block-header" className={codeBlockHeaderVariants({ size })}>
          <span data-slot="copy-line-code-block-language">{language}</span>
          {copyButton}
        </div>
      ) : null}
      <pre
        ref={area}
        data-slot="copy-line-code-block-text"
        role="region"
        aria-label={ariaLabel}
        aria-busy={streaming || undefined}
        tabIndex={tabIndex}
        style={cssVars({ '--copy-line-max-h': `${maxHeight}px` })}
        className={codeBlockTextVariants({ size, wrap, headed })}
      >
        <code>{children ?? text}</code>
      </pre>
      {headed ? null : copyButton}
      <span data-slot="copy-line-status" role="status" className="sr-only">
        {copied && !streaming ? copiedLabel : ''}
      </span>
    </div>
  );
}
