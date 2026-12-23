# Caustic design language

Caustic is a general-purpose UI component library built with React, Tailwind 4, and Radix. This document explains the **design philosophy and rationale** behind Caustic—why monochrome ink-first, why opaque matte, and why Polar rhythm.

Exact token values, contrast rules, and the seven-domain **Design Grammar v2 (`BL / SL / SZ / TL / GL / CG / PL`)** live in their typed sources of truth and compiled outputs rather than being duplicated here. Usage and selection principles live in [PRINCIPLES.md](PRINCIPLES.md); component authoring rules and the review checklist live in [CONTRIBUTING.md](../.github/CONTRIBUTING.md). If documents disagree, follow `packages/ir/src/foundation/tokens.mjs` and `packages/ir/src/grammar/grammar.ts` (`packages/catalog/generated/bundles/grammar.json`) first.

## Sources of truth

| Source | Role |
|---|---|
| `packages/ir/src/foundation/tokens.mjs` | Single source for raw color ladders, semantic themes, contrast pairs (`contrastRules`), spacing, radii, typography, sizing, depth, and motion |
| `packages/ir/src/foundation/base.css` | Hand-written base layer: `border-box` reset, typography styles, contextual `SettingsRow` inline scaling, and squircle fallbacks |
| `npx @caustic-ui/cli tokens --values` (`packages/catalog/generated/bundles/catalog.json`) | Live semantic color, elevation/shadow, and motion values derived from `tokens.mjs` |
| `packages/ir/src/grammar/grammar.ts` | Typed single source for Design Grammar v2 (`BL / SL / SZ / TL / GL / CG / PL`) |
| `packages/ir/src/grammar/archetypes/` & `packages/ir/src/rules/` | Composition Archetypes (`archetype-graph.json`), static check rules (`check-rules.ts`), and shared token predicates (`predicates.ts`) |
| `packages/catalog/generated/contexts/grammar.md` (`bundles/grammar.json`, `npx @caustic-ui/cli grammar`) | Compiled Design Grammar v2 reference tables and rules |
| `apps/docs/public/registry/` (`npx @caustic-ui/cli add`) | Copy-paste source registry items with SHA-256 verification and automatic import rewriting |
| Docs UI (`/foundation/*`, `/c/<id>`) | Live rendered token swatches, contrast reports, type scales, spacing/radius/motion visualizations, and component APIs |

Do not edit `packages/tokens/dist/` or `packages/catalog/generated/` by hand.

## Design philosophy & rationale

### 1. Why monochrome ink-first

- **Two layers only (Primitive + Semantic).** Primitive tokens (`--cs-gray-light-*`, `--cs-gray-dark-*`, OKLCH hues) define theme-independent ramps that components never read directly. Semantic tokens map each role in light and dark themes to a single primitive or alpha step. We intentionally omit a third component-token layer: a value used by only one component stays inside that component.
- **Emphasis is ink, not brand tint.** Primary actions use `surface-inverse` + `text-inverse`. There is no tinted accent or selection color group. Keeping chrome neutral gray lets user content, photography, code, and status signals stand out without fighting a branded UI tint.
- **Symmetric neutral ladders.** Light and dark themes use dedicated 11-step neutral ladders (`grayLight` and `grayDark`, OKLCH chroma `0`) running symmetrically from surfaces (`50`–`300`) to primary ink (`950`), so semantic mappings stay balanced without compressing midtones. In both themes `bg-sunken` is the step one past `bg` (light `200` after the `100` page, dark `50` below the `100` page), so the four surface steps stay strictly ordered and the inset shell frame and its stage differ by fill in both themes.
- **Color means state or category—never decoration.** State colors (`success`, `warning`, `danger`, `info`) signal system state; category hues (`category-*`) distinguish taxonomy items, charts, and dots (adjacent labels stay in neutral `text`). Neither is used for decorative chrome, and agents have no separate color group.
- **Contrast verified at build time.** `packages/ir/src/emitters/token-engine.mjs` verifies every pair in `contrastRules` across both light and dark themes. Only `text-placeholder` and `text-disabled` intentionally sit below body contrast floors so empty placeholders and unavailable controls read quietly beside entered values.

### 2. Why opaque matte & single depth cue

- **Opaque four-step matte surfaces.** Caustic layers surfaces strictly across four opaque steps (`bg-sunken < bg < surface <= surface-raised`) without translucent surfaces or `backdrop-filter`. Avoiding blur and translucency keeps text contrast predictable over any background and eliminates composite rendering noise. (`glass`, `glass-ultrathin`, `glass-thin`, and `glass-thick` are kept only as legacy aliases for opaque floating surfaces; do not add new uses.)
- **One depth cue per element & overlay-only default shadow.** Resting surfaces sit flush or separate with a single 1px hairline (`shadow-edge` when sitting on a same-luminance surface), while only overlay/floating components (`Toast`, `Popover`, `Menu`, `Dialog`, `Sheet`, `Tooltip`, `FloatingBar`, `Select` popup, `Combobox` popup, `CommandPalette` popup, `DatePicker` popup, `ColorPicker` popup, `AgentRequest` review) default to an elevation shadow (`shadow >= sm`). Inline shadow-surface components with a `shadow` prop (`Card`, `WellCard`, `SidePanel`, standalone `Calendar`, `ThemeGallery`, `Accordion`, `ChoiceTiles`, `PropertyStack`, `StackRow`) default to `shadow="none"`, while `Composer` and `ScrollRail` carry no resting drop shadow and expose no `shadow` prop (color and canvas drag thumbs keep `--cs-elevation-thumb` for contrast over arbitrary gradients). Never stack a resting hairline and a floating drop shadow on the same state, and never combine double border and recessed fill emphasis on the same control: `solid` is reserved for primary CTAs (`Button`, `IconButton`), `Toast` surface, and `ColorPicker` popup surface; `Button` and `IconButton` keep `solid` (primary ink), `soft` (matte recessed fill), `outline` (matte surface + subtle 1px hairline border), and `ghost` (quiet bare inline) distinct; non-CTA display/inspector primitives and `AgentRequest` (`soft | outline | ghost`) use `soft`, `outline`, or `ghost`; single-design components (`FloatingBar`, `Calendar`, `SidePanel`, `Timeline` with its single canonical `solid` selection look, `Progress`, `Separator`, and solid-track `Slider`) expose no `variant` prop; `SegmentedControl` uses `soft` (default borderless recessed track + flat thumb with zero shadow or ring), `outline` (bordered transparent track), or `ghost` (bare trackless); `ToggleGroup` uses `soft` (default) or `ghost` and `ButtonGroup` matches its `p-2` track with `24/28/32/36` items; and the `Input`/field family offers `outline`, `soft`, and `ghost` across `sm | md | lg` (32 / 36 / 40px).
- **State layers instead of per-surface tokens.** Hover, pressed, and selected states (`fill-hover`, `fill-pressed`, `fill-selected`) are translucent ink overlays composited over whatever surface sits underneath. That avoids multiplying `--on-*` or `*-hover` tokens for every surface. Selected or active sidebar and navigation list rows must always use the muted `bg-fill-selected` state layer (never pure white `bg-surface` or `bg-surface-raised`) across both light and dark themes.
- **Distinct focus signals.** Text inputs signal focus across the entire field (`focus-field`), while buttons and controls show a 2px keyboard focus ring (`focus-ring`).

### 3. Why Polar rhythm, calm typography, and squircle geometry

- **Polar spatial rhythm (`SL` & `BL`).** Layout spacing aligns to the 12-step Polar canonical ladder (`0, 4, 8, 12, 16, 20, 24, 28, 32, 48, 64, 96`; size steps `xs`..`5xl` name every step except `0`, `20` and `28`, which roles reach by value) and unified surface paddings (`card-sm`, `card`, `panel`, `section`, `section-lg`, `page`). Siblings separate exclusively through parent `gap-*` rather than ad-hoc margins so items remain reorderable and hierarchy stays legible through `>= 2x` jump ratios. Boundaries escalate strictly from weakest to strongest (`Space -> Surface -> 1px Hairline`) across three modes (`M1 Unframed`, `M2 Standalone Matte`, `M3 Framed Bento Shell`) so screens avoid boxed "card soup."
- **Density changes space the way it changes the page.** `data-density` on the root element picks one of three sizes for every space role (`:root` alone carries it; a nested element cannot set its own).
  - `compact` is the default page one step closer. Heights step down, insets and gaps narrow together, and the parts of a surface keep their share of its inset (header to body 5/6, blocks 0.7, body to footer 1/2, snapped to 4px), so a compact card is a smaller card, not a card with less air in one place. A chip that is a button stays at least 24px high.
  - `spacious` gives air between surfaces only: `cards`, `columns`, `sections`, `page-sections`, `turns`, `section`, `page` and the insets of `PageContainer`. Heights and everything inside a surface keep the default, because taller controls and looser cards read as larger, not calmer.
  - `desktop` puts fields on the control height scale and leaves spacing at the default.
  - A surface states its inset once (`surface-inset-24`) and pads itself with `p-surface` or an inset role of the same sizes (`p-card`), so the inset and its shares move together. Sizes beside a role in one component use density steps (`px-step-12`), so neighbouring sizes never meet when the role narrows. `space.surface-inset` and `space.size-ladder` (`pnpm check:static`) and `space-surface-inset` (`caustic check`) hold both.
  - The theme editor has five levels. The ends are `compact` and `spacious`; the two between take the ladder step nearest the middle, and the default when the middle is as far from both. Level -1 narrows the large insets first and keeps the small gaps. Level 1 widens cards (24), sections (32), page sections (64) and turns (28); columns and the section and page insets have no ladder step between their two values, so they move at level 2.
- **Calm `400`/`500` typography (`TL`).** Human-readable text uses one UI sans-serif stack (`Geist` paired with unicode-range scoped `SUIT Variable` for Hangul, with zero bundled font binaries and zero remote `@import` calls for CSP/offline safety; configured via `npx @caustic-ui/cli fonts`). Only weights `400` (`font-normal`) and `500` (`font-medium`) are permitted—`font-semibold`, `font-bold`, `font-extrabold`, and `font-black` are banned so hierarchy comes from type scale (`12px` functional floor, `text-body` `14/20`, up to `48px` display with even line-heights so icons center without subpixel drift), reading measure (`measure-narrow`, `measure-body`, `measure-prose`), and 5-tier ink contrast rather than heavy strokes. `font-mono` (`Geist Mono`) is reserved strictly for code, diffs, CLI commands, and literal token names; UI numbers align with `tabular-nums`.
- **Coupled sizing & squircle geometry (`SZ` & `GL`).** Component families (`Field & Button`, `Static Badge` defaulting to `xs` 20px, `Interactive Chip`, `Row`, `Option Row` matching trigger heights `28/32/36/40px`, `Switch Track`) couple height, padding, text role, and icon size so controls sit flush side by side (`SettingsRow layout="inline"` automatically downshifts nested fields via `base.css`). Icons sit in `1lh` boxes (`items-start` when text wraps) and scale stroke weight proportionally in `24×24` viewBox space (`1.5` for default/muted = `1.0px` at 16px, `1.85` or Optical Solid for selected) so dense glyphs stay crisp without merging at 12–16px. Rounded elements use the `1.65x` squircle corner scale (`0.941x` circular fallback) with concentric inner radii (`concentricInnerRadius`): general interactive controls (`Button`, `IconButton`, `Pagination`, `Tabs` soft, `Breadcrumb` soft; `Breadcrumb` ghost defaults to `radius="sm"`) default to `radius="md"` (squircle), while `rounded-full` remains opt-in on single-piece controls and stays the default on pill/circular items (`Badge`, `Chip`, `Avatar`, `Switch`, `Radio`).
- **Critically damped motion.** Springs use critical damping (`ζ = 1`) so transitions settle cleanly without overshoot (the sole exception is `ease-spring-soft` on directly manipulated inputs like `slider`). Exit transitions run at ~60% of enter duration, high-frequency keyboard/drag interactions do not animate, and `prefers-reduced-motion` or `:root[data-motion="reduce"]` stops both transitions and repeating work indicators.

## Where to look up exact specs

| Topic | Exact values & tables |
|---|---|
| Color ladders, semantic tokens, alpha, contrast floors | `packages/ir/src/foundation/tokens.mjs`, `npx @caustic-ui/cli tokens --values`, Docs UI `/foundation/color` |
| Type scale, pairing formulas, measures, Hangul rules | `packages/ir/src/foundation/tokens.mjs`, `grammar.md` (`TL1`–`TL4`), Docs UI `/foundation/typography` |
| Spacing ladder, jump ratios, boundary modes, hairlines | `grammar.md` (`BL1`–`BL3`, `SL1`–`SL4`), Docs UI `/foundation/space` |
| Space roles per density, density steps, surface insets | `packages/ir/src/foundation/tokens.mjs` (`spaceRoles`, `densitySteps`, `surfaceInsetScale`), `grammar.md` (`SL3`) |
| Sizing families, icon boxes, radii, concentric corners, depth | `packages/ir/src/foundation/tokens.mjs`, `grammar.md` (`SZ1`–`SZ2`, `GL1`–`GL3`), `npx @caustic-ui/cli tokens --values shadow`, Docs UI `/foundation/sizes`, `/foundation/radius`, `/foundation/elevation` |
| Page widths, shell proportions, responsive breakpoints | `packages/ir/src/foundation/tokens.mjs`, `grammar.md` (`PL1`–`PL6`), `npx @caustic-ui/cli grammar` |
| Motion durations, curves, springs, stacking z-index | `packages/ir/src/foundation/tokens.mjs`, `npx @caustic-ui/cli tokens --values motion`, Docs UI `/foundation/motion` |
| Per-component props & style axes | `npx @caustic-ui/cli show <id> --depth api` |

## Browser baseline

OKLCH, `color-mix()`, and `linear()` curves require Chrome/Edge 113+, Safari 17+, or Firefox 128+. Squircle `corner-shape` requires Chromium 139+; elsewhere corners render as calibrated circular arcs (`--cs-corner-scale: 0.941`).

The radius tokens are scaled for the squircle, so plain CSS must pair them with the shape token: `border-radius: var(--cs-radius-sm); corner-shape: var(--cs-corner-shape);`. `--cs-corner-shape` is `squircle` where supported and `round` elsewhere. `rounded-*` classes get this automatically.

## Not covered

- Terminal colors (`ansi-*`) and extended syntax highlighting.
- A separate high-contrast theme. Increased contrast is a branch of each theme instead: `@media (prefers-contrast: more)` or `data-contrast="more"` on the root raises the hairlines and quiet text, and `tokens:check` verifies those pairs.
- Design canvas tokens (artboard selection, guides, rulers).
