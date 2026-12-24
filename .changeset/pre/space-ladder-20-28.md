---
'@caustic-ui/tokens': minor
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

The canonical spacing ladder now includes 20 and 28: `0, 4, 8, 12, 16, 20, 24, 28, 32, 48, 64, 96`. `caustic check` no longer reports `gap-20`, `p-28` and the other 20 and 28 spacing utilities as `layout-polar-ladder`; 6, 10 and 14 are still reported. The emitted CSS does not change.
