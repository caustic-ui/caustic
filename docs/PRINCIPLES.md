# Caustic principles

Caustic is a general-purpose UI component library built with React, Tailwind 4, and Radix. This document is for people and coding agents who build product screens with Caustic: how to discover, choose, check, and compose components, and the UX principles behind those choices.

Design rationale (why monochrome ink-first, why opaque matte, why Polar rhythm) lives in [FOUNDATION.md](FOUNDATION.md), and the authoring rules and checklist for contributors creating or modifying Caustic components live in [CONTRIBUTING.md](../.github/CONTRIBUTING.md).

## Where to start

| What you want to do | Where to go |
|---|---|
| See what there is: frames, sections, modules and components | `npx @caustic-ui/cli info`, `npx @caustic-ui/cli discover`, `@caustic-ui/catalog/agent-index.json` (section 1) |
| Plan a screen or a part of one, and look up archetypes and the design grammar | `npx @caustic-ui/cli plan "<screen>"`, `npx @caustic-ui/cli archetypes`, `npx @caustic-ui/cli compose`, `npx @caustic-ui/cli grammar` |
| Choose the component that fits what you need | `npx @caustic-ui/cli find "<need>"`, section 2 and section 3 |
| Learn the props, style axes, and examples of a component | `npx @caustic-ui/cli show <id…> --depth brief\|api\|full`, `npx @caustic-ui/cli prompt <id>`, section 4 |
| Configure fonts, copy editable source, or run the local MCP server | `npx @caustic-ui/cli fonts`, `npx @caustic-ui/cli add <id…> --install`, `npx -y -p @caustic-ui/cli@next -p @modelcontextprotocol/sdk@1.32.2 caustic mcp` |
| Check your screen visually and statically | section 5, `npx @caustic-ui/cli check <files…>`, `npx @caustic-ui/cli audit <url>` |
| Assemble or adapt components (or decide when none fits) | section 6 |
| Create or modify a Caustic component | [CONTRIBUTING.md](../.github/CONTRIBUTING.md) |

## 1. How to find information

Caustic's agent and developer context is served through `@caustic-ui/catalog` and `@caustic-ui/cli`. Read from the top, and only as far as you need—you do not need to read the library source in full.

| Order | Source | What it tells you | How to open it |
|---|---|---|---|
| 1 | Catalog, Agent Index & IR Bundles | Structured component index (`agent-index.json`), what can stand in every slot (`archetype-graph.json`), full metadata (`catalog.json`), numeric IR scales (`token-scales.json`), IR fingerprint (`ir-fingerprint.json`), exports manifest (`exports-manifest.json`), archetype JSON schema (`archetype.schema.json`), and usage guide (`guide.md`). | `@caustic-ui/catalog/{agent-index.json,archetype-graph.json,catalog.json,token-scales.json,ir-fingerprint.json,guide.md}` |
| 2 | Info, Plan & Discover | `info` checks installed versions and IR fingerprint; `plan` gives a frame when the screen needs one, the sections, and for every slot what to put there and why; `discover` lists every frame, section, module and component; `archetypes` filters them; `compose` puts your own choice together and says what does not fit. | `npx @caustic-ui/cli info`, `plan "<screen>"`, `discover`, `archetypes`, `compose` |
| 3 | Find | Describe a need in words to get ranked component matches and sibling alternatives. | `npx @caustic-ui/cli find "<need>"` |
| 4 | Component and archetype details & Prompts | For a component, `brief` shows usage and parts; `api` shows props, sub-part props, style axis values, `consider`, `guidance`, and whether a label is required; `full` adds prop descriptions and part anatomy. For an archetype, `show` prints its layout, a pick for every slot, and its method. `prompt` emits an actionable integration brief. | `npx @caustic-ui/cli show <id…> --depth brief\|api\|full`, `prompt <id>` |
| 5 | Grammar, Tokens, Fonts & MCP | Compiled Design Grammar v2 (`BL / SL / SZ / TL / GL / CG / EL / AL / IL / DL / PL`), live token values & IR numeric scales, runtime font setup (`cdn`/`next`/`local`/`system`), and the stdio MCP server. | `npx @caustic-ui/cli grammar`, `tokens --values [scales]`, `fonts`, `mcp` |
| 6 | Registry & Static Check | Copy/diff/update editable source (`add`/`diff`/`update`) and verify every token, API, composition, layout, typography, geometry, CSS, motion, and accessibility rule (`check`). | `npx @caustic-ui/cli add <id…> --install`, `check <files…>` |
| 7 | Documentation & Source | Live component playground, interactive token swatches, and component APIs. | `/c/<id>` and `/foundation/*` on the docs site |

- **Load the `caustic` skill for the full workflow:** `npx @caustic-ui/cli init` installs the `caustic` skill (`@caustic-ui/catalog/skills/caustic`), which walks through planning, finding, inspecting, building, checking, and reviewing.
- **Run `npx @caustic-ui/cli info` and `discover` at session start.** Exit code 2 means the catalog could not be read—do not guess APIs; report it as an environment problem.
- **Every CLI command accepts `--json`** for programmatic consumption. Full structured bundles live in `@caustic-ui/catalog` (`catalog.json`, `agent-index.json`, `archetype-graph.json`, `grammar.json`, `token-scales.json`, `ir-fingerprint.json`, `exports-manifest.json`, `archetype.schema.json`).
- **Do not guess.** Confirm prop names, variant values, and token utilities via `npx @caustic-ui/cli show` and `grammar` before using them. If a name sounds plausible but is not in the catalog, it does not exist.

## 2. Component classification

Components are divided along two orthogonal dimensions: **functional category** ("what job does it do?") and **tier** ("is it a part for any screen, or designed for one specific situation?"). Use the category to locate candidates, and use the tier to know how much you can adapt the component.

### 2.1 Functional categories

| Category | What it does |
|---|---|
| Action | Pressing it runs a command. |
| Input and selection | A person enters or picks a value. |
| Data display | Shows read-only information (labels, lists, tables, records). |
| Feedback | Reports status, progress, loading, or empty states. |
| Navigation | Moves between screens, sections, and steps. |
| Overlay | Opens and closes above other content. |
| Layout and structure | Frames viewports, arranges regions, divides and titles content. |
| Domain: conversation and agents | Agent conversations, tool calls, plans, and approval requests. |
| Domain: design editing | Property editors and design token displays for design tools. |

- Any component that floats is an overlay regardless of its content, except `toast` (notifying is its primary purpose, so it belongs to feedback).
- Browse live component lists and category groupings (`primitive`, `form`, `overlay`, `navigation`, `data`, `card`, `list`, `agent`, `inspector`, `structure`) anytime with `npx @caustic-ui/cli discover`, `npx @caustic-ui/cli find "<need>"`, or `@caustic-ui/catalog/agent-index.json`.

### 2.2 Tiers

| Tier | Meaning | How to adapt it |
|---|---|---|
| **Primitive** | A general-purpose part usable in any product or screen—either a single control/label (`button`, `input`, `badge`) or a container implementing one interaction pattern (`dialog`, `menu`, `tabs`, `list`, `table`). Caller decides what goes inside. | Choose emphasis and density via the shared style axes (`variant`, `size`, `radius`) in section 4. |
| **Composite** | A component made for one situation whose parts work as one body: they share state, focus and keys (`composer`, `date-picker`, property editors), or one surface and its insets (`card`). Its layout, type scale, and spacing are fixed. | Use its default design as is; supply content through props and slots rather than restyling internals. |

One question separates the tiers: **"Can you picture, from the name alone, the screen this component goes on?"** If yes (a conversation composer, a date picker, a stroke editor), it is a composite. If it fits anywhere and the caller decides the content, it is a primitive.

A composite is not a module (section 2.3). If the parts work as one body, it is a component, and here a composite. If separate components and text only stand in a set arrangement as one item, it is a module. `card` is the surface; the arrangement of a price, a feature list and a button on it is a module.

### 2.3 Four units

A screen is built from four units. A component is React code. A frame, a section and a module are arrangements, described by archetypes.

| Unit | Meaning | What it holds | Example |
|---|---|---|---|
| **Frame** (`frame`) | Gives the whole window its places and says what scrolls. | Sections, modules, components | An app shell; a sign-in screen with one block in the center |
| **Section** (`section`) | Finishes one purpose of a screen. | Modules, components, text | A pricing comparison; the activity history in a side pane |
| **Module** (`module`) | One item made of components and text in a set arrangement. | Components, text, and other modules one level deep | One plan of a pricing table; one approval in a conversation |
| **Component** (`component`) | Cannot be split further, or its parts work as one body. | Its own parts | `badge`, `composer` |

Ask these four questions in order. The first "yes" names the unit.

1. **Can it not be split further, or do its parts work as one body?** It is a component. A composer is large and still a component. A badge does nothing when pressed and is still a component.
2. **Does it divide the whole window into places?** It is a frame.
3. **If you take it away, is a purpose of the screen gone?** It is a section.
4. **If you take it away, is there only one item less?** It is a module.

- **Split what mixes behavior and arrangement.** On a board, dragging a card is a component, the board is a section, and what stands on one card is a module.
- **A pane and an overlay are places, not units.** The same section can stand on the page, in a pane or in an overlay.
- **`jobs` link components to archetypes.** An archetype never names a component; it names the job a place needs, such as `pick-view` or `show-status`. Each catalog entry lists the `jobs` its component can do, the main one first, and `npx @caustic-ui/cli show <id>` prints them. A component that only gives a surface, a layout or a place has no jobs.
- **Every slot has a first choice and the others in order.** `npx @caustic-ui/cli plan "<screen>"` and `npx @caustic-ui/cli show <archetype>` print them with the case each is right for. A component that holds several things comes first only where one place holds the whole set, and what clashes with the boxes around the slot comes last. Filter archetypes with `npx @caustic-ui/cli archetypes --unit frame|section|module` and `--place page|pane|overlay`.

## 3. Choosing a component

### 3.1 Selection order

1. **Describe the need as a task, not a widget shape.** Passing *"choose one of three views"* to `npx @caustic-ui/cli find` surfaces better matches (`segmented-control`, `tabs`) than *"pill-shaped button"*.
2. **Match the task first, then the context.** Components solving the same task suit different placements: `select` fits inside a form; `segmented-control` fits inside a toolbar or view header.
3. **Read every `when` in `consider`.** In `npx @caustic-ui/cli show <id> --depth api`, `consider` compares sibling components—switch if a `when` condition matches your situation; otherwise stay with your first choice.
4. **Prefer tailored composites over hand-assembled primitives.** If a purpose-built composite exists (for example `policy-findings` for check results or `settings-list` for preference rows), use it instead of rebuilding it from `list`.
5. **If nothing fits, do not force one in.** Follow section 6.4.

### 3.2 Disambiguation questions

When `npx @caustic-ui/cli find` or `plan` returns multiple candidates, separate them by answering these UX questions:

| Question | What the answer decides |
|---|---|
| **What remains after pressing it?** | Nothing remains -> command (`button`, `menu`). A value remains -> choice or input (`switch`, `select`, `input`). Visible panel/route changes -> navigation (`tabs`, `nav-list`). |
| **How many options are there?** | Few (~2–5) -> show all (`segmented-control`, `radio-group`, `choice-tiles`). ~5–7 -> compact closed picker (`select`). Many -> searchable (`combobox`, `command-palette`). |
| **Must it always be visible?** | Yes -> inline component (`side-panel`, `radio-group`, `alert`). Only when summoned -> overlay (`popover`, `sheet`, `dialog`, `tooltip`). |
| **When does it take effect?** | Immediately -> `switch` or `toggle-group`. On form submit/save -> `checkbox` or form inputs. |
| **How long does a notice remain?** | Until the underlying state resolves -> `alert` (or `field` error). Transient confirmation of an action -> `toast`. |
| **Must the user stop everything to respond?** | Yes -> modal `dialog` (or `agent-request` in a conversation flow). No -> `sheet`, `popover`, or inline UI. |
| **Is the wait duration known?** | Known quantity -> `progress` (or `stepper` for named phases). Unknown -> `loading-indicator`, `skeleton` (known layout), or `shimmer-text` (quiet inline status). |
| **Who produced or asks about the content?** | An agent -> check `category: agent` components (`composer`, `message`, `thinking`, `tool-call`, `agent-request`, `activity-tree`) before tinting generic components. |

### 3.3 Easily confused groups

- **Commands:** Use `button` when a text label carries meaning (keep at most one primary `solid` action per band); `icon-button` only when the icon alone is unmistakable; `button-group` for always-visible related commands without persistent state; `toggle-group` when pressed state stays on; `menu` for collapsed/infrequent object commands; `list-row-button` when the entire row is one action; `command-palette` for global shortcut search.
- **Overlays:** Use `tooltip` strictly for short read-only hints on hover/focus (never interactive content); `popover` for click-to-open interactive panels; `menu` for command/option lists; `dialog` only when the flow must stop for a decision (never for simple notices—use `alert` or `toast`); `sheet` for edge-docked secondary tasks; `side-panel` when the pane stays attached rather than floating.
- **Selection:** `switch` takes effect immediately; `checkbox` saves with a form or selects multiple rows; `radio-group` keeps few single-choice options always visible; `choice-group` adds descriptions; `choice-tiles` displays equal-sized option cards; `segmented-control` switches 2–5 modes/views of the same content in place; `tabs` swaps entire sibling panels below; `select` picks from a closed list; `combobox` adds typing/filtering; `tag-input` enters free-form multi-values.
- **Notices & waiting:** Keep at most one loading signal per area, and never fabricate percentages when duration is unknown. Use `badge` (default `size="xs"`, 20px) for static counts/statuses and `chip` only when interactive (filter, toggle, removable).
- **Grouping:** Never put a card inside a card, and do not wrap plain content in a `card` if a `section-header` + whitespace or `1px` hairline reads clearly on its own. Reserve `well-card` for recessed highlight/metric panels, `list` for uniform rows, `list-description` for name-value facts, and `table` for multi-column comparison/sorting.

## 4. Style axes

Style axes are props that control a component's visual appearance consistently across the library. Exact values and per-component availability live in `npx @caustic-ui/cli show <id> --depth api` and `npx @caustic-ui/cli tokens --values`.

### 4.1 What each axis means

| Axis | Meaning | Shared values |
|---|---|---|
| `variant` | Visual emphasis of the surface (strongest to weakest). Changes look only, never structure. | `solid`, `soft`, `ghost`, and `outline` as an exception |
| `size` | Coupled sizing step where height, padding, text role, and icon size scale together (`SZ1`). | `xs`, `sm`, `md`, `lg`, `xl` |
| `radius` | Corner radius token: general controls (`Button`, `IconButton`, `Pagination`, `Tabs` soft, `Breadcrumb` soft; `Breadcrumb` ghost defaults to `sm`) default to `md` (squircle); `full` is opt-in on single-piece controls and default on `Badge`, `Chip`, `Avatar`, `Switch`, `Radio` (never multi-child containers). | `none`, `xs`, `sm`, `md`, `lg`, `xl`, `full` |
| `tone` | Semantic state color—never decorative. | `neutral`, `success`, `warning`, `danger`, `info` |
| `gap` | Spacing between repeated items. | `auto`, `none`, `xs`, `sm`, `md`, `lg`, `xl` |
| `shadow` | Floating elevation level: overlay-only default (`Toast`, `Popover`, `Menu`, `Dialog`, `Sheet`, `Tooltip`, `FloatingBar`, `DatePicker`/`ColorPicker` popups, `AgentRequest` review default `>= sm`); inline shadow-surface components with a `shadow` prop (`Card`, `WellCard`, `SidePanel`, standalone `Calendar`, `ThemeGallery`, `Accordion`, `ChoiceTiles`, `PropertyStack`, `StackRow`) default to `none`, while `Composer` and `ScrollRail` carry no resting drop shadow and expose no `shadow` prop. | `none`, `sm`, `md`, `lg` |

**The emphasis law (`EL1`–`EL3`).** Emphasis rises by fill, in three rungs. A role decides the rung, and the rung is the same in every theme; the role table is `COMPONENT_EMPHASIS` in `packages/ir/src/foundation/style-vocab.ts`, and it generates the component defaults, the catalog guidance and the verdicts of `caustic check`.
- `ghost`: No fill until hovered. Quiet actions, controls inside a row, and a group inside another surface.
- `soft`: A quiet matte fill. Secondary actions, fields, notices, and page surfaces. In light it has no line; in dark only a field adds one faint line (`field-edge`), because its fill sits close to the page.
- `solid`: Inverse ink or a tone fill, reserved for primary CTAs (`Button`, `IconButton`), `Toast` surface, and `ColorPicker` popup surface. At most one primary action per band, and one more in each open floating layer.
- `outline` is not a rung. It is the exception for a boundary on a surface of the same lightness, where a fill would not show. Two containers one level apart never both draw a line.
- `subtle` is deprecated and renders like `soft`.

**The disclosure law (`DL1`–`DL3`).** Folding has an owner.
- `DL1`: Five items or fewer, or a text of up to two lines, stay open. The numbers are `FOLD_ITEM_LIMIT` and `FOLD_LINE_LIMIT` in `packages/ir/src/foundation/style-vocab.ts`.
- `DL2`: The system may open a fold, only the person closes it. Every folding component (`AccordionItem`, `Disclosure`, `ToolCall`, `Thinking`, `ActivityTree` steps, `TreeItem`, `NavListItem`, `NavListSubItem`, `BranchGraph` lanes) takes `revealOn="attention" | "navigate"`, which opens and has no way to close. A change of status never changes the open state, and an element keeps its place and height through its states.
- `DL3`: One decorative signal (badge, chip, dot) per group. Chrome speaks in numbers and icons.

**Control variant & sizing conventions:**
- **`Button` & `IconButton`:** Default to `radius="md"` (squircle; `full` is opt-in) and use `solid` (primary ink), `soft` (matte recessed fill), or `ghost` (quiet bare inline); `outline` is the same-lightness exception.
- **`SegmentedControl`, `ToggleGroup` & `ButtonGroup`:** `SegmentedControl` uses `soft` (default borderless recessed track with a flat thumb and zero thumb shadow or ring), `outline` (bordered transparent track), or `ghost` (bare trackless tabs)—never double border and fill emphasis. `ToggleGroup` offers `soft` (default) or `ghost`, and `ButtonGroup` matches its `p-2` track and `24/28/32/36` item scale.
- **`Input` & field family** (`Input`, `Textarea`, `Select`, `Combobox`, `NumberField`, `NumberStepper`, `TagInput`, `DatePicker`, `Field`): Rest on `soft` (default), with `ghost` for inline fields and `outline` as the exception, across sizes `sm | md | lg` (32 / 36 / 40px; `md` default). `PickerTrigger` adds a fourth `bare` variant (`soft | outline | ghost | bare`).
- **`AgentRequest` & non-CTA primitives:** `solid` is reserved for primary CTAs (`Button`, `IconButton`), `Toast` surface, and `ColorPicker` popup surface. `AgentRequest` uses `soft` (default), `outline`, or `ghost`, and non-CTA display/inspector primitives omit `solid` (`Badge` `soft | outline`, `Alert` `soft | outline`, `Message`, `InspectorBindings`, `ChannelSlider`, `ChangeDetail`, `TokenDiff`, `ThemeGallery`, `PropertyStack`, `StackRow`, `ReadingOrder`, `StrokeEditor`, `TextProperties`, `PaintWell`, `ConstraintsControl`, `AlignmentPad`, `AngleDial`, `ColorWell`, `GradientEditor` in `soft | outline | ghost`).
- **Single-design components (no `variant` prop):** `FloatingBar`, `Calendar`, `SidePanel`, `Timeline` (single canonical `solid` selection look; `text-body` `14/20` across rows and copy), `Progress`, `Separator`, and `Slider` (solid track only) ship a single canonical design with no `variant` axis.

Structural choices (`placement`, `orientation`, `layout`, `kind`, `status`) have their own dedicated prop names rather than overloading `variant`.

**Spacing, alignment, icons and weight.** Name these by what they do. The name stays when a theme or a density changes the size.
- **Space (`SL3`, `SL4`):** Pick the space role that names the relationship: `gap-title-desc` under a title, `gap-display-desc` under the largest display title, `gap-fields` between fields, `gap-cards` between cards, `p-card` inside one. Never pick a role because it has the size you want. `npx @caustic-ui/cli grammar spatial` lists every role.
- **Density:** Set `data-density` once, on the root element. `compact` narrows heights, insets and gaps together. `spacious` widens only the space between surfaces.
- **Alignment (`AL1`–`AL3`):** A region has one start edge. A `ghost` button puts its label or glyph on that edge with `inset="start"`, content under a title with a leading icon starts on the text column of the title, and rows of one list share one height and side padding.
- **Icons (`SZ3`):** An icon takes its size from the text beside it (`size-icon-body` with `text-body`). A button without a label takes one step more (`size-icon-only-body`), and `IconButton` does this for you. Icons have no background.
- **Weight (`TL2`, `TL5`):** Headings, labels and buttons use `font-normal` (400) and `font-medium` (500). Emphasised words inside body text use `font-emphasis` (600 by default) with `text-text`.

### 4.2 Which axes each tier carries

| Axis | Single primitive | Container primitive | Composite |
|---|---|---|---|
| `variant` | The v2.0 subset that applies to its role: `solid \| soft \| outline \| ghost` for CTAs (`Button`, `IconButton`), `outline \| soft \| ghost` for fields (`+ bare` on `PickerTrigger`), `soft \| outline` for `Badge`/`Chip`/`Alert`, `soft \| ghost` for `ToggleGroup`/`ListRowButton`. | Role-appropriate subset (`soft \| outline \| ghost`, plus component-specific looks like `tabs` `underline`). | Role-appropriate container faces (`Card`/`WellCard`, `Message`, `AgentRequest`, `DatePicker`, `ColorPicker`, inspector editors); single-design composites omit `variant`. |
| `size` | Yes | When row height or density changes. | Only when density genuinely varies. |
| `radius` | Yes (including `full`). | Yes (never `full`). | Fixed by design unless needed. |
| `tone` | Status components (`badge`, `avatar`, `kbd`, `progress`, `loading-indicator`) and controls (`button`, `icon-button`, `chip`, `checkbox`, `switch`, `slider`). | Status containers (`alert`, `toast`, `empty-state`) and `radio-group`. | None (except `agent-request`); row status belongs on the row prop. |
| `gap` | N/A | When laying out items. | When laying out items. |
| `shadow` | N/A | Listed floating overlays and surface containers (`side-panel`, `choice-tiles`, `accordion`). | Listed floating overlays/pickers and surface cards/panels. |

### 4.3 States

- **Components own their states.** Hover, pressed, selected, focus, disabled, and error are drawn internally using translucent state layers (`fill-hover`, `fill-pressed`, `fill-selected`) and consistent signals—do not layer extra state classes onto components.
- **Selected navigation rows use muted state layers.** Active or selected sidebar and navigation list rows (`NavList`) must use the muted `bg-fill-selected` state layer—never pure white `bg-surface` or `bg-surface-raised`—across both light and dark themes.
- **Signals stay invariant across variants and tones.** A switch thumb, check mark, selection outline, and error border keep their shape regardless of surface `variant` or `tone`.
- **Never convey state by color alone.** Always pair status color with text, a label, or an icon.
- **Focus is one line (`IL1`):** A text field keeps its quiet 1px edge and adds a soft halo (`focus-field`); `Composer` is a text field too. Every other control wears a 2px band over its own edge, with no gap (`focus-ring`). Select and picker triggers have no caret, so they take the band. Never draw an edge, a gap and a ring side by side. To put a `Textarea` inside another focusable box, use `variant="bare"` so two treatments never stack.

## 5. Checking the design

### 5.1 Where to look

- **Docs site (`/c/<id>`, `/foundation/<group>`):** Run `pnpm docs:dev` in the repo to inspect the live Playground, Variants & Sizes matrix, Examples, Anatomy tree, Keyboard table, and live token swatches.
- **CLI:** When working outside the docs app, run `npx @caustic-ui/cli show <id> --depth full` and `npx @caustic-ui/cli grammar`.

### 5.2 Visual & UX review checklist

After building a screen, run `npx @caustic-ui/cli audit <url>` on it (section 5.4), then check these principles visually:

- **Monochrome ink first & emphasis budget:** Neutral gray chrome, inverse ink for primary emphasis, at most one `Button variant="solid"` per viewport band, one more per open floating layer, every other element on the rung of its role (`EL2`), and chromatic color strictly for status or category meaning.
- **Boundary escalation (`BL1`–`BL3`) & overlay-only default shadow:** Escalate strictly `Space -> Surface -> 1px Hairline` without redundant borders (no outline border on a resting `bg-surface` sheet over `bg-bg`, no card inside a card, no resting `shadow-edge` combined with floating `shadow-sm/md/lg`, zero shadow or ring on `SegmentedControl` thumbs, and muted `bg-fill-selected` on active sidebar/nav rows rather than `bg-surface` or `bg-surface-raised`). Only overlay/floating components (`Toast`, `Popover`, `Menu`, `Dialog`, `Sheet`, `Tooltip`, `FloatingBar`, `DatePicker`/`ColorPicker` popups, `AgentRequest` review) default to `shadow >= sm`; inline shadow-surface components with a `shadow` prop (`Card`, `WellCard`, `SidePanel`, standalone `Calendar`, `ThemeGallery`, `Accordion`, `ChoiceTiles`, `PropertyStack`, `StackRow`) default to `shadow="none"`, while `Composer` and `ScrollRail` carry no resting drop shadow and expose no `shadow` prop (color/canvas drag thumbs keep `--cs-elevation-thumb`).
- **Spacing & hierarchy (`SL1`–`SL4`):** Siblings space via parent `gap-*` (no sibling margins), hierarchy steps jump at least `2x` (`4x` from a `gap-title-desc` lockup to `gap-blocks` before a stacked control), and layout gaps and paddings are named by role (`gap-sections`, `p-card`), not by size. A raw step stays on the 12-step canonical ladder.
- **Alignment (`AL1`–`AL3`):** Labels and glyphs of `ghost` controls sit on the start edge, stacked regions share one width and centre line, and a handle sits on the line it moves.
- **Calm typography & optical alignment (`TL1`–`TL5`, `SZ2`–`SZ3`):** `12px` floor, `400`/`500` weights for headings, labels and buttons, `font-emphasis` with primary ink for emphasised words inside body text (never `font-semibold`/`font-bold`/`font-extrabold`/`font-black`), 5-tier ink hierarchy, `text-balance` on titles and `text-pretty` on descriptions, `max-w-measure-*` line lengths, and icons wrapped in `1lh` boxes (`items-start` when text can wrap, `items-center` only for single-line controls) at the size of the text role beside them (`size-icon-body` with `text-body`).
- **Disclosure & panes (`DL1`–`DL3`, `PL7`–`PL9`):** Short content is not folded, nothing opens or closes when a status changes, one signal per group, adjacent panes share one hairline with no gap, their headers have the height of the application header, and navigation and search stay visible on desktop.
- **Empty, loading, error, and theme parity:** Every data region handles empty/loading/error states, and light/dark themes work automatically via semantic tokens with zero `dark:` overrides.

### 5.3 Static checking (`caustic check`)

Run `npx @caustic-ui/cli check <files…>` after writing UI code and fix every error (review any warning and resolve or justify it):

- **Tokens & Color:** unknown utility classes (`token-unknown-class`), hard-coded colors/lengths (`token-literal`), `dark:` variants (`token-dark-variant`), and `disabled:opacity-*` (`color-disabled-opacity`).
- **Components & Props:** unknown components (`component-unknown`), unknown/invalid/deprecated props (`prop-unknown`, `prop-invalid-value`, `prop-deprecated`), and missing accessible labels (`prop-missing-label`).
- **Composition & Navigation:** sub-parts outside their parent (`compose-outside-parent`), hand-rebuilt existing components (`compose-reinvented`), competing solid primary CTAs (`compose-multi-primary`), decorative button tones (`compose-decorative-button-tone`), and mixed `NavList` leading icons (`navlist-mixed-leading`).
- **Layout & Media:** sibling margins (`layout-sibling-margin`), stacked sections without a container gap (`layout-section-gap`), off-Polar/legacy spacing (`layout-polar-ladder`), Law of Proximity (`layout-proximity`), a surface padded with another inset than it states (`space-surface-inset`), hairline top padding (`layout-hairline-padding`), another space above a hairline than below it (`hairline-asymmetry`), an outer gap less than twice the inner one (`layout-tier-jump`), a scroll region that fills another one (`layout-nested-scroll`), a selected row on a raised surface (`raised-active-row`), nested cards (`layout-card-in-card`), card soup (`layout-card-soup`), unconstrained `<img>` (`media-unconstrained-img`), and custom CSS grids/`@media` (`css-custom-layout`).
- **Typography & Geometry:** banned font weights (`typo-semibold-banned`), unbalanced headings (`typo-heading-balance`), raw `ch` measures (`typo-raw-measure`), uppercase kicker tracking (`typo-kicker-tracking`), non-tabular stats (`typo-stat-tabular`), placeholder tokens (`typo-placeholder-token`), double depth cues (`geometry-depth-double`), `rounded-full` on containers (`geometry-container-full-radius`), `box-content`/slot overrides (`geometry-slot-override`), an icon that does not fit the text beside it (`icon-role-mismatch`), an icon centred against wrapped text (`typo-multiline-centered`), plain words in the code font (`typo-mono-prose`), more than four text roles in one region (`type-role-count`), a button and a field of different sizes on one line (`control-size-mixed`), and an inner radius that does not step down (`geometry-nested-radius`).
- **Disclosure:** a fold around content that is short (`fold-threshold`) and three or more badges, chips or dots in one group (`signal-budget`), both advisory.
- **Motion, Accessibility & Ops:** literal/overshooting motion (`motion-literal`, `motion-overshoot`), static-element clicks/tabIndex/alt/aria-hidden (`a11y-click-on-static`, `a11y-tabindex-positive`, `a11y-img-alt`, `a11y-aria-hidden-focusable`), and CLI/package version drift (`cli-version-mismatch`). Run `npx @caustic-ui/cli check --list-rules` for all rules.

Exit code `0` passes, `1` indicates findings to fix, and `2` indicates an environment/catalog read error.

### 5.4 Checking the running app (`caustic audit`)

Run `npx @caustic-ui/cli audit <url>` on the running app. It measures what code does not show: list rows off their shared start or height (`audit-axis-drift`), resize handles beside their line (`audit-handle-offset`), focus rings around regions (`audit-region-focus`), an outline directly inside an outline (`audit-nested-outline`), navigation or search hidden behind a menu button at desktop widths (`audit-hidden-nav`), and the share of strong colour (`audit-chroma-area`, advisory). It only reads the page and presses Tab. `--viewport <width>x<height>` measures another window size, and `--cdp <address>` measures a page that is already open in a browser. It says which rules did not run and why. It needs Playwright, and its exit codes are those of `check`.

## 6. Composition and variants

### 6.1 Parts and slots

- **Keep compound parts inside their parent.** Part names start with their parent (`Card` / `CardHeader`, `Tabs` / `TabsList`).
- **Compose through slots.** Pass Caustic components into slot props (`leading`, `trailing`, `footer`) and let each component own its behavior (pass `trailing={<Menu … />}` instead of drawing a raw `<button>` or hoisting `Menu` open state).
- **Do not rebuild what a component already includes.** Check `parts` and `anatomy` in `npx @caustic-ui/cli show <id> --depth full` before adding duplicate sub-elements.
- **Controlled OR uncontrolled—never both.** Pair `value`/`onValueChange` (or `open`/`onOpenChange`, `checked`/`onCheckedChange`) OR `default*`, never both on the same instance.

### 6.2 Layout & Creative Composition (Design Grammar v2)

Caustic avoids generic `Box`/`Stack` wrappers and composes screens in two layers governed by **Design Grammar v2 (`BL / SL / SZ / TL / GL / CG / EL / AL / IL / DL / PL`)** (`npx @caustic-ui/cli plan "<screen>"`, `archetypes`, `compose`, `grammar`, `@caustic-ui/catalog/grammar.md`, `@caustic-ui/catalog/archetype-graph.json`):

1. **Frame the viewport with `AppShell`** (`flat`, `inset`, or `connected` chrome, `AppShellRail`, `AppShellSidebar`, `AppShellAside`, responsive mobile `Sheet` below `900px`).
2. **Arrange domain-agnostic geometry with the Core Layout Primitives** (`page-container`, `bento-grid`, `split-layout`, `auto-grid`, `resizable-split`, `scroll-rail`, `cover`, `aspect-frame`, `masonry-grid`, `overflow-cluster`, `switcher`).

**Mood Invariants vs. Creative Degrees of Freedom (`CG`):**
- **Never violate the 6 Mood Invariants:** (1) monochrome ink first, (2) at most one solid button per viewport band, (3) opaque 4-step matte surfaces (`bg-sunken -> bg -> surface -> surface-raised`), (4) 1px hairline diagram grammar, (5) calm typography: `400`/`500`, and the emphasis weight only inside body text, and (6) identity hues: objects told apart by colour take category hues in a fixed order, keep their hue everywhere, and are never more than the hues there are.
- **Vary freely across screens:** choose and pace the sections (`npx @caustic-ui/cli archetypes --unit section` lists them), alternate `M1 Unframed` / `M2 Standalone Matte` / `M3 Framed Bento Shell` bands, pick Product Default / Spacious / `data-density="compact"` density, and use the 9 category hues wherever classification aids scanning.

### 6.3 Adapting a component

Follow the least-invasive order:

1. **Use style axes** (`variant`, `size`, `radius`) first.
2. **Swap content via slots and compound parts.**
3. **Use `className` only for outer layout placement** (width, grid/flex track placement) using token utilities.
4. **Never override internal shape** (colors, inner padding, typography step, or internal radius)—that breaks contrast, state layers, and coupled size families.

### 6.4 When no component fits

| Situation | What to do |
|---|---|
| Existing components can work together | Compose them; do not create a new component. |
| A composite is close, but its layout must differ | Drop down to the primitives it uses and assemble them directly rather than bending the composite. |
| No suitable primitive exists | Build the smallest part directly using semantic tokens and flex/grid; note why existing components did not fit. |
| A composition repeats across screens in one app | Extract a local component in your product codebase. |
| A reusable primitive with its own behavior/a11y contract belongs in Caustic | Propose and implement it following [CONTRIBUTING.md](../.github/CONTRIBUTING.md). |
