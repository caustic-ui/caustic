# @caustic-ui/tokens

## 2.0.0-alpha.2

### Minor Changes

- 253abd2e: New `@caustic-ui/tokens/theme-input` subpath exporting `ThemeState`, `RANGE`, `sanitizeTheme`, `exportCss`, `encodeTheme`, `decodeTheme`, font metadata, and scoped theme custom-property helpers.
- 253abd2e: Semantic colors and increased-contrast overrides now resolve live from primitive CSS custom properties driven by 14 `:root` theme inputs (`--cs-paper-hue`, `--cs-paper-chroma`, `--cs-ink-hue`, `--cs-ink-chroma`, `--cs-shadow-strength`, and `--cs-hue-*`); `tokens.mjs` exposes `corner`, `typeCompact`, `tintInputs`, and `depthShadows`.
- 253abd2e: `contrast.json` now records a full hue sweep (`sweep`, `worstHue`, top-level `hueSweep`) across the theme input range.
- 68d247f2: Add 17 contrast-verified `--cs-color-terminal-*` ANSI & selection tokens and `--cs-font-terminal` (`D2Coding` + `Geist Mono`) (#142).

## 2.0.0-alpha.1

### Minor Changes

- 5e2170e: New `--cs-corner-shape` token (`squircle` where `corner-shape` is supported, `round` elsewhere). The radius tokens are scaled for the squircle, so plain CSS now writes `border-radius: var(--cs-radius-sm); corner-shape: var(--cs-corner-shape);` and gets the same corner as a `rounded-sm` element.
- b92969d: Dark `bg-sunken` is now darker than `bg`, so wells, tracks and the inset `AppShell` frame read as recessed in both themes. The dark neutral ladder keeps its 11 steps: its low steps move down one place (`50` is the new deepest value, 0.105; `100` to `400` hold the former `50` to `300`; the former `400`, used by no semantic token, is gone), and the semantic tokens move with them, so every dark semantic value except `bg-sunken` is unchanged. Code that reads `--cs-gray-dark-50` to `--cs-gray-dark-400` directly gets the new values; semantic tokens are the supported interface. No `bg-stage` token is added: the inset stage stays `bg`.
- daafb09: Increased-contrast branch: under `@media (prefers-contrast: more)`, or on `:root[data-contrast="more"]`, the hairlines (`border-subtle`, `border`, `border-strong`) and the quiet text steps (`text-secondary`, `text-tertiary`, `text-placeholder`) are raised in both themes. Every other token is unchanged, and the checker verifies the new pairs.

### Patch Changes

- ce964d7: Category `Badge` and `Chip` with `variant="outline"` or `"ghost"` read in dark: they use the new per-theme `category-<hue>-text` token instead of `category-<hue>-ink`, which has one dark value in both themes and is meant for a pale face. Adds the `category-<hue>-text` tokens (with contrast rules on `surface` and `surface-raised`) and `categoryTextClass`.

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

### Minor Changes

- 3b1a307: Remove the looping agent utilities that no component uses: the `.cs-agent` ring and the `.cs-orb` orb (with `.cs-sm`, `.cs-lg`, `.cs-dot`) from the base CSS, and the `agent-rim` and `animate-agent` Tailwind utilities. Repeating motion is kept for indicators of running work, so the `orb` utility stays for running items.
  
  The agent pin of `CanvasComment` keeps its spectrum orb but no longer spins: the pin names the author, it is not running work.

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
