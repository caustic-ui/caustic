# Changelog

Each package keeps its own CHANGELOG.md; the five published packages ([@caustic-ui/react](packages/react/CHANGELOG.md), [@caustic-ui/tokens](packages/tokens/CHANGELOG.md), [@caustic-ui/icons](packages/icons/CHANGELOG.md), [@caustic-ui/catalog](packages/catalog/CHANGELOG.md), [@caustic-ui/cli](packages/cli/CHANGELOG.md)) share one version.

## 2.0.0-alpha.1 (next)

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
