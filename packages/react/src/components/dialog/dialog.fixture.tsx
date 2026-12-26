import { useRef, useState, type JSX } from 'react';
import { Info, Link, Maximize2, Trash2 } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { Card, CardBody, CardHeader, CardTitle } from '../card/card.tsx';
import { Field } from '../field/field.tsx';
import { Input } from '../input/input.tsx';
import { List, ListRow } from '../list/list.tsx';
import { ListDescription, ListDescriptionRow } from '../list-description/list-description.tsx';
import { Menu, MenuItem } from '../menu/menu.tsx';
import { SegmentedControl, SegmentedControlItem } from '../segmented-control/segmented-control.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { Tooltip } from '../tooltip/tooltip.tsx';
import { TagInput } from '../tag-input/tag-input.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs/tabs.tsx';
import {
  Dialog,
  DialogBody,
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

interface OpenedByStateProps {
  from: 'button' | 'row' | 'menu' | 'tab';
  sendsFocus: boolean;
  marks: boolean;
}

/**
 * State opens the dialog and no trigger is given, as in most apps. from: what opens it. "button" stays, "row" is deleted
 * while the dialog is open, "menu" is an item of a menu that closes. sendsFocus: onCloseAutoFocus puts focus on the search.
 * The first control is a help mark with a Tooltip. marks: the name field has data-autofocus.
 */
function OpenedByState({ from, sendsFocus, marks }: OpenedByStateProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const open = () => setIsOpen(true);
  return (
    <div className="grid justify-items-start gap-8">
      <input ref={search} data-slot="dialog-search" aria-label="Search" />
      <div>
        {!isDeleted && from !== 'menu' && (
          <Button data-slot="dialog-opener" size="sm" onClick={open}>
            Delete theme
          </Button>
        )}
        <Button data-slot="dialog-next" size="sm" variant="ghost">
          Next theme
        </Button>
      </div>
      {from === 'menu' && (
        <Menu
          aria-label="Theme"
          trigger={
            <Button data-slot="dialog-opener" size="sm">
              Theme
            </Button>
          }
        >
          <MenuItem onSelect={open}>Delete theme</MenuItem>
        </Menu>
      )}
      <Dialog
        open={isOpen}
        onOpenChange={(next) => {
          setIsOpen(next);
          if (!next && from === 'row') setIsDeleted(true);
        }}
        title="Delete theme?"
        footer={
          <DialogClose asChild>
            <Button size="sm">Keep theme</Button>
          </DialogClose>
        }
        {...(sendsFocus
          ? {
              onCloseAutoFocus: (e: Event) => {
                e.preventDefault();
                search.current?.focus();
              },
            }
          : {})}
      >
        <div className="flex items-center gap-4">
          Name
          <Tooltip content="Shown in the list of themes." data-slot="dialog-tip">
            <IconButton data-slot="dialog-help" size="xs" label="About the name">
              <Info />
            </IconButton>
          </Tooltip>
        </div>
        <Input
          aria-label="Name"
          data-slot="dialog-name"
          defaultValue="Lagoon"
          {...(marks ? { 'data-autofocus': '' } : {})}
        />
      </Dialog>
    </div>
  );
}

/**
 * A dialog opened from the panel of one tab. Its confirm button closes it and selects the other tab in one update, so the
 * opener is gone when the focus comes back. The key "o" opens it too, so the opener can be the tab itself. data-changes
 * counts the calls of onValueChange.
 */
function OpenedInTab(): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState('plan');
  const [changes, setChanges] = useState(0);
  return (
    <>
      <Tabs
        data-slot="dialog-tabs"
        data-changes={changes}
        value={tab}
        onKeyDown={(e) => {
          if (e.key === 'o') setIsOpen(true);
        }}
        onValueChange={(next) => {
          setTab(next);
          setChanges((n) => n + 1);
        }}
      >
        <TabsList aria-label="Steps">
          <TabsTrigger data-slot="dialog-tab-plan" value="plan">
            Plan
          </TabsTrigger>
          <TabsTrigger data-slot="dialog-tab-result" value="result">
            Result
          </TabsTrigger>
        </TabsList>
        <TabsContent value="plan">
          <Button data-slot="dialog-opener" size="sm" onClick={() => setIsOpen(true)}>
            Review
          </Button>
        </TabsContent>
        <TabsContent value="result">The theme is ready.</TabsContent>
      </Tabs>
      <Dialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Build the theme?"
        footer={
          <Button
            data-slot="dialog-confirm"
            size="sm"
            onClick={() => {
              setIsOpen(false);
              setTab('result');
            }}
          >
            Build theme
          </Button>
        }
      />
    </>
  );
}

export const fixture: Fixture = defineFixture({
  id: 'dialog',
  playgroundDefaults: { inline: true, open: true },
  // Two renders by frame: the title prop (the sectioned centre) and the compact parts-only dialog (the default case).
  // from renders the dialog that state opens (OpenedByState, and OpenedInTab for "tab").
  render: ({
    from,
    sendsFocus = false,
    marks = false,
    ...props
  }: Partial<DialogProps> & Partial<OpenedByStateProps>) => {
    if (from === 'tab') return <OpenedInTab />;
    if (from) return <OpenedByState from={from} sendsFocus={sendsFocus} marks={marks} />;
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
    // A help mark in the first or the last line is taller than the line and reaches the edge of the scrolling body.
    'help-in-body': () => (
      <div className={stage}>
        <Dialog
          inline
          defaultOpen
          title="New server"
          footer={<Button size="sm">Add server</Button>}
        >
          {['Address', 'Access'].map((name) => (
            <div key={name} className="flex items-center gap-4">
              {name}
              <span className="inline-flex h-lh items-center">
                <IconButton size="xs" radius="full" label={`About ${name}`}>
                  <Info />
                </IconButton>
              </span>
            </div>
          ))}
        </Dialog>
      </div>
    ),
    // Rows inside a dialog line up with its title, also in a group (a Card) inside it. flush keeps the same start without a fill.
    'nested-rows': () => (
      <div className={stage}>
        <Dialog
          inline
          defaultOpen
          title="New project"
          description="Set the name and the folder of the project."
          showClose
          closeLabel="Close"
          footer={<Button size="sm">Create project</Button>}
        >
          <ListDescription>
            <ListDescriptionRow term="Name" valueWrap>
              <Input size="sm" aria-label="Name" placeholder="Website" />
            </ListDescriptionRow>
            <ListDescriptionRow term="Folder">None yet</ListDescriptionRow>
            <ListDescriptionRow term="Profile">Last used</ListDescriptionRow>
          </ListDescription>
          <ListDescription flush aria-label="Limits">
            <ListDescriptionRow term="Members">12</ListDescriptionRow>
            <ListDescriptionRow term="Storage">4 GB</ListDescriptionRow>
          </ListDescription>
          <Card>
            <CardHeader>
              <CardTitle>Region</CardTitle>
            </CardHeader>
            <CardBody>
              <List aria-label="Region" selectionMode="single" defaultValue="seoul" rowSize="sm">
                <ListRow itemValue="seoul" title="Seoul" />
                <ListRow itemValue="tokyo" title="Tokyo" />
              </List>
            </CardBody>
          </Card>
        </Dialog>
      </div>
    ),
    'nested-rows-compact': () => (
      <div className={stage}>
        <Dialog inline defaultOpen size="xs">
          <DialogHeader>
            <DialogTitle>Release</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <ListDescription termWidth="xs">
              <ListDescriptionRow term="Branch">main</ListDescriptionRow>
              <ListDescriptionRow term="Owner">Mina Kang</ListDescriptionRow>
            </ListDescription>
          </DialogBody>
        </Dialog>
      </div>
    ),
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
    // padding steps the inset: 16 / 24 / 32 in both frames.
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
