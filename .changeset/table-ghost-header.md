---
'@caustic-ui/react': patch
---

`Table` with `variant="ghost"` no longer paints its header `bg-bg` when the table grows with its rows, so it shows no band inside a `Popover`, `Card` or other surface. The header takes the opaque fill only when `maxHeight` is set and rows scroll under it (the scroll area then carries `data-sticky-header`).
