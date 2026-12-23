# `@caustic-ui/tokens`

Semantic light, dark, compact and spacious density tokens engineered so readability, elevation, and hierarchy hold across high-density SaaS apps — with clean boundaries for brand overrides and bilingual Hangul typography (`SUIT`).

## Usage

```css
/* Import Tailwind CSS v4 first, wrap caustic.css in layer(base) so resets never override utilities, then load the @theme map */
@import "tailwindcss";
@import "@caustic-ui/tokens/caustic.css" layer(base);
@import "@caustic-ui/tokens/theme.css";
```

Most apps using `@caustic-ui/react` do not need to import tokens manually — `@caustic-ui/react/styles.css` includes both `caustic.css` and `theme.css`.

## Fonts (Zero Redistribution)

`@caustic-ui/tokens` is **100% pure MIT**: it ships no font binaries and never emits remote `@import` calls in `caustic.css` or `caustic.tokens.css` (safe for Electron CSP and offline apps). `@caustic-ui/tokens/tokens` exports `fontHref` (Geist & Geist Mono on Google Fonts), `suitFontHref` (SUIT Variable v2.0.5 CSS on jsDelivr), and `hangulUnicodeRange`.

Configure runtime fonts for your framework with `@caustic-ui/cli`:

```sh
npx @caustic-ui/cli fonts          # auto-detects Electron (local), Next.js (next), or web (cdn)
npx @caustic-ui/cli fonts local    # downloads SHA-256-verified SUIT-Variable.woff2 + OFL.txt locally
```

## Theme inputs

Semantic colours resolve from primitive custom properties at runtime, so an app can tint its palette without overriding individual semantic tokens:

- `--cs-paper-hue`, `--cs-paper-chroma` — background end of the neutral ladders (steps `50`–`400`, except near-white `gray-light-50`)
- `--cs-ink-hue`, `--cs-ink-chroma` — text and emphasis end of the neutral ladders (steps `500`–`950`, except near-white `gray-dark-950`)
- `--cs-hue-{green,yellow,coral,blue,purple,cobalt,teal,orange,pink}` — per-ramp hue angles
- `--cs-shadow-strength` — drop-shadow alpha multiplier for depth elevations (`sm`, `md`, `lg`; `1` by default, `0` for flat; component-geometry `thumb` shadows keep their weight)
- `--cs-field-edge-strength` — strength of the line around a soft field at rest, as a percentage of ink (`0%` in light and `6%` in dark when unset)

Primitives are re-declared under `[data-theme="light"]` and `[data-theme="dark"]` so tint inputs set on a scoped subtree re-resolve there. If an app overrides a raw `--cs-gray-*` or `--cs-<hue>-*` primitive directly rather than using tint inputs, set it on both `:root` and `[data-theme]`.

## Density

Set `data-density` on the root element. Without it the default applies.

| Value | Heights | Space |
|---|---|---|
| `compact` | Controls, fields and rows step down | Every role narrows; the parts of a surface keep their share of its inset |
| `spacious` | Default | Only the space between surfaces grows: cards, columns, sections, page sections, turns, section and page insets |
| `desktop` | Fields take the control scale | Default |

Pad your own surface with `surface-inset-24 p-surface` (or `p-card`, which has the same sizes): `gap-header-body`, `gap-blocks` and `gap-body-footer` inside it follow that inset in every density.

## Subpath Exports

| Import path | Output |
|---|---|
| `@caustic-ui/tokens/caustic.css` | CSS custom properties (`:root`, `[data-theme="dark"]`, `:root[data-density="compact" \| "spacious" \| "desktop"]`) + base resets (import with `layer(base)`) |
| `@caustic-ui/tokens/tokens.css` | CSS custom properties only (`caustic.tokens.css`, no base element resets) |
| `@caustic-ui/tokens/theme.css` | Tailwind CSS v4 `@theme` bindings & Caustic utilities |
| `@caustic-ui/tokens/tokens` | ESM token metadata, font URLs (`fontHref`, `suitFontHref`, `hangulUnicodeRange`), and contrast specs (`dist/tokens.mjs`) |
| `@caustic-ui/tokens/contrast` | Build-verified WCAG contrast pair results (`dist/contrast.json`) |
| `@caustic-ui/tokens/theme-input` | The theme input model of the customizer: `ThemeState`, `RANGE`, `sanitizeTheme`, the override stylesheet (`exportCss`), the share-link codec (`encodeTheme`, `decodeTheme`) and the custom properties of a themed scope (`colourVars`, `sharedVars`). No DOM, no React. |
| `@caustic-ui/tokens/tw-merge.json` | Custom `tailwind-merge` class group scale definitions |
| `@caustic-ui/tokens/tokens.core.json`, `@caustic-ui/tokens/tokens.light.json`, `@caustic-ui/tokens/tokens.dark.json` | W3C DTCG JSON token files (`core`, `light`, `dark`) |

## License

MIT
