---
'@caustic-ui/tokens': minor
---

`contrast.json` now records a hue sweep. Every pair carries `sweep: true` and a `worstHue` point: the lowest ratio over paper and ink tints across all hues, up to the largest chroma the theme input range allows (null when no tint reaches the pair). A top-level `hueSweep` lists the grid and the pairs that fall below their minimum at some tint. Default token values are unchanged.
