import { SITE_META } from '../../site-meta.ts';

/*
 * The four editions and the two one-page documents behind them. The landing
 * page shows the prices; the pricing page shows everything.
 */
export interface Edition {
  readonly name: string;
  readonly price: string;
  readonly summary: string;
  readonly lines: readonly string[];
}

export const WAITLIST_EMAIL = 'hello@causticui.com';
export const BESPOKE_EMAIL = 'bespoke@causticui.com';

export function buildWaitlistMailto(wants: readonly string[]): string {
  const subject = 'Caustic Pro Founding Waitlist';
  const bodyLines = [
    'Hi Caustic team,',
    '',
    'Please notify me when the v1.0 Founding Edition opens.',
    ...(wants.length > 0 ? ['', `Screens I want first: ${wants.join(', ')}`] : []),
  ];
  return `mailto:${WAITLIST_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

export function buildBespokeMailto(packName?: string): string {
  const subject = packName ? `Caustic Bespoke Inquiry — ${packName}` : 'Caustic Bespoke Inquiry';
  const body = 'Hi Caustic team,\n\nWe would like to discuss a Bespoke engagement for our product.';
  return `mailto:${BESPOKE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const EDITIONS: readonly Edition[] = [
  {
    name: 'Core',
    price: '$0',
    summary: 'Verify the code, the accessibility and the agent fit before paying anything.',
    lines: [
      `${SITE_META.publicComponentCount} components`,
      'Semantic design tokens & live customizer',
      'Agent skill, CLI, MCP & llms.txt',
      `${SITE_META.checkRuleCount}-rule caustic check CLI`,
    ],
  },
  {
    name: 'Individual',
    price: '$149',
    summary: 'One seat, yours for good. For founders and independent engineers.',
    lines: [
      'Unlimited commercial and client projects',
      'Full verified Composition Archetypes',
      'Archetype-driven design templates',
      'Private registry & lifetime updates',
    ],
  },
  {
    name: 'Studio & Team',
    price: '$399',
    summary: 'Up to ten seats for product teams and client studios.',
    lines: [
      'Shared private registry & all templates',
      'caustic check in CI with a GitHub Action',
      'Unlimited internal and client delivery',
      'Lifetime updates',
    ],
  },
  {
    name: 'Bespoke',
    price: '$2,400+',
    summary: 'For teams that have outgrown off-the-shelf defaults.',
    lines: [
      'Brand foundation adaptation · $2,400+',
      'Custom archetypes and design templates · $4,800+',
      'Team agent harness and rules · $8,500+',
    ],
  },
] as const;

export type TrustDoc = 'expense' | 'license';

export const TRUST: Readonly<
  Record<
    TrustDoc,
    { readonly title: string; readonly rows: readonly (readonly [string, string])[] }
  >
> = {
  expense: {
    title: '1-Page Expense Brief',
    rows: [
      ['Item', 'Caustic Studio & Team commercial license, up to 10 seats.'],
      ['Cost', '$399. One payment, no recurring subscription.'],
      [
        'Scope',
        'Unlimited internal products, dashboards and client projects. Lifetime updates included.',
      ],
      [
        'Why it pays',
        'Verified composition archetypes and archetype-driven design templates inherit your brand tokens directly, cutting weeks of screen scaffolding.',
      ],
      [
        'Governance',
        'Design principles, structured guides and a static design check in CI keep interfaces written by coding agents on spec before merge.',
      ],
      [
        'Billing',
        'Processed by a merchant of record. Company invoice, VAT handling and itemized receipt issued at purchase.',
      ],
    ],
  },
  license: {
    title: '1-Page Commercial License',
    rows: [
      ['You can', 'Ship unlimited production SaaS, internal tools and agent products.'],
      ['You can', 'Deliver unlimited client work. Your client needs no license of their own.'],
      ['You can', 'Modify everything. Installed components are your project code.'],
      [
        'You cannot',
        'Redistribute Caustic as a UI kit, component library, template, Figma kit or marketplace theme.',
      ],
      [
        'You cannot',
        'Share keys beyond the seats: one person on Individual, ten on Studio & Team.',
      ],
      ['Upgrades', 'Moving from Individual to Studio & Team credits the full amount already paid.'],
      [
        'Refunds',
        'License keys are not refundable after issue. Verify with MIT Core, the live docs and caustic check first. Billing errors are refunded in full.',
      ],
    ],
  },
};

export interface BespokePackage {
  readonly name: string;
  readonly price: string;
  readonly time: string;
  readonly body: string;
}

export const BESPOKE: readonly BespokePackage[] = [
  {
    name: 'Brand foundation adaptation',
    price: '$2,400+',
    time: '1 week',
    body: 'Your surface tone, type pairing and corners applied across the whole system.',
  },
  {
    name: 'Custom archetypes and design templates',
    price: '$4,800+',
    time: '2 weeks',
    body: 'Verified composition archetypes and full design templates built for your product.',
  },
  {
    name: 'Team agent harness and rules',
    price: '$8,500+',
    time: '3 weeks',
    body: 'Agent instructions, rules and checks set up around your repository and team.',
  },
] as const;
