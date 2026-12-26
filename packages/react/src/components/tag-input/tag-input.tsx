'use client';
import {
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type ComponentProps,
  type KeyboardEvent,
  type JSX,
} from 'react';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { cn } from '../../lib/cn.ts';
import type { Gap, Radius } from '../../lib/common-props.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { useFlip } from '../../hooks/use-flip.ts';
import { usePresence } from '../../hooks/use-presence.ts';
import { Chip } from '../chip/chip.tsx';
import { useFieldContext } from '../field/field-context.ts';
import {
  tagInputControlVariants,
  tagInputVariants,
  type TagInputVariant,
} from './tag-input.variants.ts';

/** The field sizes of the field family: height 32, 36, 40. */
type TagInputSize = 'sm' | 'md' | 'lg';

export interface TagInputProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'size' | 'type'
> {
  /** Controlled tags. */
  value?: string[];
  /** Uncontrolled initial tags. */
  defaultValue?: string[];
  /** Keys that commit the typed text as a tag: one key or a list. */
  delimiters?: Delimiter | readonly Delimiter[];
  /** When false, adding an existing tag is ignored. */
  allowDuplicates?: boolean;
  invalid?: boolean;
  /** Called with the whole list when a tag is added or removed. */
  onValueChange?: (value: string[]) => void;
  /** Accessible name of the remove button of a tag; the tag is appended. Default "Remove". */
  removeLabel?: string;
  /** Live message after tags are added (a paste can add several). Default "<tags> added". */
  addedLabel?: (tags: string[]) => string;
  /** Live message after a tag is removed. Default "<tag> removed". */
  removedLabel?: (tag: string) => string;
  /** Class names for the outer container. */
  containerClassName?: string;
  /** Field face: soft (default), ghost, or outline. */
  variant?: TagInputVariant;
  /** Field corner by radius token. */
  radius?: Radius;
  /** Space between the tags: auto (4) or a gap token. */
  gap?: Gap;
  /** Field height: sm 32, md 36 (default), lg 40. */
  size?: TagInputSize;
}

type Delimiter = 'Enter' | ',';
const DEFAULT_DELIMITERS: readonly Delimiter[] = ['Enter', ','];
const defaultAddedLabel = (tags: string[]) => `${tags.join(', ')} added`;
const defaultRemovedLabel = (tag: string) => `${tag} removed`;

// A stable key per tag: the tag and its occurrence among equal tags (JSON, so it is also a clean data attribute). Removing one
// tag then leaves the other chips mounted, so an entering tag's animation is not replayed on them.
const keyOf = (list: string[], i: number) =>
  JSON.stringify([list[i], list.slice(0, i).filter((t) => t === list[i]).length]);

/** Enters a list of short strings as removable tags (Chips). */
export function TagInput({
  value,
  defaultValue,
  delimiters = DEFAULT_DELIMITERS,
  allowDuplicates = false,
  invalid,
  disabled,
  variant,
  radius,
  gap,
  size: sizeProp,
  id,
  onValueChange,
  onKeyDown,
  onPaste,
  removeLabel = 'Remove',
  addedLabel = defaultAddedLabel,
  removedLabel = defaultRemovedLabel,
  className,
  containerClassName,
  ref,
  ...props
}: TagInputProps): JSX.Element {
  const field = useFieldContext();
  const size = sizeProp ?? field?.size;
  const control = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [tags, setTags] = useControllableState<string[]>({
    value,
    defaultValue: defaultValue ?? [],
    onChange: onValueChange,
  });
  const [draft, setDraft] = useState('');
  const [note, setNote] = useState('');
  // Tags there at the first paint do not rise (a list that loads with tags stays still); a tag added later does.
  const [mounted] = useState(() => new Set(tags.map((_, i) => keyOf(tags, i))));
  // A removed tag stays drawn, leaving, until its exit has played; the tags after it then slide over the gap (useFlip).
  const tagItems = useMemo(
    () => tags.map((tag, i) => ({ key: keyOf(tags, i), tag, index: i })),
    [tags],
  );
  const { entries, exited } = usePresence(tagItems, (t) => t.key);
  useFlip(root, ':scope > [data-flip-id]', 'flipId');
  const keys: readonly string[] = typeof delimiters === 'string' ? [delimiters] : delimiters;
  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = disabled ?? field?.disabled ?? false;
  const chipSize = (size ?? 'md') === 'lg' ? 'sm' : 'xs';
  const mergedControlRef = useMergedRefs(control, ref);

  const add = (items: string[]) => {
    const next = [...tags];
    const added: string[] = [];
    for (const raw of items) {
      const tag = raw.trim();
      if (!tag || (!allowDuplicates && next.includes(tag))) continue;
      next.push(tag);
      added.push(tag);
    }
    if (added.length) {
      setTags(next);
      setNote(addedLabel(added));
    }
  };
  const remove = (index: number) => {
    const removed = tags[index];
    if (removed === undefined) return;
    setNote(removedLabel(removed));
    setTags(tags.filter((_, i) => i !== index));
  };
  const keyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (keys.includes(e.key) && !e.nativeEvent.isComposing) {
      if (e.key === ',' || draft.trim()) e.preventDefault();
      add([draft]);
      setDraft('');
    } else if (e.key === 'Backspace' && draft === '' && tags.length) {
      e.preventDefault();
      remove(tags.length - 1);
    }
  };
  const paste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text');
    if (!/[,\n]/.test(text)) return;
    e.preventDefault();
    add(text.split(/[,\n]/));
  };
  return (
    <div
      ref={root}
      data-slot="tag-input"
      data-invalid={isInvalid || undefined}
      data-disabled={isDisabled || undefined}
      data-size={size ?? 'md'}
      className={cn(
        tagInputVariants({ variant: variant ?? field?.variant, size, radius, gap }),
        containerClassName,
      )}
      onMouseDown={(e) => {
        if (
          e.target !== control.current &&
          !(e.target instanceof Element && e.target.closest('button'))
        ) {
          e.preventDefault();
          control.current?.focus();
        }
      }}
    >
      {/* Tags are Chips sized to the field row (xs 24px at sm/md, sm 28px at lg) so adding tags never jumps the field height. */}
      {entries.map(({ key, item, present }) => (
        <Chip
          key={key}
          data-flip-id={key}
          data-state={present ? undefined : 'closed'}
          variant="soft"
          size={chipSize}
          radius="sm"
          className={cn(
            'rounded-sm',
            present ? !mounted.has(key) && 'animate-rise' : 'pointer-events-none animate-exit',
          )}
          inert={!present || isDisabled || undefined}
          aria-hidden={!present || undefined}
          onAnimationEnd={(e) => {
            if (!present && e.target === e.currentTarget) exited(key);
          }}
          removeLabel={removeLabel}
          onRemove={() => {
            remove(item.index);
            control.current?.focus();
          }}
        >
          {item.tag}
        </Chip>
      ))}
      <input
        data-slot="tag-input-control"
        data-flip-id="control"
        id={id ?? field?.id}
        aria-invalid={isInvalid || undefined}
        aria-describedby={field?.describedBy}
        aria-required={field?.required || undefined}
        disabled={isDisabled}
        value={draft}
        className={cn(tagInputControlVariants({ size }), className)}
        {...props}
        ref={mergedControlRef}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={keyDown}
        onPaste={(e) => {
          onPaste?.(e);
          if (!e.defaultPrevented) paste(e);
        }}
      />
      <span data-slot="tag-input-status" aria-live="polite" className="sr-only">
        {note}
      </span>
    </div>
  );
}
