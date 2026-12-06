# Composition: parts, the app shell, common props and state

Load this in step 3 (Expand) and while you build. `npx @caustic-ui/cli show <id> --depth api` is the source for any one
component; this file explains the patterns that hold across all of them.

## Imports and setup

- Everything comes from one entry: `import { Button, Card, CardHeader } from '@caustic-ui/react'`.
- The app imports the stylesheet once: `import '@caustic-ui/react/styles.css'`. It brings Tailwind, the tokens and the
  theme; you do not add a Tailwind config of your own for Caustic.
- Light and dark follow the system. Set `data-theme="light"` or `data-theme="dark"` on `<html>` to force one.
- Icons come from `@caustic-ui/react/icons` (dedicated MIT icon set via `@caustic-ui/icons`). Pass them as elements (`icon={<Plus />}`); components size them. The status orbs (`DotOrb`, `ProgressOrb`) come from `@caustic-ui/react/orbs`.

## Compound components and parts

Many components are compounds: a root plus named parts exported next to it, always prefixed with the root name
(`Card` → `CardHeader`, `CardTitle`, `CardBody`, `CardFooter`; `Tabs` → `TabsList`, `TabsTrigger`, `TabsContent`).
`show --depth api` lists each part with its `parent`.

- Render a part only inside its parent (directly or through your own wrappers). A `TabsTrigger` outside `TabsList`, or
  a `DialogFooter` outside `Dialog`, is an error (`compose-outside-parent`).
- Props of a part go on the part: `<CardTitle as="h2">`, not `<Card as="h2">`.
- Required parts are marked; optional parts can be left out. Inspect parts and sub-part props via `show --depth api` (and `anatomy` at `--depth full`).
- Some components take data instead of parts (`Table` takes `columns`, `rows`, `renderCell`; `Stepper` takes `steps`).
  Use whichever the API offers; do not rebuild a data component from parts it does not export.
- Higher-level composites compose lower-level primitives (`CornerRadius` wraps `NumberField` with icon buttons, `Sheet` is a `Dialog` at an edge, `ColorPicker` composes
  sliders, number fields and a segmented control). Configure the composite rather than rebuilding it from its pieces.

## The app frame

Workspace applications use `AppShell` (`variant="flat" | "inset" | "connected"`) and its compound slots instead of hand-rolled viewport grids:

| Slot | Role | Holds |
|---|---|---|
| Header | `AppShellHeader` | brand or title, view switcher, primary action, and `AppShellSidebarTrigger` / `AppShellAsideTrigger` / `AppShellMobileTrigger` |
| Icon rail | `AppShellRail` | compact top-level switcher beside the sidebar when multi-product navigation needs a narrow rail |
| Sidebar | `AppShellSidebar` (`AppShellSidebarHeader`) | primary navigation or file tree (`NavList`); collapses cleanly into a mobile `Sheet` below `900px` |
| Main stage | `AppShellMain` | primary scrollable work surface (`main` landmark; single scroll owner under `PL4`) |
| Inspector / sidecar | `AppShellAside` | secondary detail, properties, or agent conversation rail (`SidePanel`) |

- For centered dashboards, settings, billing, or editorial pages without a full workspace frame, omit `AppShell` and wrap sections in `PageContainer` (`width="narrow" | "md" | "lg" | "xl" | "full"`) with `SectionHeader`s.
- Use the Core Layout Primitives (`AutoGrid`, `BentoGrid`, `SplitLayout`, `ResizableSplit`, `ScrollRail`, `Cover`, `AspectFrame`, `MasonryGrid`, `OverflowCluster`, `Switcher`) inside `AppShellMain` or `PageContainer` rather than ad-hoc `div` grids.

## The style props

Five props are shared across components and mean the same thing wherever they appear. A component takes an axis only
when that axis changes its look, so check `show --depth api` for the axes this component has, their values and defaults.

| Prop | Values | Meaning |
|---|---|---|
| `variant` | `solid` `subtle` `soft` `outline` `ghost` (some components add their own named values) | emphasis: solid fill, faint fill with a 1px edge (subtle), faint fill, outline edge, or no fill until hover. Components with a single design have no `variant` |
| `size` | `xs` `sm` `md` `lg` (a few add `xl`) | control scale: height, padding, type and icon step together |
| `radius` | `none` `xs` `sm` `md` `lg` `xl` `full` | corner radius of the root; the value is the token name (`md` is `rounded-md`). `full` is for single-piece components only: containers take no `full` |
| `tone` | `neutral` `success` `warning` `danger` `info` | status colour only. Only these components have it: alert, toast, badge, progress, empty-state, loading-indicator, agent-request, avatar, kbd, button, icon-button, chip, checkbox, switch, slider, radio-group. Anywhere else, pass the status of one row through that row's own prop |
| `shadow` | `none` `sm` `md` `lg` | elevation of the root. Only floating components (dialog, popover, menu, toast, floating-bar, date-picker, sheet, tooltip, and the popups of select, combobox, and color-picker) and card-like surfaces (side-panel, card, well-card, choice-tiles, theme-gallery, property-stack, stack-row, calendar, agent-request, accordion) have it (`sheet`, `tooltip`, and `select` popup use fixed elevation). Controls and editors take none |

- Unset means the component's own default; `show --depth api` states the default and what each value changes.
- Prefer these props to classes. `<Button tone="danger">` keeps contrast and states; a class does not.
- The default `Button` is ink, with no tone. Emphasis comes from `variant`, not from colour.
- `status` colours (`success`, `warning`, `danger`, `info`) mean status, never decoration.
- `radius` should stay concentric: never a larger radius inside a smaller container.
- If `npx @caustic-ui/cli check` reports `prop-unknown` for `tone` or `shadow`, the component does not have that axis. Do not add it
  with classes; use a component that has it, or a status component next to it.

## Controlled and uncontrolled state

Stateful components follow one pattern:

| State | Controlled | Uncontrolled | Change event |
|---|---|---|---|
| value | `value` | `defaultValue` | `onValueChange(value)` |
| open | `open` | `defaultOpen` | `onOpenChange(open)` |
| checked | `checked` | `defaultChecked` | `onCheckedChange(checked)` |

- Use `default*` for a mockup or when nothing else reads the state.
- Use the controlled pair when other UI depends on it (filters that drive a table, a dialog opened from elsewhere).
  Always pass the change handler with the controlled prop.
- Do not mix both on one instance.
- Change handlers (`onValueChange`, `onOpenChange`, `onCheckedChange`) and their types appear under props in `show --depth api`.

## Labels and accessibility

- `show --depth api` says when a component needs a label (`a11y.labelRequired`). Give it `aria-label`,
  `aria-labelledby` or its `label` prop; `npx @caustic-ui/cli check` reports a missing one (`prop-missing-label`).
- Icon-only controls always need a label: `<IconButton label="Undo"><Undo2 /></IconButton>`.
- Text props such as `closeLabel` and `sendLabel` exist so the app can translate them; pass real words.
- Keyboard behaviour is built in. Do not add your own key handlers for it.
