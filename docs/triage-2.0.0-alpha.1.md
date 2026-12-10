# Triage of the 2.0.0-alpha.1 enhancement requests

Every open `enhancement` issue after the 2.0.0-alpha.0 release was read against [PRINCIPLES.md](PRINCIPLES.md), [FOUNDATION.md](FOUNDATION.md), the contributor rules `B1` to `B27` in [CONTRIBUTING.md](../.github/CONTRIBUTING.md), and the component source and catalog guidance. Each request got one verdict:

- **intended**: the current behaviour is a deliberate 2.0 decision. The issue is closed with the existing replacement.
- **reframe**: the need is real but the proposed API fights the design. The issue is rewritten and the reframed solution is built.
- **gap**: a real gap, built as proposed or improved.
- **split**: the issue mixes several requests; each part gets its own verdict.

The milestone for all of them is `2.0.0-alpha.1`.

| Issue | Verdict | Reason | Planned change |
|---|---|---|---|
| #32 Dialog alertdialog | reframe | The confirm case is a plain `Dialog` on purpose (B7, "different behaviours, different components"; `role="alertdialog"` is already passed through). The confirm tone is already `Button tone`. The accessibility contract (outside press ignored, initial focus on the safe action) is a real gap. | `Dialog role="alertdialog"` ignores outside press and focuses the cancel action first. No new component, no `DialogAction`. |
| #34 `prefers-contrast: more` | gap | FOUNDATION "Contrast verified at build time" lists no high-contrast branch and "Not covered" names it as open. | Token build emits a `prefers-contrast: more` branch for both themes, checked by `tokens:check`. |
| #36 Combobox popup width | reframe | The popup is as wide as its trigger on purpose (it is the Menu surface; steps `sm/md/lg` would add a second width scale, B4). Long option labels are a real need. | `popupWidth="trigger" \| "content"` on `Combobox`. |
| #37 SettingsRow hover-revealed action | gap | `List` has `rowActions="hover"`; the row has the `lead` slot but no reveal. Naming an internal group in consumer CSS is what PRINCIPLES 6.3 forbids. | `leadReveal="always" \| "hover"` on `SettingsRow`. |
| #38 SettingsList with self-drawn children | reframe | The surface and the row inset are the design (BL1 to BL3). A table inside a surface is a card in a card, so the answer is a variant that draws only the header. | `SettingsList variant="bare"`: header, then children untouched. |
| #39 `InfoTip`, Tooltip surface and press | reframe | B26: a popover never opens on hover and a tooltip is never interactive, so a hover, focus and press hybrid is out, and `Tooltip` keeps one inverse bubble. The docs of `SettingsRow.info` and `SectionHeader` point at an `InfoTip` that does not exist. | Export `InfoTip`: an info `IconButton` that opens a `Popover` on press. `Tooltip` is unchanged. |
| #42 Composer and Textarea | split | Four requests. Textarea event access and attachment-only send are gaps. A `Textarea` footer is intended (`Composer` is that composite). A ring-free embedded field and the focus rule go to #66. | #42 keeps the `Composer` parts: `textareaProps`, send with attachments only. #66 gets `Textarea variant="bare"` and the focus rule. `Textarea` `footer` is closed as intended. |
| #43 Restore 1.0 axes | split | See the seven rows below. | Closed. Two follow-ups: #64 (Message ghost) and #65 (NavListGroup count bug). |
| #43a field family `size="xs"`, `Table size="xs"` | intended | SZ1 and PRINCIPLES 4.1: fields run `sm \| md \| lg`; `data-density="compact"` makes `sm` 28px. | None. Use density. |
| #43b `Badge variant="solid"` | intended | `solid` is reserved for CTAs (PRINCIPLES 4.1). | None. Use `outline` or a `tone`. |
| #43c `Timeline` tone, note, author | intended | `Timeline` is single-design (PRINCIPLES 4.1, B3). | None. Use `marker` (`Avatar`), `quote`, `detail`, `running`, `icon`. |
| #43d `Message author` | reframe | `message.variants.ts`: who is speaking is the parent's business. The real gap is that no variant draws prose without a face. | #64: `Message variant="ghost"`. |
| #43e `SidePanel preset="inspector"` | intended | `SidePanel` has no `variant`; width and density are axes already. | None. Use `size` and `defaultWidth`. |
| #43f two-line `ListRowButton` and `NavListItem` | intended | The guidance keeps titles to one line and puts detail in `meta` or `value`. | None. |
| #43g `NavListGroup count` | split | A plain bug. | #65. |
| #44 SettingsRow optional children | gap | The row already omits the control column when there is no child; only the type forces a dummy child. | `children?: ReactNode`; test that the row height and hover band stay. |
| #45 AppShell threshold and rail | split | A configurable `collapseAt` is intended: breakpoints are fixed by `PL1` to `PL6`. The icon rail already exists as `AppShellRail`, and `SidePanel` already composes inside `AppShellSidebar`. The scaled-root problem is real, because a media query ignores root zoom. | #45 is rewritten to the container-query change: the shell breakpoint follows the shell width. The other two parts are explained in a comment. |
| #46 SidePanel frame surface | reframe | `SidePanel` is single-design and `attached` is a structural prop (B5). A frame surface is structure, not emphasis. | `frame` boolean on `SidePanel`: sunken, no stage-side hairline, focus offset set. |
| #47 dark `bg-sunken` and `bg-stage` | reframe | FOUNDATION defines four strictly ordered steps (`bg-sunken < bg < surface`), and dark `bg-sunken` equals `bg`, which breaks it. A fifth `bg-stage` would add a surface step that the model says it does not have (the inset stage is `bg`). | Darken dark `bg-sunken`. No `bg-stage`. |
| #48 `layout-section-gap` rule | gap | `SL1`: siblings are spaced by the parent `gap`. The check enforces sibling margins but not a missing gap. | New warning rule `layout-section-gap`, with its reference entry. |
| #49 SidePanel dividers split | gap | A single boolean mixes two independent hairlines. | `dividers` accepts `boolean \| "header" \| "footer"`; default unchanged. |
| #51 MenuItem two lines | reframe | One-line rows are the system (SZ1 option row heights). `Combobox` already shows a label with a description on one baseline. Menu should match that, not grow a wrapping row. | `MenuItem description`: same one-line label and description pattern as `Combobox`. |
| #52 Suggestion list on an existing textarea | gap | `Combobox` owns its `Input`; `CommandPalette` is a dialog; `Select` and `Menu` take focus (B13, B7). | New `SuggestionList` primitive, controlled by the caller. |
| #53 CodeBlock children, language header, streaming | gap | `CodeBlock` is text-only today. The copy text must stay explicit. | `children`, `language`, `streaming`; `text` stays the clipboard source. |
| #54 Separator sentence label | reframe | The kicker is the Separator's heading voice (TL kicker rules). A sentence line is a second voice, so it is an axis, not a restyle. A quieter line (`line`) is a second hairline weight and stays out: `Separator` has one canonical hairline. | `labelStyle="kicker" \| "text"`. |
| #55 inline text link | reframe | `variant` changes the look only (B5) and every `Button` variant is a control box. An inline link is a different behaviour (B7). | New `TextLink` primitive (`asChild`), not `Button variant="link"`. |
| #56 Table 560px minimum | split | `size="xs"` is intended (see #43a). Content-width tables are a gap. | `Table fit="content"`; `560` stays the default. |
| #59 ListDescription flush and termWidth | intended | Both already exist in alpha.0: `flush` and `termWidth="auto" \| "sm" \| "md" \| "lg"`. | None. Closed with an example. |
| #61 ToolCall slots | reframe | Slots are the composite's extension point (PRINCIPLES 2.2). `tone` is not allowed on `ToolCall` (B11) and a structural choice is its own prop (B5), so the axes are named differently. | `badge`, `tags`, `below` slots; `compact`, `quiet` booleans; `verbKind="text" \| "name"`. |
| #62 AgentRequest | split | `busy`, `footerStart` and `icon` are gaps. Several header badges are covered by a `badge` node (B13: the caller composes `Badge`). A height cap is intended: put long content in `ScrollArea`. | `busy`, `AgentRequestAction disabled`, `footerStart`, `icon`, `badge` as a node. |
| #63 compact page indicator | gap | `Pagination` pages data and `Stepper` shows progress. A pressable in-card pager is a distinct behaviour (B7). | New `PageIndicator` primitive. |
| #64 Message ghost | reframe | Split from #43. | `Message variant="ghost"`. |
| #65 NavListGroup count | bug | Split from #43; fixed by the bug track. | |
| #66 Textarea bare and focus rule | reframe | Split from #42. `PickerTrigger` already has `bare`. | `Textarea variant="bare"`; document the focus rule. |

## #72 Radius tokens scale for squircle, plain CSS gets the wrong shape

Verdict: gap. The scale is intended (a squircle reads smaller than a circular arc of the same radius), but the token set gave plain CSS no way to ask for the matching shape. Fix: `--cs-corner-shape` (`squircle` where supported, `round` elsewhere) is emitted next to `--cs-corner-scale`, and FOUNDATION documents the pairing `border-radius: var(--cs-radius-*); corner-shape: var(--cs-corner-shape)`. A CSS lint rule for the missing pairing is left out: `caustic check` does not parse consumer CSS files.

## Second batch

| Issue | Verdict | Reason | Planned change |
|---|---|---|---|
| #90 `EmptyState` media sizes every svg | gap | The icon step is meant for Caustic icons; an inline illustration is a different mark and must keep its size. | Icon sizing applies to `svg[data-icon]` only. |
| #98 `CodeDiff` wrap | gap | One long line scrolls the whole diff sideways in a narrow column. Wrapping is a structural switch, not a look (B5). | `CodeDiff wrap`: lines wrap anywhere, number and sign stay on the first line. |
| #99 `ListDescription` multi-line values | gap | One truncated line is the default and stays; a value that needs several lines has no path. | `valueWrap` (list and row), value cell is a `div`; `termWidth="xs"` (64). |
| #101 `MenuItem` radio and checkbox mark | gap | The variants already describe a trailing check, but nothing draws it. | Checkable items draw a trailing check, or an empty box of the same size. `MenuRadioGroup` is not added: `selected` per item wires a set. |
| #102 non-modal floating panel | later | A draggable or docked panel with focus return and Escape collapse is a new composite (B7): it needs its own design pass (placement, drag, docking), not a prop on `Dialog` or `Popover`. Too large for alpha.1. | Stays open for a later release. |
| #104 `ListRowButton` leading slot | gap | `icon` is a fixed 16px box by design, so a badge or kind chip has no place before the title. | `lead` slot: auto width, aligned to the first line, next to `icon`. |
| #106 `Progress` category colour | gap | `Badge` and `Chip` take `tone="category"`; a usage bar coloured by what it measures cannot use a status tone without changing its meaning. | `Progress tone="category" category`, same keys as `Badge`, neutral track. |
| #107 `Sheet` and `Dialog` inside a container | later | Scoping modality to a region changes the focus trap, the inert region and the backdrop, and needs its own design. | Stays open for a later release. |
| #109 `Card` gap axis and `asChild` | split | `size` sets the inset and the gap together on purpose (one rhythm per size); an independent `gap` axis would add a second spacing scale (B4). `asChild` is a real gap: a card in a `ul` needs an `li` wrapper. | `asChild` on `Card`. Different inner rhythm: put the groups in a `grid gap-*` of their own. |

Closed by the bug track and not triaged here: #97, #108.

## #72 Radius tokens scale for squircle, plain CSS gets the wrong shape

Verdict: gap. The scale is intended (a squircle reads smaller than a circular arc of the same radius), but the token set gave plain CSS no way to ask for the matching shape. Fix: `--cs-corner-shape` (`squircle` where supported, `round` elsewhere) is emitted next to `--cs-corner-scale`, and FOUNDATION documents the pairing `border-radius: var(--cs-radius-*); corner-shape: var(--cs-corner-shape)`. A CSS lint rule for the missing pairing is left out: `caustic check` does not parse consumer CSS files.
