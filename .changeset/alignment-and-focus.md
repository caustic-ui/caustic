---
'@caustic-ui/react': minor
'@caustic-ui/catalog': minor
---

**`inset` on `Button` and `IconButton`.** A ghost button has no face at rest, so its label used to look pushed in by its own side padding. `inset="start"`, `"end"` or `"both"` puts the label or the glyph on that edge of the parent, and the hover plate reaches outward instead. The distance is the side padding of the button at its size. The default is `none`, so nothing moves on its own. Solid, soft and outline buttons and toggles ignore it, because their face is visible. Replace a negative margin on a ghost button with `inset`. A parent that clips or scrolls needs side padding at least as wide as that distance plus the focus ring.

**Scroll regions take keyboard focus only when they need it (#149).** `ScrollArea` (and `SidePanel`, which uses it), `CodeBlock`, `CopyLine`, `CodeDiff` and `ToolCallOutput` are a tab stop only while their content overflows and holds nothing operable. With a button, a field or a link inside, Tab goes straight to it, and the arrow keys, Page Up and Page Down still scroll the region from there. This follows content that changes at run time and needs no prop. `CopyLine`, `CodeBlock` and `ToolCallOutput` used to be tab stops even when everything fitted. The focus ring of a scroll region is now a 2px ring inside its own edge; it used to be cut off by the parent.

**Drag handles are legible at rest (#148).** The grip of a reorderable `List` is `text-tertiary` instead of a hairline colour: at least 4.5:1 on every surface in light and dark. It darkens on row hover and again under the pointer; a disabled one uses the disabled colour. `handleSize="lg"` on `List` (or `size` on `ListRowHandle`) draws a 20px grip instead of 16. Remove `[data-slot="list-handle"]` overrides.
