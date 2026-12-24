import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'terminal',
  intent:
    'Frame an embedded live terminal renderer (such as xterm.js) with session header, release key, lifecycle status bar, and theme-synced ANSI tokens.',
  keywords: ['terminal', 'console', 'shell', 'pty', 'xterm', 'ansi', 'live shell', 'command line'],
  pairs: ['tabs', 'icon-button', 'button', 'empty-state', 'alert'],
  consider: [
    {
      id: 'tool-call',
      when: 'showing finished command output rather than an interactive live shell',
    },
    {
      id: 'code-diff',
      when: 'reviewing file diffs and patch hunks rather than an interactive shell',
    },
  ],
  guidance: [
    'Caustic does not bundle a terminal renderer: mount xterm.js (or another renderer) into TerminalViewport via ref and pass the palette from useTerminalTheme().',
    'Keep session tabs in TerminalHeader with Tabs variant="soft" size="sm" and put Reconnect or grid size in TerminalStatus end (outside the live region).',
    'Use variant="bare" when the surrounding panel already draws its own surface and edge.',
  ],
  category: 'agent',
  jobs: ['show-code-output'],
  labelRequired: true,
  props: {
    'aria-label': 'Accessible name of the terminal region. Required.',
    size: 'Frame density: md (default, header 36 / pad 12 / status 28) or sm (header 32 / pad 8 / status 24). Viewport text stays 12/18 in both.',
    state:
      'Connection lifecycle: connecting, live (default), disconnected, or exited. Drives the status dot, viewport dimming, and connecting skeleton.',
    readOnly: 'Output-only mode (default false). Exposed as data-readonly.',
    variant: 'Frame emphasis: framed (surface + radius, default) or bare (viewport only).',
    radius: 'Frame corner radius (BlockRadius, default md). Ignored when variant is bare.',
    actions: 'TerminalHeader prop. Trailing controls in the header row.',
    releaseKey:
      'TerminalViewport prop. Key that moves focus out of the viewport to prevent a keyboard trap (default "F6"; Shift moves backward; null disables).',
    fill: 'TerminalViewport prop. Fill remaining height in the frame (default true); when false, uses rows × 18px.',
    rows: 'TerminalViewport prop. Visible row count when fill is false (default 10).',
    end: 'TerminalStatus prop. Trailing content outside the polite live region (grid dimensions, Reconnect button).',
    dot: 'TerminalStatus prop. Show lifecycle status dot or connecting spinner (default true).',
  },
  variants: {
    variant:
      'framed draws bg-surface with shadow-edge and radius; bare drops surface, edge and radius.',
    size: 'md: header 36px, viewport padding 12px, status bar 28px. sm: header 32px, viewport padding 8px, status bar 24px.',
    state:
      'connecting shows a spinner and skeleton; live shows success dot; disconnected dims viewport and shows danger status; exited dims viewport with tertiary status.',
  },
  docs: {
    keyboard: {
      F6: 'moves focus out of TerminalViewport to the next focusable control (Shift+F6 moves backward; configurable via releaseKey)',
    },
    a11yNotes: [
      'Root uses role="group" with a required aria-label. TerminalStatus wraps its text in role="status" aria-live="polite" while keeping end outside the live region.',
      'Disconnected and exited viewports dim visually without setting inert so terminal output remains selectable and copyable.',
      'All 13 ANSI chromatic/bright-black colors pass 4.5:1 on surface and text on terminal-selection passes 7:1 in both themes at build time.',
    ],
  },
});
