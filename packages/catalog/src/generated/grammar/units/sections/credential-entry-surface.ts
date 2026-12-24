// Generated from @caustic-ui/ir — do not edit by hand.
import type { SectionArchetype } from '../types.ts';

export const archetype: SectionArchetype = {
  unit: 'section',
  id: 'credential-entry-surface',
  name: 'Credential Entry Surface',
  family: 'entry',
  secondaryFamilies: ['configuration'],
  places: ['page'],
  pageWidth: 'page-narrow',
  summary:
    'One narrow surface with who is asking, the fields that prove who you are and one action, other ways in below a hairline, and quiet links under the surface.',
  bestFor:
    'Sign-in, sign-up, access to a workspace, passkeys, single sign-on and account recovery.',
  avoid: [
    'Other providers in the same solid weight as the main action',
    'Fields wider than the narrow measure on a wide screen',
    'An error at the top of the page instead of at the field it is about',
  ],
  keywords: [
    'signin',
    'signup',
    'login',
    'password',
    'authentication',
    'credentials',
    'passkey',
    'sso',
    'federated',
    'access',
    'gate',
    'identity',
  ],
  sampleQueries: [
    'authentication sign in screen with credential inputs and federated sso providers',
    'login form with email, password and a link to reset it',
  ],
  density: 'default',
  surfaceMode: 'M2',
  typographyPairings: ['TL3-1', 'TL3-2'],
  mixes: [
    {
      with: 'centered-focus-stage',
      slot: 'focus-sheet',
      relation: 'nest-inside',
      boundary: 'space-only',
      note: 'The stage gives the empty window and the place in it; the surface belongs to this section.',
    },
  ],
  layout: {
    kind: 'stack',
    gap: 'sections',
    align: 'center',
    measure: 'measure-narrow',
    children: [
      {
        kind: 'stack',
        id: 'entry-sheet',
        gap: 'divider',
        align: 'stretch',
        surface: 'bg-surface',
        rung: 'soft',
        pad: 'card',
        radius: 'md',
        children: [
          {
            kind: 'stack',
            id: 'identity-brand-head',
            gap: 'title-desc',
            align: 'center',
            children: [
              {
                kind: 'slot',
                id: 'brand-mark',
                role: 'The mark of the product or the workspace that asks.',
                emphasis: 'supporting',
                takes: [
                  { take: 'component', job: 'show-picture' },
                  { take: 'component', job: 'show-person' },
                ],
                optional: true,
                whenEmpty: 'hide',
              },
              {
                kind: 'slot',
                id: 'entry-title',
                role: 'What the person is about to do.',
                emphasis: 'supporting',
                takes: [{ take: 'text', job: 'title' }],
              },
              {
                kind: 'slot',
                id: 'entry-destination',
                role: 'Which workspace or account they will land in.',
                emphasis: 'supporting',
                takes: [{ take: 'text', job: 'caption' }],
                optional: true,
                whenEmpty: 'hide',
              },
            ],
          },
          {
            kind: 'stack',
            id: 'credential-intake',
            gap: 'blocks',
            align: 'stretch',
            border: 'divider-bottom',
            children: [
              {
                kind: 'stack',
                gap: 'fields',
                align: 'stretch',
                children: [
                  {
                    kind: 'slot',
                    id: 'credentials',
                    role: 'What proves who the person is: an address, a password or a code.',
                    emphasis: 'focal',
                    takes: [
                      { take: 'component', job: 'enter-text' },
                      { take: 'component', job: 'enter-code' },
                    ],
                    count: { min: 1, typical: 2, max: 3 },
                  },
                ],
              },
              {
                kind: 'row',
                gap: 'footer-items',
                spread: 'between',
                align: 'center',
                wrap: true,
                children: [
                  {
                    kind: 'slot',
                    id: 'stay-signed-in',
                    role: 'Keeps the person signed in on this device.',
                    emphasis: 'supporting',
                    takes: [
                      { take: 'component', job: 'pick-many' },
                      { take: 'component', job: 'switch-on-off' },
                    ],
                    optional: true,
                  },
                  {
                    kind: 'slot',
                    id: 'recover-access',
                    role: 'The way back in for someone who lost a password or a device.',
                    emphasis: 'supporting',
                    takes: [{ take: 'component', job: 'quiet-action' }],
                    optional: true,
                  },
                ],
              },
              {
                kind: 'slot',
                id: 'enter',
                role: 'Signs in or creates the account, across the full width.',
                emphasis: 'primary',
                takes: [{ take: 'component', job: 'main-action' }],
              },
            ],
          },
          {
            kind: 'stack',
            id: 'federated-alternatives',
            gap: 'blocks',
            align: 'stretch',
            children: [
              {
                kind: 'slot',
                id: 'alternatives-caption',
                role: 'Says that these are other ways to the same place.',
                emphasis: 'supporting',
                takes: [{ take: 'text', job: 'caption' }],
                optional: true,
                whenEmpty: 'hide',
              },
              {
                kind: 'row',
                gap: 'buttons',
                align: 'stretch',
                wrap: true,
                children: [
                  {
                    kind: 'slot',
                    id: 'other-ways',
                    role: 'One action per identity provider, all equally wide.',
                    emphasis: 'primary',
                    takes: [{ take: 'component', job: 'quiet-action' }],
                    count: { min: 0, typical: 2, max: 4 },
                    optional: true,
                    whenEmpty: 'hide',
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        kind: 'stack',
        id: 'entry-colophon',
        gap: 'text-rows',
        align: 'center',
        surface: 'bg-bg',
        rung: 'ghost',
        pad: 'none',
        children: [
          {
            kind: 'slot',
            id: 'switch-account',
            role: 'Leads to sign-up from sign-in, and back.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'quiet-action' }],
            optional: true,
          },
          {
            kind: 'slot',
            id: 'policy-links',
            role: 'Terms and privacy, in the quietest ink.',
            emphasis: 'supporting',
            takes: [{ take: 'text', job: 'note' }],
            optional: true,
            whenEmpty: 'hide',
          },
        ],
      },
    ],
  },
  method: {
    why: 'Most people come back the same way each time, so that way is open first and every other way stays one glance below it.',
    keep: [
      'One solid action on the whole surface',
      'What is wrong is said at the field it is about, and what was typed stays',
      'The recovery link stands beside the fields, not under the page',
      'Policy links rest outside the surface',
      'The title pairs as TL3-1; fields, captions and links pair as TL3-2',
    ],
    vary: [
      {
        what: 'order',
        options: ['fields first', 'providers first'],
        when: 'Providers first when most people of this product use one',
      },
      {
        what: 'fields',
        options: ['address and password', 'address alone, then the next step', 'passkey alone'],
        when: 'The address alone when the company behind it decides how its people sign in',
      },
    ],
    cases: {
      few: 'One field and one action. The surface keeps its width and does not stretch to look full.',
      many: 'Past four providers, show the two most used and put the rest behind one action.',
      'long-text':
        'A long workspace name wraps under the title. An error wraps under its field and moves the rest down.',
      empty:
        'Without other providers the hairline and everything below it on the surface are gone.',
      narrow:
        'The surface fills the width inside the page inset, and providers stand one under the other.',
    },
  },
};
