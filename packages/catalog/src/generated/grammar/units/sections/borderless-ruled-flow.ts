// Generated from @caustic-ui/ir — do not edit by hand.
import type { SectionArchetype } from '../types.ts';

export const archetype: SectionArchetype = {
  unit: 'section',
  id: 'borderless-ruled-flow',
  name: 'Borderless Ruled Flow',
  family: 'configuration',
  secondaryFamilies: ['reading-viewer'],
  places: ['page', 'pane', 'overlay'],
  pageWidth: 'page-narrow',
  summary:
    'Topics down one column, open on the page, with one hairline between them and the same space on both sides of it.',
  bestFor:
    'Settings, account preferences, long forms, billing rules and the properties of an object.',
  avoid: [
    'A surface around every group, when hairlines are enough',
    'A hairline with more space on one side than on the other',
  ],
  keywords: [
    'settings',
    'preferences',
    'profile',
    'account',
    'billing',
    'form',
    'config',
    'configuration',
    'rules',
    'properties',
    'permissions',
    'privacy',
    'workflow',
  ],
  sampleQueries: [
    'settings page',
    'let people change their name, language and notifications, and close their account, in one calm column',
    'intake form of a dental practice with history, allergies and insurance',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-2'],
  mixes: [
    {
      with: 'asymmetric-narrative-chapter',
      relation: 'stack-band',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'Details or settings follow an editorial opening.',
    },
    {
      with: 'centered-focus-stage',
      slot: 'focus-sheet',
      relation: 'nest-inside',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'A short setup form stands on the stage as a few ruled groups.',
    },
    {
      with: 'recessed-metric-well',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'Usage against the quota stands above the rules that set the quota.',
    },
    {
      with: 'sticky-rail-workspace',
      slot: 'primary-flow',
      relation: 'nest-inside',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'The form fills the main column while a summary stays in view beside it.',
    },
    {
      with: 'stacked-section-page',
      slot: 'body-sections',
      relation: 'nest-inside',
      boundary: 'space-only',
      note: 'On a public page the topics answer what people still ask after the plans.',
    },
  ],
  layout: {
    kind: 'stack',
    gap: 'divider',
    align: 'stretch',
    surface: 'bg-bg',
    rung: 'ghost',
    pad: 'none',
    measure: 'measure-body',
    children: [
      {
        kind: 'slot',
        id: 'section-band',
        role: 'One topic with its heading and its settings or fields.',
        emphasis: 'focal',
        takes: [{ take: 'module', id: 'detail-band' }],
        count: { min: 1, typical: 4, max: 8 },
        border: 'divider-top',
      },
      {
        kind: 'slot',
        id: 'save',
        role: 'Saves what changed in all topics at once, at its own width on the start edge of the column.',
        emphasis: 'primary',
        takes: [{ take: 'component', job: 'main-action' }],
        optional: true,
        whenEmpty: 'hide',
      },
    ],
  },
  method: {
    why: 'Settings are read by skimming headings. A hairline and equal space mark where a topic ends and add nothing else to look at.',
    keep: [
      'No surface around a topic',
      'The divider space above a hairline and below it is the same',
      'Every topic starts on the same edge',
    ],
    vary: [
      {
        what: 'saving',
        options: ['at once for each change', 'one action at the end'],
        when: 'One action when the values depend on each other or a mistake is costly',
      },
      {
        what: 'jumping between topics',
        options: ['scrolling', 'links to the topics beside the column'],
        when: 'Links when there are more than five topics',
      },
    ],
    cases: {
      few: 'One topic needs no hairline and stands under the title of the page.',
      many: 'Past eight topics, split them over several pages with a name for each.',
      'long-text': 'Help lines wrap at the body measure and never push a control off the line.',
      empty:
        'A topic without anything to set yet says what will be here; a topic the person may not see is left out.',
      narrow: 'The column fills the width, and wide controls move under their text.',
    },
  },
};
