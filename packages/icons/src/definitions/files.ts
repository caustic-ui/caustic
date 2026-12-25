import { sqBox } from '../geometry.ts';
import type { IconDef, SvgPrimitive } from '../types.ts';

const FILE_BODY =
  'M5.2 6.8C5.2 4.6 6.1 3.7 8.3 3.7h5.1c.7 0 1.3.3 1.8.8l2.8 2.8c.5.5.8 1.1.8 1.8v8.1c0 2.2-.9 3.1-3.1 3.1H8.3c-2.2 0-3.1-.9-3.1-3.1Z';
const FILE_FOLD = 'M13.8 3.9v3.4c0 .8.5 1.3 1.3 1.3h3.4';
const FILE_FOLD_CUT = 'M13.8 3.2v4.3c0 .7.5 1.2 1.2 1.2h4.2';

const FOLDER_BODY =
  'M3.2 8.2c0-2.1.9-3 3-3h2.6c.9 0 1.5.3 2.1 1l1 1.1c.5.5 1 .7 1.8.7h4.1c2.1 0 3 .9 3 3v4.8c0 2.1-.9 3-3 3H6.2c-2.1 0-3-.9-3-3Z';

/** The fork of FolderGit: GitBranch at the size of the folder body, with dots, because rings of that size close at 16px. */
const FOLDER_FORK = 'M9.8 11.4v4.6M14.4 12c0 1.7-1.4 2.4-4.6 2.4';
const forkDots = (r: number): readonly SvgPrimitive[] => [
  ['circle', { cx: 9.8, cy: 11.2, r, fill: 'currentColor', stroke: 'none' }],
  ['circle', { cx: 14.4, cy: 11.8, r, fill: 'currentColor', stroke: 'none' }],
  ['circle', { cx: 9.8, cy: 16.2, r, fill: 'currentColor', stroke: 'none' }],
];

export const fileIcons: readonly IconDef[] = [
  {
    name: 'Archive',
    category: 'files',
    domain: 'core',
    tags: ['archive', 'box', 'storage', 'shelf'],
    outline: [
      sqBox(3.2, 4.2, 17.6, 4.4, 1.8),
      ['path', { d: 'M4.8 8.6v8c0 2 .9 2.9 2.9 2.9h8.6c2 0 2.9-.9 2.9-2.9v-8M9.8 12.8h4.4' }],
    ],
    solid: {
      fill: [
        sqBox(3.2, 4.2, 17.6, 4.4, 1.8),
        ['path', { d: 'M4.8 9.8h14.4v6.8c0 2-.9 2.9-2.9 2.9H7.7c-2 0-2.9-.9-2.9-2.9Z' }],
      ],
      cut: [['path', { d: 'M9.8 13.5h4.4', stroke: 'currentColor', strokeWidth: 2 }]],
    },
  },
  {
    name: 'File',
    category: 'files',
    domain: 'core',
    tags: ['file', 'document', 'page', 'sheet'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }]],
    },
  },
  {
    name: 'FileCheck',
    category: 'files',
    domain: 'core',
    tags: ['file', 'verified', 'approved', 'check'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      ['path', { d: 'M9.3 14.3 11.2 16.2 15 12.2' }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        ['path', { d: 'M9.3 14.3 11.2 16.2 15 12.2', stroke: 'currentColor', strokeWidth: 2 }],
      ],
    },
  },
  {
    name: 'FileCode',
    category: 'files',
    domain: 'dev-ops',
    tags: ['file', 'code', 'source', 'script'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      ['path', { d: 'M10.2 12.7 8.4 14.5l1.8 1.8M13.8 12.7l1.8 1.8-1.8 1.8' }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        [
          'path',
          {
            d: 'M10.2 12.7 8.4 14.5l1.8 1.8M13.8 12.7l1.8 1.8-1.8 1.8',
            stroke: 'currentColor',
            strokeWidth: 1.9,
          },
        ],
      ],
    },
  },
  {
    name: 'FileDiff',
    category: 'files',
    domain: 'dev-ops',
    tags: ['file', 'diff', 'patch', 'changes', 'git'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      ['path', { d: 'M12 11.2v3.6M10.2 13h3.6M10.2 17h3.6' }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        [
          'path',
          { d: 'M12 11.2v3.6M10.2 13h3.6M10.2 17h3.6', stroke: 'currentColor', strokeWidth: 1.9 },
        ],
      ],
    },
  },
  {
    name: 'FileImage',
    category: 'files',
    domain: 'core',
    tags: ['file', 'image', 'photo', 'media'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      ['circle', { cx: 9.5, cy: 12.2, r: 1 }],
      ['path', { d: 'M5.6 18.2 9.8 14.5l2.6 2.3 2.1-1.8 3.9 3.2' }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        ['circle', { cx: 9.5, cy: 12.2, r: 1.2, fill: 'currentColor', stroke: 'none' }],
        [
          'path',
          { d: 'M6 18l3.8-3.4 2.6 2.2 2.1-1.8 3.5 3', stroke: 'currentColor', strokeWidth: 1.8 },
        ],
      ],
    },
  },
  {
    name: 'FileJson',
    category: 'files',
    domain: 'dev-ops',
    tags: ['file', 'json', 'schema', 'config', 'data'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      [
        'path',
        {
          d: 'M10 11.8c-.8 0-1 .4-1 1v.8c0 .5-.3.9-.8.9.5 0 .8.4.8.9v.8c0 .6.2 1 1 1M14 11.8c.8 0 1 .4 1 1v.8c0 .5.3.9.8.9-.5 0-.8.4-.8.9v.8c0 .6-.2 1-1 1',
        },
      ],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        [
          'path',
          {
            d: 'M10 11.8c-.8 0-1 .4-1 1v.8c0 .5-.3.9-.8.9.5 0 .8.4.8.9v.8c0 .6.2 1 1 1M14 11.8c.8 0 1 .4 1 1v.8c0 .5.3.9.8.9-.5 0-.8.4-.8.9v.8c0 .6-.2 1-1 1',
            stroke: 'currentColor',
            strokeWidth: 1.8,
          },
        ],
      ],
    },
  },
  {
    name: 'FilePlus',
    category: 'files',
    domain: 'core',
    tags: ['file', 'new', 'create', 'add'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      ['path', { d: 'M12 12v4.6M9.7 14.3h4.6' }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        ['path', { d: 'M12 12v4.6M9.7 14.3h4.6', stroke: 'currentColor', strokeWidth: 1.9 }],
      ],
    },
  },
  {
    name: 'FileSearch',
    category: 'files',
    domain: 'data-ops',
    tags: ['file', 'search', 'inspect', 'audit'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      ['circle', { cx: 11.4, cy: 14, r: 2.3 }],
      ['path', { d: 'M13.2 15.8 15 17.6' }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        [
          'circle',
          { cx: 11.4, cy: 14, r: 2.3, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8 },
        ],
        ['path', { d: 'M13.2 15.8 15 17.6', stroke: 'currentColor', strokeWidth: 1.8 }],
      ],
    },
  },
  {
    name: 'FileSpreadsheet',
    category: 'files',
    domain: 'data-ops',
    tags: ['file', 'csv', 'excel', 'spreadsheet', 'table'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      ['path', { d: 'M8.5 12h7M8.5 15h7M11.5 12v5.5' }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        ['path', { d: 'M8.5 12h7M8.5 15h7M11.5 12v5.5', stroke: 'currentColor', strokeWidth: 1.8 }],
      ],
    },
  },
  {
    name: 'FileText',
    category: 'files',
    domain: 'core',
    tags: ['file', 'text', 'document', 'markdown', 'notes'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      ['path', { d: 'M8.8 12.6h6.4M8.8 16h4.4' }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        ['path', { d: 'M8.8 12.6h6.4M8.8 16h4.4', stroke: 'currentColor', strokeWidth: 1.9 }],
      ],
    },
  },
  {
    name: 'FileUp',
    category: 'files',
    domain: 'core',
    tags: ['file', 'upload', 'import', 'attach'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      ['path', { d: 'M12 17v-5M9.8 14.2 12 12l2.2 2.2' }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        [
          'path',
          { d: 'M12 17v-5M9.8 14.2 12 12l2.2 2.2', stroke: 'currentColor', strokeWidth: 1.9 },
        ],
      ],
    },
  },
  {
    name: 'FileWarning',
    category: 'files',
    domain: 'core',
    tags: ['file', 'warning', 'error', 'alert'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      ['path', { d: 'M12 11.4v3' }],
      ['circle', { cx: 12, cy: 17, r: 0.9, fill: 'currentColor', stroke: 'none' }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        ['path', { d: 'M12 11.4v3', stroke: 'currentColor', strokeWidth: 1.9 }],
        ['circle', { cx: 12, cy: 17, r: 1.1, fill: 'currentColor', stroke: 'none' }],
      ],
    },
  },
  {
    name: 'FileX',
    category: 'files',
    domain: 'core',
    tags: ['file', 'remove', 'delete', 'error', 'missing'],
    outline: [
      ['path', { d: FILE_BODY }],
      ['path', { d: FILE_FOLD }],
      ['path', { d: 'M10 12.6l4 4M14 12.6l-4 4' }],
    ],
    solid: {
      fill: [['path', { d: FILE_BODY }]],
      cut: [
        ['path', { d: FILE_FOLD_CUT, stroke: 'currentColor', strokeWidth: 1.9 }],
        ['path', { d: 'M10 12.6l4 4M14 12.6l-4 4', stroke: 'currentColor', strokeWidth: 1.9 }],
      ],
    },
  },
  {
    name: 'Folder',
    category: 'files',
    domain: 'core',
    tags: ['folder', 'directory', 'workspace', 'files'],
    outline: [['path', { d: FOLDER_BODY }]],
    solid: {
      fill: [['path', { d: FOLDER_BODY }]],
      cut: [['path', { d: 'M3.2 10.6h17.6', stroke: 'currentColor', strokeWidth: 1.7 }]],
    },
  },
  {
    name: 'FolderGit',
    category: 'files',
    domain: 'dev-ops',
    tags: ['folder', 'git', 'worktree', 'repository', 'branch', 'checkout'],
    outline: [['path', { d: FOLDER_BODY }], ['path', { d: FOLDER_FORK }], ...forkDots(1.3)],
    solid: {
      fill: [['path', { d: FOLDER_BODY }]],
      cut: [
        ['path', { d: FOLDER_FORK, stroke: 'currentColor', strokeWidth: 1.7 }],
        ...forkDots(1.5),
      ],
    },
  },
  {
    name: 'FolderOpen',
    category: 'files',
    domain: 'core',
    tags: ['folder', 'open', 'directory', 'expanded'],
    outline: [
      [
        'path',
        {
          d: 'M3.4 17.2V8c0-2 .9-2.8 2.8-2.8h2.6c.8 0 1.4.3 2 .9l1 1.1c.4.5 1 .7 1.7.7h3.8c1.5 0 2.3.7 2.4 2.1M3.6 17.5l1.9-5.8c.3-1 1.1-1.5 2.2-1.5h11.1c1.3 0 2 .9 1.6 2.1l-1.5 4.7c-.4 1.2-1.2 1.8-2.6 1.8H5.4c-1.4 0-2.1-.6-1.8-1.3Z',
        },
      ],
    ],
    solid: {
      fill: [
        [
          'path',
          {
            d: 'M5.5 10.2h13.3c1.3 0 2 .9 1.6 2.1l-1.5 4.7c-.4 1.2-1.2 1.8-2.6 1.8H5.4c-1.4 0-2.1-.6-1.8-1.3l1.9-5.8c.3-1 1.1-1.5 2.2-1.5Z',
          },
        ],
      ],
      stroke: [
        [
          'path',
          {
            d: 'M3.4 16.5V8c0-2 .9-2.8 2.8-2.8h2.6c.8 0 1.4.3 2 .9l1 1.1c.4.5 1 .7 1.7.7h3.8c1.3 0 2 .6 2.2 1.6',
            strokeWidth: 1.75,
          },
        ],
      ],
    },
  },
  {
    name: 'FolderPlus',
    category: 'files',
    domain: 'core',
    tags: ['folder', 'new', 'create', 'add'],
    outline: [
      ['path', { d: FOLDER_BODY }],
      ['path', { d: 'M12 11.4v4.4M9.8 13.6h4.4' }],
    ],
    solid: {
      fill: [['path', { d: FOLDER_BODY }]],
      cut: [['path', { d: 'M12 11.4v4.4M9.8 13.6h4.4', stroke: 'currentColor', strokeWidth: 1.9 }]],
    },
  },
  {
    name: 'FolderTree',
    category: 'files',
    domain: 'core',
    tags: ['folder', 'tree', 'hierarchy', 'explorer'],
    outline: [
      ['path', { d: 'M5 4.5v12.5c0 1.1.9 2 2 2h3M5 9.5h5' }],
      sqBox(10.5, 6.2, 8.8, 6.4, 2),
      sqBox(10.5, 15.2, 8.8, 4.8, 1.8),
    ],
    solid: {
      fill: [sqBox(10.5, 6.2, 8.8, 6.4, 2), sqBox(10.5, 15.2, 8.8, 4.8, 1.8)],
      stroke: [['path', { d: 'M5 4.5v12.5c0 1.1.9 2 2 2h3.5M5 9.5h5.5', strokeWidth: 1.85 }]],
    },
  },
  {
    name: 'HardDrive',
    category: 'files',
    domain: 'dev-ops',
    tags: ['storage', 'disk', 'drive', 'volume'],
    outline: [
      sqBox(3.5, 5, 17, 14, 3.8),
      ['path', { d: 'M3.8 13.8h16.4' }],
      ['circle', { cx: 16.5, cy: 16.4, r: 0.9, fill: 'currentColor', stroke: 'none' }],
      ['path', { d: 'M7 16.4h3.2' }],
    ],
    solid: {
      fill: [sqBox(3.5, 5, 17, 14, 3.8)],
      cut: [
        ['path', { d: 'M3.2 13.8h17.6', stroke: 'currentColor', strokeWidth: 1.8 }],
        ['path', { d: 'M7 16.4h3.5', stroke: 'currentColor', strokeWidth: 1.8 }],
        ['circle', { cx: 16.5, cy: 16.4, r: 1.1, fill: 'currentColor', stroke: 'none' }],
      ],
    },
  },
  {
    name: 'Inbox',
    category: 'files',
    domain: 'core',
    tags: ['inbox', 'tray', 'messages', 'queue'],
    outline: [
      sqBox(3.5, 4.5, 17, 15, 3.8),
      [
        'path',
        {
          d: 'M3.8 13h4.4c.5 0 .9.3 1.1.8.4 1 1.4 1.7 2.7 1.7s2.3-.7 2.7-1.7c.2-.5.6-.8 1.1-.8h4.4',
        },
      ],
    ],
    solid: {
      fill: [sqBox(3.5, 4.5, 17, 15, 3.8)],
      cut: [
        [
          'path',
          {
            d: 'M5.2 6.2h13.6v6.5h-3c-.6 0-1.1.3-1.3.9-.4.9-1.3 1.6-2.5 1.6s-2.1-.7-2.5-1.6c-.2-.6-.7-.9-1.3-.9h-3Z',
            fill: 'currentColor',
            stroke: 'none',
          },
        ],
      ],
    },
  },
  {
    name: 'Package',
    category: 'files',
    domain: 'dev-ops',
    tags: ['package', 'module', 'npm', 'box', 'bundle'],
    outline: [
      [
        'path',
        {
          d: 'M10.7 3.9c.8-.4 1.8-.4 2.6 0l5.4 3c.8.5 1.3 1.3 1.3 2.3v5.6c0 1-.5 1.8-1.3 2.3l-5.4 3c-.8.4-1.8.4-2.6 0l-5.4-3C4.5 16.6 4 15.8 4 14.8V9.2c0-1 .5-1.8 1.3-2.3Z',
        },
      ],
      ['path', { d: 'M4.4 7.7 12 12l7.6-4.3M12 12v8.2M8.2 5.7l7.6 4.2' }],
    ],
    solid: {
      fill: [
        [
          'path',
          {
            d: 'M10.7 3.9c.8-.4 1.8-.4 2.6 0l5.4 3c.8.5 1.3 1.3 1.3 2.3v5.6c0 1-.5 1.8-1.3 2.3l-5.4 3c-.8.4-1.8.4-2.6 0l-5.4-3C4.5 16.6 4 15.8 4 14.8V9.2c0-1 .5-1.8 1.3-2.3Z',
          },
        ],
      ],
      cut: [
        [
          'path',
          { d: 'M4.2 7.7 12 12l7.8-4.3M12 12v8.4', stroke: 'currentColor', strokeWidth: 1.9 },
        ],
      ],
    },
  },
  {
    name: 'Paperclip',
    category: 'files',
    domain: 'core',
    tags: ['attach', 'paperclip', 'file', 'composer'],
    outline: [
      [
        'path',
        {
          d: 'M17.5 10.8 10.6 17.7a4.1 4.1 0 0 1-5.8-5.8l7.9-7.9a2.7 2.7 0 0 1 3.8 3.8l-7.6 7.6a1.3 1.3 0 0 1-1.9-1.9l6.7-6.7',
        },
      ],
    ],
  },
];
