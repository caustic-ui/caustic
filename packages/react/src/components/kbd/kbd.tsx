'use client';
import { Children, type ComponentProps, type ReactNode, type JSX } from 'react';
import { Command } from '../../icons/index.ts';
import { cn } from '../../lib/cn.ts';
import type { Radius, Tone } from '../../lib/common-props.ts';
import { kbdVariants, type KbdSize, type KbdVariant } from './kbd.variants.ts';

export interface KbdProps extends ComponentProps<'kbd'> {
  /** Colour family of the cap. neutral is the resting key; a status tone colours the cap. */
  tone?: Tone;
  /** Emphasis: outline (default, flat sunken keycap with border-subtle) or ghost (bare mono shortcut). */
  variant?: KbdVariant;
  /** Cap height on the tag scale: xs 20 (default), sm 24, md 28, lg 32. The text is 11, 12, 13, 15 and an icon the same px. */
  size?: KbdSize;
  /** Corner radius token. sm by default; full is allowed (a key is one piece). */
  radius?: Radius;
}

/** Symbol keys that draw smaller than the letters beside them: modifiers, return, delete, tab and the arrows. */
const GLYPH = /([⌘⇧⌥⌃⎋↵⏎⌫⌦⇥←→↑↓])/u;

/**
 * Splits a string child into text runs and symbol keys. Each run is a box trimmed to the cap height (text-box), so the ink of
 * the letters, not the empty ascender space, is what sits at the centre of the cap, on the same centre line as an svg icon
 * (as big as the text, 1em). A symbol key draws at the text size.
 */
function withGlyphs(child: ReactNode): ReactNode {
  if (typeof child !== 'string') return child;
  // A run is keyed by its offset in the text: unique, and it stays with its text rather than with its place in the list.
  const runs: { key: number; part: string }[] = [];
  let offset = 0;
  for (const part of child.split(GLYPH)) {
    if (part !== '') runs.push({ key: offset, part });
    offset += part.length;
  }
  return runs.map(({ key, part }) =>
    // ⌘ is not in the UI font: the fallback font draws it about 1px off the cap centre and differently per platform, so it is the Command icon (as big as the text, centred like any icon). The symbol stays in the text for screen readers.
    part === '⌘' ? (
      <span key={key} data-slot="kbd-glyph" className="inline-flex">
        <Command aria-hidden />
        <span className="sr-only">⌘</span>
      </span>
    ) : GLYPH.test(part) ? (
      <span
        key={key}
        data-slot="kbd-glyph"
        className="inline-block leading-none [text-box:trim-both_cap_alphabetic]"
      >
        {part}
      </span>
    ) : (
      <span
        key={key}
        data-slot="kbd-text"
        className="inline-block leading-none [text-box:trim-both_cap_alphabetic]"
      >
        {part}
      </span>
    ),
  );
}

/** A keyboard key or shortcut chord, e.g. <Kbd>⌘K</Kbd>. an svg icon is as big as the text (1em), so icon and text share one centre line. */
export function Kbd({
  tone,
  variant,
  size,
  radius,
  className,
  children,
  ...props
}: KbdProps): JSX.Element {
  return (
    <kbd
      data-slot="kbd"
      className={cn(kbdVariants({ tone, variant, size, radius }), className)}
      {...props}
    >
      {Children.map(children, withGlyphs)}
    </kbd>
  );
}
