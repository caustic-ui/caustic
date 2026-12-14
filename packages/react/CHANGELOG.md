# @caustic-ui/react

## 2.0.0-alpha.2

### Minor Changes

- 52b330e6: New `Tree` and `TreeItem`: a hierarchy of rows that open and close (such as files and folders) with controlled/uncontrolled selection (`value`, `expanded`), `sm`/`md` density, indent guides, leading `icon`/`openIcon`, `end` slot, `branch`/`loading`/`muted`/`disabled` rows, and full ARIA tree keyboard navigation + typeahead.
- 253abd2e: New `PortalContainerContext` and `usePortalContainer` so floating layers (`Menu`, `Select`, `Popover`, `Tooltip`, `Dialog`, `Sheet`, `CommandPalette`, `DatePicker`, `Combobox`, `SuggestionList`, `ColorPicker`) mount inside a scoped subtree when provided.
- 253abd2e: Export `ColorTrackSlider`, `ColorTrackSliderProps`, and `ColorTrackSliderFieldOptions` publicly from `@caustic-ui/react`.
- c0f74871: Add localizable `labels` (`accept`, `reject`, `added`, `removed`) on `CodeDiff`, `signLabel` on `CodeDiffLine`, and `extraActions` / `acceptLabel` / `rejectLabel` on `CodeDiffHunk` (#138, #139).
- c0f74871: Fix `ResizableSplit` primary pane remounting and 8px drag/paint track drift, add single-pane full-width grid handling, pixel bounds (`minPrimaryPx`, `maxPrimaryPx`, `minSecondaryPx`, `maxSecondaryPx`, `sizePx`, `defaultSizePx`, `onSizePxChange`), and `sizedPane="secondary"` / `collapsed` support (#136).
- 75c337e9: Add `disabled`, `titles`, and `countLabel` to `PageIndicator` (#128), `triggerProps` and `buttonSize="inline"` to `InfoTip` (#129), and `groups`, `notice`, `footer`, and `Home`/`End` navigation to `SuggestionList` (#130).
- 68d247f2: Add `Terminal` (`TerminalHeader`, `TerminalViewport`, `TerminalStatus`), `readTerminalTheme`, and `useTerminalTheme` (#142).
- 64683600: Add `BranchGraph` (`BranchGraphTrunk`, `BranchGraphLane`, `BranchGraphCommit`, `BranchGraphFold`) with `grouped` and `interleaved` layouts, SVG fork/merge curves, token-driven lane colors, and roving-tabindex keyboard navigation (#143).
- d0ec772b: Add explicit container-scoped modal support (`container` prop) on `Dialog` and `Sheet`, inerting only sibling children inside the container while keeping the rest of the page interactive, and align side `Sheet` width (including `inline`) with `size` (#107).
- d0ec772b: Add `FloatingPanel` non-modal overlay composite (`aria-modal="false"`, no backdrop or focus trap) with docking, draggable header positioning, collapse toggle, configurable `onEscape`, `container` scoping, and focus return (#102).

### Patch Changes

- a4c42943: Resolve overlay containment, `AppShell`/`Popover`/`ScrollRail` sizing, and Wave 2 `BranchGraph` accessibility defects.
- Updated dependencies
  - @caustic-ui/tokens@2.0.0-alpha.2
  - @caustic-ui/icons@2.0.0-alpha.2

## 2.0.0-alpha.1

### Minor Changes

- 14f1300: `AgentRequest` gains `busy` and `busyLabel`, `footerStart`, `icon`, a `badge` that accepts any node, and `AgentRequestAction` gains `disabled`.
- 75f75c0: `AppShell` breakpoints (900px sidebar, 1280px aside) are now container queries on the shell's own width instead of viewport media queries, so an embedded shell or a scaled root (CSS zoom) lays out against the width it actually has. `AppShell` renders one extra wrapper (`data-slot="app-shell-frame"`) that is the query container; give the shell a definite width, since a shrink-wrapped parent collapses an inline-size container. `AppShellSidebarTrigger` decides between the docked sidebar and the Sheet from that same width.
- b5c9252: `Card` `asChild`: the child element is the card (an `li` in a `ul`, an `article`), so a card in a list needs no wrapper. There is no independent `gap` axis: `size` sets the inset and the gap together; for a different inner rhythm put the groups in a `grid gap-*` of their own.
- 38fcc36: `CodeBlock` accepts `children` (pre-highlighted or streamed content, with `text` still the clipboard source), an optional `language` header row that holds the copy button, and `streaming` (`aria-busy`).
- 3f304fb: `CodeDiff` `wrap`: long lines wrap anywhere instead of scrolling the diff sideways, and the line number, sign and comment button stay on the first line of a wrapped line.
- 0708596: `Combobox` (popup mode) gains `popupWidth="trigger" | "content"`; `content` grows the panel to the widest option.
- d2444d7: `Composer` gains `onInputKeyDown` and `onInputPaste` (called before the built-in handling, `preventDefault` takes the key) and `allowEmptySend` for attachment-only messages.
- 892f215: `Dialog role="alertdialog"` now ignores outside presses (Escape still closes) and starts focus on the first footer button or the element marked `data-autofocus`.
- 627f34a: New `InfoTip`: an info icon button that opens a short help panel on press, built from `IconButton` and `Popover` (so it never opens on hover, closes on Escape and outside press, and returns focus to the button). `label` names the button and the panel. The `SettingsRow` `info` and `SectionHeader` slot docs already pointed at it.
- 8b3e8da: `ListDescription` `valueWrap` (and `ListDescriptionRow valueWrap`): values wrap over several lines instead of truncating to one, and each term aligns to the first line of its value. The value cell is now a `div`, so a `ul` fits inside it. `termWidth="xs"` is a 64px term column.
- 23626ac: `ListRowButton` `lead`: lead content wider than an icon (a `Badge`, a kind chip) with auto width, before the title and after any `icon`, so the reading order is kept. Unlike the decorative `icon`, it is read by assistive tech.
- 3b311d6: `MenuItem` with `role="menuitemradio"` or `role="menuitemcheckbox"` now draws its own selection mark: a trailing check when `selected`, and an empty box of the same size when not, so the end content lines up across the items. Items that already draw their own check in `end` or `icon` should drop it.
- e066f6c: `MenuItem` gains `description`: a one-line caption after the label on the same baseline, as in `Combobox` options.
- 383f71a: `Message` gains `variant="ghost"`: no face, no edge and no inset, so an agent reply reads as prose on the page.
- cb624b3: New `PageIndicator`: a compact pager for a card that pages through a few items. One pressable bar per page (the current bar wide, a done bar filled, an open bar hollow), optional previous and next buttons and an "n / total" count, with arrow-key, Home and End navigation. It is not progress: pages can be done in any order.
- 1ccac7d: `Progress` `tone="category"` with `category` (1 to 9 or a kind, the same keys as `Badge`): the fill takes the category hue for a bar or a ring that is coloured by what it measures, and the track stays neutral. A status tone is still the way to say "close to the limit". The `block` kind fills with the ink.
- 604bc60: `Separator` gains `labelStyle="text"`: a sentence-case label for event lines in a transcript (the default stays the uppercase kicker).
- 0adb75f: `SettingsList` gains `variant="bare"` (header only, children untouched). `SettingsRow` gains `leadReveal="hover"` and its `children` are now optional for read-only rows.
- 431b6e4: `SidePanel` gains `frame` (sunken frame fill, flush, no stage-side hairline, for use beside the stage of `AppShell variant="inset"`), and `dividers` now accepts `"header"` and `"footer"` as well as a boolean.
- af7be72: New `SuggestionList` and `suggestionInputProps`: a listbox of suggestions (slash commands, mentions) that opens above or below an existing `Textarea`, `Input` or `Composer` while the user types in it. DOM focus stays in the field, Up, Down, Enter, Tab and Escape on the field drive the list, and the caller controls `open`, `activeIndex`, `onSelect` and `onOpenChange`, so trigger rules stay in the app. Options are the `Combobox` option rows (`leading`, `description`, `meta`, `badge`).
- 7dea6e2: `Table` gains `fit="content"`, which drops the 560px minimum width so a small table fits a narrow container.
- 7f95c5e: New `TextLink`: an inline text link for an action inside a sentence. It is a `<button>` by default and styles the child with `asChild` (an anchor or a router link). It has no control box, so it keeps the line height and baseline of the text around it; it keeps a hairline underline at rest and `quiet` keeps the sentence colour. `caustic check` now suggests `TextLink` for a raw `<button>` as well.
- ecca8f1: `Textarea` gains `variant="bare"` (no face, edge, focus halo or padding) for use inside another focusable box. The focus rule for text fields and the `Composer` shell is documented.
- 8db4c84: `ToolCall` gains the `badge`, `tags` and `below` slots, `compact` and `quiet` rows, and `verbKind="name"` for a raw tool name.

### Patch Changes

- 9e5b139: `Dialog role="alertdialog"` skips disabled candidates when it places first focus, so a disabled first footer button no longer leaves focus outside the dialog.
- ce964d7: Category `Badge` and `Chip` with `variant="outline"` or `"ghost"` read in dark: they use the new per-theme `category-<hue>-text` token instead of `category-<hue>-ink`, which has one dark value in both themes and is meant for a pale face. Adds the `category-<hue>-text` tokens (with contrast rules on `surface` and `surface-raised`) and `categoryTextClass`.
- 1a688a1: `EmptyState` `media` no longer sizes every descendant `svg` as an icon. A Caustic icon (`svg[data-icon]`) still takes the size's icon step; any other inline svg is an illustration and keeps its own size.
- 40d22bd: `ListDescriptionRow` takes a `copyLabel` prop (a string, or a function of the term) for the copy button's accessible name, so it can be translated. The default stays "Copy <term>".
- 2ebcc61: `Message` keeps wide children (long URLs, `pre` blocks) inside its column (`min-w-0` and a `minmax(0, 1fr)` track on the root and the body). The `Chip` label shrinks and truncates with an ellipsis. `SettingsRow` no longer renders an empty notes block, or its 8px gap, when `notes` renders nothing.
- d34cbdb: `NavListGroup` takes a `count` prop that renders inside the heading row, at its end and before the heading action, so it needs no `ms-auto` from the consumer.
- 2ec9c98: `SuggestionList` renders the option `badge` at the end of the row (`data-slot="suggestion-list-badge"`), as the `Combobox` option row does. It was documented but dropped.
- c3fa3fb: `SuggestionList` no longer chooses an option on the Enter that commits an IME composition (`keyCode` 229), on `Shift+Enter`, `Cmd/Ctrl+Enter` or `Shift+Tab`: those keys reach the field untouched. `onSelect` receives a second argument, the trigger (`"enter"`, `"tab"` or `"press"`).
- 9b37652: `Table` with `variant="ghost"` no longer paints its header `bg-bg` when the table grows with its rows, so it shows no band inside a `Popover`, `Card` or other surface. The header takes the opaque fill only when `maxHeight` is set and rows scroll under it (the scroll area then carries `data-sticky-header`).
- e0032b1: `Textarea` with `variant="bare"` draws nothing of its own in any state: the disabled fill and edge, the invalid edge and the forced-colors border and focus outline now apply to `outline`, `soft` and `ghost` only. The surrounding box owns those states.
- 3470dbe: `SegmentedControl`, `Tabs` and `ToggleGroup` no longer re-render forever in a DOM without layout (jsdom, linkedom): a measured box with a non-finite value now counts as no indicator.
- Updated dependencies [ce964d7]
- Updated dependencies [5e2170e]
- Updated dependencies [b92969d]
- Updated dependencies [daafb09]
  - @caustic-ui/tokens@2.0.0-alpha.1
  - @caustic-ui/icons@2.0.0-alpha.1

## 2.0.0-alpha.0

### Major Changes

- Pre-release Caustic 2.0.0-alpha.0 (next): 3-axis Archetype Knowledge Graph (`tier`, `family`, `topology.kind`, `flowAxis`, directional slot mixes), 3-Hop CLI & MCP discovery (`discover` / `discover_components`, `archetypes` / `list_archetypes`, `compose` / `compose_archetypes`), React 19 RSC `'use client'` boundaries & ref/style composition hardening, strict AST/CSS `caustic check` parity, and lockstep documentation/showcase fixes.

### Patch Changes

- Updated dependencies
  - @caustic-ui/tokens@2.0.0-alpha.0
  - @caustic-ui/icons@2.0.0-alpha.0

## 1.2.0

### Minor Changes

- Polar monochrome renewal, Design Grammar v2, dedicated MIT `@caustic-ui/icons` package, unified Electron-ready `AppShell`, and 11 core layout primitives:
  
  - **New package `@caustic-ui/icons`**: 330 dedicated geometric glyphs engineered on a 24x24 optical grid with G2 squircle geometry and optical weight emphasis (`muted`, `default`, `selected` / Optical Solid), replacing `@solar-icons/react` and `lucide-react` with zero runtime dependencies.
  - **Unified `AppShell`**: Absorbs `DualRailShell` via optional `AppShellRail`, adds desktop/Electron connected chrome (`variant="connected"`, `headerSpan="full"`, `trafficLightInset`, `AppShellHeader draggable`), and exports standalone `AppShellSidebarTrigger`, `AppShellAsideTrigger`, and `useAppShell()`.
  - **Core Layout Primitives (11)**: Consolidates Core structural layout primitives to `PageContainer`, `BentoGrid`, `SplitLayout`, `AutoGrid`, `ResizableSplit`, `ScrollRail`, `Cover`, `AspectFrame`, `MasonryGrid`, `OverflowCluster`, and `Switcher`. Domain-specific shells and SaaS templates move out of Core.
  - **Polar Design Grammar v2 (`CL`/`SL`/`TL`/`GL`/`PL1–PL6`)**: Compiled pure-TypeScript grammar SSOT (`grammar.json`, `DESIGN.md`, `llms.txt`), semantic `--cs-page-*` / `--cs-shell-*` layout tokens, normalized 400/500 typography, concentric squircle geometry, and expanded `caustic check` / `caustic grammar` / MCP tooling.
  - **Zero-Redistribution Pure-MIT Fonts & `caustic fonts` Helper**: Removes bundled font binaries (`SUIT-Variable.woff2`, `OFL.txt`, `fonts.css`) and `tokens-fonts` from `@caustic-ui/tokens` and the registry so all five packages ship 100% pure MIT with zero remote `@import` calls; exports `fontHref`, `suitFontHref`, and `hangulUnicodeRange` from `@caustic-ui/tokens/tokens`; adds `caustic fonts [cdn|local|next|system]`, `caustic init --fonts`, and structured font setup guidance in `caustic mcp` and `SKILL.md`.
  - **Migration notes**:
    - Replace `@solar-icons/react` or `lucide-react` icon usages with `@caustic-ui/icons` or `@caustic-ui/react/icons`.
    - Use unified `<AppShell>` (with optional `<AppShellRail>`) instead of removed `DualRailShell`, `TopNavShell`, or `CanvasShell`.
    - Removed extra emphasis tiers (`subtle`/`outline`) on `Button` in favor of the 3-tier `solid | soft | ghost` system, and simplified `List` variants to `grouped | ghost`.

### Patch Changes

- Updated dependencies
  - @caustic-ui/tokens@1.2.0
  - @caustic-ui/icons@1.2.0

## 1.1.0

### Minor Changes

- 3b1a307: Remove the looping agent utilities that no component uses: the `.cs-agent` ring and the `.cs-orb` orb (with `.cs-sm`, `.cs-lg`, `.cs-dot`) from the base CSS, and the `agent-rim` and `animate-agent` Tailwind utilities. Repeating motion is kept for indicators of running work, so the `orb` utility stays for running items.
  
  The agent pin of `CanvasComment` keeps its spectrum orb but no longer spins: the pin names the author, it is not running work.

### Patch Changes

- Updated dependencies [3b1a307]
  - @caustic-ui/tokens@1.1.0

## 1.0.0

### Major Changes

- First stable release, published under the `@caustic-ui` scope (packages were `@caustic/*` before 1.0).
  
  - 105 components, each shipped in the npm package and in the registry (`npx @caustic-ui/cli add <id>`), with `diff` and `update` for copied files.
  - `tone` only on status components and on button, icon-button, chip, checkbox, switch, slider and radio-group; `shadow` only on floating components and the surface components listed in PRINCIPLES (B14); `font-mono` only for code.
  - `caustic check` covers tokens, props, composition, motion and accessibility, and reads copied Caustic files in an app.
  - Agent context: `llms.txt`, one markdown file per component, `caustic prompt`, `caustic info`, `caustic init --client`, `caustic plan`, an MCP server and `DESIGN.md`.
  - Docs site and hosted registry: https://rengod95.github.io/caustic/.
  - Dark secondary text is lighter (gray-300 0.72 to 0.76).

### Patch Changes

- Updated dependencies
  - @caustic-ui/tokens@1.0.0

## 0.1.0

First packaged release: ESM build with type declarations, the Caustic registry (`caustic add`), and shared versioning through changesets.
