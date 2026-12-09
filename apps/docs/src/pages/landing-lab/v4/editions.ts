/*
 * The four editions and the two one-page documents behind them. The landing
 * page shows the prices; the pricing page shows everything.
 */
export interface Edition {
  readonly name: string;
  readonly price: string;
  readonly term: string;
  readonly summary: string;
  readonly lines: readonly string[];
  readonly cta: string;
  readonly primary?: boolean;
  readonly aside?: string;
}

export const EDITIONS: readonly Edition[] = [
  {
    name: 'Core',
    price: '$0',
    term: 'MIT open source',
    summary: 'Verify the code, the accessibility and the agent fit before paying anything.',
    lines: ['55 core primitives', 'Semantic design tokens', 'llms.txt agent guide', 'caustic check CLI'],
    cta: 'Start with MIT Core',
  },
  {
    name: 'Individual',
    price: '$149',
    term: 'v1.0 Founding Edition · $199 standard',
    summary: 'One seat, yours for good. For founders and independent engineers.',
    lines: [
      'Unlimited commercial and client projects',
      'Pro blocks across six product domains',
      'Full agent harness and private registry',
      'Lifetime updates',
    ],
    cta: 'Get Individual',
    primary: true,
  },
  {
    name: 'Studio & Team',
    price: '$399',
    term: 'v1.0 Founding Edition · $549 standard',
    summary: 'Up to ten seats for product teams and client studios.',
    lines: [
      'Shared private registry',
      'caustic check in CI with a GitHub Action',
      'Unlimited internal and client delivery',
      'Lifetime updates',
    ],
    cta: 'Get Studio & Team',
    aside: 'Need manager approval?',
  },
  {
    name: 'Bespoke',
    price: 'Inquire',
    term: 'Brand adaptation · from $2,400',
    summary: 'For teams that have outgrown off-the-shelf defaults.',
    lines: [
      'Brand identity adaptation · $2,400+',
      'Custom domain blocks and flows · $4,800+',
      'Team agent harness and rules · $8,500+',
    ],
    cta: 'Inquire for Bespoke',
  },
] as const;

export type TrustDoc = 'expense' | 'license';

export const TRUST: Readonly<
  Record<TrustDoc, { readonly title: string; readonly rows: readonly (readonly [string, string])[] }>
> = {
  expense: {
    title: '1-Page Expense Brief',
    rows: [
      ['Item', 'Caustic Studio & Team commercial license, up to 10 seats.'],
      ['Cost', '$399 Founding Edition ($549 standard). One payment, no recurring subscription.'],
      ['Scope', 'Unlimited internal products, dashboards and client projects. Lifetime updates included.'],
      [
        'Why it pays',
        'Auth, billing, data tables, observability and agent workflows arrive production-ready, with every edge state built in. Three to six weeks of interface scaffolding are not rebuilt.',
      ],
      [
        'Governance',
        'Design principles, structured guides and a static design check in CI keep interfaces written by coding agents on spec before merge.',
      ],
      ['Billing', 'Processed by a merchant of record. Company invoice, VAT handling and itemized receipt issued at purchase.'],
    ],
  },
  license: {
    title: '1-Page Commercial License',
    rows: [
      ['You can', 'Ship unlimited production SaaS, internal tools and agent products.'],
      ['You can', 'Deliver unlimited client work. Your client needs no license of their own.'],
      ['You can', 'Modify everything. Installed components are your project code.'],
      ['You cannot', 'Redistribute Caustic as a UI kit, component library, template, Figma kit or marketplace theme.'],
      ['You cannot', 'Share keys beyond the seats: one person on Individual, ten on Studio & Team.'],
      ['Upgrades', 'Moving from Individual to Studio & Team credits the full amount already paid.'],
      [
        'Refunds',
        'License keys are not refundable after issue. Verify with MIT Core, the live docs and caustic check first. Billing errors are refunded in full.',
      ],
    ],
  },
};

/** What the paid editions add to MIT Core, row by row. */
export const COMPARE: readonly { readonly row: string; readonly cells: readonly [string, string, string] }[] = [
  { row: 'Core primitives, tokens and llms.txt', cells: ['yes', 'yes', 'yes'] },
  { row: 'caustic check CLI', cells: ['yes', 'yes', 'yes'] },
  { row: 'Pro blocks across six product domains', cells: ['no', 'yes', 'yes'] },
  { row: 'Full agent harness and private registry', cells: ['no', 'yes', 'Shared'] },
  { row: 'caustic check in CI with a GitHub Action', cells: ['no', 'no', 'yes'] },
  { row: 'Commercial and client projects', cells: ['MIT', 'Unlimited', 'Unlimited'] },
  { row: 'Seats', cells: ['Open', '1', 'Up to 10'] },
  { row: 'Updates', cells: ['Open source', 'Lifetime', 'Lifetime'] },
] as const;

export interface BespokePackage {
  readonly name: string;
  readonly price: string;
  readonly time: string;
  readonly body: string;
}

export const BESPOKE: readonly BespokePackage[] = [
  {
    name: 'Brand identity adaptation',
    price: '$2,400+',
    time: '1 week',
    body: 'Your surface tone, type pairing and corners applied across the whole system.',
  },
  {
    name: 'Custom domain blocks and flows',
    price: '$4,800+',
    time: '2 weeks',
    body: 'Blocks and flows built for the screens only your product has.',
  },
  {
    name: 'Team agent harness and rules',
    price: '$8,500+',
    time: '3 weeks',
    body: 'Agent instructions, rules and checks set up around your repository and team.',
  },
] as const;
