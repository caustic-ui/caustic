import { useMemo, useState, type JSX } from 'react';
import { KeyRound, Search, Shield, SlidersHorizontal, UserPlus, Users } from '@caustic-ui/icons';
import {
  Avatar,
  Badge,
  BentoGrid,
  BentoItem,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardHeading,
  CardTitle,
  Checkbox,
  Dialog,
  DialogBody,
  DialogClose,
  EmptyState,
  Field,
  Input,
  List,
  ListDescription,
  ListDescriptionRow,
  ListRow,
  ListRowButton,
  LoadingIndicator,
  PageContainer,
  Popover,
  Select,
  SelectOption,
  Sheet,
  SheetClose,
  Skeleton,
  Switch,
  Timeline,
  TimelineItem,
  TimelineStrong,
  Tooltip,
  toast,
} from '@caustic-ui/react';

type RoleType = 'Owner' | 'Admin' | 'Engineer' | 'Billing';

interface Member {
  id: string;
  name: string;
  email: string;
  role: RoleType;
  color: 'coral' | 'iris' | 'mint' | 'amber' | 'slate';
  online: boolean;
  lastActive: string;
  region: string;
  mfaEnabled: boolean;
  canRotateKeys: boolean;
  canExportBilling: boolean;
}

const INITIAL_MEMBERS: Member[] = [
  {
    id: 'mem-1',
    name: 'Mina Kang',
    email: 'mina@lumen.cloud',
    role: 'Owner',
    color: 'coral',
    online: true,
    lastActive: 'Active now',
    region: 'Seoul, KR',
    mfaEnabled: true,
    canRotateKeys: true,
    canExportBilling: true,
  },
  {
    id: 'mem-2',
    name: 'Jun Seo',
    email: 'jun@lumen.cloud',
    role: 'Admin',
    color: 'iris',
    online: true,
    lastActive: '4m ago',
    region: 'San Francisco, US',
    mfaEnabled: true,
    canRotateKeys: true,
    canExportBilling: true,
  },
  {
    id: 'mem-3',
    name: 'Clara Lindqvist',
    email: 'clara@lumen.cloud',
    role: 'Engineer',
    color: 'mint',
    online: false,
    lastActive: '1h ago',
    region: 'Stockholm, SE',
    mfaEnabled: true,
    canRotateKeys: false,
    canExportBilling: false,
  },
  {
    id: 'mem-4',
    name: 'David Okafor',
    email: 'david@lumen.cloud',
    role: 'Billing',
    color: 'amber',
    online: false,
    lastActive: 'Yesterday',
    region: 'London, UK',
    mfaEnabled: false,
    canRotateKeys: false,
    canExportBilling: true,
  },
  {
    id: 'mem-5',
    name: 'Hana Watanabe',
    email: 'hana@lumen.cloud',
    role: 'Engineer',
    color: 'slate',
    online: true,
    lastActive: '12m ago',
    region: 'Tokyo, JP',
    mfaEnabled: true,
    canRotateKeys: true,
    canExportBilling: false,
  },
];

export function TeamScreen({ loading }: { loading: boolean }): JSX.Element {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [onlyMfa, setOnlyMfa] = useState(false);
  const [activeMemberId, setActiveMemberId] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<RoleType>('Engineer');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (roleFilter !== 'all' && m.role !== roleFilter) return false;
      if (onlyMfa && !m.mfaEnabled) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q)
      );
    });
  }, [members, query, roleFilter, onlyMfa]);

  const activeMember = members.find((m) => m.id === activeMemberId) ?? null;
  const mfaCount = members.filter((m) => m.mfaEnabled).length;

  const updateMember = (id: string, patch: Partial<Member>) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const handleInvite = () => {
    const email = inviteEmail.trim();
    if (!email) return;
    const prefix = email.split('@')[0] ?? 'New Member';
    const cleanName = prefix
      .split(/[._-]/)
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(' ');
    const created: Member = {
      id: `mem-${Date.now()}`,
      name: cleanName || 'New Member',
      email,
      role: inviteRole,
      color: 'mint',
      online: false,
      lastActive: 'Invited just now',
      region: 'Remote',
      mfaEnabled: false,
      canRotateKeys: inviteRole === 'Owner' || inviteRole === 'Admin',
      canExportBilling: inviteRole === 'Owner' || inviteRole === 'Billing',
    };
    setMembers((prev) => [created, ...prev]);
    setInviteEmail('');
    setInviteOpen(false);
    toast({
      tone: 'success',
      title: `Invite sent to ${email}`,
      description: `Assigned ${inviteRole} role with pending SAML activation.`,
    });
  };

  const resetFilters = () => {
    setQuery('');
    setRoleFilter('all');
    setOnlyMfa(false);
  };

  return (
    <PageContainer width="xl" density="product" gutters="product">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-16">
        <div className="grid gap-4">
          <h1 className="m-0 font-ui text-title font-normal text-text text-balance">
            <span className="inline-flex flex-wrap items-center gap-12">
              <span>Team &amp; Access</span>
              <Badge variant="soft" size="xs">
                {members.length} members
              </Badge>
            </span>
          </h1>
          <p className="m-0 max-w-measure-body font-ui text-small text-text-secondary text-pretty">
            Manage workspace roles, SAML provisioning, and review recent security activity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-8">
          <div className="w-200 max-w-full">
            <Input
              size="sm"
              placeholder="Search members…"
              aria-label="Search team members"
              prefix={<Search />}
              value={query}
              onValueChange={setQuery}
            />
          </div>

          <Popover
            title="Filter directory"
            showClose
            closeLabel="Close filters"
            size="sm"
            align="end"
            anchor={
              <Button variant="soft" size="sm" iconStart={<SlidersHorizontal />}>
                Filter
              </Button>
            }
          >
            <div className="grid gap-12">
              <Field label="Role">
                <Select value={roleFilter} onValueChange={setRoleFilter} size="sm">
                  <SelectOption value="all">All roles</SelectOption>
                  <SelectOption value="Owner">Owner</SelectOption>
                  <SelectOption value="Admin">Admin</SelectOption>
                  <SelectOption value="Engineer">Engineer</SelectOption>
                  <SelectOption value="Billing">Billing</SelectOption>
                </Select>
              </Field>
              <label className="inline-flex cursor-pointer items-center gap-8 text-small text-text">
                <Checkbox checked={onlyMfa} onCheckedChange={(v) => setOnlyMfa(v === true)} />
                <span>Only 2FA enrolled</span>
              </label>
              <Button variant="ghost" size="xs" onClick={resetFilters}>
                Reset filters
              </Button>
            </div>
          </Popover>

          <Dialog
            open={inviteOpen}
            onOpenChange={setInviteOpen}
            title="Invite team member"
            description="Send a Lumen Cloud workspace invitation with scoped access."
            showClose
            closeLabel="Close"
            trigger={
              <Button variant="solid" size="sm" iconStart={<UserPlus />}>
                Invite member
              </Button>
            }
            footer={
              <>
                <DialogClose asChild>
                  <Button variant="ghost" size="sm">
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  variant="solid"
                  size="sm"
                  disabled={!inviteEmail.trim()}
                  onClick={handleInvite}
                >
                  Send invite
                </Button>
              </>
            }
          >
            <DialogBody className="grid gap-16">
              <Field label="Work email" necessity="required">
                <Input
                  type="email"
                  placeholder="alex@lumen.cloud"
                  value={inviteEmail}
                  onValueChange={setInviteEmail}
                />
              </Field>
              <Field label="Workspace role">
                <Select
                  value={inviteRole}
                  onValueChange={(next) => {
                    if (
                      next === 'Owner' ||
                      next === 'Admin' ||
                      next === 'Engineer' ||
                      next === 'Billing'
                    ) {
                      setInviteRole(next);
                    }
                  }}
                >
                  <SelectOption value="Admin">Admin</SelectOption>
                  <SelectOption value="Engineer">Engineer</SelectOption>
                  <SelectOption value="Billing">Billing</SelectOption>
                </Select>
              </Field>
            </DialogBody>
          </Dialog>
        </div>
      </header>

      <BentoGrid variant="standalone" columns={3} gap="xl">
        {/* Left: Workspace Directory */}
        <BentoItem colSpan={2}>
          <div className="grid content-start gap-24">
            {loading ? (
              <div className="grid gap-16 rounded-md border border-border-subtle bg-surface p-24">
                <div className="flex items-center justify-between">
                  <LoadingIndicator layout="ring" size="sm" label="Loading team directory" />
                  <span className="font-mono text-caption text-text-tertiary">Syncing SAML…</span>
                </div>
                {[0, 1, 2, 3].map((k) => (
                  <div key={k} className="flex items-center gap-12 py-8">
                    <Skeleton width={32} height={32} radius="full" />
                    <div className="grid flex-1 gap-8">
                      <Skeleton width="45%" height={12} />
                      <Skeleton width="30%" height={10} />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-md border border-border-subtle bg-surface p-24">
                <EmptyState
                  size="sm"
                  variant="dashed"
                  icon={<Users />}
                  title="No matching team members"
                  description="Try clearing the search query or relaxing the role and 2FA filters."
                  actions={[
                    {
                      label: 'Reset filters',
                      onClick: resetFilters,
                    },
                  ]}
                />
              </div>
            ) : (
              <>
                <List variant="grouped" heading="Workspace directory" headingEnd={filtered.length}>
                  {filtered.map((member) => (
                    <ListRow
                      key={member.id}
                      leading={
                        <Tooltip
                          content={member.online ? 'Online now' : `Last seen ${member.lastActive}`}
                        >
                          <span className="inline-flex">
                            <Avatar
                              name={member.name}
                              color={member.color}
                              size="sm"
                              presence={member.online}
                            />
                          </span>
                        </Tooltip>
                      }
                      title={member.name}
                      description={member.email}
                      value={member.lastActive}
                      end={
                        <Badge
                          size="xs"
                          variant={member.role === 'Owner' ? 'solid' : 'soft'}
                          tone={member.mfaEnabled ? 'neutral' : 'warning'}
                        >
                          {member.role}
                        </Badge>
                      }
                      navigates
                      onClick={() => setActiveMemberId(member.id)}
                    />
                  ))}
                </List>

                <div className="grid gap-12">
                  <span className="px-4 font-ui text-caption font-medium text-text-tertiary">
                    Access policies
                  </span>
                  <div className="grid gap-8">
                    <ListRowButton
                      variant="soft"
                      size="sm"
                      icon={<Shield />}
                      meta="3 members"
                      value="Scoped keys"
                      chevron
                      onClick={() => setActiveMemberId(members[0]?.id ?? null)}
                    >
                      Production key rotation rights
                    </ListRowButton>
                    <ListRowButton
                      variant="ghost"
                      size="sm"
                      icon={<KeyRound />}
                      meta="Okta SAML 2.0"
                      value="Synced"
                      chevron
                      onClick={() =>
                        toast({
                          tone: 'info',
                          title: 'Identity provider healthy',
                          description: 'Last Okta directory sync completed 6 minutes ago.',
                        })
                      }
                    >
                      SSO group sync mapping
                    </ListRowButton>
                  </div>
                </div>
              </>
            )}
          </div>
        </BentoItem>

        {/* Right: Audit Trail + Access Posture */}
        <BentoItem colSpan={1}>
          <div className="grid content-start gap-24">
            <Card variant="surface" radius="md" size="md">
              <CardHeader>
                <CardHeading>
                  <CardTitle className="text-title-sm font-medium text-text">Audit trail</CardTitle>
                </CardHeading>
                {loading ? (
                  <LoadingIndicator layout="ring" size="xs" label="Syncing events" />
                ) : null}
              </CardHeader>
              <CardBody>
                <Timeline aria-label="Workspace audit log">
                  <TimelineItem
                    marker={<Avatar name="Mina Kang" color="coral" size="xs" />}
                    time="2m ago"
                  >
                    <TimelineStrong>Mina Kang</TimelineStrong> published billing meter{' '}
                    <TimelineStrong>token_completions</TimelineStrong>
                  </TimelineItem>
                  <TimelineItem
                    marker={<Avatar name="Jun Seo" color="iris" size="xs" />}
                    time="38m ago"
                    detail="Key prefix pk_live_8a9f rotated with 10m overlap."
                  >
                    <TimelineStrong>Jun Seo</TimelineStrong> rotated production signing secret
                  </TimelineItem>
                  <TimelineItem
                    marker={<Avatar name="Clara Lindqvist" color="mint" size="xs" />}
                    time="2h ago"
                  >
                    <TimelineStrong>Clara Lindqvist</TimelineStrong> enabled EU Frankfurt failover
                  </TimelineItem>
                  <TimelineItem
                    marker={<Avatar name="David Okafor" color="amber" size="xs" />}
                    time="Yesterday"
                  >
                    <TimelineStrong>David Okafor</TimelineStrong> exported November ledger archive
                  </TimelineItem>
                </Timeline>
              </CardBody>
            </Card>

            <Card variant="outline" radius="md" size="md">
              <CardHeader>
                <CardHeading>
                  <CardTitle className="text-title-sm font-medium text-text">
                    Access posture
                  </CardTitle>
                </CardHeading>
                <Badge variant="soft" tone="success" size="xs">
                  Healthy
                </Badge>
              </CardHeader>
              <CardBody className="grid gap-12">
                <div className="flex items-center justify-between border-b border-border-subtle pb-12 text-small">
                  <span className="text-text-secondary">Seat allocation</span>
                  <span className="font-mono tabular-nums text-text">
                    {members.length} / 6 seats
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-border-subtle pb-12 text-small">
                  <span className="text-text-secondary">2FA enrollment</span>
                  <span className="font-mono tabular-nums text-text">
                    {mfaCount} of {members.length} enrolled
                  </span>
                </div>
                <div className="flex items-center justify-between text-small">
                  <span className="text-text-secondary">SAML identity provider</span>
                  <span className="text-text">Okta Enterprise</span>
                </div>
              </CardBody>
            </Card>
          </div>
        </BentoItem>
      </BentoGrid>

      {/* Member Detail Slide-Over Sheet */}
      <Sheet
        open={activeMember !== null}
        onOpenChange={(open) => {
          if (!open) setActiveMemberId(null);
        }}
        title={activeMember?.name ?? 'Member details'}
        description={activeMember?.email}
        size="sm"
        footer={
          <>
            <SheetClose asChild>
              <Button variant="ghost" size="sm">
                Close
              </Button>
            </SheetClose>
            <Button
              variant="solid"
              size="sm"
              onClick={() => {
                if (activeMember) {
                  toast({
                    tone: 'success',
                    title: `Permissions updated for ${activeMember.name}`,
                    description: `Role set to ${activeMember.role}.`,
                  });
                }
                setActiveMemberId(null);
              }}
            >
              Save member
            </Button>
          </>
        }
      >
        {activeMember ? (
          <div className="grid gap-24 py-4">
            <ListDescription variant="surface" size="sm" termWidth="sm">
              <ListDescriptionRow term="Member ID" code copyValue={activeMember.id}>
                {activeMember.id}
              </ListDescriptionRow>
              <ListDescriptionRow term="Location">{activeMember.region}</ListDescriptionRow>
              <ListDescriptionRow term="Last seen">{activeMember.lastActive}</ListDescriptionRow>
              <ListDescriptionRow term="2FA status">
                <Badge
                  size="xs"
                  variant="soft"
                  tone={activeMember.mfaEnabled ? 'success' : 'warning'}
                >
                  {activeMember.mfaEnabled ? 'Enrolled' : 'Pending'}
                </Badge>
              </ListDescriptionRow>
            </ListDescription>

            <Field label="Assigned role">
              <Select
                value={activeMember.role}
                onValueChange={(next) => {
                  if (
                    next === 'Owner' ||
                    next === 'Admin' ||
                    next === 'Engineer' ||
                    next === 'Billing'
                  ) {
                    updateMember(activeMember.id, { role: next });
                  }
                }}
              >
                <SelectOption value="Owner">Owner</SelectOption>
                <SelectOption value="Admin">Admin</SelectOption>
                <SelectOption value="Engineer">Engineer</SelectOption>
                <SelectOption value="Billing">Billing</SelectOption>
              </Select>
            </Field>

            <div className="grid gap-16 rounded-md border border-border-subtle bg-surface p-24">
              <div className="flex items-center justify-between gap-12">
                <div className="grid gap-4">
                  <span className="text-body font-medium text-text">Rotate API keys</span>
                  <span className="text-small text-text-tertiary">
                    Generate and revoke live signing tokens
                  </span>
                </div>
                <Switch
                  aria-label="Allow rotating API keys"
                  checked={activeMember.canRotateKeys}
                  onCheckedChange={(v) => updateMember(activeMember.id, { canRotateKeys: v })}
                />
              </div>

              <div className="flex items-center justify-between gap-12 border-t border-border-subtle pt-16">
                <div className="grid gap-4">
                  <span className="text-body font-medium text-text">Export billing ledgers</span>
                  <span className="text-small text-text-tertiary">
                    Download monthly CSV and Parquet archives
                  </span>
                </div>
                <Switch
                  aria-label="Allow exporting billing ledgers"
                  checked={activeMember.canExportBilling}
                  onCheckedChange={(v) => updateMember(activeMember.id, { canExportBilling: v })}
                />
              </div>
            </div>
          </div>
        ) : null}
      </Sheet>
    </PageContainer>
  );
}
