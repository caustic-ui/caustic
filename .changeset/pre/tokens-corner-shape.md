---
'@caustic-ui/tokens': minor
---

New `--cs-corner-shape` token (`squircle` where `corner-shape` is supported, `round` elsewhere). The radius tokens are scaled for the squircle, so plain CSS now writes `border-radius: var(--cs-radius-sm); corner-shape: var(--cs-corner-shape);` and gets the same corner as a `rounded-sm` element.
