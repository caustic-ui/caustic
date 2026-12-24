# Critique: a review pass after the build

Load this in step 6, after `npx @caustic-ui/cli check` and `npx @caustic-ui/cli audit <url>` are clean. This is a short pass against Caustic's own principles, not a
general taste review. `audit` has already measured alignment, handles, focus rings, nested outlines and hidden
navigation on the running app; judge here what it cannot. When the app cannot run, read the JSX region by region. Fix
what you find, then run both again.

For each question, note one line: pass, or what you changed. Do not score.

## 1. Hierarchy

- Can you name the one thing each region is for, and is it the most visible thing there?
- Type does the ranking: one title per region (`text-title-sm`, `text-title`, `text-title-lg`), body in `text-body` (`14/20`), and five-tier ink (`text-text`, `text-text-secondary`, `text-text-tertiary`, `text-text-placeholder`, `text-text-disabled`). Use `font-normal` (400) and `font-medium` (500) for headings, labels and buttons, and `font-emphasis` with `text-text` for emphasised words inside body text — never `font-semibold`, `font-bold`, `font-extrabold`, or `font-black`. Emphasis comes from scale and ink contrast, not colour.
- Icons fit their words: each one has the size of the text role beside it (`size-icon-body` with `text-body`), and stands bare. A coloured tile behind every icon is a default to drop.
- Headers carry their own weight. A small label above every heading, or numbered sections, is a default to drop
  unless the sequence matters.

## 2. Density

- Caustic targets calm, high-density product UI: controls default to compact product heights (`md` (`field-md`) by default; `Input` and field family use `sm | md | lg` (`field-sm` to `field-lg`), while `Button` and `IconButton` also offer `xs` in dense toolbars and inspectors, and static `Badge` defaults to `xs`), not marketing-scale chrome.
- Space is named by role, and the theme sets each size: tight inside a group (`gap-title-desc`, `gap-label-field`, `gap-chips`), at least `2x` wider between groups (`gap-blocks`, `gap-header-body`, `gap-sections`, `gap-page-sections`). Pick the role by relationship, never by an equal size. Cards, dialogs and panels use inset roles (`p-card`, `p-card-sm`, `p-dialog`, `p-panel`).
- Is anything folded that would fit on the page (Hollow Accordion)? Five items or fewer, or a line or two of text, stay open.
- Does one row or header carry several badges, chips or dots (Signal Noise)? Keep one, and put the others into `OverflowCluster` or plain text.
- Do headers and sidebars talk in sentences (Narrated Chrome)? Use a count or an icon, and nothing when there is nothing to report.
- Do panes of one workspace touch with one hairline between them, or do they float apart like cards (Floating Columns)? Is there one entry for each pane?
- No container without a reason. A section with a `SectionHeader` and plain content often reads better than the same
  content wrapped in a card. Never a card inside a card.

## 3. Ink first, one primary action

- Count solid fills per region. More than one confirming action is a finding.
- Is every `variant` the rung of its role? Primary action `solid`, secondary `soft`, quiet `ghost`; fields, notices and page
  surfaces `soft`; a group inside another surface and a control inside a row `ghost`. Each open floating layer may have one
  primary action of its own. Reserve `variant="solid"` for primary CTAs (`Button`, `IconButton`), `Toast` surface, and
  `ColorPicker` popup surface.
- Is any border there to add emphasis (Stroke Escalation)? Move the element one rung up instead. Keep `outline` only for a
  boundary on a surface of the same lightness.
- Do two boxes one level apart both draw a line (Nested Outline), or is there a third box around the same content? Keep one
  line and at most two enclosures.
- Does the same field or notice look different in two places (Variant Drift)? Give both the default. One component shows at
  most two variants in a band.
- Look in light and in dark: the rungs are the same, only a soft field adds one faint line in dark.
- Emphasis is ink, not a hue. If a colour fill is decoration, remove it.
- Where colour tells objects apart (people, branches, series), does the same object keep its hue on every screen and with a filter on? Give hues out in the order of the category numbers, and never repeat one.
- Status colours (success, warning, danger, info) appear only where they mean status, and `tone` is used only on the
  components that have it (see [composition.md](composition.md#the-style-props)).

## 4. Depth

- Resting inline shadow-surface components with a `shadow` prop (`Card`, `WellCard`, `SidePanel`, standalone `Calendar`, `ThemeGallery`, `Accordion`, `ChoiceTiles`, `PropertyStack`, `StackRow`) default to `shadow="none"` with at most one 1px edge line (`shadow-edge`) when needed, while `Composer`, `ScrollRail`, lists, inputs, and sections carry no resting drop shadow and expose no `shadow` prop.
- Overlay-only default shadow: only floating overlays (`Toast`, `Popover`, `Menu`, `Dialog`, `Sheet`, `Tooltip`, `FloatingBar`, `DatePicker` popup, `ColorPicker` popup, `AgentRequest` review) default to `shadow >= sm` (color/canvas drag thumbs keep `--cs-elevation-thumb` for contrast over gradients).
- No surface has both an edge line and a shadow. No translucency, no `backdrop-blur`, no glow.
- Selected or active sidebar and navigation list rows (`NavList`) use the muted `bg-fill-selected` state layer across light and dark themes — never pure white `bg-surface` or `bg-surface-raised`. Single-design components (`FloatingBar`, `Calendar`, `SidePanel`, `Timeline` with its single canonical `solid` selection look, `Progress`, `Separator`, and solid-track `Slider`) expose no `variant` prop.
- `SegmentedControl` uses `soft` (default borderless recessed track + flat thumb with zero thumb shadow or ring), `outline` (bordered transparent track), or `ghost` (bare trackless). `ToggleGroup` defaults to `soft` (`soft | ghost`) and `ButtonGroup` shares the `p-segment-pad` track with `field-compact` items.
- A `shadow` prop is set only on components that have one; a control or an editor never floats.
- Corners are concentric: general controls (`Button`, `IconButton`, `Pagination`, `Tabs` soft, `Breadcrumb` soft; `Breadcrumb` ghost defaults to `radius="sm"`) default to `radius="md"` (squircle; `full` is opt-in, while `Badge`/`Chip`/`Avatar`/`Switch`/`Radio` stay pill/circular), and an inner radius is never larger than its container's.

## 5. Agent screens

- Everything readable is one sans family (`Message` and `Thinking` set agent replies in the `prose` style). Mono is
  only for real code: a diff, a copy line, inline code, a command line.
- Follow one item from running to done. Nothing opens, closes or moves by itself; only an approval, a failure or a link may open a row (`revealOn`), and only the person closes it.
- Approvals and questions from the agent use `agent-request` (`AgentRequest`) components in the flow, not a generic modal.

## 6. Focus and access

- `audit` follows Tab and reports a ring around a region. Still check that every control is reachable, in reading order,
  and shows focus as one line: no gap, no second line beside it, and nothing cut by a parent. Components
  draw their own focus; custom focusable elements use `focus-ring` or, for a text field box, `focus-field`.
- Every icon-only control and every unnamed list, tree or slider has a label.
- Text is never below 12px (`text-caption` floor); pointer targets are at least 24 × 24.
- Motion has a job: feedback is quick, movement springs, only indicators of running work loop, and reduced motion stops them.

## 7. Coverage

- Every requirement of the brief is on the screen and findable.
- Each region has its empty, loading and error state where data can be missing (`EmptyState`, `Skeleton`, `Alert`).
- Where you hand-built something, run `npx @caustic-ui/cli find` for it once more. If a component fits, switch.

## Report

End with three lines at most: what you changed, any component adapted beyond its usual intent and why, and anything you
left on purpose.
