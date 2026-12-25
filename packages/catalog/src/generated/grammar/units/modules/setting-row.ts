// Generated from @caustic-ui/ir — do not edit by hand.
import type { ModuleArchetype } from '../types.ts';

export const archetype: ModuleArchetype = {
  unit: 'module',
  id: 'setting-row',
  name: 'Setting Row',
  family: 'configuration',
  summary:
    'The name of a setting with what it does at the start, and its control at the end of the line.',
  bestFor: 'One preference, permission or limit in a group of settings.',
  avoid: [
    'A box around each setting',
    'A control wider than the text that explains it, on the same line',
  ],
  keywords: ['setting', 'preference', 'toggle', 'option', 'permission', 'limit', 'notification'],
  sampleQueries: [
    'toggle setting',
    'let people choose how many days we keep their files, with a line that says what happens after that',
    'a switch for the quiet hours of a thermostat',
  ],
  density: 'default',
  surfaceMode: 'M1',
  typographyPairings: ['TL3-2'],
  mixes: [],
  layout: {
    kind: 'row',
    id: 'inline-row',
    gap: 'label-field-side',
    spread: 'between',
    align: 'center',
    rung: 'ghost',
    pad: 'none',
    measure: 'measure-body',
    children: [
      {
        kind: 'stack',
        gap: 'title-desc',
        grow: true,
        children: [
          {
            kind: 'slot',
            id: 'setting-name',
            role: 'What the setting is called.',
            emphasis: 'supporting',
            takes: [{ take: 'text', job: 'label' }],
          },
          {
            kind: 'slot',
            id: 'setting-effect',
            role: 'What changes when it is on or has another value.',
            emphasis: 'supporting',
            takes: [{ take: 'text', job: 'description' }],
            optional: true,
            whenEmpty: 'hide',
          },
        ],
      },
      {
        kind: 'slot',
        id: 'setting-control',
        role: 'Shows the value and changes it in place.',
        emphasis: 'focal',
        takes: [
          { take: 'component', job: 'switch-on-off' },
          { take: 'component', job: 'pick-one' },
          { take: 'component', job: 'enter-number' },
          { take: 'component', job: 'enter-text' },
          { take: 'component', job: 'quiet-action' },
        ],
      },
    ],
  },
  method: {
    why: 'Names share the start edge and values the end edge, so people find a setting by reading down one side and check it by reading down the other.',
    keep: ['One control per setting', 'The control states the current value without being opened'],
    vary: [
      {
        what: 'place of the control',
        options: ['at the end of the line', 'under the text at full width'],
        when: 'Under the text for a path, a long value or anything the person types more than a few words into',
      },
      {
        what: 'control',
        options: ['on and off', 'one of a few', 'a number', 'a value', 'an action'],
        when: 'A number for a limit or an amount; an action when the change needs its own steps, such as a new password',
      },
    ],
    cases: {
      few: 'A name that says it all needs no effect line.',
      many: 'A setting with several values of its own becomes a group with a heading.',
      'long-text':
        'The effect wraps under the name, and the control stays centred on the name and its effect together.',
      empty: 'A setting without a value shows its default and says that it is the default.',
      narrow:
        'A switch stays on the line. Every wider control moves under the text and fills the width.',
    },
  },
};
