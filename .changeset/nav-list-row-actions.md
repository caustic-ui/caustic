---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

`NavListItem` has `rowActions`: a place at the end of the row for an `IconButton` xs, or a `Menu` with one as its trigger. The actions sit beside the link, not in it. They take the place of `meta` and `count` while the row is hovered, has keyboard focus or has its menu open, and on touch they always show after them. The row keeps its height, its spacing and the width of its label, and the glyph ends where the tail text ends.

A long `NavListItem` name now truncates. It used to widen the list past its container.

**What to change in your code.** Nothing. If you laid a button over a row from a second list item, or pulled rows together with negative margins, pass the button as `rowActions` and remove both.
