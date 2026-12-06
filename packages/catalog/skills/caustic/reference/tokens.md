# Tokens: styling Caustic code

Load this in step 4 (Build) whenever you write a `className`. The live list of every utility is
`npx @caustic-ui/cli tokens` (and `npx @caustic-ui/cli tokens <group>` for one group: color, text, font, spacing, size, radius, shadow, motion,
material). When this file and the CLI disagree, the CLI wins.

## The rules

1. **Component props first.** `variant`, `size`, `radius`, and where a component has them `tone` and `shadow` (see
   [composition.md](composition.md#the-style-props)) cover most emphasis. Reach for classes for layout and for
   your own elements.
2. **Token utilities only.** The Caustic theme replaces Tailwind's default palette and scales. `bg-red-500`, `p-7`,
   `text-gray-600` do not exist and are reported (`token-unknown-class`).
3. **No literals.** No hex, `rgb()`, `oklch()` or px values in classes or `style`. The only literal lengths allowed in
   arbitrary values are the hairlines `0.5px`, `1px`, `1.5px`, `2px`. Arbitrary values may reference a token:
   `w-(--cs-size-color-picker-w)`, `shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]` (`token-literal`).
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
| Text | `text-text`, `text-text-secondary`, `text-text-tertiary`, `text-text-disabled`, `text-text-inverse` | `text` for content, secondary for support, tertiary for meta |
| Border and state | `border-border-subtle`, `border-border`, `border-border-strong`, `bg-fill-hover`, `bg-fill-pressed`, `bg-fill-selected` | 1px hairlines; hover, pressed and selected are translucent layers over the surface below |
| Status | `{bg,text,border}-{success,warning,danger,info}` and the steps `-text`, `-wash`, `-edge`, `-solid`, `-on` | `*-on` is the text on a `*-solid` fill. Emphasis is ink; there is no accent colour |
| Category | `category-<color>` (dot or tile), `-face`, `-ink` | for dots, tiles and chips that tell categories apart. Put the name beside a dot in `text` |
| Type | `text-caption`, `text-small`, `text-body`, `text-prose`, `text-title-sm`, `text-title`, `text-title-lg`, `text-stat`, `text-display`, `text-code-sm`, `text-code` | one role sets size, line height, tracking and weight together |
| Family | `font-ui`, `font-mono`; `font-normal` (400), `font-medium` (500) | one sans for all readable text; mono only for real code; never use `font-semibold` or `font-bold`. Elsewhere inherit the parent family and use `tabular-nums` to line up digits |
| Space | `p-*`, `gap-*`, `m-*` on the 1px scale; canonical Polar ladder `0, 4, 8, 12, 16, 24, 32, 48, 64, 96` (`p-12` is `12px`) | semantic insets & gaps: `p-card-sm` (16px), `p-card` (24px), `p-panel` (24px), `gap-xs` (4px) .. `gap-5xl` (96px). Space siblings with parent `gap-*`, never `space-*` or positive margins |
| Size | `h-control-{xs…2xl}`, `h-field-{xs,sm,md,lg}`, `size-icon-{xs…xl}` (12, 14, 16, 20, 24) | match the control scale rather than fixed heights |
| Radius | `rounded-{xs,sm,md,lg,xl,full}` (`rounded-none` for square) | inner radius = outer radius - inset; never larger inside smaller |
| Shadow | `shadow-edge` (1px line instead of a border), `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-focus` | resting things use the edge line, floating things one elevation; never both |
| Motion | `duration-{quick,swift,base,gentle,slow}`, `ease-{standard,out,in-out,drawer,in}`, springs `ease-{snappy,spring} duration-{snappy,spring}` | see Motion below |

Surfaces are opaque: no translucent fills and no `backdrop-blur`. Two families only: `font-ui` for all readable text
and `font-mono` for real code (a diff, a copy line, inline code, a command line). Agent replies use the `prose` style
in the sans family.

### Runtime fonts (Geist & SUIT Variable)

`caustic.css` and `styles.css` never emit remote `@import` calls or bundle font binaries. Configure **Geist**, **Geist Mono**, and **SUIT Variable** (Hangul) for the target runtime with `npx @caustic-ui/cli fonts [cdn|local|next|system]`:

- `cdn`: `<link>` tags for Google Fonts (Geist/Geist Mono) and jsDelivr (SUIT Variable v2.0.5).
- `next`: `next/font/google` + `--cs-font-ui`/`--cs-font-mono` CSS variable binding + SUIT.
- `local`: downloads SHA-256-verified `SUIT-Variable.woff2` + `OFL.txt` locally with `fonts.css` and guides local `geist` install (Electron / offline / strict CSP).
- `system`: OS native fallbacks (`Apple SD Gothic Neo`, `Malgun Gothic`) with zero network calls.

## Depth, agent utilities and emphasis

- **One depth cue per surface.** A resting card, list or input has the 1px edge line (`shadow-edge`) and no shadow. A
  floating thing (toolbar, popover, menu, toast, sheet, dialog) has one elevation shadow and no edge line.
- **Agent utilities.** `orb`, `shimmer`, `spectrum-fill` and `spectrum-line` are for catalog components
  flagged agent (`flags.agent` in `show --depth api`); do not apply them to your own elements.
- **Ink first, one primary action per region.** The default `Button` is ink (neutral solid) and is the one primary
  action. Secondary actions use `variant="soft"`, quiet ones `variant="ghost"`. A destructive confirm is
  `tone="danger"`. Never apply `tone="info|success|warning"` to standard buttons.
- **Status colours mean status.** Success, warning, danger and info are for state, never to colour-code categories
  for looks. For categories, use the `category-*` colours.
- **Focus is built in.** Components draw their own focus. For a custom focusable element use `focus-ring` (buttons
  and controls) or `focus-field` (a text field box), never both.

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
