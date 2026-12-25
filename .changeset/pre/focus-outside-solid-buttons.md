---
'@caustic-ui/react': patch
'@caustic-ui/catalog': patch
---

The focus band of a `solid` `Button` or `IconButton`, and of the remove button on a `Composer` image, stands wholly outside the edge. Half of it used to lie on the dark fill, where it did not show. It is still one 2px line without a gap, and every other control keeps the band on its edge. So does the accept button of `CodeDiff`, whose header has no room outside it.
