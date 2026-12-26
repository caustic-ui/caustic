# Tokens: styling Caustic code

Load this in step 4 (Build) whenever you write a `className`. The live list of every utility is
`npx @caustic-ui/cli tokens` (and `npx @caustic-ui/cli tokens <group>` for one group: color, text, font, spacing, size, radius, shadow, motion,
material). When this file and the CLI disagree, the CLI wins.

## The rules

1. **Component props first.** `variant`, `size`, `radius`, and where a component has them `tone` and `shadow` (see
   [composition.md](composition.md#the-style-props)) cover most emphasis. Reach for classes for layout and for
   your own elements.
2. **Token utilities only.** The Caustic theme replaces Tailwind's default palette and scales. `bg-red-500`, `shadow-2xl`,
   `text-gray-600` do not exist and are reported (`token-unknown-class`).
3. **No literals.** No hex, `rgb()`, `oklch()` or px values in classes or `style`. The only literal lengths allowed in
   arbitrary values are the hairline stroke widths (the `--cs-stroke-*` values, such as `1px`). Arbitrary values may
   reference a token: `w-(--cs-size-color-picker-w)`, `shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]` (`token-literal`).
4. **No `dark:`.** Every colour token already has a light and a dark value; theming is automatic
   (`token-dark-variant`).
5. **No alpha modifiers.** `bg-danger/20` is not a token. Use the steps that exist for this: `*-wash` (a faint tint),
   `*-edge` (its border), `fill-hover`, `fill-pressed`, `fill-selected` (state layers over any surface).
6. **`style` only for data.** Inline `style` may set CSS custom properties for runtime values (a picked colour, a
   drag offset) that a utility reads: `style={{ '--swatch': color }}` with `bg-(--swatch)`.

## The groups you will use

| Group | Utilities (examples) | Notes |
|---|---|---|
| Ground and surface | `bg-bg`, `bg-bg-sunken`, `bg-surface`, `bg-surface-raised`, `bg-surface-muted`, `bg-surface-inverse` | depth runs `bg-sunken` < `bg` < `surface` <= `surface-raised`; `surface-muted` is a pale fill, `surface-inverse` a deep one |
| Text | `text-text`, `text-text-secondary`, `text-text-tertiary`, `text-text-placeholder`, `text-text-disabled`, `text-text-inverse` | five-tier ink: `text` for content, secondary for support, tertiary for meta, placeholder for empty inputs, disabled for unavailable controls |
| Border and state | `border-border-subtle`, `border-border`, `border-border-strong`, `bg-fill-hover`, `bg-fill-pressed`, `bg-fill-selected` | 1px hairlines; hover, pressed and selected are surface-composited interaction fills (`bg-fill-selected` is required for selected sidebar/nav rows across light and dark themes — never `bg-surface` or `bg-surface-raised`) |
| Status | `{bg,text,border}-{success,warning,danger,info}` and the steps `-text`, `-wash`, `-edge`, `-solid`, `-on` | `*-on` is the text on a `*-solid` fill. Emphasis is ink; there is no accent colour |
| Category | `category-<color>` (dot or tile), `-face`, `-ink` | for dots, tiles and chips that tell categories apart. Put the name beside a dot in `text` |
| Type | `text-caption`, `text-small`, `text-body` (14/20), `text-prose`, `text-title-sm`, `text-title`, `text-title-lg` (24/32), `text-stat`, `text-display` (36/44), `text-display-lg` (48/52), `text-code-sm`, `text-code` | one role sets size, even line height, tracking and weight together |
| Family | `font-ui`, `font-mono`; `font-normal` (400), `font-medium` (500), `font-emphasis` (`--cs-weight-emphasis`) | one sans for all readable text; mono only for real code; `font-emphasis` only for emphasised words inside body text; never use `font-thin`, `font-extralight`, `font-light`, `font-semibold`, `font-bold`, `font-extrabold`, or `font-black`. Elsewhere inherit the parent family and use `tabular-nums` to line up digits |
| Space | Role utilities named by relationship: gaps (`gap-title-desc`, `gap-label-field`, `gap-icon-text`, `gap-chips`, `gap-buttons`, `gap-label-value`, `gap-text-rows`, `gap-blocks`, `gap-fields`, `gap-header-items`, `gap-footer-items`, `gap-header-body`, `gap-body-footer`, `gap-cards`, `gap-columns`, `gap-sections`, `gap-page-sections` …), `gap-divider`/`pt-divider` around a rule, and insets (`p-chip`, `px-option`, `p-cell`, `p-card-sm`, `p-card`, `p-dialog`, `p-panel`, `p-bar`, `py-code-body`, `py-section`, `px-page` …), also on one side (`pt-card`, `pb-cell`; the two-axis roles `cell`, `bar` and `bubble` take `pt-`, `pb-`, `ps-` and `pe-`, not `pl-` or `pr-`). `anchor-popup` (8) is the distance of a floating box from its anchor: give it as the offset (`sideOffset={8}`, or `var(--cs-space-anchor-popup)` in CSS), not as a gap; `npx @caustic-ui/cli grammar` lists every role | Name layout spacing by role; the theme and density (`data-density="compact"` or `"spacious"` on the root element) set each size through the steps `gap-xs` .. `gap-5xl`, which you do not use directly. Raw steps are for audited geometry inside primitives only. Space siblings with parent `gap-*`, never `space-*` or positive margins |
| Size | `h-control-{xs…2xl}`, `h-field-{sm,md,lg}`, `min-h-row-{xs,sm,md,lg,xl,2xl}`, `size-icon-<text role>` beside text and `size-icon-only-<text role>` in a button without a label (`size-icon-body`, `size-icon-only-body`), over the scale `size-icon-{xs…xl}` (12, 14, 16, 20, 24) | match the control scale (`Input`/field-backed `Select`/`Combobox` use `sm` 32, `md` 36, `lg` 40; `Button` and option-row lists `Menu`/`NavList`/`ListRowButton` step `xs` 28, `sm` 32, `md` 36, `lg` 40; static `Badge` defaults to `xs` 20); icons scale stroke proportionally in 24×24 space (`1.5` default/muted, `1.85` or Optical Solid for selected; never `non-scaling-stroke`) |
| Radius | `rounded-{xs,sm,md,lg,xl,full}` (`rounded-none` for square) | general controls (`Button`, `IconButton`, `Pagination`, `Tabs` soft, `Breadcrumb` soft; `Breadcrumb` ghost defaults to `sm`) default to `md` (squircle); `full` is opt-in and stays default on `Badge`/`Chip`/`Avatar`/`Switch`/`Radio`; inner radius = outer radius - inset |
| Shadow | `shadow-edge`, `shadow-edge-strong`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-focus`, `shadow-focus-field` | overlay-only default shadow: only overlays default to `shadow >= sm`; inline surfaces default to `shadow="none"` (resting things use `shadow-edge`, never both) |
| Motion | `duration-{quick,swift,base,gentle,slow}`, `ease-{standard,out,in-out,drawer,in}`, springs `ease-{snappy,spring} duration-{snappy,spring}` | see Motion below |

Surfaces are opaque: no translucent fills and no `backdrop-blur`. Two families only: `font-ui` for all readable text
and `font-mono` for real code (a diff, a copy line, inline code, a command line). Agent replies use the `prose` style
in the sans family.

### Runtime fonts (Geist & SUIT Variable)

`caustic.css` and `styles.css` never emit remote `@import` calls or bundle font binaries. Configure **Geist**, **Geist Mono**, and **SUIT Variable** (Hangul) for the target runtime with `npx @caustic-ui/cli fonts [cdn|local|next|system]`:

- `cdn`: `<link>` tags for Google Fonts (Geist/Geist Mono) and jsDelivr (SUIT Variable v2.0.5).
- `next`: `next/font/google` + `--cs-font-ui`/`--cs-font-mono` CSS variable binding + SUIT.
- `local`: downloads SHA-256-verified `SUIT-Variable.woff2` + `OFL.txt` locally with `fonts.css` and guides local `@fontsource-variable/geist` / `@fontsource-variable/geist-mono` install (Electron / Vite / offline / strict CSP).
- `system`: OS native fallbacks (`Apple SD Gothic Neo`, `Malgun Gothic`) with zero network calls.

## Depth, agent utilities and emphasis

- **One depth cue per surface & overlay-only default shadow.** A resting card, list or input is a fill with no shadow; it takes the 1px edge line (`shadow-edge`) only on a surface of the same lightness. Only overlay/floating components (`Toast`, `Popover`, `Menu`, `Dialog`, `Sheet`, `Tooltip`, `FloatingBar`, `Select` popup, `Combobox` popup, `CommandPalette` popup, `DatePicker` popup, `ColorPicker` popup, `AgentRequest` review) default to `shadow >= sm` with no edge line; inline shadow-surface components with a `shadow` prop (`Card`, `WellCard`, `SidePanel`, standalone `Calendar`, `ThemeGallery`, `Accordion`, `ChoiceTiles`, `PropertyStack`, `StackRow`) default to `shadow="none"`, while `Composer` and `ScrollRail` carry no resting drop shadow and expose no `shadow` prop (color/canvas drag thumbs keep `--cs-elevation-thumb` for contrast over gradients).
- **Agent utilities.** `orb`, `shimmer`, `spectrum-fill` and `spectrum-line` are for catalog components
  flagged agent (`flags.agent` in `show --depth api`); do not apply them to your own elements.
- **Ink first, one primary action per region.** Reserve `variant="solid"` for primary CTAs (`Button`, `IconButton`), `Toast` surface, and `ColorPicker` popup surface; non-CTA display/inspector primitives and `AgentRequest` (`soft | outline | ghost`) use `soft`, `outline`, or `ghost`. The default `Button` is ink (`solid`, `radius="md"`) and is the one primary action. Emphasis rises by fill: `ghost`, then `soft`, then `solid`. The role decides the rung (`npx @caustic-ui/cli grammar emphasis`), the same in light and dark, and the defaults already follow it, so leave `variant` unset unless the element plays another role. `outline` is not a rung: it is the exception for a boundary on a surface of the same lightness. Two containers one level apart never both draw a line. A destructive confirm is `tone="danger"`. Never apply `tone="info|success|warning"` to standard buttons.
- **Selected nav rows, tracks, single-design components, and fields.** Selected or active sidebar and navigation list rows must use the muted `bg-fill-selected` state layer (never pure white `bg-surface` or `bg-surface-raised`) across light and dark themes. `SegmentedControl` supports `soft` (default borderless recessed track + flat thumb with zero thumb shadow or ring), `outline` (bordered transparent track), and `ghost` (bare trackless) without double border+fill emphasis. `ToggleGroup` supports `soft` (default) or `ghost`, and `ButtonGroup` shares the `p-segment-pad` track with `field-compact` items. Single-design components (`FloatingBar`, `Calendar`, `SidePanel`, `Timeline` with its single canonical `solid` selection look, `Progress`, `Separator`, and solid-track `Slider`) expose no `variant` prop. The `Input`/field family is `soft` by default and supports `ghost` and `outline` across sizes `sm | md | lg` (`field-sm`, `field-md`, `field-lg`).
- **Status colours mean status.** Success, warning, danger and info are for state, never to colour-code categories
  for looks. For categories, use the `category-*` colours.
- **Focus is built in.** Components draw their own focus. For a custom focusable element use `focus-visible:focus-ring` (buttons
  and controls: one band over the edge of the element, so do not add a gap or restate the edge) or
  `focus-within:focus-field` (a text field box: a quiet 1px edge plus a soft halo), never both. `focus-ring` is an outline:
  inside a parent that clips add `focus-visible:-outline-offset-2`, and on bare text `focus-visible:outline-offset-0`.
- **High contrast is built in.** In forced colours (Windows high contrast) the colour tokens become system colours, and with
  `prefers-contrast: more` the edges and quiet text are raised, so an element drawn with tokens keeps its edge, choice and
  focus. `bg-fill-selected` and the pale fills already carry their part. For your own elements: `contrast-edge` on a face that
  shows only by another fill, `aria-pressed:contrast-selected` on a choice drawn without `bg-fill-selected`,
  `data-[highlighted]:contrast-cursor` on the item under the arrow keys, and `contrast-keep` on a colour that is the content.
  Outside the two modes these classes do nothing.

## Motion

Durations are named. A number (`duration-200`, `delay-150`) hard-codes a time and is a warning (`token-literal`).

| Token | ms | For |
|---|---|---|
| `duration-instant` | 0 | a state that must change at once, inside the same transition list |
| `duration-quick` | 120 | press, hover, colour and fill changes, small exits |
| `duration-swift` | 180 | popover and tooltip enter, small moves, the default transition, panel exits |
| `duration-base` | 220 | collapse, indicators, dialog enter |
| `duration-gentle` | 280 | sheet, side panel and toast enter |
| `duration-slow` | 400 | large distances, page-level moves |

- **Curves.** `ease-standard` for colour and size changes that follow state (selection, validation, theme); `ease-out`
  for enter (the default) and for direct pointer feedback (hover, press — what `transition-control` uses); `ease-in` only
  for exits, which are short (about 60% of their enter); `ease-in-out` for moves on screen; `ease-drawer` for sheets and
  side panels. Nothing overshoots, except `ease-spring-soft` on directly manipulated inputs (a slider thumb); every spring is critically damped.
- **Springs move, they do not fade.** Position, size and scale only, never colour or opacity. A spring is a pair that
  always goes together: `ease-snappy duration-snappy` (indicators, thumbs, checks), `ease-spring duration-spring`
  (press release, pop-ins). `ease-bounce duration-bounce` is kept for existing code only and no longer bounces.
- **Presets.**
  - `transition-control`: the one transition list for interactive controls (colour, fill, border, shadow, opacity,
    scale, translate at `quick` and `out`). Use it instead of `transition-all` or a hand-written list.
  - `transition-thumb`: the transition list for a switch thumb (translate and width on the snappy spring, background
    colour at `quick`).
  - `press` and `press-sm` (scale 0.98 on `:active`). Hover never moves or scales a control: change its colour or
    shadow instead.
  - `animate-enter` and `animate-exit`, with `enter-scale` (from 0.96) and `enter-from-side` (reads `data-side`),
    `enter-up`, `enter-from-end`, `enter-from-start`, `enter-from-bottom`. Sheets and side panels:
    `animate-enter-dialog` (dialogs, base), `animate-enter-panel` and `animate-exit-panel`.
  - `animate-collapse-open` and `animate-collapse-close` take the height from the Radix variable. `reveal` collapses
    content that stays mounted.
  - `animate-rise` for list and message items, with `stagger` and `--cs-stagger-index` (40 ms per item, at most 8).
  - `animate-pop` for a check or dot: 0.6 to 1 on `snappy`.
- **Do not animate.** Keyboard-only paths, typing, streaming text, direct-manipulation drag, the command
  palette. Reduced motion is global (every animation and transition becomes instant), so no `motion-reduce:` variant
  is needed. An app with its own setting sets `data-motion="reduce"` on the root and gets the same rule.
- **Transition what moves.** Use `transition-control` on controls. If you write your own list, name `scale`,
  `translate` or `rotate` next to `transform` (Tailwind 4 writes them as their own properties).

## Values and usage

`npx @caustic-ui/cli tokens --values [group|token]` prints every semantic color (with light and dark values and usage),
plus `shadow` / `elevation` and `motion` token values (`--theme light|dark` keeps one theme, `--json` for data). For
type, radius, and spacing grammar rules, see `grammar.md` in `@caustic-ui/catalog` (`npx @caustic-ui/cli grammar`).
Pick a token by its description, not by its look, and never copy the hex value into code.
