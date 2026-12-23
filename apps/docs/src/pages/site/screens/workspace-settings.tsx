import { useState, type JSX, type ReactNode } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Dialog,
  DialogClose,
  EmptyState,
  Field,
  IconButton,
  Input,
  Menu,
  MenuGroup,
  MenuItem,
  NavList,
  NavListGroup,
  NavListItem,
  PickerTrigger,
  PickerTriggerChevron,
  Progress,
  SectionHeader,
  Select,
  SelectGroup,
  SelectOption,
  Tooltip,
} from '@caustic-ui/react';
import {
  AuditLog,
  Bell,
  CreditCard,
  Ellipsis,
  KeyRound,
  Mail,
  Palette,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Users,
  Webhook,
} from '@caustic-ui/icons';
import { ScreenNotice, useNotice } from './kit.tsx';
import { SEAT_LIMIT, useWorkspace } from './settings/model.ts';
import {
  BillingPage,
  InviteRow,
  KeyRow,
  KeysPage,
  MemberTable,
  MembersPage,
  SecurityPage,
  SecuritySettings,
} from './settings/pages.tsx';

/*
 * The settings of one workspace ("Marlowe Analytics" on a product called
 * Sextant) in the borderless ruled flow archetype, set in two columns so the
 * whole form is in view: profile and members on the left, security, API keys
 * and the destructive action on the right, over a save bar that stays at the
 * bottom. It shows form controls at rest, filled, disabled, invalid, checked
 * and unchecked. Every part is an unmodified @caustic-ui/react component laid
 * out with theme utilities, and the file passes `caustic check`.
 *
 * The screen works like the product would: the sidebar switches between
 * General (this file) and the smaller Members, Security, Billing and API keys
 * pages (settings/pages.tsx), every control changes the one model they share
 * (settings/model.ts), and the save bar names what has changed. At rest it is
 * the General page with three changes waiting.
 *
 * The figures add up: 14 of 20 seats are taken (13 members and 1 pending
 * invite), 12 of the 13 members have two-step verification on, and the
 * workspace holds 3 API keys.
 */

type SectionId =
  | 'general'
  | 'members'
  | 'security'
  | 'billing'
  | 'notifications'
  | 'keys'
  | 'webhooks'
  | 'audit'
  | 'profile'
  | 'appearance';

interface SectionEntry {
  readonly id: SectionId;
  readonly label: string;
  readonly icon: ReactNode;
  /** A fixed count; Members and API keys count what the model holds. */
  readonly count?: number;
}

const SECTIONS: readonly { readonly heading: string; readonly items: readonly SectionEntry[] }[] = [
  {
    heading: 'Workspace',
    items: [
      { id: 'general', label: 'General', icon: <Settings /> },
      { id: 'members', label: 'Members', icon: <Users /> },
      { id: 'security', label: 'Security', icon: <ShieldCheck /> },
      { id: 'billing', label: 'Billing', icon: <CreditCard /> },
      { id: 'notifications', label: 'Notifications', icon: <Bell /> },
    ],
  },
  {
    heading: 'Developer',
    items: [
      { id: 'keys', label: 'API keys', icon: <KeyRound /> },
      { id: 'webhooks', label: 'Webhooks', icon: <Webhook />, count: 2 },
      { id: 'audit', label: 'Audit log', icon: <AuditLog /> },
    ],
  },
  {
    heading: 'Account',
    items: [
      { id: 'profile', label: 'Profile', icon: <User /> },
      { id: 'appearance', label: 'Appearance', icon: <Palette /> },
    ],
  },
];

const WORKSPACES = [
  { id: 'marlowe', name: 'Marlowe Analytics', color: 'iris' },
  { id: 'staging', name: 'Marlowe Staging', color: 'mint' },
  { id: 'sandbox', name: 'Personal sandbox', color: 'slate' },
] as const;

/** "Workspace URL, invite policy and sign-in methods." */
function sentence(names: readonly string[]): string {
  const head = names.slice(0, -1).join(', ');
  const tail = names[names.length - 1] ?? '';
  const text = head === '' ? tail : `${head} and ${tail}`;
  return `${text.slice(0, 1).toUpperCase()}${text.slice(1)}.`;
}

export function WorkspaceSettingsScreen(): JSX.Element {
  const workspace = useWorkspace();
  const [activeWorkspace, setActiveWorkspace] = useState<(typeof WORKSPACES)[number]>(
    WORKSPACES[0],
  );
  const [switching, setSwitching] = useState(false);
  const [logoUploaded, setLogoUploaded] = useState(false);
  const [section, setSection] = useState<SectionId>('general');
  const [creating, setCreating] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [keyScope, setKeyScope] = useState('Read and write');
  const [deleting, setDeleting] = useState(false);
  const { notice, notify, dismiss } = useNotice();

  const { changes, urlError } = workspace;
  const label =
    SECTIONS.flatMap((group) => group.items).find((item) => item.id === section)?.label ?? '';
  // The General page lists the first four members and everyone who has not joined yet.
  const shortList = [
    ...workspace.members.filter((member) => !member.pending).slice(0, 4),
    ...workspace.members.filter((member) => member.pending),
  ];

  const countOf = (item: SectionEntry): number | undefined =>
    item.id === 'members'
      ? workspace.seats
      : item.id === 'keys'
        ? workspace.keys.length
        : item.count;

  const openCreate = (): void => {
    setKeyName('');
    setKeyScope('Read and write');
    setCreating(true);
  };

  const general = (
    <div className="grid grid-cols-2 items-start gap-columns">
      <div className="flex min-w-0 flex-col gap-divider">
        <section className="flex flex-col gap-heading-content">
          <SectionHeader
            title="Workspace profile"
            description="Shown on invoices, invitations and shared links."
            headingLevel={3}
          />
          <div className="flex items-center gap-16">
            <Avatar name="Marlowe Analytics" color="iris" size="lg" radius="md" />
            <div className="flex min-w-0 flex-col gap-4">
              <div className="flex items-center gap-8">
                <Button
                  variant="outline"
                  size="sm"
                  iconStart={<Upload />}
                  onClick={() => {
                    setLogoUploaded(true);
                    notify(
                      'Logo uploaded',
                      'marlowe-mark.svg will appear on invoices and invitations.',
                    );
                  }}
                >
                  Upload logo
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!logoUploaded}
                  onClick={() => {
                    setLogoUploaded(false);
                    notify('Logo removed', 'Reverted to workspace initials.');
                  }}
                >
                  Remove
                </Button>
              </div>
              <span className="text-small text-text-tertiary">
                PNG or SVG, at least 256 px square, up to 1 MB
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 items-start gap-16">
            <Field label="Workspace name" necessity="required">
              <Input value={workspace.name} onValueChange={workspace.setName} />
            </Field>
            <Field label="Workspace URL" error={urlError}>
              <Input
                addons
                prefix="sextant.example/"
                value={workspace.url}
                onValueChange={workspace.setUrl}
              />
            </Field>
            <Field label="Billing email" hint="Receipts and renewal notices go here.">
              <Input prefix={<Mail />} value={workspace.email} onValueChange={workspace.setEmail} />
            </Field>
            <Field label="Data region" disabled hint="Fixed after the first project is created.">
              <Select defaultValue="eu">
                <SelectGroup>
                  <SelectOption value="eu">Europe, Frankfurt</SelectOption>
                  <SelectOption value="us">United States, Virginia</SelectOption>
                  <SelectOption value="ap">Asia Pacific, Singapore</SelectOption>
                </SelectGroup>
              </Select>
            </Field>
          </div>
        </section>

        <section className="flex flex-col gap-12 border-t border-border-subtle pt-divider">
          <SectionHeader
            title="Members and roles"
            count={`${workspace.joined} members, ${workspace.pending} pending`}
            headingLevel={3}
            action={
              <Button variant="ghost" size="xs" onClick={() => setSection('members')}>
                View all
              </Button>
            }
          />
          <InviteRow workspace={workspace} notify={notify} />
          <MemberTable workspace={workspace} members={shortList} />
        </section>
      </div>

      <div className="flex min-w-0 flex-col gap-divider">
        <SecuritySettings workspace={workspace} />

        <section className="flex flex-col gap-4 border-t border-border-subtle pt-divider">
          <SectionHeader
            title="API keys"
            count={workspace.keys.length}
            description="A key acts with the role of the member who created it."
            headingLevel={3}
            action={
              <Button
                variant="outline"
                size="sm"
                iconStart={<Plus />}
                aria-haspopup="dialog"
                onClick={openCreate}
              >
                Create key
              </Button>
            }
          />
          <div className="flex flex-col divide-y divide-border-subtle">
            {workspace.keys.map((key) => (
              <KeyRow
                key={key.id}
                apiKey={key}
                end={
                  <Tooltip content="Key actions">
                    <IconButton
                      label={`Actions for the ${key.name} key`}
                      size="sm"
                      onClick={() => setSection('keys')}
                    >
                      <Ellipsis />
                    </IconButton>
                  </Tooltip>
                }
              />
            ))}
          </div>
        </section>

        <section className="flex items-center justify-between gap-16 rounded-lg border border-danger-edge p-16">
          <div className="flex min-w-0 flex-col gap-4">
            <h3 className="text-body font-medium text-text">Delete this workspace</h3>
            <span className="text-small text-text-secondary">
              Removes 23 projects, {workspace.keys.length} API keys and access for{' '}
              {workspace.joined} members after a 30 day grace period.
            </span>
          </div>
          <Button
            className="shrink-0"
            variant="outline"
            tone="danger"
            size="sm"
            aria-haspopup="dialog"
            onClick={() => setDeleting(true)}
          >
            Delete workspace
          </Button>
        </section>
      </div>
    </div>
  );

  return (
    <div className="flex h-full min-h-0 bg-bg font-ui text-text">
      <aside className="flex w-240 shrink-0 flex-col gap-16 border-e border-border-subtle p-16">
        <div className="flex items-baseline gap-8 px-8">
          <span className="text-body font-medium text-text">Sextant</span>
          <span className="text-small text-text-tertiary">Settings</span>
        </div>
        <Menu
          open={switching}
          onOpenChange={setSwitching}
          trigger={
            <PickerTrigger
              aria-label="Switch workspace"
              size="sm"
              variant="soft"
              open={switching}
              leading={
                <Avatar
                  name={activeWorkspace.name}
                  color={activeWorkspace.color}
                  size="xs"
                  radius="sm"
                />
              }
              trailing={<PickerTriggerChevron />}
            >
              {activeWorkspace.name}
            </PickerTrigger>
          }
        >
          <MenuGroup>
            {WORKSPACES.map((item) => (
              <MenuItem
                key={item.id}
                selected={item.id === activeWorkspace.id}
                onSelect={() => {
                  setActiveWorkspace(item);
                  notify('Workspace switched', `Viewing ${item.name}.`);
                }}
              >
                {item.name}
              </MenuItem>
            ))}
          </MenuGroup>
        </Menu>
        <NavList aria-label="Settings">
          {SECTIONS.map((group) => (
            <NavListGroup key={group.heading} heading={group.heading}>
              {group.items.map((item) => (
                <NavListItem
                  key={item.id}
                  icon={item.icon}
                  count={countOf(item)}
                  current={item.id === section}
                  onSelect={() => setSection(item.id)}
                >
                  {item.label}
                </NavListItem>
              ))}
            </NavListGroup>
          ))}
        </NavList>
        <div className="mt-auto flex flex-col gap-8 border-t border-border-subtle px-8 pt-16">
          <div className="flex items-baseline justify-between gap-8">
            <span className="text-small font-medium text-text">Scale plan</span>
            <span className="text-caption tabular-nums text-text-tertiary">
              {workspace.seats} of {SEAT_LIMIT} seats
            </span>
          </div>
          <Progress
            kind="meter"
            value={workspace.seats}
            max={SEAT_LIMIT}
            label="Seats in use"
            valueText={`${workspace.seats} of ${SEAT_LIMIT} seats`}
            tone="neutral"
            size="xs"
          />
        </div>
      </aside>

      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col gap-sections overflow-y-auto px-container-x py-container-y">
          <header className="flex items-end justify-between gap-32">
            <div className="flex min-w-0 flex-col gap-4">
              <h2 className="min-w-0 text-display font-normal truncate text-text">
                Workspace settings
              </h2>
              <span className="truncate text-small text-text-tertiary">
                Changes apply to everyone in Marlowe Analytics once you save them.
              </span>
            </div>
            <span className="shrink-0 text-small tabular-nums text-text-tertiary">
              {workspace.savedLine}
            </span>
          </header>

          {section === 'general' ? (
            general
          ) : section === 'members' ? (
            <MembersPage workspace={workspace} notify={notify} />
          ) : section === 'security' ? (
            <SecurityPage workspace={workspace} notify={notify} />
          ) : section === 'billing' ? (
            <BillingPage workspace={workspace} notify={notify} />
          ) : section === 'keys' ? (
            <KeysPage workspace={workspace} notify={notify} onCreate={openCreate} />
          ) : (
            <EmptyState
              size="sm"
              title={label}
              description="This workspace has nothing to set here yet."
              actions={
                <Button variant="outline" size="sm" onClick={() => setSection('general')}>
                  Back to General
                </Button>
              }
            />
          )}
        </div>

        <footer className="flex shrink-0 items-center gap-12 border-t border-border-subtle bg-surface px-container-x py-12">
          {changes.length > 0 ? (
            <Badge variant="soft" tone="warning" size="sm" dot>
              {changes.length} unsaved {changes.length === 1 ? 'change' : 'changes'}
            </Badge>
          ) : (
            <Badge variant="soft" tone="success" size="sm">
              All changes saved
            </Badge>
          )}
          <span className="min-w-0 flex-1 truncate text-small text-text-secondary">
            {changes.length > 0
              ? sentence(changes)
              : 'Everyone in Marlowe Analytics has the new settings.'}
            {changes.length > 0 && urlError !== undefined
              ? ' The workspace URL needs a new address.'
              : ''}
          </span>
          <Button
            variant="ghost"
            disabled={changes.length === 0}
            onClick={() => {
              workspace.discard();
              notify('Edits discarded', 'The settings are back to how they opened.');
            }}
          >
            Discard
          </Button>
          <Button
            disabled={changes.length === 0}
            onClick={() => {
              if (workspace.save())
                notify('Settings saved', 'They apply to everyone in Marlowe Analytics.');
              else notify('Not saved', 'The workspace URL needs a new address.', 'warning');
            }}
          >
            Save changes
          </Button>
        </footer>
      </main>

      <Dialog
        open={creating}
        onOpenChange={setCreating}
        size="sm"
        title="Create an API key"
        description="It acts with your role, owner. You can revoke it at any time."
        showClose
        closeLabel="Close"
        footer={
          <>
            <DialogClose asChild>
              <Button variant="soft" size="sm">
                Cancel
              </Button>
            </DialogClose>
            <Button
              size="sm"
              onClick={() => {
                workspace.createKey(keyName, keyScope);
                setCreating(false);
                notify('Key created', 'Copy it from the list of keys.');
              }}
            >
              Create key
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-16">
          <Field label="Name" hint="Say what will use it, such as a service or a job.">
            <Input placeholder="Nightly export" value={keyName} onValueChange={setKeyName} />
          </Field>
          <Field label="Access">
            <Select value={keyScope} onValueChange={setKeyScope}>
              <SelectGroup>
                <SelectOption value="Read and write">Read and write</SelectOption>
                <SelectOption value="Read only">Read only</SelectOption>
              </SelectGroup>
            </Select>
          </Field>
        </div>
      </Dialog>

      <Dialog
        open={deleting}
        onOpenChange={setDeleting}
        size="sm"
        icon={<Trash2 />}
        title="Delete Marlowe Analytics?"
        description={`23 projects, ${workspace.keys.length} API keys and access for ${workspace.joined} members are removed. An owner can restore the workspace within 30 days.`}
        footer={
          <>
            <DialogClose asChild>
              <Button variant="soft" size="sm">
                Keep workspace
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                tone="danger"
                size="sm"
                onClick={() =>
                  notify(
                    'Deletion scheduled',
                    'Marlowe Analytics will be removed after the 30 day grace period.',
                    'warning',
                  )
                }
              >
                Delete workspace
              </Button>
            </DialogClose>
          </>
        }
      />
      <ScreenNotice notice={notice} onDismiss={dismiss} />
    </div>
  );
}
