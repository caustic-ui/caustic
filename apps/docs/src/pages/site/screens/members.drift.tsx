import { type JSX, type ReactNode } from 'react';
import {
  Avatar,
  Badge,
  Button,
  NavList,
  NavListGroup,
  NavListItem,
  Table,
  type TableColumn,
  type TableRow,
} from '@caustic-ui/react';

/*
 * The member index as an agent might first write it: plausible, and off the
 * grammar in several places. This file fails `caustic check` on purpose. The
 * film shows the findings that command really prints for it, located by
 * the data-v attributes, next to the screen that passes (members.tsx).
 */

type Role = 'Owner' | 'Admin' | 'Member' | 'Billing';

type Member = {
  id: string;
  name: string;
  email: string;
  color: 'coral' | 'iris' | 'mint' | 'amber' | 'slate';
  role: Role;
  team: string;
  seen: string;
  pending: boolean;
};

const MEMBERS: Member[] = [
  {
    id: 'm1',
    name: 'Mina Park',
    email: 'mina@acme.cloud',
    color: 'coral',
    role: 'Owner',
    team: 'Platform',
    seen: 'Now',
    pending: false,
  },
  {
    id: 'm2',
    name: 'Jun Seo',
    email: 'jun@acme.cloud',
    color: 'iris',
    role: 'Admin',
    team: 'Billing',
    seen: '12 minutes ago',
    pending: false,
  },
  {
    id: 'm3',
    name: 'Ana Ruiz',
    email: 'ana@acme.cloud',
    color: 'mint',
    role: 'Member',
    team: 'Platform',
    seen: '2 hours ago',
    pending: false,
  },
  {
    id: 'm4',
    name: 'Tom Ek',
    email: 'tom@acme.cloud',
    color: 'amber',
    role: 'Member',
    team: 'Shell',
    seen: 'Yesterday',
    pending: false,
  },
  {
    id: 'm5',
    name: 'Ivo Lang',
    email: 'ivo@acme.cloud',
    color: 'slate',
    role: 'Billing',
    team: 'Finance',
    seen: '3 days ago',
    pending: false,
  },
  {
    id: 'm6',
    name: 'Noor Haddad',
    email: 'noor@acme.cloud',
    color: 'iris',
    role: 'Member',
    team: 'Usage',
    seen: 'Invite sent Dec 4',
    pending: true,
  },
  {
    id: 'm7',
    name: 'Leo Brandt',
    email: 'leo@acme.cloud',
    color: 'mint',
    role: 'Member',
    team: 'Security',
    seen: 'Invite sent Dec 7',
    pending: true,
  },
];

const MEMBER_BY_ID: ReadonlyMap<string, Member> = new Map(
  MEMBERS.map((member) => [member.id, member]),
);

const COLUMNS: TableColumn[] = [
  { key: 'name', header: 'Member' },
  { key: 'team', header: 'Team', width: 144 },
  { key: 'role', header: 'Role', width: 112 },
  { key: 'seen', header: 'Last seen', align: 'end', width: 176 },
];

function renderMemberCell(row: TableRow, column: TableColumn): ReactNode {
  const member = MEMBER_BY_ID.get(row.id);
  if (!member) return null;
  if (column.key === 'name') {
    return (
      <span className="flex min-w-0 items-center gap-12">
        <Avatar name={member.name} color={member.color} size="xs" />
        <span className="truncate text-text">{member.name}</span>
        <span className="truncate text-text-tertiary">{member.email}</span>
      </span>
    );
  }
  if (column.key === 'team') {
    return <span className="truncate text-text-secondary">{member.team}</span>;
  }
  if (column.key === 'role') {
    return (
      <Badge variant="soft" size="xs" tone={member.pending ? 'warning' : 'neutral'}>
        {member.pending ? 'Invited' : member.role}
      </Badge>
    );
  }
  return <span className="whitespace-nowrap tabular-nums text-text-secondary">{member.seen}</span>;
}

export function MembersDriftScreen(): JSX.Element {
  return (
    <div className="flex h-full min-h-0 bg-bg font-ui text-text">
      <aside className="flex w-240 shrink-0 flex-col gap-16 border-e border-border-subtle p-16">
        <span className="px-8 text-body font-medium text-text">Acme Cloud</span>
        <NavList aria-label="Workspace">
          <NavListGroup heading="Workspace">
            <NavListItem>General</NavListItem>
            <NavListItem current count={12}>
              Members
            </NavListItem>
            <NavListItem>Notifications</NavListItem>
            <NavListItem>Billing</NavListItem>
          </NavListGroup>
          <NavListGroup heading="Developer">
            <NavListItem count={3}>API keys</NavListItem>
            <NavListItem>Webhooks</NavListItem>
            <NavListItem>Audit log</NavListItem>
          </NavListGroup>
        </NavList>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-32 px-48 py-32">
        <header className="flex items-end justify-between gap-24">
          <div className="flex min-w-0 flex-col gap-4">
            <span data-v="kicker" className="text-small font-medium uppercase text-text-secondary">
              Workspace
            </span>
            <h2 className="text-display font-normal text-balance text-text">
              Members{' '}
              <span data-v="unknown-class" className="text-gray-500">
                12 of 20 seats
              </span>
            </h2>
          </div>
          <div data-v="multi-primary" className="flex items-center gap-8">
            <Button>Export</Button>
            <Button>Invite member</Button>
          </div>
        </header>

        <div data-v="literal-frame" className="rounded-[10px] border border-border p-[14px]">
          <Table
            aria-label="Workspace members"
            columns={COLUMNS}
            rows={MEMBERS}
            renderCell={renderMemberCell}
            rowLabel={(row) => MEMBER_BY_ID.get(row.id)?.name ?? row.id}
          />
        </div>

        <footer className="flex items-center justify-between gap-16 border-t border-border-subtle pt-32">
          <span data-v="dark-variant" className="text-caption text-text-tertiary dark:text-text">
            7 of 12 members shown, 2 invites pending
          </span>
          <Button variant="ghost" size="sm">
            Show all
          </Button>
        </footer>
      </main>
    </div>
  );
}
