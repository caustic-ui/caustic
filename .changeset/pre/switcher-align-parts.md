---
'@caustic-ui/react': minor
'@caustic-ui/catalog': minor
---

`Switcher` takes `alignParts`: the parts of the items line up across the row. Give three `Card`s the same parts, and the prices, lists and footers start on one line, whatever the descriptions above them wrap to. It replaces a subgrid or a `min-h` written by hand.

The items are the direct children of the `Switcher` (use `asChild` on a `Card` for an `li` or an `article`) and have the same 2 to 6 parts in the same order. With more parts the items keep their own layout. Columns share the width, and `align` and `equalWidth` do not apply. The default is off, and nothing changes without it.
