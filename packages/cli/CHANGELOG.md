# @caustic-ui/cli

## 2.0.0-alpha.2

### Minor Changes

- 0c34497d: Add `overlayArchetypePacks(catalog, packs)` and `CAUSTIC_ARCHETYPE_PACKS` loading to merge archetype packs over the core archetype graph.
- eca9a899: Support `template` registry items and `CAUSTIC_REGISTRY_TOKEN` bearer authentication (enforcing HTTPS or localhost).
- 96246107: Add `caustic icons` CLI and `find_icons` MCP tool + `caustic://icons.json` resource, AST-based `caustic show --depth api` extraction, compact `grammar.md`, advisory grammar checks, and `pro/` registry routing.

### Patch Changes

- Updated dependencies
  - @caustic-ui/catalog@2.0.0-alpha.2
  - @caustic-ui/tokens@2.0.0-alpha.2

## 2.0.0-alpha.1

### Minor Changes

- ae51a78: New `caustic check` warning `layout-section-gap`: two or more `SettingsList`, `Card` or `WellCard` that are direct children of a plain container with no `gap-*` or `space-y-*` touch at 0px. Containers with a dynamic `className` or a props spread are skipped.

### Patch Changes

- a6cf661: `caustic check` now reports retired 1.0 colour utilities (`text-text-primary`, `border-border-default`, `bg-neutral-selected`) as `token-unknown-class`, including inside template-literal branches. `Combobox` accepts the input attributes it forwards (`placeholder`) without `prop-unknown`. `layout-polar-ladder` checks single-side padding and every margin side, and its fix states the rounding rule for midpoint values.
- Updated dependencies [14f1300]
- Updated dependencies [9e5b139]
- Updated dependencies [75f75c0]
- Updated dependencies [b5c9252]
- Updated dependencies [885d569]
- Updated dependencies [34233af]
- Updated dependencies [ce964d7]
- Updated dependencies [38fcc36]
- Updated dependencies [3f304fb]
- Updated dependencies [0708596]
- Updated dependencies [d2444d7]
- Updated dependencies [892f215]
- Updated dependencies [2027b50]
- Updated dependencies [1a688a1]
- Updated dependencies [627f34a]
- Updated dependencies [40d22bd]
- Updated dependencies [8b3e8da]
- Updated dependencies [23626ac]
- Updated dependencies [3b311d6]
- Updated dependencies [e066f6c]
- Updated dependencies [2ebcc61]
- Updated dependencies [383f71a]
- Updated dependencies [d34cbdb]
- Updated dependencies [cb624b3]
- Updated dependencies [1ccac7d]
- Updated dependencies [604bc60]
- Updated dependencies [0adb75f]
- Updated dependencies [f9fa2e7]
- Updated dependencies [431b6e4]
- Updated dependencies [2ec9c98]
- Updated dependencies [c3fa3fb]
- Updated dependencies [af7be72]
- Updated dependencies [7dea6e2]
- Updated dependencies [9b37652]
- Updated dependencies [7f95c5e]
- Updated dependencies [e0032b1]
- Updated dependencies [ecca8f1]
- Updated dependencies [8db4c84]
- Updated dependencies [3470dbe]
  - @caustic-ui/react@2.0.0-alpha.1
  - @caustic-ui/catalog@2.0.0-alpha.1

## 2.0.0-alpha.0

### Major Changes

- Pre-release Caustic 2.0.0-alpha.0 (next): 3-axis Archetype Knowledge Graph (`tier`, `family`, `topology.kind`, `flowAxis`, directional slot mixes), 3-Hop CLI & MCP discovery (`discover` / `discover_components`, `archetypes` / `list_archetypes`, `compose` / `compose_archetypes`), React 19 RSC `'use client'` boundaries & ref/style composition hardening, strict AST/CSS `caustic check` parity, and lockstep documentation/showcase fixes.

### Patch Changes

- Updated dependencies
  - @caustic-ui/react@2.0.0-alpha.0
  - @caustic-ui/catalog@2.0.0-alpha.0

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
  - @caustic-ui/react@1.2.0
  - @caustic-ui/catalog@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies [3b1a307]
  - @caustic-ui/react@1.1.0
  - @caustic-ui/catalog@1.1.0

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
  - @caustic-ui/react@1.0.0
  - @caustic-ui/catalog@1.0.0

## 0.1.0

First packaged release: ESM build with type declarations, the Caustic registry (`caustic add`), and shared versioning through changesets.
