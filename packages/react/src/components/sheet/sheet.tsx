'use client';
import type { ComponentProps, JSX } from 'react';
import { DialogClose, DialogSurface, type DialogProps } from '../dialog/dialog.tsx';

export interface SheetProps extends Omit<DialogProps, 'title' | 'icon' | 'modal'> {
  /** Edge the sheet is attached to: right or left (a side sheet) or bottom (a bottom sheet with the grabber). Default right. */
  placement?: 'right' | 'left' | 'bottom';
  /** Inset of the header, body and footer: sm 16, md 24, lg 32. Unset follows size: xs and sm 16, md and lg 24. */
  padding?: 'sm' | 'md' | 'lg';
  /** Header title. */
  title: DialogProps['title'];
}

/** Closes the sheet. Use inside the footer. */
export function SheetClose(props: ComponentProps<typeof DialogClose>): JSX.Element {
  return <DialogClose {...props} />;
}

/**
 * Preset over the Dialog surface: an edge-attached sheet. placement picks the edge; the close
 * button is on and named "Close" unless told otherwise. Surface, overlay, bands, grabber, dividers, size, radius and
 * shadow all come from Dialog.
 */
export function Sheet({
  placement,
  showClose = true,
  closeLabel = 'Close',
  ...props
}: SheetProps): JSX.Element {
  return (
    <DialogSurface
      data-slot="sheet"
      placement={placement ?? 'right'}
      showClose={showClose}
      closeLabel={closeLabel}
      {...props}
    />
  );
}
