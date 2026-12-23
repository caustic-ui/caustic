---
'@caustic-ui/react': minor
'@caustic-ui/catalog': minor
---

**`inset` on `Button` and `IconButton`.** A ghost button has no face at rest, so its label used to look pushed in by its own side padding. `inset="start"`, `"end"` or `"both"` puts the label or the glyph on that edge of the parent, and the hover plate reaches outward instead. The distance is the side padding of the button at its size. The default is `none`, so nothing moves on its own. Solid, soft and outline buttons and toggles ignore it, because their face is visible. Replace a negative margin on a ghost button with `inset`. A parent that clips or scrolls needs side padding at least as wide as that distance plus the focus ring.
