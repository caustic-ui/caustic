import type { Scenario } from '../scenario-types.ts';

export const scenarios = [
  {
    name: 'dropzone is focusable',
    steps: [
      {
        do: 'focus',
        slot: 'dropzone',
      },
    ],
    expect: [
      {
        focused: 'dropzone',
      },
    ],
  },
  {
    name: 'removing a finished file',
    props: {
      files: [
        {
          id: 'f1',
          name: 'brand-guidelines.pdf',
          status: 'done',
          description: '1.2 MB, Uploaded',
        },
      ],
    },
    steps: [
      {
        do: 'click',
        slot: 'item-action',
      },
    ],
    expect: [
      {
        event: 'onRemove',
        args: ['f1'],
      },
    ],
  },
  {
    name: 'removing a failed file',
    props: {
      files: [
        {
          id: 'f2',
          name: 'export-final-final.fig',
          status: 'error',
          description: '72 MB is over the 50 MB limit.',
        },
      ],
    },
    steps: [
      {
        do: 'click',
        slot: 'item-action',
      },
    ],
    expect: [
      {
        event: 'onRemove',
        args: ['f2'],
      },
    ],
  },
  {
    name: 'uploading rows show progress',
    props: {
      files: [
        {
          id: 'f3',
          name: 'hero-photo.avif',
          status: 'uploading',
          progress: 64,
        },
      ],
    },
    steps: [],
    expect: [
      {
        visible: 'item-progress',
      },
      { slot: 'item-progress', attr: { 'aria-label': 'Uploading hero-photo.avif' } },
      { slot: 'item-action', attr: { 'aria-label': 'Cancel upload' } },
    ],
  },
  {
    name: 'an uploading row takes its names from the props',
    props: {
      status: 'uploading',
      uploadingLabel: '{value} wird hochgeladen',
      cancelLabel: 'Abbrechen',
    },
    steps: [],
    expect: [
      { slot: 'item-progress', attr: { 'aria-label': 'hero-photo.avif wird hochgeladen' } },
      { slot: 'item-action', attr: { 'aria-label': 'Abbrechen' } },
    ],
  },
  {
    name: 'a failed row has a Remove button by default',
    props: { status: 'error' },
    steps: [],
    expect: [{ slot: 'item-action', text: 'Remove' }],
  },
  {
    name: 'removeLabel is the text of the button on a failed row',
    props: { status: 'error', removeLabel: 'Entfernen' },
    steps: [],
    expect: [{ slot: 'item-action', text: 'Entfernen' }],
  },
  {
    name: 'removeLabel names the icon button of a finished row',
    props: { status: 'done', removeLabel: 'Entfernen' },
    steps: [],
    expect: [{ slot: 'item-action', attr: { 'aria-label': 'Entfernen' } }],
  },
  {
    name: 'without a label the zone says only where to press, and keeps its name',
    steps: [],
    expect: [
      { slot: 'dropzone-label', text: 'browse' },
      { slot: 'dropzone', attr: { 'aria-label': 'Upload files' } },
    ],
  },
  {
    name: 'a label is written before the browse word',
    props: { label: 'Dateien ablegen oder', browseLabel: 'auswählen' },
    steps: [],
    expect: [{ slot: 'dropzone-label', text: 'Dateien ablegen oder auswählen' }],
  },
] satisfies Scenario[];
