# Changelog

Each package keeps its own CHANGELOG.md; the five published packages ([@caustic-ui/react](packages/react/CHANGELOG.md), [@caustic-ui/tokens](packages/tokens/CHANGELOG.md), [@caustic-ui/icons](packages/icons/CHANGELOG.md), [@caustic-ui/catalog](packages/catalog/CHANGELOG.md), [@caustic-ui/cli](packages/cli/CHANGELOG.md)) share one version.

## 2.0.0-alpha.5 (next)

Two versions side by side, audit on an open page, and no English of our own on screen.

- **`CodeDiff layout="split"`** shows the old text on the left and the new text on the right.
- **`caustic audit`** measures a page that is already open (`--cdp`), for example behind a sign-in, at the window sizes you choose (`--viewport`), and names the rules that did not run.
- **Text:** components show marks and numbers where they had English words, except on buttons that would be empty without a word. The built-in texts can be set, and `Calendar` and `DatePicker` take a `locale`.
- **A selected row:** soft parts, status and category badges, and switches can be seen inside it.
- **Focus:** closing a `Dialog` keeps the selected tab, and a region that was hidden is no extra tab stop when it shows again.
- **Spacing:** new roles `code-body` and `anchor-popup`, and one-sided padding (`pb-cell`) for `cell`, `bar` and `bubble`.
- **New props:** `NavListItem itemProps` and `Table rowActionsLabel`. `caustic check` leaves hand-drawn charts alone.

Breaking: `InfoTip` is removed; use a `Tooltip` for a short extra hint and a `Popover` for help that touch users must be able to read. `Pagination`, `Calendar`, `DatePicker` and other components no longer write English words by default. The package CHANGELOGs have the code that brings the words back.

## 2.0.0-alpha.4

Archetypes are frames, sections and modules, and `caustic plan` says what to put in every slot.

- **32 archetypes in one form:** 5 frames, 10 sections and 17 modules. Each has a nested layout and a method: why it has this shape, what to keep and what may vary.
- **`caustic plan`** lays out the parts a request lists, with a first pick and the reason for every slot. When words are not enough, it lists what each archetype is best for, and `--use <id,...>` lays out your choice.
- **High contrast:** in forced colours and with `prefers-contrast: more`, every control keeps its edge, its chosen state and its focus.
- **Focus:** `Dialog` and `Sheet` give the focus back without a `trigger`, `data-autofocus` sets the first focus, and a parent that clips no longer cuts the focus band.
- **Small windows:** a long `Menu` stays inside the window and scrolls, and the actions of `SectionHeader`, `Alert` and `SettingsList` go under the text when there is no room beside it.
- **New:** `NavListItem rowActions`, `Switcher alignParts`, `ListDescription copyLabel` and the icon `FolderGit`.

Breaking: the archetype data, the arguments of `archetypes`, and the JSON of `plan` and `compose` changed with the new form, and archetype packs in the old form are refused. Rows inside another surface now start on the line of its title. The package CHANGELOGs say what to write instead.

## 2.0.0-alpha.3

Design Grammar 2.1. This release changes how most screens look.

- **Emphasis** rises by fill: `ghost`, `soft`, `solid`. Fields, `Alert`, `Table` and `CodeDiff` are filled by default instead of outlined; `variant="outline"` brings the line back.
- **Spacing** is named by what it separates (`gap-sections`, `gap-label-value`, `p-card`), and `data-density` (`compact`, `spacious`) now changes spacing as well as heights.
- **Keyboard focus** is one line on every control.
- **Type and icons:** words emphasised in body text use weight 600, and an icon takes its size from the text beside it.
- **`caustic audit <url>`** measures a running app in a browser. `caustic check` has new rules, and fewer wrong findings.
- **`BranchGraph`** keeps the colour of each lane when other lanes come and go.

Breaking: `ContextAnalytics` is removed. `grammar.json` 2.1.0 names tokens and roles where it had pixel fields. Archetype packs must name spacing by role. `--cs-space-bar` is now `--cs-space-bar-x` and `--cs-space-bar-y`. The package CHANGELOGs say what to write instead.

## 2.0.0-alpha.2

New components: `Tree` (`TreeItem`), `Terminal` (`TerminalHeader`, `TerminalViewport`, `TerminalStatus`, `useTerminalTheme`, `readTerminalTheme`), `BranchGraph` (`BranchGraphTrunk`, `BranchGraphLane`, `BranchGraphCommit`, `BranchGraphFold`), `FloatingPanel` (non-modal floating overlay), and public `ColorTrackSlider` + `PortalContainerContext`. Enhancements and fixes across `CodeDiff` (localized decision/sign labels, hunk `extraActions`), `ResizableSplit` (pixel bounds/sizing, `sizedPane`, collapsible secondary pane without remounting primary, drag/paint chrome sync), `Dialog` & `Sheet` (explicit `container`-scoped modal with sibling-only `inert` and size-aligned side `Sheet` widths), `PageIndicator` (`disabled`, `titles`, `countLabel`), `InfoTip` (`triggerProps`, `buttonSize="inline"`), `SuggestionList` (`groups`, `notice`, `footer`, `Home`/`End`), plus overlay containment and Wave 2 a11y fixes. Tokens: 17 contrast-verified `--cs-color-terminal-*` ANSI & selection tokens, `--cs-font-terminal`, live paper/ink/hue/shadow `:root` theme inputs, `contrast.json` hue sweep, and `@caustic-ui/tokens/theme-input`. Catalog & CLI: `caustic icons` CLI + `find_icons` MCP search, AST-based `caustic show` API extraction, compact `grammar.md`, advisory grammar check rules, archetype pack overlay (`overlayArchetypePacks`), `template` registry items with bearer token auth, and core archetypes `credential-entry-surface` & `threaded-prompt-stream` (119 components, 14 archetypes). Per-package details are in each package's CHANGELOG.md.

## 2.0.0-alpha.1

Closes the alpha.1 milestone. New components: `InfoTip`, `SuggestionList` (a suggestion list anchored to an existing field) and `PageIndicator`. Wider slots and axes on `AgentRequest`, `AppShell` (container queries), `Card` (`asChild`), `CodeBlock` (`children`, `language`, `streaming`), `CodeDiff` (`wrap`), `Combobox` (`popupWidth`), `Composer`, `Dialog` (`role="alertdialog"` with outside-press guard and first focus), `ListDescription` (`valueWrap`), `MenuItem`, `Message`, `NavListGroup`, `Progress` (meter and category tone), `Separator` (`labelStyle`), `SettingsList`, `SidePanel` (`frame`, split dividers), `Table` (`fit`), `Textarea` (`bare`) and `ToolCall`. Tokens: the dark neutral ladder is re-spaced so `bg-sunken` sits below `bg`, `category-<hue>-text` steps, an increased-contrast branch (`prefers-contrast: more`) and the `--cs-corner-shape` token. `caustic check` gains layout and token-ladder rules. Fixes keyboard and IME handling in `SuggestionList`, bare `Textarea` state faces, the ghost `Table` header and alertdialog focus with disabled buttons. Per-package details are in each package's CHANGELOG.md.

## 2.0.0-alpha.0

Introduces the 3-axis Composition Archetype Knowledge Graph (`tier`, `family`, `topology.kind`, `flowAxis`, directional `contains`/`nest-inside`/`stack-band`/`companion-pane` mixes) and 3-Hop CLI/MCP discovery (`discover` / `discover_components`, `archetypes` / `list_archetypes`, `compose` / `compose_archetypes`), adds `'use client'` boundaries and React 19 `ref`/handler/style hardening across `@caustic-ui/react` and `@caustic-ui/icons`, aligns `caustic check` AST/CSS rules and `NON_COMPONENT_EXPORTS` parity, hardens registry CLI/MCP parameter validation, and fixes foundation docs and showcase alignment.

## 1.2.0

Introduces `@caustic-ui/icons` (330 custom MIT icons paired with semantic icon size tokens), upgrades `AppShell` with Electron-friendly dual-rail & connected header support, consolidates 11 core layout primitives (`PageContainer`, `BentoGrid`, `SplitLayout`, `AutoGrid`, `ResizableSplit`, `ScrollRail`, `Cover`, `AspectFrame`, `MasonryGrid`, `OverflowCluster`, `Switcher`), switches all five packages to a zero-redistribution 100% pure-MIT font architecture (`fontHref`/`suitFontHref`/`hangulUnicodeRange` + `caustic fonts` CLI/MCP helper), redesigns the docs & showcase site in Polar monochrome, and adds `caustic grammar` plus expanded `catalog` metadata.

## 1.1.0

Removes the looping agent utilities that no component used (`.cs-agent`, `.cs-orb`, `agent-rim`, `animate-agent`), and the `CanvasComment` agent pin no longer spins. See the tokens and react CHANGELOGs.

## 1.0.0

First stable release. The packages move from `@caustic/*` to `@caustic-ui/*`. See each package's CHANGELOG for the details.

## 0.1.0

First packaged release.
