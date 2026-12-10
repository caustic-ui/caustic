# `@caustic-ui/tokens`

Semantic light, dark, and compact density tokens engineered so readability, elevation, and hierarchy hold across high-density SaaS apps — with clean boundaries for brand overrides and bilingual Hangul typography (`SUIT`).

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

## Subpath Exports

| Import path | Output |
|---|---|
| `@caustic-ui/tokens/caustic.css` | CSS custom properties (`:root`, `[data-theme="dark"]`, `[data-density="compact"]`) + base resets (import with `layer(base)`) |
| `@caustic-ui/tokens/tokens.css` | CSS custom properties only (`caustic.tokens.css`, no base element resets) |
| `@caustic-ui/tokens/theme.css` | Tailwind CSS v4 `@theme` bindings & Caustic utilities |
| `@caustic-ui/tokens/tokens` | ESM token metadata, font URLs (`fontHref`, `suitFontHref`, `hangulUnicodeRange`), and contrast specs (`dist/tokens.mjs`) |
| `@caustic-ui/tokens/contrast` | Build-verified WCAG contrast pair results (`dist/contrast.json`) |
| `@caustic-ui/tokens/theme-input` | The theme input model of the customizer: `ThemeState`, `RANGE`, `sanitizeTheme`, the override stylesheet (`exportCss`), the share-link codec (`encodeTheme`, `decodeTheme`) and the custom properties of a themed scope (`colourVars`, `sharedVars`). No DOM, no React. |
| `@caustic-ui/tokens/tw-merge.json` | Custom `tailwind-merge` class group scale definitions |
| `@caustic-ui/tokens/tokens.core.json`, `@caustic-ui/tokens/tokens.light.json`, `@caustic-ui/tokens/tokens.dark.json` | W3C DTCG JSON token files (`core`, `light`, `dark`) |

## License

MIT
