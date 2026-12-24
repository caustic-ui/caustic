# Changelog

Each package keeps its own CHANGELOG.md; the five published packages ([@caustic-ui/react](packages/react/CHANGELOG.md), [@caustic-ui/tokens](packages/tokens/CHANGELOG.md), [@caustic-ui/icons](packages/icons/CHANGELOG.md), [@caustic-ui/catalog](packages/catalog/CHANGELOG.md), [@caustic-ui/cli](packages/cli/CHANGELOG.md)) share one version.

## 2.0.0-alpha.3 (next)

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
