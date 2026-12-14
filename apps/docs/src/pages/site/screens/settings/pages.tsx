import { useState, type JSX, type ReactNode } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  CopyLine,
  EmptyState,
  Field,
  IconButton,
  Input,
  Progress,
  RadioGroup,
  RadioGroupItem,
  SectionHeader,
  Select,
  SelectGroup,
  SelectOption,
  SettingsList,
  SettingsRow,
  Switch,
  Table,
  Tooltip,
  type TableColumn,
  type TableRow,
} from '@caustic-ui/react';
import { Download, Mail, Plus, Search } from '@caustic-ui/icons';
import {
  SEAT_LIMIT,
  policyOf,
  roleOf,
  type ApiKey,
  type Member,
  type MethodId,
  type Role,
  type Workspace,
} from './model.ts';

/*
 * The parts the General page shares with the smaller pages of the workspace
 * settings screen (the invite row, the members table, the security rows, one
 * API key), and those pages: Members, Security, Billing and API keys. All of
 * them read and change the one model of settings/model.ts.
 */

type Notify = (title: string, description?: string, tone?: 'success' | 'warning') => void;

// ── Shared parts ─────────────────────────────────────────────────────────────

/** An address, a role and the button that sends the invitation. */
export function InviteRow({
  workspace,
  notify,
}: {
  workspace: Workspace;
  notify: Notify;
}): JSX.Element {
  const [address, setAddress] = useState('');
  const [role, setRole] = useState<Role>('editor');
  const [invalid, setInvalid] = useState(false);
  const send = (): void => {
    const result = workspace.invite(address, role);
    setInvalid(result === 'invalid');
    if (result === 'sent') {
      notify('Invitation sent', `${address.trim()} joins as ${role} once they accept.`);
      setAddress('');
    } else if (result === 'full') {
      notify('No seats left', `All ${SEAT_LIMIT} seats of the plan are taken.`, 'warning');
    }
  };
  return (
    <div className="flex items-center gap-8">
      <Input
        aria-label="Email address to invite"
        containerClassName="min-w-0 flex-1"
        placeholder="name@company.com"
        prefix={<Mail />}
        size="sm"
        invalid={invalid}
        value={address}
        onValueChange={(value) => {
          setAddress(value);
          setInvalid(false);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') send();
        }}
      />
      <Select
        className="w-112"
        aria-label="Role for the new member"
        value={role}
        onValueChange={(value) => {
          const next = roleOf(value);
          if (next) setRole(next);
        }}
        size="sm"
      >
        <SelectGroup>
          <SelectOption value="admin">Admin</SelectOption>
          <SelectOption value="editor">Editor</SelectOption>
          <SelectOption value="viewer">Viewer</SelectOption>
        </SelectGroup>
      </Select>
      <Button variant="soft" size="sm" onClick={send}>
        Send invite
      </Button>
    </div>
  );
}

const MEMBER_COLUMNS: TableColumn[] = [
  { key: 'name', header: 'Member' },
  { key: 'role', header: 'Role', width: 128 },
  { key: 'seen', header: 'Last active', align: 'end', width: 112 },
];

const MEMBER_COLUMNS_FULL: TableColumn[] = [
  { key: 'name', header: 'Member' },
  { key: 'role', header: 'Role', width: 128 },
  { key: 'twoStep', header: 'Two-step', width: 104 },
  { key: 'seen', header: 'Last active', align: 'end', width: 112 },
];

/** Members with a role each can change. `full` adds the two-step column of the Members page. */
export function MemberTable({
  workspace,
  members,
  full = false,
}: {
  workspace: Workspace;
  members: readonly Member[];
  full?: boolean;
}): JSX.Element {
  const byId = new Map(members.map((member) => [member.id, member] as const));
  const renderCell = (row: TableRow, column: TableColumn): ReactNode => {
    const member = byId.get(row.id);
    if (!member) return null;
    if (column.key === 'name') {
      return (
        <span className="flex min-w-0 items-center gap-8">
          <Avatar
            name={member.name}
            color={member.color}
            size="xs"
            variant={member.pending ? 'outline' : 'soft'}
          />
          <span className="truncate text-text">{member.name}</span>
          <span className="truncate text-text-tertiary">{member.email}</span>
          {member.pending ? (
            <Badge variant="soft" tone="warning" size="xs">
              Pending
            </Badge>
          ) : null}
        </span>
      );
    }
    if (column.key === 'role') {
      return (
        <Select
          aria-label={`Role of ${member.name}`}
          value={member.role}
          onValueChange={(value) => {
            const next = roleOf(value);
            if (next) workspace.setRole(member.id, next);
          }}
          disabled={member.role === 'owner'}
          size="sm"
          variant="ghost"
        >
          <SelectGroup>
            <SelectOption value="owner">Owner</SelectOption>
            <SelectOption value="admin">Admin</SelectOption>
            <SelectOption value="editor">Editor</SelectOption>
            <SelectOption value="viewer">Viewer</SelectOption>
          </SelectGroup>
        </Select>
      );
    }
    if (column.key === 'twoStep') {
      return member.pending ? (
        <span className="text-text-tertiary">Not joined</span>
      ) : (
        <Badge
          variant="soft"
          tone={member.twoStep ? 'neutral' : 'warning'}
          size="xs"
          dot={!member.twoStep}
        >
          {member.twoStep ? 'On' : 'Off'}
        </Badge>
      );
    }
    return (
      <span className="whitespace-nowrap tabular-nums text-text-secondary">{member.seen}</span>
    );
  };
  return (
    <Table
      aria-label="Workspace members"
      columns={full ? MEMBER_COLUMNS_FULL : MEMBER_COLUMNS}
      rows={[...members]}
      renderCell={renderCell}
      rowLabel={(row) => byId.get(row.id)?.name ?? row.id}
      size="lg"
    />
  );
}

interface CheckOptionProps {
  readonly label: string;
  readonly checked: boolean;
  readonly disabled?: boolean;
  readonly onChange: (checked: boolean) => void;
}

/** One sign-in method: a checkbox named by its visible label. */
function CheckOption({
  label,
  checked,
  disabled = false,
  onChange,
}: CheckOptionProps): JSX.Element {
  return (
    <label
      className={`inline-flex items-center gap-8 text-body ${disabled ? 'text-text-disabled' : 'text-text'}`}
    >
      <Checkbox
        checked={checked}
        onCheckedChange={(next) => onChange(next === true)}
        disabled={disabled}
        size="sm"
      />
      <span>{label}</span>
    </label>
  );
}

const METHODS: readonly {
  readonly id: MethodId;
  readonly label: string;
  readonly disabled: boolean;
}[] = [
  { id: 'password', label: 'Email and password', disabled: false },
  { id: 'passkey', label: 'Passkey', disabled: false },
  { id: 'magic', label: 'Magic link', disabled: false },
  { id: 'saml', label: 'SAML', disabled: true },
];

/** How members sign in and who can bring others in. */
export function SecuritySettings({ workspace }: { workspace: Workspace }): JSX.Element {
  const off = workspace.members.filter((member) => !member.pending && !member.twoStep).length;
  return (
    <SettingsList
      title="Security"
      description="How members sign in and who can bring others in."
      headingLevel={3}
      size="sm"
    >
      <SettingsRow
        label="Require two-step verification"
        labelId="ws-two-step"
        description={`${workspace.joined - off} of ${workspace.joined} members have it on. The other is asked at next sign-in.`}
      >
        <Switch
          aria-labelledby="ws-two-step"
          size="sm"
          checked={workspace.twoStep}
          onCheckedChange={workspace.setTwoStep}
        />
      </SettingsRow>
      <SettingsRow
        label="Single sign-on with SAML"
        labelId="ws-sso"
        description="Sign in through your identity provider."
        badges={
          <Badge variant="outline" size="xs">
            Enterprise
          </Badge>
        }
        disabled
      >
        <Switch aria-labelledby="ws-sso" size="sm" disabled />
      </SettingsRow>
      <SettingsRow label="Who can invite members" labelId="ws-invite" layout="stacked" group>
        <RadioGroup
          aria-labelledby="ws-invite"
          value={workspace.policy}
          onValueChange={(value) => {
            const next = policyOf(value);
            if (next) workspace.setPolicy(next);
          }}
          orientation="horizontal"
          size="sm"
          gap="lg"
        >
          <RadioGroupItem value="owners">Owners only</RadioGroupItem>
          <RadioGroupItem value="admins">Owners and admins</RadioGroupItem>
          <RadioGroupItem value="anyone">Any member</RadioGroupItem>
        </RadioGroup>
      </SettingsRow>
      <SettingsRow label="Allowed sign-in methods" labelId="ws-methods" layout="stacked" group>
        <div className="flex flex-wrap items-center gap-x-24 gap-y-8">
          {METHODS.map((method) => (
            <CheckOption
              key={method.id}
              label={method.label}
              checked={workspace.methods[method.id]}
              disabled={method.disabled}
              onChange={(on) => workspace.setMethod(method.id, on)}
            />
          ))}
        </div>
      </SettingsRow>
    </SettingsList>
  );
}

/** One API key: its name and scope, where it came from, the token to copy and what can be done with it. */
export function KeyRow({ apiKey, end }: { apiKey: ApiKey; end: ReactNode }): JSX.Element {
  return (
    <div className="flex items-center gap-12 py-8">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-8">
          <span className="truncate text-body text-text">{apiKey.name}</span>
          <Badge
            variant="soft"
            tone={apiKey.expiring ? 'warning' : 'neutral'}
            size="xs"
            dot={apiKey.expiring}
          >
            {apiKey.scope}
          </Badge>
        </span>
        <span className="truncate text-small tabular-nums text-text-tertiary">{apiKey.detail}</span>
      </div>
      <CopyLine
        className="w-240 shrink-0"
        text={apiKey.token}
        copyLabel={`Copy the ${apiKey.name} key`}
        size="sm"
      />
      {end}
    </div>
  );
}

// ── Pages ────────────────────────────────────────────────────────────────────

/** Everyone in the workspace: find, invite, change roles. */
export function MembersPage({
  workspace,
  notify,
}: {
  workspace: Workspace;
  notify: Notify;
}): JSX.Element {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('any');
  const needle = query.trim().toLowerCase();
  const shown = workspace.members.filter(
    (member) =>
      (role === 'any' || member.role === role) &&
      (needle === '' ||
        member.name.toLowerCase().includes(needle) ||
        member.email.toLowerCase().includes(needle)),
  );
  return (
    <section className="flex min-w-0 flex-col gap-16">
      <SectionHeader
        title="Members"
        count={`${workspace.joined} members, ${workspace.pending} pending`}
        description={`${workspace.seats} of ${SEAT_LIMIT} seats of the Scale plan are taken.`}
        headingLevel={3}
      />
      <div className="grid grid-cols-2 items-center gap-48">
        <InviteRow workspace={workspace} notify={notify} />
        <div className="flex items-center gap-8">
          <Input
            aria-label="Search members"
            containerClassName="min-w-0 flex-1"
            placeholder="Search by name or email"
            prefix={<Search />}
            size="sm"
            variant="soft"
            value={query}
            onValueChange={setQuery}
          />
          <Select
            className="w-144"
            aria-label="Filter by role"
            value={role}
            onValueChange={setRole}
            size="sm"
          >
            <SelectGroup>
              <SelectOption value="any">Any role</SelectOption>
              <SelectOption value="owner">Owner</SelectOption>
              <SelectOption value="admin">Admin</SelectOption>
              <SelectOption value="editor">Editor</SelectOption>
              <SelectOption value="viewer">Viewer</SelectOption>
            </SelectGroup>
          </Select>
        </div>
      </div>
      {shown.length > 0 ? (
        <MemberTable workspace={workspace} members={shown} full />
      ) : (
        <EmptyState
          size="sm"
          title="No members found"
          description="Nobody matches the search and the role."
        />
      )}
    </section>
  );
}

type Session = { id: string; device: string; place: string; seen: string; current: boolean };

const SESSIONS: Session[] = [
  {
    id: 's1',
    device: 'Laptop, desktop browser',
    place: 'Rotterdam, Netherlands',
    seen: 'Now',
    current: true,
  },
  {
    id: 's2',
    device: 'Phone, mobile app',
    place: 'Rotterdam, Netherlands',
    seen: '2 h ago',
    current: false,
  },
  {
    id: 's3',
    device: 'Tablet, mobile browser',
    place: 'Lisbon, Portugal',
    seen: 'Dec 2',
    current: false,
  },
];

const SESSION_COLUMNS: TableColumn[] = [
  { key: 'device', header: 'Device' },
  { key: 'place', header: 'Location', width: 208 },
  { key: 'seen', header: 'Last active', align: 'end', width: 112 },
];

/** Sign-in rules, and where the person is signed in. */
export function SecurityPage({
  workspace,
  notify,
}: {
  workspace: Workspace;
  notify: Notify;
}): JSX.Element {
  const [sessions, setSessions] = useState(SESSIONS);
  const [trusted, setTrusted] = useState(true);
  const others = sessions.filter((session) => !session.current).length;
  return (
    <div className="grid grid-cols-2 items-start gap-48">
      <div className="flex min-w-0 flex-col gap-24">
        <SecuritySettings workspace={workspace} />
      </div>
      <div className="flex min-w-0 flex-col gap-24">
        <SettingsList
          title="Sessions"
          description="How long a sign-in lasts on one device."
          headingLevel={3}
          size="sm"
        >
          <SettingsRow label="Sign out after inactivity" labelId="ws-idle">
            <Select className="w-144" aria-labelledby="ws-idle" defaultValue="8h" size="sm">
              <SelectGroup>
                <SelectOption value="30m">30 minutes</SelectOption>
                <SelectOption value="8h">8 hours</SelectOption>
                <SelectOption value="7d">7 days</SelectOption>
              </SelectGroup>
            </Select>
          </SettingsRow>
          <SettingsRow
            label="Remember trusted devices"
            labelId="ws-trusted"
            description="Skip the second step for 30 days on a device that passed it."
          >
            <Switch
              aria-labelledby="ws-trusted"
              size="sm"
              checked={trusted}
              onCheckedChange={setTrusted}
            />
          </SettingsRow>
        </SettingsList>
        <section className="flex flex-col gap-12 border-t border-border-subtle pt-24">
          <SectionHeader
            title="Your sessions"
            count={sessions.length}
            headingLevel={3}
            action={
              <Button
                variant="outline"
                size="sm"
                disabled={others === 0}
                onClick={() => {
                  setSessions((before) => before.filter((session) => session.current));
                  notify(
                    'Signed out elsewhere',
                    `${others} other ${others === 1 ? 'session' : 'sessions'} ended.`,
                  );
                }}
              >
                Sign out the others
              </Button>
            }
          />
          <Table
            aria-label="Your sessions"
            columns={SESSION_COLUMNS}
            rows={sessions}
            renderCell={(row, column) => {
              const session = sessions.find((item) => item.id === row.id);
              if (!session) return null;
              if (column.key === 'device') {
                return (
                  <span className="flex min-w-0 items-center gap-8">
                    <span className="truncate text-text">{session.device}</span>
                    {session.current ? (
                      <Badge variant="soft" tone="success" size="xs">
                        This device
                      </Badge>
                    ) : null}
                  </span>
                );
              }
              if (column.key === 'place')
                return <span className="truncate text-text-secondary">{session.place}</span>;
              return (
                <span className="whitespace-nowrap tabular-nums text-text-secondary">
                  {session.seen}
                </span>
              );
            }}
          />
        </section>
      </div>
    </div>
  );
}

type Invoice = { id: string; date: string; amount: string; seats: number };

const INVOICES: Invoice[] = [
  { id: 'INV-1042', date: 'Dec 1, 2026', amount: '$960.00', seats: 20 },
  { id: 'INV-1031', date: 'Nov 1, 2026', amount: '$960.00', seats: 20 },
  { id: 'INV-1019', date: 'Oct 1, 2026', amount: '$720.00', seats: 15 },
  { id: 'INV-1008', date: 'Sep 1, 2026', amount: '$720.00', seats: 15 },
];

const INVOICE_COLUMNS: TableColumn[] = [
  { key: 'id', header: 'Invoice' },
  { key: 'date', header: 'Issued', width: 128 },
  { key: 'seats', header: 'Seats', align: 'end', width: 72 },
  { key: 'amount', header: 'Amount', align: 'end', width: 104 },
  { key: 'state', header: 'Status', width: 88 },
];

function renderInvoiceAction(id: string, notify: Notify): ReactNode {
  return (
    <Tooltip content="Download PDF">
      <IconButton
        label={`Download ${id}`}
        size="sm"
        onClick={() => notify('Download started', `${id}.pdf`)}
      >
        <Download />
      </IconButton>
    </Tooltip>
  );
}

/** The plan, how it is paid and what was billed. Twenty seats at $48 a month is $960.00; a year costs ten months. */
export function BillingPage({
  workspace,
  notify,
}: {
  workspace: Workspace;
  notify: Notify;
}): JSX.Element {
  const [cycle, setCycle] = useState('monthly');
  return (
    <div className="grid grid-cols-2 items-start gap-48">
      <div className="flex min-w-0 flex-col gap-24">
        <section className="flex flex-col gap-16">
          <SectionHeader
            title="Plan"
            description="Scale, with 20 seats at $48 each per month."
            headingLevel={3}
          />
          <div className="flex flex-col gap-8 rounded-lg bg-bg-sunken p-16">
            <div className="flex items-baseline justify-between gap-8">
              <span className="text-body font-medium text-text">Scale plan</span>
              <span className="text-body tabular-nums text-text">
                {cycle === 'annual' ? '$9,600.00' : '$960.00'}{' '}
                <span className="text-text-tertiary">
                  {cycle === 'annual' ? 'per year' : 'per month'}
                </span>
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
            <span className="text-small tabular-nums text-text-tertiary">
              {workspace.seats} of {SEAT_LIMIT} seats in use. Renews on{' '}
              {cycle === 'annual' ? 'Dec 1, 2027' : 'Jan 1'}.
            </span>
          </div>
          <Field label="Billing cycle" multiControl>
            <RadioGroup
              aria-label="Billing cycle"
              value={cycle}
              onValueChange={setCycle}
              orientation="horizontal"
              size="sm"
              gap="lg"
            >
              <RadioGroupItem value="monthly">Monthly</RadioGroupItem>
              <RadioGroupItem value="annual">Annual, two months free</RadioGroupItem>
            </RadioGroup>
          </Field>
        </section>
        <SettingsList
          title="Payment"
          description="Charged on the first day of each cycle."
          headingLevel={3}
          size="sm"
        >
          <SettingsRow
            label="Card ending 4417"
            labelId="ws-card"
            description="Expires 08/28. Added by Simone Achterberg."
          >
            <Button
              variant="outline"
              size="sm"
              aria-describedby="ws-card"
              onClick={() =>
                notify('Link sent', 'A secure link to change the card is in your inbox.')
              }
            >
              Change
            </Button>
          </SettingsRow>
          <SettingsRow label="Billing email" labelId="ws-billing-email" layout="stacked">
            <Input
              aria-labelledby="ws-billing-email"
              prefix={<Mail />}
              size="sm"
              value={workspace.email}
              onValueChange={workspace.setEmail}
            />
          </SettingsRow>
        </SettingsList>
      </div>
      <section className="flex min-w-0 flex-col gap-12">
        <SectionHeader title="Invoices" count={INVOICES.length} headingLevel={3} />
        <Table
          aria-label="Invoices"
          columns={INVOICE_COLUMNS}
          rows={INVOICES}
          rowLabel={(row) => row.id}
          rowActions={(row) => renderInvoiceAction(row.id, notify)}
          renderCell={(row, column) => {
            const invoice = INVOICES.find((item) => item.id === row.id);
            if (!invoice) return null;
            if (column.key === 'id')
              return <span className="tabular-nums text-text">{invoice.id}</span>;
            if (column.key === 'date')
              return (
                <span className="whitespace-nowrap tabular-nums text-text-secondary">
                  {invoice.date}
                </span>
              );
            if (column.key === 'seats')
              return <span className="tabular-nums text-text-secondary">{invoice.seats}</span>;
            if (column.key === 'amount')
              return <span className="tabular-nums text-text">{invoice.amount}</span>;
            return (
              <Badge variant="soft" tone="success" size="xs">
                Paid
              </Badge>
            );
          }}
        />
      </section>
    </div>
  );
}

/** Every key of the workspace, with the rules they all follow. */
export function KeysPage({
  workspace,
  notify,
  onCreate,
}: {
  workspace: Workspace;
  notify: Notify;
  onCreate: () => void;
}): JSX.Element {
  const [expire, setExpire] = useState(true);
  const [restrict, setRestrict] = useState(false);
  return (
    <div className="grid grid-cols-2 items-start gap-48">
      <section className="flex min-w-0 flex-col gap-4">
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
              onClick={onCreate}
            >
              Create key
            </Button>
          }
        />
        {workspace.keys.length > 0 ? (
          <div className="flex flex-col divide-y divide-border-subtle">
            {workspace.keys.map((key) => (
              <KeyRow
                key={key.id}
                apiKey={key}
                end={
                  <Button
                    variant="ghost"
                    tone="danger"
                    size="sm"
                    aria-label={`Revoke the ${key.name} key`}
                    onClick={() => {
                      workspace.revokeKey(key.id);
                      notify('Key revoked', `${key.name} stops working at once.`);
                    }}
                  >
                    Revoke
                  </Button>
                }
              />
            ))}
          </div>
        ) : (
          <EmptyState
            size="sm"
            title="No API keys"
            description="Create a key to send data from your own systems."
          />
        )}
      </section>
      <SettingsList
        title="Rules for keys"
        description="They apply to every key of the workspace."
        headingLevel={3}
        size="sm"
      >
        <SettingsRow
          label="Expire keys after 12 months"
          labelId="ws-key-expiry"
          description="The creator is reminded two weeks before."
        >
          <Switch
            aria-labelledby="ws-key-expiry"
            size="sm"
            checked={expire}
            onCheckedChange={setExpire}
          />
        </SettingsRow>
        <SettingsRow
          label="Only accept listed addresses"
          labelId="ws-key-allow"
          description="Requests from any other address are refused."
        >
          <Switch
            aria-labelledby="ws-key-allow"
            size="sm"
            checked={restrict}
            onCheckedChange={setRestrict}
          />
        </SettingsRow>
      </SettingsList>
    </div>
  );
}
