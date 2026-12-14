---
'@caustic-ui/tokens': minor
---

New `@caustic-ui/tokens/theme-input`: the theme input model of the customizer, usable without a document. It holds `ThemeState` and its `RANGE`, `sanitizeTheme`, the override stylesheet (`exportCss`), the share-link codec (`encodeTheme`, `decodeTheme`), the font model, and the custom properties of a themed scope (`colourVars`, `sharedVars`). The customizer on the docs site now uses it; its output is unchanged.
