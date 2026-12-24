// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'detail-band',
  name: 'Detail Band',
  family: 'record-detail',
  secondaryFamilies: ['configuration'],
  summary:
    'One topic with a heading, a line of help and its content, without a surface, ready to stand between hairlines.',
  bestFor: 'A group of settings, a part of a form, the facts of a record, or a step of a checkout.',
  avoid: ['A surface or a border around the topic', 'Folding a topic that has five items or fewer'],
  keywords: [
    'group',
    'form section',
    'settings group',
    'fieldset',
    'facts',
    'details',
    'band',
    'topic',
  ],
  sampleQueries: [
    'form section',
    'the delivery address with its own heading, a line of help and an edit button',
    'allergies and medication of a patient under one heading',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-2'],
  mixes: [],
  layout: {
    kind: 'stack',
    gap: 'heading-content',
    align: 'stretch',
    rung: 'ghost',
    pad: 'none',
    measure: 'measure-body',
    children: [
      {
        kind: 'row',
        gap: 'header-items',
        spread: 'between',
        align: 'start',
        children: [
          {
            kind: 'stack',
            gap: 'title-desc',
            grow: true,
            children: [
              {
                kind: 'slot',
                id: 'band-title',
                role: 'Names the topic.',
                emphasis: 'primary',
                takes: [{ take: 'text', job: 'title' }],
              },
              {
                kind: 'slot',
                id: 'band-help',
                role: 'Says what the topic is for, when the heading does not.',
                emphasis: 'supporting',
                takes: [{ take: 'text', job: 'description' }],
                optional: true,
                whenEmpty: 'hide',
              },
            ],
          },
          {
            kind: 'slot',
            id: 'band-action',
            role: 'One quiet action on the whole topic, such as edit or add.',
            emphasis: 'supporting',
            takes: [{ take: 'component', job: 'quiet-action' }],
            optional: true,
          },
        ],
      },
      {
        kind: 'slot',
        id: 'band-content',
        role: 'The settings, fields or facts of the topic, all of one kind.',
        emphasis: 'focal',
        takes: [
          { take: 'module', id: 'setting-row' },
          { take: 'component', job: 'list-facts' },
          { take: 'component', job: 'enter-text' },
          { take: 'component', job: 'enter-number' },
          { take: 'component', job: 'pick-one' },
          { take: 'component', job: 'pick-date' },
          { take: 'component', job: 'enter-long-text' },
          { take: 'component', job: 'compare-records' },
          { take: 'text', job: 'body' },
        ],
        count: { min: 1, typical: 3, max: 8, gap: 'blocks' },
        whenEmpty: 'message',
      },
    ],
  },
  method: {
    why: 'A heading and space hold a topic together, so many topics can follow each other down a page without a stack of boxes.',
    keep: [
      'No surface and no border of its own; the place it stands in draws the hairline',
      'One kind of content per topic',
      'Every item spans the measure, one under the other',
    ],
    vary: [
      {
        what: 'place of the heading',
        options: ['above the content', 'beside it in a narrow column'],
        when: 'Beside it on a wide page with many short topics that people jump between',
      },
      {
        what: 'content',
        options: ['settings', 'fields', 'facts', 'records'],
        when: 'Facts while the record is read, fields while the person edits it',
      },
    ],
    cases: {
      few: 'One item keeps the heading. When the heading only repeats the item, leave the heading out.',
      many: 'Past eight items, split the topic in two. Only a topic with more than five items may fold.',
      'long-text': 'The help line wraps at the body measure; the action stays on the first line.',
      empty: 'The heading stays and one line says what will be here, with the action that adds it.',
      narrow: 'The heading stands above the content, and the action stays beside the heading.',
    },
  },
};
