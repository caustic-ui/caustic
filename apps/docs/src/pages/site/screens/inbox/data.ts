/*
 * The static conversations of the inbox screen. Four have a full thread, a
 * drafted reply and their own customer details; the rest share a short thread
 * made from their last message and a plain account block.
 *
 * The figures add up. Tessellate Logistics was billed 42 seats at $84
 * ($3,528.00) after removing 6; 36 seats is $3,024.00, so the credit is
 * $504.00. The first reply came 14 minutes after the 09:12 message, and the
 * 4 hour resolution target ends at 13:12, 2h 10m after the 11:02 on screen.
 * Seven conversations are open and two are waiting: nine assigned.
 */

export type AvatarColor = 'coral' | 'iris' | 'mint' | 'amber' | 'slate';
export type TagTone = 'neutral' | 'warning' | 'danger' | 'info' | 'success';
export type Status = 'open' | 'waiting' | 'closed';

export interface Person {
  readonly name: string;
  readonly color: AvatarColor;
}

export const MATEO: Person = { name: 'Mateo Vargas', color: 'iris' };
const HANA: Person = { name: 'Hana Ito', color: 'mint' };
const YUSRA: Person = { name: 'Yusra Demir', color: 'amber' };
export const TEAM: readonly Person[] = [MATEO, HANA, YUSRA];

/** The time on screen: what a message sent from the composer is stamped with. */
export const NOW = '11:02';

export type Message =
  | {
      readonly kind: 'turn';
      readonly name: string;
      readonly color: AvatarColor;
      readonly role: string;
      readonly time: string;
      readonly text: string;
    }
  | {
      readonly kind: 'note';
      readonly author: string;
      readonly time: string;
      readonly mention?: string;
      readonly text: string;
    };

export interface Suggestion {
  readonly sources: string;
  readonly chips: readonly { readonly label: string; readonly kind: 'policy' | 'document' }[];
  readonly text: string;
  /** What "Make it shorter" turns the draft into. */
  readonly short: string;
  readonly checked: string;
}

export interface Meter {
  readonly label: string;
  readonly value: string;
  readonly target: string;
  readonly amount: number;
  readonly max: number;
  readonly valueText: string;
  readonly tone: 'success' | 'neutral' | 'danger';
}

export interface Details {
  /** The person's job and company. */
  readonly title: string;
  readonly role: string;
  readonly sla: { readonly label: string; readonly tone: 'success' | 'warning' };
  readonly meters: readonly Meter[];
  readonly account: readonly {
    readonly term: string;
    readonly value: string;
    readonly code?: boolean;
  }[];
  readonly tags: readonly string[];
  readonly activity: readonly {
    readonly title: string;
    readonly detail: string;
    readonly time: string;
  }[];
}

export interface Conversation {
  readonly id: string;
  readonly customer: string;
  readonly color: AvatarColor;
  readonly company: string;
  readonly email: string;
  readonly subject: string;
  readonly preview: string;
  readonly time: string;
  readonly unread: boolean;
  readonly tags: readonly { readonly label: string; readonly tone: TagTone }[];
  readonly assignee: Person | null;
  readonly status: Status;
  readonly ticket: string;
  readonly opened: string;
  readonly mentioned: boolean;
  /** What is in the composer before anything is typed. */
  readonly draft: string;
  readonly thread: readonly Message[];
  readonly suggestion?: Suggestion;
  readonly details: Details;
}

function turn(person: Person, role: string, time: string, text: string): Message {
  return { kind: 'turn', name: person.name, color: person.color, role, time, text };
}

interface Brief {
  readonly id: string;
  readonly customer: string;
  readonly color: AvatarColor;
  readonly company: string;
  readonly email: string;
  readonly subject: string;
  readonly preview: string;
  readonly time: string;
  readonly tags: readonly { readonly label: string; readonly tone: TagTone }[];
  readonly assignee: Person | null;
  readonly status: Status;
  readonly ticket: string;
  readonly opened: string;
  readonly plan: string;
  readonly mentioned?: boolean;
}

/** A conversation without a written thread: its last message, and the account in a few plain rows. */
function brief(item: Brief): Conversation {
  const closed = item.status === 'closed';
  return {
    id: item.id,
    customer: item.customer,
    color: item.color,
    company: item.company,
    email: item.email,
    subject: item.subject,
    preview: item.preview,
    time: item.time,
    unread: false,
    tags: item.tags,
    assignee: item.assignee,
    status: item.status,
    ticket: item.ticket,
    opened: item.opened,
    mentioned: item.mentioned ?? false,
    draft: '',
    thread: [
      turn({ name: item.customer, color: item.color }, item.company, item.time, item.preview),
    ],
    details: {
      title: item.company,
      role: 'Member',
      sla: { label: 'On track', tone: 'success' },
      meters: [
        {
          label: 'First response',
          value: '11m',
          target: 'target 30m',
          amount: 11,
          max: 30,
          valueText: '11 minutes of 30',
          tone: 'success',
        },
        closed
          ? {
              label: 'Resolution',
              value: 'met',
              target: 'target 4h',
              amount: 240,
              max: 240,
              valueText: 'Resolved within 4 hours',
              tone: 'success',
            }
          : {
              label: 'Resolution',
              value: 'paused',
              target: 'target 4h',
              amount: 80,
              max: 240,
              valueText: '1 hour 20 minutes of 4 hours',
              tone: 'neutral',
            },
      ],
      account: [
        { term: 'Plan', value: item.plan },
        { term: 'Region', value: 'Frankfurt' },
        { term: 'Channel', value: 'Email' },
      ],
      tags: item.tags.map((tag) => tag.label),
      activity: [
        {
          title: closed ? 'Conversation closed' : 'Last message received',
          detail: `From ${item.customer}`,
          time: item.time,
        },
        {
          title: item.assignee ? `Assigned to ${item.assignee.name}` : 'Waiting for an owner',
          detail: 'Routed by the inbox rules',
          time: item.time,
        },
      ],
    },
  };
}

/** The conversation that is open when the screen is at rest. */
const INGRID: Conversation = {
  id: 'c2',
  customer: 'Ingrid Solberg',
  color: 'coral',
  company: 'Tessellate Logistics',
  email: 'ingrid.solberg@tessellate.example',
  subject: 'Invoice still shows 42 seats after we removed 6',
  preview:
    'Appreciated. A credit note works for us as long as it references the original invoice number.',
  time: '10:48',
  unread: false,
  tags: [
    { label: 'Billing', tone: 'neutral' },
    { label: 'Due in 2h 10m', tone: 'neutral' },
  ],
  assignee: MATEO,
  status: 'open',
  ticket: '#48213',
  opened: 'Email, opened today at 09:12',
  mentioned: false,
  draft:
    'Hi Ingrid, thanks for confirming. A credit note is on its way and it will reference INV-20418.',
  thread: [
    turn(
      { name: 'Ingrid Solberg', color: 'coral' },
      'Tessellate Logistics',
      '09:12',
      'Hi, we removed six people on November 28, but invoice INV-20418 still bills 42 seats at $84 each. Could you correct it to 36 before our finance close on Friday?',
    ),
    turn(
      MATEO,
      'Support',
      '09:26',
      'Thanks Ingrid, I can see the six removals. The invoice used the seat count from November 27, one day earlier. I will confirm how we credit it today.',
    ),
    {
      kind: 'note',
      author: 'Mateo Vargas',
      time: '09:31',
      mention: '@Yusra Demir',
      text: 'the seat sync ran after invoice generation. Can we issue a $504 credit note against INV-20418? Their close is Friday.',
    },
    turn(
      { name: 'Ingrid Solberg', color: 'coral' },
      'Tessellate Logistics',
      '10:48',
      'Appreciated. A credit note works for us as long as it references the original invoice number.',
    ),
  ],
  suggestion: {
    sources: 'Drafted from 3 sources, not sent',
    chips: [
      { label: 'Seat change policy', kind: 'policy' },
      { label: 'CN-3371', kind: 'document' },
    ],
    text: 'Hi Ingrid, we have issued credit note CN-3371 for $504.00 against INV-20418, which brings December to 36 seats ($3,024.00). It references the original invoice number, and the PDF is attached.',
    short:
      'Hi Ingrid, credit note CN-3371 for $504.00 is issued against INV-20418. The PDF is attached.',
    checked: 'Checked against billing at 10:55',
  },
  details: {
    title: 'Finance operations, Tessellate Logistics',
    role: 'Admin',
    sla: { label: 'On track', tone: 'success' },
    meters: [
      {
        label: 'First response',
        value: '14m',
        target: 'target 30m',
        amount: 14,
        max: 30,
        valueText: '14 minutes of 30',
        tone: 'success',
      },
      {
        label: 'Resolution',
        value: 'due in 2h 10m',
        target: 'target 4h',
        amount: 110,
        max: 240,
        valueText: '1 hour 50 minutes of 4 hours',
        tone: 'neutral',
      },
    ],
    account: [
      { term: 'Plan', value: 'Scale, billed annually' },
      { term: 'Seats', value: '36 active, 42 billed' },
      { term: 'Invoice', value: '$3,528.00 on Dec 1' },
      { term: 'Region', value: 'Frankfurt' },
      { term: 'Customer', value: 'Since March 2024' },
      { term: 'Account ID', value: 'acc_8f31c2d7', code: true },
    ],
    tags: ['Billing', 'Seats', 'Credit note'],
    activity: [
      { title: 'Credit note CN-3371 drafted', detail: '$504.00 by Yusra Demir', time: '10:55' },
      { title: 'Assigned to Mateo Vargas', detail: 'Routed by the billing rule', time: '09:14' },
      { title: 'Invoice INV-20418 issued', detail: '42 seats, $3,528.00', time: 'Dec 1' },
      { title: '6 seats removed', detail: 'By Ingrid Solberg', time: 'Nov 28' },
    ],
  },
};

export const DEFAULT_CONVERSATION: Conversation = INGRID;

export const CONVERSATIONS: readonly Conversation[] = [
  {
    id: 'c1',
    customer: 'Rafael Quintero',
    color: 'amber',
    company: 'Osprey Labs',
    email: 'rafael.quintero@ospreylabs.example',
    subject: 'SSO login loops back to the sign-in page',
    preview:
      'It started after we rotated the certificate this morning, and now nobody on the team can get in.',
    time: '10:57',
    unread: true,
    tags: [
      { label: 'Technical', tone: 'neutral' },
      { label: 'Due in 18m', tone: 'danger' },
    ],
    assignee: HANA,
    status: 'open',
    ticket: '#48231',
    opened: 'Email, opened today at 10:20',
    mentioned: true,
    draft: '',
    thread: [
      turn(
        { name: 'Rafael Quintero', color: 'amber' },
        'Osprey Labs',
        '10:20',
        'Since about 10:05 every SSO sign-in sends us back to the sign-in page. We use SAML with our own identity provider, and password sign-in is turned off for the workspace.',
      ),
      turn(
        HANA,
        'Support',
        '10:26',
        'Sorry about that, Rafael. I can see the assertions arriving, but the signature check fails on each one. Did anything change on the identity provider side today?',
      ),
      {
        kind: 'note',
        author: 'Hana Ito',
        time: '10:31',
        mention: '@Mateo Vargas',
        text: 'their metadata still lists the old signing certificate. Can you stay on this one while I am in the incident review?',
      },
      turn(
        { name: 'Rafael Quintero', color: 'amber' },
        'Osprey Labs',
        '10:57',
        'It started after we rotated the certificate this morning, and now nobody on the team can get in.',
      ),
    ],
    suggestion: {
      sources: 'Drafted from 2 sources, not sent',
      chips: [{ label: 'SAML certificate rotation', kind: 'policy' }],
      text: 'Hi Rafael, that explains it: the workspace still trusts the old signing certificate. Under Settings, Security, Single sign-on, upload the new certificate or paste the new metadata address, then try again. Sessions that are already open keep working in the meantime.',
      short:
        'Hi Rafael, please upload the new signing certificate under Settings, Security, Single sign-on. Sign-in works again as soon as it is saved.',
      checked: 'Checked against the sign-in log at 10:58',
    },
    details: {
      title: 'IT lead, Osprey Labs',
      role: 'Owner',
      sla: { label: 'At risk', tone: 'warning' },
      meters: [
        {
          label: 'First response',
          value: '6m',
          target: 'target 15m',
          amount: 6,
          max: 15,
          valueText: '6 minutes of 15',
          tone: 'success',
        },
        {
          label: 'Resolution',
          value: 'due in 18m',
          target: 'target 1h',
          amount: 42,
          max: 60,
          valueText: '42 minutes of 1 hour',
          tone: 'danger',
        },
      ],
      account: [
        { term: 'Plan', value: 'Enterprise, billed annually' },
        { term: 'Seats', value: '212 active' },
        { term: 'Sign-in', value: 'SAML only' },
        { term: 'Region', value: 'Virginia' },
        { term: 'Customer', value: 'Since June 2023' },
        { term: 'Account ID', value: 'acc_2b90e41a', code: true },
      ],
      tags: ['Technical', 'SSO', 'Urgent'],
      activity: [
        { title: '32 failed sign-ins', detail: 'Signature check failed', time: '10:57' },
        { title: 'Assigned to Hana Ito', detail: 'Routed by the technical rule', time: '10:21' },
        { title: 'Signing certificate rotated', detail: 'By Rafael Quintero', time: '09:58' },
        { title: 'Seats raised to 212', detail: 'By Rafael Quintero', time: 'Nov 30' },
      ],
    },
  },
  INGRID,
  {
    id: 'c3',
    customer: 'Amara Okafor',
    color: 'mint',
    company: 'Fieldnote',
    email: 'amara.okafor@fieldnote.example',
    subject: 'Can we export audit logs older than 90 days?',
    preview:
      'Our auditors asked for the full year. Is there an archive we can request, or an API for it?',
    time: '10:17',
    unread: true,
    tags: [
      { label: 'Question', tone: 'neutral' },
      { label: 'Compliance', tone: 'info' },
    ],
    assignee: MATEO,
    status: 'open',
    ticket: '#48226',
    opened: 'Email, opened today at 10:02',
    mentioned: false,
    draft: '',
    thread: [
      turn(
        { name: 'Amara Okafor', color: 'mint' },
        'Fieldnote',
        '10:02',
        'Hi, the audit log page only goes back 90 days. We are in the middle of a security audit and need every entry from January onwards.',
      ),
      turn(
        MATEO,
        'Support',
        '10:09',
        'Hi Amara, the page shows 90 days, but entries are kept for 13 months on your plan. I am checking the quickest way to get you the full year.',
      ),
      turn(
        { name: 'Amara Okafor', color: 'mint' },
        'Fieldnote',
        '10:17',
        'Our auditors asked for the full year. Is there an archive we can request, or an API for it?',
      ),
    ],
    suggestion: {
      sources: 'Drafted from 2 sources, not sent',
      chips: [
        { label: 'Audit log retention', kind: 'policy' },
        { label: 'API reference', kind: 'document' },
      ],
      text: 'Hi Amara, yes to both. The audit log API returns entries up to 13 months old: pass a start and an end date and page through the results. If a file is easier, I can start an archive export for January to December and send you the download link within the hour.',
      short:
        'Hi Amara, the audit log API covers 13 months. If a file is easier, I can send an archive export within the hour.',
      checked: 'Checked against retention settings at 10:20',
    },
    details: {
      title: 'Security and compliance, Fieldnote',
      role: 'Admin',
      sla: { label: 'On track', tone: 'success' },
      meters: [
        {
          label: 'First response',
          value: '7m',
          target: 'target 30m',
          amount: 7,
          max: 30,
          valueText: '7 minutes of 30',
          tone: 'success',
        },
        {
          label: 'Resolution',
          value: 'due in 3h 00m',
          target: 'target 4h',
          amount: 60,
          max: 240,
          valueText: '1 hour of 4 hours',
          tone: 'neutral',
        },
      ],
      account: [
        { term: 'Plan', value: 'Scale, billed monthly' },
        { term: 'Seats', value: '58 active' },
        { term: 'Audit log', value: 'Kept for 13 months' },
        { term: 'Region', value: 'Frankfurt' },
        { term: 'Customer', value: 'Since October 2024' },
        { term: 'Account ID', value: 'acc_c41d07be', code: true },
      ],
      tags: ['Question', 'Compliance', 'Audit log'],
      activity: [
        {
          title: 'Assigned to Mateo Vargas',
          detail: 'Routed by the compliance rule',
          time: '10:03',
        },
        { title: 'Audit log opened 14 times', detail: 'By Amara Okafor', time: '10:01' },
        { title: 'Read-only API key created', detail: 'By Amara Okafor', time: 'Dec 4' },
        { title: 'Security report requested', detail: 'Sent by Yusra Demir', time: 'Nov 19' },
      ],
    },
  },
  {
    id: 'c4',
    customer: 'Tobias Engel',
    color: 'slate',
    company: 'Kestrel Studio',
    email: 'tobias.engel@kestrelstudio.example',
    subject: 'Webhook retries arrive out of order',
    preview:
      'Attaching the delivery log. Event 3 lands before event 2 whenever the first attempt times out.',
    time: '09:54',
    unread: false,
    tags: [
      { label: 'Technical', tone: 'neutral' },
      { label: 'Bug', tone: 'warning' },
    ],
    assignee: HANA,
    status: 'open',
    ticket: '#48219',
    opened: 'Email, opened today at 09:31',
    mentioned: false,
    draft: '',
    thread: [
      turn(
        { name: 'Tobias Engel', color: 'slate' },
        'Kestrel Studio',
        '09:31',
        'We apply order events in sequence. Since last week some of them arrive out of order, and it breaks our stock counts.',
      ),
      turn(
        HANA,
        'Support',
        '09:40',
        'Thanks Tobias. Each event is retried on its own, so a retried event can land after a later one. Could you share a delivery log so I can confirm that is what you are seeing?',
      ),
      turn(
        { name: 'Tobias Engel', color: 'slate' },
        'Kestrel Studio',
        '09:54',
        'Attaching the delivery log. Event 3 lands before event 2 whenever the first attempt times out.',
      ),
    ],
    suggestion: {
      sources: 'Drafted from 2 sources, not sent',
      chips: [
        { label: 'Webhook delivery', kind: 'policy' },
        { label: 'Delivery log', kind: 'document' },
      ],
      text: 'Hi Tobias, the log confirms it: event 2 timed out and was retried after event 3 had been delivered. Every event carries a sequence number in its payload, so you can apply them in order or drop an older one. Ordered delivery per endpoint is in beta, and I can turn it on for your workspace if you would like to try it.',
      short:
        'Hi Tobias, a retried event can arrive late. Order them by the sequence number in the payload, or I can turn on ordered delivery (beta) for you.',
      checked: 'Checked against the delivery log at 10:02',
    },
    details: {
      title: 'Backend engineer, Kestrel Studio',
      role: 'Member',
      sla: { label: 'On track', tone: 'success' },
      meters: [
        {
          label: 'First response',
          value: '9m',
          target: 'target 30m',
          amount: 9,
          max: 30,
          valueText: '9 minutes of 30',
          tone: 'success',
        },
        {
          label: 'Resolution',
          value: 'due in 2h 29m',
          target: 'target 4h',
          amount: 91,
          max: 240,
          valueText: '1 hour 31 minutes of 4 hours',
          tone: 'neutral',
        },
      ],
      account: [
        { term: 'Plan', value: 'Team, billed monthly' },
        { term: 'Seats', value: '14 active' },
        { term: 'Webhooks', value: '3 endpoints' },
        { term: 'Region', value: 'Frankfurt' },
        { term: 'Customer', value: 'Since February 2025' },
        { term: 'Account ID', value: 'acc_77e0a9f3', code: true },
      ],
      tags: ['Technical', 'Webhooks', 'Bug'],
      activity: [
        { title: 'Delivery log attached', detail: '128 events, 6 retried', time: '09:54' },
        { title: 'Assigned to Hana Ito', detail: 'Routed by the technical rule', time: '09:32' },
        {
          title: 'Orders endpoint timed out 6 times',
          detail: 'Retried within 30 seconds',
          time: 'Dec 8',
        },
        { title: 'Webhook endpoint added', detail: 'By Tobias Engel', time: 'Nov 21' },
      ],
    },
  },
  brief({
    id: 'c5',
    customer: 'Mei-Ling Zhou',
    color: 'iris',
    company: 'Harbor and Vane',
    email: 'meiling.zhou@harborandvane.example',
    subject: 'Moving from Team to Scale in the middle of a cycle',
    preview:
      'We would like to switch this week. How is the remaining time on the current plan handled?',
    time: '09:30',
    tags: [{ label: 'Billing', tone: 'neutral' }],
    assignee: null,
    status: 'open',
    ticket: '#48217',
    opened: 'Email, opened today at 09:30',
    plan: 'Team, billed monthly',
  }),
  brief({
    id: 'c6',
    customer: 'Daniyar Abenov',
    color: 'mint',
    company: 'Lattice Freight',
    email: 'daniyar.abenov@latticefreight.example',
    subject: 'CSV import stops at row 2,000',
    preview: 'Thanks, splitting the file fixed it. You can close this one from my side.',
    time: 'Mon',
    tags: [
      { label: 'Technical', tone: 'neutral' },
      { label: 'Solved', tone: 'success' },
    ],
    assignee: YUSRA,
    status: 'open',
    ticket: '#48171',
    opened: 'Email, opened on Monday at 14:06',
    plan: 'Scale, billed annually',
  }),
  brief({
    id: 'c7',
    customer: 'Chloé Bernard',
    color: 'coral',
    company: 'Atelier Nord',
    email: 'chloe.bernard@ateliernord.example',
    subject: 'Requesting a countersigned data processing agreement',
    preview: 'Legal needs the signed copy before the renewal on January 15.',
    time: 'Mon',
    tags: [{ label: 'Legal', tone: 'neutral' }],
    assignee: YUSRA,
    status: 'open',
    ticket: '#48164',
    opened: 'Email, opened on Monday at 11:40',
    plan: 'Enterprise, billed annually',
  }),
  brief({
    id: 'c8',
    customer: 'Noor Haddad',
    color: 'amber',
    company: 'Pinebridge Clinics',
    email: 'noor.haddad@pinebridge.example',
    subject: 'Two more weeks of trial for the onboarding team',
    preview: 'That works. I will confirm the kickoff date once our admin is back on Thursday.',
    time: 'Tue',
    tags: [{ label: 'Onboarding', tone: 'neutral' }],
    assignee: MATEO,
    status: 'waiting',
    ticket: '#48198',
    opened: 'Email, opened on Tuesday at 15:22',
    plan: 'Trial, 9 days left',
    mentioned: true,
  }),
  brief({
    id: 'c9',
    customer: 'Felix Brandt',
    color: 'slate',
    company: 'Quarry and Co',
    email: 'felix.brandt@quarryandco.example',
    subject: 'Refund for a duplicate charge in November',
    preview: 'Thank you. I will check with the bank and come back to you.',
    time: 'Tue',
    tags: [{ label: 'Billing', tone: 'neutral' }],
    assignee: MATEO,
    status: 'waiting',
    ticket: '#48190',
    opened: 'Email, opened on Tuesday at 09:48',
    plan: 'Team, billed monthly',
  }),
  brief({
    id: 'c10',
    customer: 'Sana Mirza',
    color: 'iris',
    company: 'Loomwork',
    email: 'sana.mirza@loomwork.example',
    subject: 'Change the owner of the workspace',
    preview: 'All done on our side, thanks for the quick help.',
    time: 'Dec 4',
    tags: [
      { label: 'Account', tone: 'neutral' },
      { label: 'Solved', tone: 'success' },
    ],
    assignee: MATEO,
    status: 'closed',
    ticket: '#48102',
    opened: 'Email, opened on Dec 4 at 10:15',
    plan: 'Scale, billed monthly',
  }),
  brief({
    id: 'c11',
    customer: 'Paulo Reis',
    color: 'mint',
    company: 'Tidewater Supply',
    email: 'paulo.reis@tidewater.example',
    subject: 'Password reset emails arrive late',
    preview: 'Confirmed, they arrive within a minute now.',
    time: 'Dec 3',
    tags: [
      { label: 'Technical', tone: 'neutral' },
      { label: 'Solved', tone: 'success' },
    ],
    assignee: HANA,
    status: 'closed',
    ticket: '#48077',
    opened: 'Email, opened on Dec 3 at 16:31',
    plan: 'Team, billed monthly',
  }),
];

export type ViewId =
  | 'assigned'
  | 'unassigned'
  | 'mentions'
  | 'all'
  | 'billing'
  | 'technical'
  | 'onboarding'
  | 'due'
  | 'snoozed'
  | 'closed';

function tagged(conversation: Conversation, label: string): boolean {
  return conversation.tags.some((tag) => tag.label === label);
}

/** Whether a conversation, in the state it is in now, belongs to a view of the sidebar. */
export function inView(view: ViewId, conversation: Conversation, status: Status): boolean {
  if (view === 'unassigned') return conversation.assignee === null;
  if (view === 'mentions') return conversation.mentioned;
  if (view === 'billing') return tagged(conversation, 'Billing');
  if (view === 'technical') return tagged(conversation, 'Technical');
  if (view === 'onboarding') return tagged(conversation, 'Onboarding');
  if (view === 'due')
    return status === 'open' && conversation.tags.some((tag) => tag.tone === 'danger');
  if (view === 'snoozed') return status === 'waiting';
  if (view === 'closed') return status === 'closed';
  return true;
}
