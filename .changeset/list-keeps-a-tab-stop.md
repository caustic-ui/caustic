---
'@caustic-ui/react': patch
---

A single-choice `List` can always be reached with Tab. When the chosen row is filtered out, on another page or disabled, the first enabled row is the tab stop. Before, no row was. Custom rows that use `itemProps` of `useListSelection` still say themselves which row is `first`.
