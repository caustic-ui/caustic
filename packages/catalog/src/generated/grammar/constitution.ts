// Generated from @caustic-ui/ir — do not edit by hand.
// Single source of truth for the Caustic Design Constitution.
// Injected into CLAUDE.md / AGENTS.md / MCP instructions / AGENT_HEADER / component prompts.

export const CORE_DESIGN_CONSTITUTION: readonly string[] = [
  'Surface discipline (M1/M2/M3): Escalate Space -> Surface -> 1px Hairline. Use M1 Unframed (`bg-bg` + `SectionHeader` + `gap-24`/`gap-48`) by default; use M2 (`Card` `bg-surface` `p-card`) or M3 (`BentoGrid` / `bg-bg-sunken` `p-4 gap-4`) only when grouping items. Never nest `<Card>` inside `<Card>` and avoid wrapping every section in cards (Card Soup).',
  'Ink-first hierarchy: Primary actions use neutral solid `<Button>` (at most one per band); secondary actions use `variant="soft"` or `variant="outline"`, quiet actions use `variant="ghost"`. Never use `tone="info|success|warning"` on general CTA buttons; reserve `tone="danger"` for destructive actions.',
  '1px Polar spacing scale: `p-12` = `12px`. Stay on the 10-step canonical ladder (`0, 4, 8, 12, 16, 24, 32, 48, 64, 96`). Space siblings with parent flex/grid `gap-*`, never `mt-*`/`mb-*`/`space-y-*`.',
  'Typography & single depth cue: Use `font-normal` (400) and `font-medium` (500) only — never `font-semibold`/`font-bold`/`font-extrabold`/`font-black`. Interactive controls default to `radius="md"`; resting surfaces carry no drop shadow (`shadow-edge` or borderless), and default `shadow >= sm` is reserved for overlay/floating layers — never combine resting edge and floating shadow.',
  'Layout primitives (never hand-write `.grid-cols-*` CSS or `md:` viewport breakpoints): `AppShell`, `PageContainer`, `SplitLayout`, `ResizableSplit`, `AutoGrid`, `BentoGrid`, `MasonryGrid`, `Switcher`, `Cover`, `AspectFrame`, `ScrollRail`, `OverflowCluster`.',
  'Workflow (Progressive Disclosure): Discover families/categories (`discover`) -> traverse archetypes (`archetypes` / `compose`) or plan (`plan`) -> inspect full Root + Sub-part props (`show`) -> consult Grammar details (`grammar`) -> verify (`check`).',
];
