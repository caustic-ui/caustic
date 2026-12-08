# @caustic-ui/react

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
