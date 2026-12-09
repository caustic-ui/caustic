import { useState, type JSX, type KeyboardEvent, type ReactNode } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Chip,
  EmptyState,
  IconButton,
  Input,
  Kbd,
  ListDescription,
  ListDescriptionRow,
  Menu,
  MenuGroup,
  MenuItem,
  MenuSeparator,
  NavList,
  NavListGroup,
  NavListItem,
  Progress,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectGroup,
  SelectOption,
  Separator,
  Tabs,
  TabsList,
  TabsTrigger,
  Textarea,
  Timeline,
  TimelineItem,
  Tooltip,
} from '@caustic-ui/react';
import {
  Archive,
  AtSign,
  BookOpen,
  Check,
  Clock,
  CreditCard,
  Ellipsis,
  FileText,
  Flag,
  Inbox,
  ListFilter,
  Lock,
  Paperclip,
  Plus,
  Rocket,
  Search,
  SquarePen,
  Timer,
  Trash2,
  User,
  UserPlus,
  Users,
  Wrench,
} from '@caustic-ui/icons';
import {
  CONVERSATIONS,
  DEFAULT_CONVERSATION,
  MATEO,
  NOW,
  inView,
  type AvatarColor,
  type Conversation,
  type Message,
  type Status,
  type ViewId,
} from './inbox/data.ts';
import { ScreenNotice, useNotice } from './kit.tsx';

/*
 * A support inbox ("Parley") in the master-detail split archetype inside a
 * product shell: views, a list of conversations with one selected, the thread
 * with an internal note, a drafted reply from the assistant and the composer,
 * and a context rail with the customer, the service targets and the history.
 * Every part is an unmodified @caustic-ui/react component laid out with theme
 * utilities, and the file passes `caustic check`.
 *
 * The screen works like the product would: a view of the sidebar, a state tab
 * and the search narrow the list; choosing a conversation shows its thread and
 * its customer; the composer sends a reply or adds a note and sets the state
 * that was chosen for after sending; Close and Snooze change the state. The
 * conversations are static and live in inbox/data.ts; at rest the screen is
 * the billing conversation in the "Assigned to me" view.
 */

interface ViewEntry {
  readonly id: ViewId;
  readonly label: string;
  readonly icon: ReactNode;
  readonly count?: number;
}

const VIEWS: readonly { readonly heading: string; readonly items: readonly ViewEntry[] }[] = [
  {
    heading: 'Inbox',
    items: [
      { id: 'assigned', label: 'Assigned to me', icon: <Inbox />, count: 9 },
      { id: 'unassigned', label: 'Unassigned', icon: <User />, count: 5 },
      { id: 'mentions', label: 'Mentions', icon: <AtSign />, count: 2 },
      { id: 'all', label: 'All open', icon: <Users />, count: 24 },
    ],
  },
  {
    heading: 'Teams',
    items: [
      { id: 'billing', label: 'Billing', icon: <CreditCard />, count: 8 },
      { id: 'technical', label: 'Technical', icon: <Wrench />, count: 11 },
      { id: 'onboarding', label: 'Onboarding', icon: <Rocket />, count: 5 },
    ],
  },
  {
    heading: 'Views',
    items: [
      { id: 'due', label: 'Due within 1 hour', icon: <Timer />, count: 3 },
      { id: 'snoozed', label: 'Snoozed', icon: <Clock />, count: 4 },
      { id: 'closed', label: 'Closed', icon: <Archive /> },
    ],
  },
];

const VIEW_LABEL: ReadonlyMap<ViewId, string> = new Map(VIEWS.flatMap((group) => group.items.map((item) => [item.id, item.label] as const)));

function statusOf(value: string): Status | undefined {
  return value === 'open' || value === 'waiting' || value === 'closed' ? value : undefined;
}

interface ConversationRowProps {
  readonly conversation: Conversation;
  readonly selected: boolean;
  readonly unread: boolean;
  /** The one row of the list that Tab stops at. */
  readonly tabStop: boolean;
  readonly onSelect: () => void;
}

/**
 * One conversation in the index: who, when, the subject, a line of the last message, tags and the assignee. It is an
 * option of the list: a click, Enter or Space chooses it, and the arrow keys move between the rows.
 */
function ConversationRow({ conversation, selected, unread, tabStop, onSelect }: ConversationRowProps): JSX.Element {
  const { customer, company, subject, preview, time, tags, assignee } = conversation;
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const next = event.key === 'ArrowDown' ? event.currentTarget.nextElementSibling : event.currentTarget.previousElementSibling;
    if (next instanceof HTMLElement) {
      event.preventDefault();
      next.focus();
    }
  };
  return (
    <div
      role="option"
      aria-selected={selected}
      tabIndex={tabStop ? 0 : -1}
      className={`flex cursor-pointer flex-col gap-4 rounded-md px-12 py-8 outline-none focus-visible:focus-ring ${
        selected ? 'bg-fill-selected' : 'hover:bg-fill-hover'
      }`}
      onClick={onSelect}
      onKeyDown={onKeyDown}
    >
      <div className="flex items-center gap-8">
        <span aria-hidden="true" className={`size-8 shrink-0 rounded-full ${unread ? 'bg-text' : 'bg-transparent'}`} />
        <span className={`truncate text-body text-text ${unread ? 'font-medium' : 'font-normal'}`}>{customer}</span>
        <span className="min-w-0 flex-1 truncate text-small text-text-tertiary">{company}</span>
        <span className="shrink-0 text-caption tabular-nums text-text-tertiary">{time}</span>
      </div>
      <div className="flex flex-col gap-2 ps-16">
        <span className={`truncate text-body ${unread ? 'text-text' : 'text-text-secondary'}`}>{subject}</span>
        <span className="truncate text-small text-text-tertiary">{preview}</span>
      </div>
      <div className="flex items-center gap-4 ps-16">
        {tags.map((tag) => (
          <Badge key={tag.label} variant={tag.tone === 'neutral' ? 'outline' : 'soft'} tone={tag.tone} size="xs">
            {tag.label}
          </Badge>
        ))}
        <span className="flex-1" />
        {assignee ? (
          <Avatar name={assignee.name} color={assignee.color} size="xs" />
        ) : (
          <span className="text-caption text-text-tertiary">Unassigned</span>
        )}
      </div>
    </div>
  );
}

interface TurnProps {
  readonly name: string;
  readonly color: AvatarColor;
  readonly role: string;
  readonly time: string;
  readonly children: ReactNode;
}

/** One message of the thread: the author, when, and what they wrote. */
function Turn({ name, color, role, time, children }: TurnProps): JSX.Element {
  return (
    <div className="flex gap-12">
      <Avatar name={name} color={color} size="sm" />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex items-baseline gap-8">
          <span className="text-body font-medium text-text">{name}</span>
          <span className="truncate text-small text-text-tertiary">{role}</span>
          <span className="ms-auto shrink-0 text-caption tabular-nums text-text-tertiary">{time}</span>
        </div>
        <p className="text-body text-text-secondary">{children}</p>
      </div>
    </div>
  );
}

/** A message of the thread: a turn, or a note that only the team sees. */
function ThreadMessage({ message }: { readonly message: Message }): JSX.Element {
  if (message.kind === 'turn') {
    return (
      <Turn name={message.name} color={message.color} role={message.role} time={message.time}>
        {message.text}
      </Turn>
    );
  }
  return (
    <div className="flex flex-col gap-4 rounded-md bg-warning-wash p-12">
      <div className="flex items-center gap-8 text-small text-warning-text">
        <Lock aria-hidden="true" className="size-icon-sm" />
        <span className="font-medium">Internal note</span>
        <span>Only your team can see this</span>
        <span className="ms-auto text-caption tabular-nums">
          {message.author}, {message.time}
        </span>
      </div>
      <p className="text-body text-text">
        {message.mention ? <span className="font-medium">{message.mention}</span> : null}
        {message.mention ? ' ' : null}
        {message.text}
      </p>
    </div>
  );
}

const STATUS_BADGE = {
  open: { label: 'Open', tone: 'info', dot: true },
  waiting: { label: 'Waiting', tone: 'warning', dot: true },
  closed: { label: 'Closed', tone: 'neutral', dot: false },
} as const;

export function InboxScreen(): JSX.Element {
  const [view, setView] = useState<ViewId>('assigned');
  const [tab, setTab] = useState<Status>('open');
  const [query, setQuery] = useState('');
  const [current, setCurrent] = useState<Conversation>(DEFAULT_CONVERSATION);
  const [statuses, setStatuses] = useState<Readonly<Record<string, Status>>>({});
  const [read, setRead] = useState<readonly string[]>([]);
  const [drafts, setDrafts] = useState<Readonly<Record<string, string>>>({});
  const [sent, setSent] = useState<Readonly<Record<string, readonly Message[]>>>({});
  const [kind, setKind] = useState<'reply' | 'note'>('reply');
  const [after, setAfter] = useState<Status>('waiting');
  const [dismissed, setDismissed] = useState<readonly string[]>([]);
  const [shortened, setShortened] = useState<readonly string[]>([]);
  const { notice, notify, dismiss } = useNotice();

  const stateOf = (conversation: Conversation): Status => statuses[conversation.id] ?? conversation.status;
  const setState = (id: string, status: Status): void => setStatuses((before) => ({ ...before, [id]: status }));

  const inThisView = CONVERSATIONS.filter((conversation) => inView(view, conversation, stateOf(conversation)));
  const openCount = inThisView.filter((conversation) => stateOf(conversation) === 'open').length;
  const waitingCount = inThisView.filter((conversation) => stateOf(conversation) === 'waiting').length;
  const needle = query.trim().toLowerCase();
  const listed = inThisView.filter(
    (conversation) =>
      stateOf(conversation) === tab &&
      (needle === '' ||
        [conversation.customer, conversation.company, conversation.subject, conversation.preview].some((text) =>
          text.toLowerCase().includes(needle),
        )),
  );

  const status = stateOf(current);
  const badge = STATUS_BADGE[status];
  const draft = drafts[current.id] ?? current.draft;
  const setDraft = (text: string): void => setDrafts((before) => ({ ...before, [current.id]: text }));
  const { details } = current;
  const suggestion = dismissed.includes(current.id) ? undefined : current.suggestion;
  const suggested = suggestion ? (shortened.includes(current.id) ? suggestion.short : suggestion.text) : '';

  const chooseView = (id: ViewId): void => {
    setView(id);
    setTab(id === 'closed' ? 'closed' : id === 'snoozed' ? 'waiting' : 'open');
  };

  const choose = (conversation: Conversation): void => {
    setCurrent(conversation);
    setKind('reply');
    if (conversation.unread && !read.includes(conversation.id)) setRead((before) => [...before, conversation.id]);
  };

  const send = (): void => {
    const text = draft.trim();
    if (text === '') return;
    const message: Message =
      kind === 'note'
        ? { kind: 'note', author: MATEO.name, time: NOW, text }
        : { kind: 'turn', name: MATEO.name, color: MATEO.color, role: 'Support', time: NOW, text };
    setSent((before) => ({ ...before, [current.id]: [...(before[current.id] ?? []), message] }));
    setDraft('');
    if (kind === 'reply') {
      setState(current.id, after);
      notify('Reply sent', `To ${current.customer}. The conversation is ${STATUS_BADGE[after].label.toLowerCase()}.`);
    }
  };

  return (
    <div className="flex h-full min-h-0 bg-bg font-ui text-text">
      <aside className="flex w-208 shrink-0 flex-col gap-12 border-e border-border-subtle p-12">
        <div className="flex items-center justify-between gap-8 ps-8">
          <span className="flex items-baseline gap-8">
            <span className="text-body font-medium text-text">Parley</span>
            <span className="text-small text-text-tertiary">Support</span>
          </span>
          <Tooltip content="New conversation" shortcut="C">
            <IconButton label="New conversation" size="sm">
              <SquarePen />
            </IconButton>
          </Tooltip>
        </div>
        <NavList aria-label="Inbox views" size="sm">
          {VIEWS.map((group) => (
            <NavListGroup key={group.heading} heading={group.heading}>
              {group.items.map((item) => (
                <NavListItem
                  key={item.id}
                  icon={item.icon}
                  count={item.count}
                  current={item.id === view}
                  onSelect={() => chooseView(item.id)}
                >
                  {item.label}
                </NavListItem>
              ))}
            </NavListGroup>
          ))}
        </NavList>
        <div className="mt-auto flex items-center gap-8 border-t border-border-subtle px-8 pt-12">
          <Avatar name={MATEO.name} color={MATEO.color} size="sm" presence />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-small font-medium text-text">{MATEO.name}</span>
            <span className="truncate text-caption text-text-tertiary">Available until 18:00</span>
          </div>
        </div>
      </aside>

      <section className="flex w-360 shrink-0 flex-col border-e border-border-subtle">
        <div className="flex flex-col gap-12 px-16 pt-16">
          <div className="flex items-center justify-between gap-8">
            <h2 className="min-w-0 text-title-sm font-medium truncate text-text">
              {VIEW_LABEL.get(view)}{' '}
              <span className="font-normal tabular-nums text-text-tertiary">{openCount + waitingCount}</span>
            </h2>
            <Tooltip content="Sort and filter">
              <IconButton label="Sort and filter" size="sm">
                <ListFilter />
              </IconButton>
            </Tooltip>
          </div>
          <Input
            aria-label="Search conversations"
            placeholder="Search conversations"
            size="sm"
            variant="soft"
            prefix={<Search />}
            value={query}
            onValueChange={setQuery}
          />
          <Tabs
            value={tab}
            onValueChange={(value) => {
              const next = statusOf(value);
              if (next) setTab(next);
            }}
            size="sm"
          >
            <TabsList aria-label="Conversation state">
              <TabsTrigger value="open" count={openCount}>
                Open
              </TabsTrigger>
              <TabsTrigger value="waiting" count={waitingCount}>
                Waiting
              </TabsTrigger>
              <TabsTrigger value="closed">Closed</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        {listed.length === 0 ? (
          <div className="px-16 pt-24">
            <EmptyState
              size="sm"
              title="No conversations"
              description={needle === '' ? 'Nothing in this view is in this state.' : 'Nothing here matches the search.'}
            />
          </div>
        ) : null}
        <div
          role="listbox"
          aria-label="Conversations"
          className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden p-8"
        >
          {listed.map((conversation, index) => (
            <ConversationRow
              key={conversation.id}
              conversation={conversation}
              selected={conversation.id === current.id}
              unread={conversation.unread && !read.includes(conversation.id)}
              tabStop={listed.some((item) => item.id === current.id) ? conversation.id === current.id : index === 0}
              onSelect={() => choose(conversation)}
            />
          ))}
        </div>
      </section>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-col gap-12 border-b border-border-subtle px-24 py-16">
          <div className="flex items-start justify-between gap-16">
            <div className="flex min-w-0 flex-col gap-8">
              <h2 className="min-w-0 truncate text-title font-medium text-text">{current.subject}</h2>
              <div className="flex items-center gap-8">
                <Badge variant="soft" tone={badge.tone} size="xs" dot={badge.dot}>
                  {badge.label}
                </Badge>
                <span className="text-small tabular-nums text-text-tertiary">{current.ticket}</span>
                <span className="text-small text-text-tertiary">{current.opened}</span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <Tooltip content="Snooze" shortcut="H">
                <IconButton
                  label="Snooze"
                  size="sm"
                  onClick={() => {
                    setState(current.id, 'waiting');
                    notify('Snoozed', 'It comes back tomorrow at 09:00.');
                  }}
                >
                  <Clock />
                </IconButton>
              </Tooltip>
              <Tooltip content="Reassign" shortcut="A">
                <IconButton label="Reassign" size="sm">
                  <UserPlus />
                </IconButton>
              </Tooltip>
              <Menu
                align="end"
                trigger={
                  <IconButton label="More actions" size="sm">
                    <Ellipsis />
                  </IconButton>
                }
              >
                <MenuGroup>
                  <MenuItem icon={<Flag />} onSelect={() => notify('Marked as priority')}>
                    Mark as priority
                  </MenuItem>
                  <MenuItem icon={<FileText />} onSelect={() => notify('Transcript exported', `${current.ticket.slice(1)}.txt`)}>
                    Export transcript
                  </MenuItem>
                  <MenuItem icon={<Archive />}>Merge into another conversation</MenuItem>
                </MenuGroup>
                <MenuSeparator />
                <MenuGroup>
                  <MenuItem icon={<Trash2 />} danger>
                    Delete conversation
                  </MenuItem>
                </MenuGroup>
              </Menu>
              <Button
                variant="outline"
                size="sm"
                iconStart={<Check />}
                onClick={() => setState(current.id, status === 'closed' ? 'open' : 'closed')}
              >
                {status === 'closed' ? 'Reopen' : 'Close'}
              </Button>
            </div>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col justify-end gap-16 overflow-hidden px-24 py-16">
          <Separator label="Today" />
          {[...current.thread, ...(sent[current.id] ?? [])].map((message, index) => (
            <ThreadMessage key={index} message={message} />
          ))}

          {suggestion ? (
            <div className="flex flex-col gap-12 rounded-lg border border-border-subtle p-12">
              <div className="flex items-center gap-8">
                <Avatar name="Parley assistant" kind="agent" size="xs" />
                <span className="text-body font-medium text-text">Suggested reply</span>
                <span className="truncate text-small text-text-tertiary">{suggestion.sources}</span>
                <span className="ms-auto flex shrink-0 items-center gap-4">
                  {suggestion.chips.map((chip) => (
                    <Chip key={chip.label} size="xs" variant="outline" icon={chip.kind === 'policy' ? <BookOpen /> : <FileText />}>
                      {chip.label}
                    </Chip>
                  ))}
                </span>
              </div>
              <p className="text-body text-text-secondary">{suggested}</p>
              <div className="flex items-center gap-8">
                <Button
                  variant="soft"
                  size="sm"
                  onClick={() => {
                    setKind('reply');
                    setDraft(suggested);
                  }}
                >
                  Insert into reply
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={shortened.includes(current.id)}
                  onClick={() => setShortened((before) => [...before, current.id])}
                >
                  Make it shorter
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setDismissed((before) => [...before, current.id])}>
                  Dismiss
                </Button>
                <span className="ms-auto text-caption text-text-tertiary">{suggestion.checked}</span>
              </div>
            </div>
          ) : null}
        </div>

        <footer className="flex flex-col gap-8 border-t border-border-subtle px-24 py-16">
          <div className="flex items-center gap-12">
            <SegmentedControl
              aria-label="Message type"
              value={kind}
              onValueChange={(value) => {
                if (value === 'reply' || value === 'note') setKind(value);
              }}
              size="xs"
            >
              <SegmentedControlItem value="reply">Reply</SegmentedControlItem>
              <SegmentedControlItem value="note">Internal note</SegmentedControlItem>
            </SegmentedControl>
            <span className="truncate text-small text-text-tertiary">
              {kind === 'note' ? (
                'Only your team sees a note'
              ) : (
                <>
                  To <span className="text-text-secondary">{current.email}</span>
                </>
              )}
            </span>
          </div>
          <Textarea
            aria-label={kind === 'note' ? 'Internal note' : `Reply to ${current.customer}`}
            rows={2}
            value={draft}
            onValueChange={setDraft}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                send();
              }
            }}
          />
          <div className="flex items-center gap-4">
            <Tooltip content="Attach a file">
              <IconButton label="Attach a file" size="sm">
                <Paperclip />
              </IconButton>
            </Tooltip>
            <Tooltip content="Mention a teammate">
              <IconButton label="Mention a teammate" size="sm" onClick={() => setDraft(`${draft}@`)}>
                <AtSign />
              </IconButton>
            </Tooltip>
            <Tooltip content="Insert a saved reply">
              <IconButton label="Insert a saved reply" size="sm">
                <Plus />
              </IconButton>
            </Tooltip>
            <span className="flex-1" />
            <span className="flex items-center gap-8">
              <Select
                className="w-176"
                aria-label="State after sending"
                value={after}
                onValueChange={(value) => {
                  const next = statusOf(value);
                  if (next) setAfter(next);
                }}
                size="sm"
                variant="ghost"
              >
                <SelectGroup>
                  <SelectOption value="open">Keep open</SelectOption>
                  <SelectOption value="waiting">Set to waiting</SelectOption>
                  <SelectOption value="closed">Close after sending</SelectOption>
                </SelectGroup>
              </Select>
              <Kbd>⌘↵</Kbd>
              <Button size="sm" onClick={send}>
                {kind === 'note' ? 'Add note' : 'Send reply'}
              </Button>
            </span>
          </div>
        </footer>
      </main>

      <aside className="flex w-320 shrink-0 flex-col gap-16 overflow-hidden border-s border-border-subtle p-16">
        <div className="flex items-center gap-12">
          <Avatar name={current.customer} color={current.color} size="md" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-body font-medium text-text">{current.customer}</span>
            <span className="truncate text-small text-text-tertiary">{details.title}</span>
          </div>
          <Badge variant="outline" size="xs">
            {details.role}
          </Badge>
        </div>

        <section className="flex flex-col gap-12 border-t border-border-subtle pt-16">
          <div className="flex items-center justify-between gap-8">
            <h3 className="min-w-0 text-title-sm font-medium truncate text-text">Service targets</h3>
            <Badge variant="soft" tone={details.sla.tone} size="xs">
              {details.sla.label}
            </Badge>
          </div>
          {details.meters.map((meter) => (
            <div key={meter.label} className="flex flex-col gap-8">
              <div className="flex items-baseline justify-between gap-8">
                <span className="text-body text-text">{meter.label}</span>
                <span className="text-small tabular-nums text-text">
                  {meter.value} <span className="text-text-tertiary">{meter.target}</span>
                </span>
              </div>
              <Progress
                kind="meter"
                value={meter.amount}
                max={meter.max}
                label={meter.label}
                valueText={meter.valueText}
                tone={meter.tone}
                size="xs"
              />
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-8 border-t border-border-subtle pt-16">
          <h3 className="min-w-0 text-title-sm font-medium truncate text-text">Account</h3>
          <ListDescription aria-label="Account properties" size="xs" termWidth="sm" flush>
            {details.account.map((row) =>
              row.code ? (
                <ListDescriptionRow key={row.term} term={row.term} code copyValue={row.value}>
                  {row.value}
                </ListDescriptionRow>
              ) : (
                <ListDescriptionRow key={row.term} term={row.term}>
                  {row.value}
                </ListDescriptionRow>
              ),
            )}
          </ListDescription>
          <div className="flex flex-wrap items-center gap-4 pt-4">
            {details.tags.map((tag) => (
              <Chip key={tag} size="xs">
                {tag}
              </Chip>
            ))}
            <Chip size="xs" variant="outline" icon={<Plus />}>
              Add tag
            </Chip>
          </div>
        </section>

        <section className="flex flex-col gap-12 border-t border-border-subtle pt-16">
          <h3 className="min-w-0 text-title-sm font-medium truncate text-text">Recent activity</h3>
          <Timeline aria-label="Recent activity on this account" size="sm">
            {details.activity.map((item) => (
              <TimelineItem key={item.title} title={item.title} detail={item.detail} time={item.time} />
            ))}
          </Timeline>
        </section>
      </aside>
      <ScreenNotice notice={notice} onDismiss={dismiss} />
    </div>
  );
}
