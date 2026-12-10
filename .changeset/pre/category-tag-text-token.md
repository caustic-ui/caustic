---
'@caustic-ui/tokens': patch
'@caustic-ui/react': patch
---

Category `Badge` and `Chip` with `variant="outline"` or `"ghost"` read in dark: they use the new per-theme `category-<hue>-text` token instead of `category-<hue>-ink`, which has one dark value in both themes and is meant for a pale face. Adds the `category-<hue>-text` tokens (with contrast rules on `surface` and `surface-raised`) and `categoryTextClass`.
