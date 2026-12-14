# @caustic-ui/catalog

## 2.0.0-alpha.2

### Minor Changes

- 96246107: Emit `icons.json` bundle (`iconsPath`, `loadIcons`), add AST-based component API extraction, compact `grammar.md` emission, advisory grammar check rules, `proof`/`conversion`/`entry`/`state` archetype families, and core archetypes `credential-entry-surface` & `threaded-prompt-stream` (14 archetypes total).
- 68d247f2: Add catalog specs and metadata for `Tree`, `Terminal`, `BranchGraph`, `FloatingPanel`, and Wave 1–2 component updates (119 components total).

## 2.0.0-alpha.1

### Patch Changes

- 885d569: The size texts of `accordion`, `agent-request`, `alias-chain`, `caption`, `section-header`, `textarea`, `tooltip`, `well-card` and `list-description` state the sizes the components build (for example Accordion rows md 48 and lg 56, Caption md 14 / 20, Tooltip padding 4 and 8 at xs). A test now checks every size text in the catalog for numbers its component cannot produce.
- 34233af: The `table`, `card`, `message` and `popover` size texts state the sizes the variants build (for example Table rows sm 36, md 44, lg 48, xl 56). A drift test now checks the size text of nine components (empty-state, table, card, message, popover, badge, chip, switch, tabs) against their variants.
- 2027b50: The `empty-state` catalog text states the sizes and the icon tile the build uses (xs: padding 16, gaps 12 / 4, a 32 tile), and a new test checks the size text against `empty-state.variants.ts`.
- f9fa2e7: Clarify where the inline `SettingsRow` field step-down lives (one `:where(...)` rule in `caustic.css`) and add a browser test that a field in an inline row is 32px and in a stacked row 36px.

## 2.0.0-alpha.0

### Major Changes

- Pre-release Caustic 2.0.0-alpha.0 (next): 3-axis Archetype Knowledge Graph (`tier`, `family`, `topology.kind`, `flowAxis`, directional slot mixes), 3-Hop CLI & MCP discovery (`discover` / `discover_components`, `archetypes` / `list_archetypes`, `compose` / `compose_archetypes`), React 19 RSC `'use client'` boundaries & ref/style composition hardening, strict AST/CSS `caustic check` parity, and lockstep documentation/showcase fixes.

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

## 1.1.0

No changes in this release.

## 1.0.0

### Major Changes

- First stable release, published under the `@caustic-ui` scope (packages were `@caustic/*` before 1.0).
  
  - 105 components, each shipped in the npm package and in the registry (`npx @caustic-ui/cli add <id>`), with `diff` and `update` for copied files.
  - `tone` only on status components and on button, icon-button, chip, checkbox, switch, slider and radio-group; `shadow` only on floating components and the surface components listed in PRINCIPLES (B14); `font-mono` only for code.
  - `caustic check` covers tokens, props, composition, motion and accessibility, and reads copied Caustic files in an app.
  - Agent context: `llms.txt`, one markdown file per component, `caustic prompt`, `caustic info`, `caustic init --client`, `caustic plan`, an MCP server and `DESIGN.md`.
  - Docs site and hosted registry: https://rengod95.github.io/caustic/.
  - Dark secondary text is lighter (gray-300 0.72 to 0.76).

## 0.1.0

First packaged release: ESM build with type declarations, the Caustic registry (`caustic add`), and shared versioning through changesets.
