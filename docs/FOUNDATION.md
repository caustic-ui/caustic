# Caustic design language

Caustic is a general-purpose UI component library built with React, Tailwind 4, and Radix. This document explains the **design philosophy and rationale** behind Caustic—why monochrome ink-first, why opaque matte, and why Polar rhythm.

Exact token values, contrast rules, and the seven-domain **Design Grammar v2 (`BL / SL / SZ / TL / GL / CG / PL`)** live in their typed sources of truth and compiled outputs rather than being duplicated here. Usage and selection principles live in [PRINCIPLES.md](PRINCIPLES.md); component authoring rules and the review checklist live in [CONTRIBUTING.md](../.github/CONTRIBUTING.md). If documents disagree, follow `packages/tokens/src/tokens.mjs` and `packages/catalog/src/specs/grammar.ts` (`packages/catalog/generated/bundles/grammar.json`) first.

## Sources of truth

| Source | Role |
|---|---|
| `packages/tokens/src/tokens.mjs` | Single source for raw color ladders, semantic themes, contrast pairs (`contrastRules`), spacing, radii, typography, sizing, depth, and motion |
| `packages/tokens/src/base.css` | Hand-written base layer: `border-box` reset, typography styles, contextual `SettingsRow` inline scaling, and squircle fallbacks |
| `npx @caustic-ui/cli tokens --values` (`packages/catalog/generated/bundles/catalog.json`) | Live semantic color, elevation/shadow, and motion values derived from `tokens.mjs` |
| `packages/catalog/src/specs/grammar.ts` | Typed single source for Design Grammar v2 (`BL / SL / SZ / TL / GL / CG / PL`) |
| `packages/catalog/generated/contexts/grammar.md` (`bundles/grammar.json`, `npx @caustic-ui/cli grammar`) | Compiled Design Grammar v2 reference tables and rules |
| Docs UI (`/foundation/*`, `/c/<id>`) | Live rendered token swatches, contrast reports, type scales, spacing/radius/motion visualizations, and component APIs |

Do not edit `packages/tokens/dist/` or `packages/catalog/generated/` by hand.

## Design philosophy & rationale

### 1. Why monochrome ink-first

- **Two layers only (Primitive + Semantic).** Primitive tokens (`--cs-gray-light-*`, `--cs-gray-dark-*`, OKLCH hues) define theme-independent ramps that components never read directly. Semantic tokens map each role in light and dark themes to a single primitive or alpha step. We intentionally omit a third component-token layer: a value used by only one component stays inside that component.
- **Emphasis is ink, not brand tint.** Primary actions use `surface-inverse` + `text-inverse`. There is no tinted accent or selection color group. Keeping chrome neutral gray lets user content, photography, code, and status signals stand out without fighting a branded UI tint.
- **Symmetric neutral ladders.** Light and dark themes use dedicated 11-step neutral ladders (`grayLight` and `grayDark`, OKLCH chroma `0`) running symmetrically from surfaces (`50`–`300`) to primary ink (`950`), so semantic mappings stay balanced without compressing midtones.
- **Color means state or category—never decoration.** State colors (`success`, `warning`, `danger`, `info`) signal system state; category hues (`category-*`) distinguish taxonomy items, charts, and dots (adjacent labels stay in neutral `text`). Neither is used for decorative chrome, and agents have no separate color group.
- **Contrast verified at build time.** `packages/tokens/src/build.mjs` verifies every pair in `contrastRules` across both light and dark themes. Only `text-placeholder` and `text-disabled` intentionally sit below body contrast floors so empty placeholders and unavailable controls read quietly beside entered values.

### 2. Why opaque matte & single depth cue

- **Opaque four-step matte surfaces.** Caustic layers surfaces strictly across four opaque steps (`bg-sunken < bg < surface <= surface-raised`) without translucent surfaces or `backdrop-filter`. Avoiding blur and translucency keeps text contrast predictable over any background and eliminates composite rendering noise. (`glass`, `glass-thin`, `glass-thick`, and `frost` are kept only as legacy aliases for opaque floating surfaces; do not add new uses.)
- **One depth cue per element.** Resting surfaces sit flush or separate with a single 1px hairline (`shadow-edge` when sitting on a same-luminance surface), while floating layers (`menu`, `popover`, `dialog`, `sheet`, `toast`) carry a single elevation shadow (`shadow-sm`, `shadow-md`, or `shadow-lg`). Never stack a resting hairline and a floating drop shadow on the same state.
- **State layers instead of per-surface tokens.** Hover, pressed, and selected states (`fill-hover`, `fill-pressed`, `fill-selected`) are translucent ink overlays composited over whatever surface sits underneath. That avoids multiplying `--on-*` or `*-hover` tokens for every surface.
- **Distinct focus signals.** Text inputs signal focus across the entire field (`focus-field`), while buttons and controls show a 2px keyboard focus ring (`focus-ring`).

### 3. Why Polar rhythm, calm typography, and squircle geometry

- **Polar spatial rhythm (`SL` & `BL`).** Layout spacing aligns to the 10-step Polar canonical ladder (`0, 4, 8, 12, 16, 24, 32, 48, 64, 96` — `none`, `xs`..`5xl`) and unified surface paddings (`card-sm`, `card`, `panel`, `section`, `section-lg`, `page`). Siblings separate exclusively through parent `gap-*` rather than ad-hoc margins so items remain reorderable and hierarchy stays legible through `>= 2x` jump ratios. Boundaries escalate strictly from weakest to strongest (`Space -> Surface -> 1px Hairline`) across three modes (`M1 Unframed`, `M2 Standalone Matte`, `M3 Framed Bento Shell`) so screens avoid boxed "card soup."
- **Calm `400`/`500` typography (`TL`).** Human-readable text uses one UI sans-serif stack (`Geist` paired with unicode-range scoped `SUIT Variable` for Hangul, with zero bundled font binaries and zero remote `@import` calls for CSP/offline safety; configured via `npx @caustic-ui/cli fonts`). Only weights `400` (`font-normal`) and `500` (`font-medium`) are permitted—`font-semibold` and `font-bold` are banned so hierarchy comes from type scale (`12px` functional floor to `48px` display), reading measure (`measure-narrow`, `measure-body`, `measure-prose`), and 4-tier ink contrast rather than heavy strokes. `font-mono` (`Geist Mono`) is reserved strictly for code, diffs, CLI commands, and literal token names; UI numbers align with `tabular-nums`.
- **Coupled sizing & squircle geometry (`SZ` & `GL`).** Component families (`Field & Button`, `Static Badge`, `Interactive Chip`, `Row`, `Option Row`, `Switch Track`) couple height, padding, text role, and icon size so controls sit flush side by side (`SettingsRow layout="inline"` automatically downshifts nested fields via `base.css`). Icons sit in `1lh` boxes (`items-start` when text wraps). Rounded elements use the `1.65x` squircle corner scale (`0.941x` circular fallback) with concentric inner radii (`concentricInnerRadius`), and `rounded-full` is restricted to single-piece controls (`button`, `badge`, `chip`, `switch`, `avatar`).
- **Critically damped motion.** Springs use critical damping (`ζ = 1`) so transitions settle cleanly without overshoot (the sole exception is `ease-spring-soft` on directly manipulated inputs like `slider`). Exit transitions run at ~60% of enter duration, high-frequency keyboard/drag interactions do not animate, and `prefers-reduced-motion` or `:root[data-motion="reduce"]` stops both transitions and repeating work indicators.

## Where to look up exact specs

| Topic | Exact values & tables |
|---|---|
| Color ladders, semantic tokens, alpha, contrast floors | `packages/tokens/src/tokens.mjs`, `npx @caustic-ui/cli tokens --values`, Docs UI `/foundation/color` |
| Type scale, pairing formulas, measures, Hangul rules | `packages/tokens/src/tokens.mjs`, `grammar.md` (`TL1`–`TL4`), Docs UI `/foundation/typography` |
| Spacing ladder, jump ratios, boundary modes, hairlines | `grammar.md` (`BL1`–`BL3`, `SL1`–`SL4`), Docs UI `/foundation/space` |
| Sizing families, icon boxes, radii, concentric corners, depth | `packages/tokens/src/tokens.mjs`, `grammar.md` (`SZ1`–`SZ2`, `GL1`–`GL3`), `npx @caustic-ui/cli tokens --values shadow`, Docs UI `/foundation/sizes`, `/foundation/radius`, `/foundation/elevation` |
| Page widths, shell proportions, responsive breakpoints | `packages/tokens/src/tokens.mjs`, `grammar.md` (`PL1`–`PL6`), `npx @caustic-ui/cli grammar` |
| Motion durations, curves, springs, stacking z-index | `packages/tokens/src/tokens.mjs`, `npx @caustic-ui/cli tokens --values motion`, Docs UI `/foundation/motion` |
| Per-component props & style axes | `npx @caustic-ui/cli show <id> --depth api` |

## Browser baseline

OKLCH, `color-mix()`, and `linear()` curves require Chrome/Edge 113+, Safari 17+, or Firefox 128+. Squircle `corner-shape` requires Chromium 139+; elsewhere corners render as calibrated circular arcs (`--cs-corner-scale: 0.941`).

## Not covered

- Terminal colors (`ansi-*`) and extended syntax highlighting.
- High-contrast theme (the token checker already accepts a third item in `themes`).
- Design canvas tokens (artboard selection, guides, rulers).
