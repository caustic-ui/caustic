'use client';
import { ArrowUp, LoaderCircle, Plus, X } from '../../icons/index.ts';
import {
  Children,
  Fragment,
  isValidElement,
  useRef,
  type ClipboardEvent,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type JSX,
} from 'react';
import { cn } from '../../lib/cn.ts';
import { useMergedRefs } from '../../lib/merge-refs.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { Button, type ButtonProps } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import {
  composerActionsVariants,
  composerChipsVariants,
  composerChipVariants,
  composerContextRowVariants,
  composerImageImgVariants,
  composerImageRemoveVariants,
  composerImageVariants,
  composerSubmitVariants,
  composerContextVariants,
  composerControlsVariants,
  composerFooterVariants,
  composerInputVariants,
  composerNoticeVariants,
  composerVariants,
} from './composer.variants.ts';

export interface ComposerProps extends Omit<
  ComponentProps<'form'>,
  'onSubmit' | 'defaultValue' | 'children'
> {
  /** Controlled text. */
  value?: string;
  /** Uncontrolled initial text. */
  defaultValue?: string;
  /** Shown while the box is empty; pass one only to say why typing is off. */
  placeholder?: string | undefined;
  /** Ref to the native textarea. */
  inputRef?: Ref<HTMLTextAreaElement> | undefined;
  /** aria-label of the textarea. */
  inputLabel: string;
  /** aria-label of the send control. */
  sendLabel: string;
  /** aria-label of the stop control; required with running. */
  stopLabel?: string | undefined;
  /** aria-label of the attach button; required with onAttach. */
  attachLabel?: string | undefined;
  /** The agent is working: the stop control shows left of send. Send stays usable (a message sent now waits its turn). */
  running?: boolean;
  /** The stop was pressed and the agent has not stopped yet: the stop control turns into a spinner and is off. */
  stopping?: boolean;
  /** Turns the box off (the placeholder usually says why). */
  disabled?: boolean;
  /** Disables send and Enter only. */
  sendDisabled?: boolean | undefined;
  /** Lets send and Enter submit an empty text, for a message that carries only attachments (`context`). Gate it with `sendDisabled` when nothing is attached either. */
  allowEmptySend?: boolean | undefined;
  /** keydown on the textarea, called before the built-in Enter-to-send. Call preventDefault() to take the key (arrows and Enter in a suggestion list). */
  onInputKeyDown?: ((event: KeyboardEvent<HTMLTextAreaElement>) => void) | undefined;
  /** paste on the textarea (files, images). Call preventDefault() to stop the text paste. */
  onInputPaste?: ((event: ClipboardEvent<HTMLTextAreaElement>) => void) | undefined;
  /** Inside the box, above the text: ComposerImage thumbnails for images, Chip (size sm) for other files and one-shot picks. Images take the first row, every other item the row below. Nothing renders without it. */
  context?: ReactNode;
  /** A band above the box, for the reason the box is closed (the conversation ended, someone else is driving). */
  notice?: ReactNode;
  /** The footer at the start, after the attach button: ComposerChip controls. */
  actions?: ReactNode;
  /** The footer at the end, group A before the stop and send group: ComposerChip controls such as model and reasoning level. */
  controls?: ReactNode;
  onValueChange?: (value: string) => void;
  /** Called with the trimmed text. */
  onSubmit?: (value: string) => void;
  onStop?: () => void;
  /** Shows the attach IconButton. */
  onAttach?: () => void;
}

/** The chat input box. Enter sends, Shift+Enter breaks the line, IME composition never submits. */
export function Composer({
  value,
  defaultValue = '',
  placeholder,
  inputRef: inputRefProp,
  inputLabel,
  sendLabel,
  stopLabel,
  attachLabel,
  running = false,
  stopping = false,
  disabled = false,
  sendDisabled = false,
  allowEmptySend = false,
  onInputKeyDown,
  onInputPaste,
  context,
  notice,
  actions,
  controls,
  onValueChange,
  onSubmit,
  onStop,
  onAttach,
  className,
  onMouseDown,
  ...props
}: ComposerProps): JSX.Element {
  const [text, setText] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const submit = () => {
    const trimmed = text.trim();
    if (disabled || sendDisabled || (trimmed === '' && !allowEmptySend)) return;
    onSubmit?.(trimmed);
    if (value === undefined) setText('');
  };
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    onInputKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key !== 'Enter' || e.shiftKey) return;
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    submit();
  };
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submit();
  };
  // A press on empty space inside the box (the footer gap, between chips) focuses the text with the caret at the end.
  // Controls and the text itself keep their own behaviour.
  const handleMouseDown = (e: MouseEvent<HTMLFormElement>) => {
    onMouseDown?.(e);
    const target = e.target;
    const box = inputRef.current;
    if (e.button !== 0 || disabled || box === null || !(target instanceof Element)) return;
    if (
      !target.closest('[data-slot=composer-box]') ||
      target.closest(
        'button, a, input, textarea, select, label, [role=button], [role=menuitem], [role=option]',
      )
    )
      return;
    e.preventDefault();
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  };
  const setInput = useMergedRefs(inputRef, inputRefProp);

  // Image thumbnails always take the first row and every other attachment (file chips) the row below.
  const items = flattenAttachments(context);
  const images = items.filter((it) => isValidElement(it) && it.type === ComposerImage);
  const files = items.filter((it) => !(isValidElement(it) && it.type === ComposerImage));
  return (
    <form
      data-slot="composer"
      data-disabled={disabled || undefined}
      data-running={running || undefined}
      className={cn('grid min-w-0 gap-8', className)}
      onSubmit={handleSubmit}
      onMouseDown={handleMouseDown}
      {...props}
    >
      {notice !== null && notice !== undefined && (
        <div data-slot="composer-notice" role="status" className={composerNoticeVariants()}>
          {notice}
        </div>
      )}
      <div
        data-slot="composer-box"
        data-disabled={disabled || undefined}
        className={composerVariants()}
      >
        {context !== null && context !== undefined && (
          <div
            data-slot="composer-context"
            inert={disabled || undefined}
            className={composerContextVariants()}
          >
            {images.length > 0 && (
              <div data-slot="composer-images" className={composerContextRowVariants()}>
                {images}
              </div>
            )}
            {files.length > 0 && (
              <div data-slot="composer-files" className={composerContextRowVariants()}>
                {files}
              </div>
            )}
          </div>
        )}
        <textarea
          ref={setInput}
          data-slot="composer-input"
          aria-label={inputLabel}
          rows={1}
          placeholder={placeholder}
          value={text}
          disabled={disabled}
          className={composerInputVariants()}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          {...(onInputPaste !== undefined ? { onPaste: onInputPaste } : {})}
        />
        <div data-slot="composer-footer" className={composerFooterVariants()}>
          <div data-slot="composer-actions" className={composerActionsVariants()}>
            {onAttach !== undefined && (
              <IconButton
                data-slot="composer-attach"
                size="sm"
                label={attachLabel ?? ''}
                disabled={disabled}
                onClick={() => onAttach()}
              >
                <Plus />
              </IconButton>
            )}
            {actions}
          </div>
          <div data-slot="composer-controls" className={composerControlsVariants()}>
            {controls !== null && controls !== undefined && (
              <div data-slot="composer-chips" className={composerChipsVariants()}>
                {controls}
              </div>
            )}
            <div data-slot="composer-submit" className={composerSubmitVariants()}>
              {running && (
                <IconButton
                  data-slot="composer-stop"
                  type="button"
                  variant="solid"
                  radius="full"
                  size="sm"
                  label={stopLabel ?? ''}
                  aria-busy={stopping || undefined}
                  disabled={disabled || stopping}
                  onClick={() => onStop?.()}
                >
                  {stopping ? (
                    <LoaderCircle className="animate-spinner" />
                  ) : (
                    <span aria-hidden className="block size-stop-glyph rounded-xs bg-current" />
                  )}
                </IconButton>
              )}
              <IconButton
                data-slot="composer-send"
                type="submit"
                variant="solid"
                radius="full"
                size="sm"
                label={sendLabel}
                disabled={disabled || sendDisabled || (text.trim() === '' && !allowEmptySend)}
              >
                <ArrowUp />
              </IconButton>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}

export type ComposerChipProps = Omit<ButtonProps, 'variant' | 'size' | 'tone'>;

/** A control in the composer footer (permission mode, model, effort): a quiet 28px text button. */
export function ComposerChip({ className, ...props }: ComposerChipProps): JSX.Element {
  return (
    <Button
      data-slot="composer-chip"
      variant="ghost"
      size="sm"
      className={cn(composerChipVariants(), className)}
      {...props}
    />
  );
}

export interface ComposerImageProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The image source (a URL or data URI). */
  src: string;
  /** What the image shows; the remove button's label includes it. */
  alt: string;
  /** Shows the remove button on the corner. */
  onRemove?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** aria-label of the remove button; the alt is appended. */
  removeLabel?: string;
}

/** The attachments as one flat list, unwrapping fragments, so a fragment of thumbnails and chips still splits into rows. */
function flattenAttachments(node: ReactNode): ReactNode[] {
  return Children.toArray(node).flatMap((it) => {
    if (isValidElement<{ children?: ReactNode }>(it) && it.type === Fragment)
      return flattenAttachments(it.props.children);
    return [it];
  });
}

/** An image attachment of the composer: a rounded thumbnail with the remove button, in the context row inside the box. Other files stay a Chip. */
export function ComposerImage({
  src,
  alt,
  onRemove,
  removeLabel = 'Remove',
  className,
  ...props
}: ComposerImageProps): JSX.Element {
  return (
    <span data-slot="composer-image" className={cn(composerImageVariants(), className)} {...props}>
      <img src={src} alt={alt} className={composerImageImgVariants()} />
      {onRemove !== undefined && (
        <button
          type="button"
          data-slot="composer-image-remove"
          aria-label={`${removeLabel} ${alt}`}
          className={composerImageRemoveVariants()}
          onClick={onRemove}
        >
          <X aria-hidden />
        </button>
      )}
    </span>
  );
}
