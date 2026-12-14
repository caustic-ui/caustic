import { useState } from 'react';

/*
 * The state of the workspace settings screen: one model that the General page
 * and the smaller pages (Members, Security, Billing, API keys) all read and
 * change, so an edit on one shows on the others. The data is static.
 *
 * The figures add up: 14 of 20 seats are taken (13 members and 1 pending
 * invite), 12 of the 13 members have two-step verification on, and the
 * workspace holds 3 API keys.
 */

export type Role = 'owner' | 'admin' | 'editor' | 'viewer';
export type AvatarColor = 'coral' | 'iris' | 'mint' | 'amber' | 'slate';

/** A type, not an interface, so it is also a Table row. */
export type Member = {
  id: string;
  name: string;
  email: string;
  color: AvatarColor;
  role: Role;
  seen: string;
  pending: boolean;
  twoStep: boolean;
};

const MEMBERS: readonly Member[] = [
  {
    id: 'm1',
    name: 'Simone Achterberg',
    email: 'simone@marlowe.example',
    color: 'iris',
    role: 'owner',
    seen: 'Now',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm2',
    name: 'Kwame Mensah',
    email: 'kwame@marlowe.example',
    color: 'mint',
    role: 'admin',
    seen: '8 min ago',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm3',
    name: 'Lucía Ferrand',
    email: 'lucia@marlowe.example',
    color: 'coral',
    role: 'editor',
    seen: 'Yesterday',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm4',
    name: 'Henrik Dahl',
    email: 'henrik@marlowe.example',
    color: 'slate',
    role: 'viewer',
    seen: 'Dec 2',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm6',
    name: 'Aiko Tanabe',
    email: 'aiko@marlowe.example',
    color: 'amber',
    role: 'editor',
    seen: '2 h ago',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm7',
    name: 'Bashir Rahimi',
    email: 'bashir@marlowe.example',
    color: 'iris',
    role: 'editor',
    seen: 'Yesterday',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm8',
    name: 'Camille Okonkwo',
    email: 'camille@marlowe.example',
    color: 'mint',
    role: 'admin',
    seen: 'Dec 8',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm9',
    name: 'Dmitri Volkov',
    email: 'dmitri@marlowe.example',
    color: 'slate',
    role: 'viewer',
    seen: 'Dec 7',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm10',
    name: 'Esi Boateng',
    email: 'esi@marlowe.example',
    color: 'coral',
    role: 'editor',
    seen: 'Dec 7',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm11',
    name: 'Farid Nasser',
    email: 'farid@marlowe.example',
    color: 'amber',
    role: 'viewer',
    seen: 'Dec 5',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm12',
    name: 'Greta Lindholm',
    email: 'greta@marlowe.example',
    color: 'iris',
    role: 'editor',
    seen: 'Dec 5',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm13',
    name: 'Hoang Minh',
    email: 'hoang@marlowe.example',
    color: 'mint',
    role: 'editor',
    seen: 'Dec 4',
    pending: false,
    twoStep: true,
  },
  {
    id: 'm14',
    name: 'Isabela Costa',
    email: 'isabela@marlowe.example',
    color: 'slate',
    role: 'viewer',
    seen: 'Nov 27',
    pending: false,
    twoStep: false,
  },
  {
    id: 'm5',
    name: 'Priyanka Rao',
    email: 'priyanka@marlowe.example',
    color: 'amber',
    role: 'editor',
    seen: 'Invited Dec 7',
    pending: true,
    twoStep: false,
  },
];

export const SEAT_LIMIT = 20;

export interface ApiKey {
  readonly id: string;
  readonly name: string;
  readonly token: string;
  readonly detail: string;
  readonly scope: string;
  readonly expiring: boolean;
}

const API_KEYS: readonly ApiKey[] = [
  {
    id: 'k1',
    name: 'Production ingest',
    token: 'sx_live_••••••••••••4f2a',
    detail: 'Created Aug 12 by Kwame Mensah, used 2 min ago',
    scope: 'Read and write',
    expiring: false,
  },
  {
    id: 'k2',
    name: 'Staging',
    token: 'sx_test_••••••••••••91bc',
    detail: 'Created Oct 3 by Lucía Ferrand, used yesterday',
    scope: 'Read and write',
    expiring: false,
  },
  {
    id: 'k3',
    name: 'Warehouse export',
    token: 'sx_live_••••••••••••c07e',
    detail: 'Created Dec 12, 2025 by Simone Achterberg',
    scope: 'Expires Dec 12',
    expiring: true,
  },
];

/** The last four characters of the keys made on screen, in order. */
const KEY_ENDS: readonly string[] = ['7d1e', 'a93c', '05fb', 'e2b8'];
const INVITE_COLORS: readonly AvatarColor[] = ['mint', 'coral', 'iris', 'slate', 'amber'];

export type InvitePolicy = 'owners' | 'admins' | 'anyone';
export type MethodId = 'password' | 'passkey' | 'magic' | 'saml';

export function roleOf(value: string): Role | undefined {
  return value === 'owner' || value === 'admin' || value === 'editor' || value === 'viewer'
    ? value
    : undefined;
}

export function policyOf(value: string): InvitePolicy | undefined {
  return value === 'owners' || value === 'admins' || value === 'anyone' ? value : undefined;
}

/* What the screen opens with: three changes already waiting to be saved. */
const OPENING_CHANGES: readonly string[] = ['workspace URL', 'invite policy', 'sign-in methods'];
const OPENING_METHODS: Readonly<Record<MethodId, boolean>> = {
  password: true,
  passkey: true,
  magic: false,
  saml: false,
};
const OPENING_SAVED = 'Last saved Dec 8 at 16:42 by Simone Achterberg';

function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? '';
  const words = local.split(/[._-]+/).filter((word) => word !== '');
  if (words.length === 0) return email;
  return words.map((word) => word.slice(0, 1).toUpperCase() + word.slice(1)).join(' ');
}

export type InviteResult = 'sent' | 'invalid' | 'full';

export interface Workspace {
  readonly name: string;
  readonly setName: (value: string) => void;
  readonly url: string;
  readonly setUrl: (value: string) => void;
  /** What is wrong with the address; undefined when it can be saved. */
  readonly urlError: string | undefined;
  readonly email: string;
  readonly setEmail: (value: string) => void;
  readonly members: readonly Member[];
  readonly joined: number;
  readonly pending: number;
  readonly seats: number;
  readonly setRole: (id: string, role: Role) => void;
  readonly invite: (email: string, role: Role) => InviteResult;
  readonly twoStep: boolean;
  readonly setTwoStep: (on: boolean) => void;
  readonly policy: InvitePolicy;
  readonly setPolicy: (policy: InvitePolicy) => void;
  readonly methods: Readonly<Record<MethodId, boolean>>;
  readonly setMethod: (id: MethodId, on: boolean) => void;
  readonly keys: readonly ApiKey[];
  readonly createKey: (name: string, scope: string) => void;
  readonly revokeKey: (id: string) => void;
  /** The settings changed since the last save, by name. */
  readonly changes: readonly string[];
  readonly savedLine: string;
  /** False when something still has to be fixed first. */
  readonly save: () => boolean;
  readonly discard: () => void;
}

export function useWorkspace(): Workspace {
  const [name, setNameValue] = useState('Marlowe Analytics');
  const [url, setUrlValue] = useState('marlowe');
  const [email, setEmailValue] = useState('accounts@marlowe.example');
  const [members, setMembers] = useState<readonly Member[]>(MEMBERS);
  const [twoStep, setTwoStepValue] = useState(true);
  const [policy, setPolicyValue] = useState<InvitePolicy>('admins');
  const [methods, setMethods] = useState(OPENING_METHODS);
  const [keys, setKeys] = useState<readonly ApiKey[]>(API_KEYS);
  const [made, setMade] = useState(0);
  const [changes, setChanges] = useState<readonly string[]>(OPENING_CHANGES);
  const [savedLine, setSavedLine] = useState(OPENING_SAVED);

  const mark = (change: string): void =>
    setChanges((before) => (before.includes(change) ? before : [...before, change]));

  const slug = url.trim();
  const urlError =
    slug === 'marlowe'
      ? 'This address is taken. Try marlowe-analytics.'
      : slug === ''
        ? 'Enter an address.'
        : /^[a-z0-9-]+$/.test(slug)
          ? undefined
          : 'Use lowercase letters, digits and hyphens.';

  const pending = members.filter((member) => member.pending).length;
  const joined = members.length - pending;

  return {
    name,
    setName: (value) => {
      setNameValue(value);
      mark('workspace name');
    },
    url,
    setUrl: (value) => {
      setUrlValue(value);
      mark('workspace URL');
    },
    urlError,
    email,
    setEmail: (value) => {
      setEmailValue(value);
      mark('billing email');
    },
    members,
    joined,
    pending,
    seats: members.length,
    setRole: (id, role) => {
      setMembers((before) =>
        before.map((member) => (member.id === id ? { ...member, role } : member)),
      );
      mark('member roles');
    },
    invite: (address, role) => {
      const clean = address.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) return 'invalid';
      if (members.length >= SEAT_LIMIT) return 'full';
      const invited: Member = {
        id: `invite-${members.length}`,
        name: nameFromEmail(clean),
        email: clean,
        color: INVITE_COLORS[members.length % INVITE_COLORS.length] ?? 'slate',
        role,
        seen: 'Invited Dec 9',
        pending: true,
        twoStep: false,
      };
      setMembers((before) => [...before, invited]);
      return 'sent';
    },
    twoStep,
    setTwoStep: (on) => {
      setTwoStepValue(on);
      mark('two-step verification');
    },
    policy,
    setPolicy: (next) => {
      setPolicyValue(next);
      mark('invite policy');
    },
    methods,
    setMethod: (id, on) => {
      setMethods((before) => ({ ...before, [id]: on }));
      mark('sign-in methods');
    },
    keys,
    createKey: (label, scope) => {
      const end = KEY_ENDS[made % KEY_ENDS.length] ?? '0000';
      const key: ApiKey = {
        id: `key-${made}`,
        name: label.trim() === '' ? 'Untitled key' : label.trim(),
        token: `sx_live_••••••••••••${end}`,
        detail: 'Created Dec 9 by Simone Achterberg, never used',
        scope,
        expiring: false,
      };
      setKeys((before) => [...before, key]);
      setMade(made + 1);
    },
    revokeKey: (id) => setKeys((before) => before.filter((key) => key.id !== id)),
    changes,
    savedLine,
    save: () => {
      if (urlError !== undefined) return false;
      setChanges([]);
      setSavedLine('Last saved Dec 9 at 11:02 by Simone Achterberg');
      return true;
    },
    discard: () => {
      setNameValue('Marlowe Analytics');
      setUrlValue('marlowe');
      setEmailValue('accounts@marlowe.example');
      setMembers((before) =>
        before.map((member) => MEMBERS.find((first) => first.id === member.id) ?? member),
      );
      setTwoStepValue(true);
      setPolicyValue('admins');
      setMethods(OPENING_METHODS);
      setChanges(OPENING_CHANGES);
      setSavedLine(OPENING_SAVED);
    },
  };
}
