---
'@caustic-ui/cli': patch
---

`caustic check` now reports retired 1.0 colour utilities (`text-text-primary`, `border-border-default`, `bg-neutral-selected`) as `token-unknown-class`, including inside template-literal branches. `Combobox` accepts the input attributes it forwards (`placeholder`) without `prop-unknown`. `layout-polar-ladder` checks single-side padding and every margin side, and its fix states the rounding rule for midpoint values.
