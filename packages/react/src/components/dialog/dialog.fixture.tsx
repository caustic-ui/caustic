import { Link, Maximize2, Trash2 } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { Field } from '../field/field.tsx';
import { SegmentedControl, SegmentedControlItem } from '../segmented-control/segmented-control.tsx';
import { TagInput } from '../tag-input/tag-input.tsx';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  type DialogProps,
} from './dialog.tsx';

// Sectioned centre case: a fixed-width scrim band (the widest surface plus the 16px overlay padding), so case widths do
// not depend on the harness wrapper. The band carries the overlay slot so the scrim can be measured.
const caseOverlay =
  'relative grid w-[calc(var(--cs-size-dialog-lg)+var(--cs-space-32))] place-items-center bg-scrim p-16';
// Former Modal examples: a scrim stage.
const stage =
  'relative grid w-full place-items-center overflow-hidden rounded-md bg-scrim px-16 py-28';

export const fixture: Fixture = defineFixture({
  id: 'dialog',
  playgroundDefaults: { inline: true, open: true },
  // Two renders by frame: the title prop (the sectioned centre) and the compact parts-only dialog (the default case).
  render: (props: Partial<DialogProps>) => {
    if (props.title !== undefined && props.title !== null)
      return (
        <div data-slot="dialog-overlay" className={caseOverlay}>
          <Dialog
            inline
            defaultOpen
            closeLabel="Close"
            icon={<Trash2 />}
            description="The URL stays the same."
            footer={
              <>
                <DialogClose asChild>
                  <Button variant="soft" size="sm">
                    Cancel
                  </Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button tone="danger" size="sm">
                    Delete
                  </Button>
                </DialogClose>
              </>
            }
            {...props}
          >
            <p className="text-body text-text-secondary">Orbit Pay</p>
          </Dialog>
        </div>
      );
    return (
      <Dialog inline defaultOpen closeLabel="Close" {...props}>
        <DialogHeader>
          <DialogTitle>Detach from component?</DialogTitle>
          <DialogDescription>
            This layer stops receiving updates from Button / Primary.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" size="sm">
              Cancel
            </Button>
          </DialogClose>
          <Button size="sm">Detach</Button>
        </DialogFooter>
      </Dialog>
    );
  },
  examples: {
    compact: () => (
      <div className="grid place-items-center gap-12 rounded-md bg-bg-sunken p-16">
        <Dialog inline defaultOpen size="sm">
          <DialogTitle>Detach from component?</DialogTitle>
          <DialogDescription>
            This layer stops receiving updates from Button / Primary. You can reattach it from the
            history panel.
          </DialogDescription>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost" size="sm">
                Cancel
              </Button>
            </DialogClose>
            <Button size="sm">Detach</Button>
          </DialogFooter>
        </Dialog>
      </div>
    ),
    // Former Modal "modal": the sectioned centre with a body and a footer that keeps one action on the start edge.
    'modal-modal': () => (
      <>
        <div className={stage}>
          <Dialog
            inline
            defaultOpen
            title="Invite people"
            description="They join Orbit Pay as editors."
            showClose
            closeLabel="Close"
            footer={
              <>
                <Button variant="ghost" size="sm" iconStart={<Link />}>
                  Copy link
                </Button>
                <span className="flex-1" />
                <Button variant="soft" size="sm">
                  Cancel
                </Button>
                <Button size="sm">Send invites</Button>
              </>
            }
          >
            <Field label="Email addresses">
              <TagInput defaultValue={['jun@orbit.co']} placeholder="Add email" />
            </Field>
            <div className="flex items-center justify-between gap-8">
              <span className="text-small text-text-tertiary">Role</span>
              <SegmentedControl aria-label="Role" size="xs" defaultValue="editor">
                <SegmentedControlItem value="viewer">Viewer</SegmentedControlItem>
                <SegmentedControlItem value="editor">Editor</SegmentedControlItem>
                <SegmentedControlItem value="admin">Admin</SegmentedControlItem>
              </SegmentedControl>
            </div>
          </Dialog>
        </div>
        <div className="flex flex-wrap items-center gap-8">
          <Button variant="soft" size="sm" iconStart={<Maximize2 />}>
            Open modal
          </Button>
          <Button variant="soft" size="sm">
            Open alert dialog
          </Button>
        </div>
      </>
    ),
    // Confirm case (replaces the removed ConfirmDialog). A plain Dialog: title, description, footer, no body, outcome-named buttons; role="alertdialog" is a pass-through.
    'modal-alert-dialog': () => (
      <div className={stage}>
        <Dialog
          inline
          defaultOpen
          role="alertdialog"
          size="sm"
          icon={<Trash2 />}
          title="Delete “Lagoon Dark”?"
          description="14 tokens and 3 bindings are removed. You can restore it from history for 30 days."
          footer={
            <>
              <DialogClose asChild>
                <Button variant="soft" size="sm">
                  Keep theme
                </Button>
              </DialogClose>
              <DialogClose asChild>
                <Button tone="danger" size="sm">
                  Delete theme
                </Button>
              </DialogClose>
            </>
          }
        />
      </div>
    ),
    // An alert dialog whose first footer button is disabled at open: first focus skips it to the next enabled button.
    'alert-first-disabled': () => (
      <Dialog
        role="alertdialog"
        size="sm"
        title="Stop the sync?"
        description="The current upload finishes first."
        trigger={
          <Button variant="soft" size="sm">
            Open alert dialog
          </Button>
        }
        footer={
          <>
            <Button variant="soft" size="sm" disabled>
              Close
            </Button>
            <DialogClose asChild>
              <Button tone="danger" size="sm">
                Stop sync
              </Button>
            </DialogClose>
          </>
        }
      />
    ),
    // padding steps the inset: compact 10 / 12 / 16, sectioned 12 / 16 / 20.
    padding: () => (
      <div className="grid gap-12 rounded-md bg-bg-sunken p-16">
        {(['sm', 'md', 'lg'] as const).map((padding) => (
          <Dialog
            key={padding}
            inline
            defaultOpen
            padding={padding}
            size="sm"
            title={`Padding ${padding}`}
            description="The inset of the header, body and footer."
            footer={<Button size="sm">Apply</Button>}
          >
            <p className="text-body text-text-secondary">Orbit Pay</p>
          </Dialog>
        ))}
      </div>
    ),
  },
});
