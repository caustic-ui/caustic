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
| Sidebar | `AppShellSidebar` (`AppShellSidebarHeader`) | primary navigation or file tree (`NavList`); collapses cleanly into a mobile `Sheet` below the `shell` breakpoint |
| Main stage | `AppShellMain` | primary scrollable work surface (`main` landmark; single scroll owner under `PL4`) |
| Inspector / sidecar | `AppShellAside` | secondary detail, properties, or agent conversation rail (`SidePanel`) |

- For centered dashboards, settings, billing, or editorial pages without a full workspace frame, omit `AppShell` and wrap sections in `PageContainer` (`width="narrow" | "md" | "lg" | "xl" | "full"`) with `SectionHeader`s.
- Use the Core Layout Primitives (`AutoGrid`, `BentoGrid`, `SplitLayout`, `ResizableSplit`, `ScrollRail`, `Cover`, `AspectFrame`, `MasonryGrid`, `OverflowCluster`, `Switcher`) inside `AppShellMain` or `PageContainer` rather than ad-hoc `div` grids.
- Selected or active sidebar and navigation list rows (`NavList`) must use the muted `bg-fill-selected` state layer (never pure white `bg-surface` or `bg-surface-raised`) across both light and dark themes.

## The style props

Five props are shared across components and mean the same thing wherever they appear. A component takes an axis only
when that axis changes its look, so check `show --depth api` for the axes this component has, their values and defaults.

| Prop | Values | Meaning |
|---|---|---|
| `variant` | `solid` `soft` `outline` `ghost` (some components add their own named values) | emphasis: solid fill (reserved for primary CTAs `Button`, `IconButton`, `Toast` surface, and `ColorPicker` popup surface), quiet fill (soft), no fill until hover (ghost), or a 1px edge as the exception on a surface of the same lightness (outline). `subtle` is deprecated and renders like `soft`. Single-design components (`FloatingBar`, `Calendar`, `SidePanel`, `Timeline`, `Progress`, `Separator`, solid-track `Slider`) have no `variant` |
| `size` | `xs` `sm` `md` `lg` (a few add `xl`) | control scale: height, padding, type and icon step together (controls default to `md` (`field-md`); static `Badge` defaults to `xs`) |
| `radius` | `none` `xs` `sm` `md` `lg` `xl` `full` | corner radius of the root (`md` is `rounded-md`). General controls (`Button`, `IconButton`, `Pagination`, `Tabs` soft, `Breadcrumb` soft; `Breadcrumb` ghost defaults to `sm`) default to `md` (squircle); `full` is opt-in on single-piece controls and stays default on `Badge`, `Chip`, `Avatar`, `Switch`, `Radio` (containers never take `full`) |
| `tone` | `neutral` `success` `warning` `danger` `info` | status colour only. Only these components have it: alert, toast, badge, progress, empty-state, loading-indicator, agent-request, avatar, kbd, button, icon-button, chip, checkbox, switch, slider, radio-group. Anywhere else, pass the status of one row through that row's own prop |
| `shadow` | `none` `sm` `md` `lg` | elevation of the root. Overlay-only default shadow: only overlay/floating components (`Toast`, `Popover`, `Menu`, `Dialog`, `Sheet`, `Tooltip`, `FloatingBar`, `DatePicker` popup, `ColorPicker` popup, `AgentRequest` review) default to `shadow >= sm`. Inline shadow-surface components with a `shadow` prop (`Card`, `WellCard`, `SidePanel`, standalone `Calendar`, `ThemeGallery`, `Accordion`, `ChoiceTiles`, `PropertyStack`, `StackRow`) default to `shadow="none"`, while `Composer` and `ScrollRail` carry no resting drop shadow and expose no `shadow` prop (color/canvas drag thumbs keep `--cs-elevation-thumb`). Controls and editors take none |

- Unset means the component's own default; `show --depth api` states the default and what each value changes.
- Prefer these props to classes. `<Button tone="danger">` keeps contrast and states; a class does not.
- The default `Button` is ink (`solid`, `radius="md"`), with no tone. Reserve `solid` for primary CTAs (`Button`, `IconButton`), `Toast` surface, and `ColorPicker` popup surface; non-CTA display/inspector primitives and `AgentRequest` (`soft | outline | ghost`) use `soft`, `outline`, or `ghost`. Emphasis comes from `variant`, not from colour. Emphasis rises by fill: `ghost`, then `soft`, then `solid`. The role decides the rung (`npx @caustic-ui/cli grammar emphasis`), the same in light and dark, and the defaults already follow it, so leave `variant` unset unless the element plays another role. `outline` is not a rung: it is the exception for a boundary on a surface of the same lightness. Two containers one level apart never both draw a line.
- `SegmentedControl` supports `soft` (default borderless recessed track + flat thumb with zero shadow or ring), `outline` (bordered transparent track), and `ghost` (bare trackless) — never double border and fill emphasis. `ToggleGroup` supports `soft` (default) or `ghost`, and `ButtonGroup` shares the `p-segment-pad` track with `field-compact` items. Single-design components (`FloatingBar`, `Calendar`, `SidePanel`, `Timeline` with its single canonical `solid` selection look, `Progress`, `Separator`, and solid-track `Slider`) expose no `variant` prop.
- The `Input` and field family (`Input`, `Textarea`, `Select`, `Combobox`, `NumberField`, `NumberStepper`, `TagInput`, `DatePicker`, `PickerTrigger`, `Field`) is `soft` by default (a recessed fill, with one faint edge in dark), `ghost` inside a row, cell or line of text, and `outline` as the exception, across sizes `sm | md | lg` (`field-sm`, `field-md`, `field-lg`).
- `Card`, `SettingsList`, `List`, `ListDescription`, `Table` and `CodeDiff` have a fill on the page and turn `ghost` inside another surface unless `variant` is set. A ghost `Card` has no inset, so its content lines up with the surface around it.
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
