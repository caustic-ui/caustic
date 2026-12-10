---
'@caustic-ui/react': patch
---

`EmptyState` `media` no longer sizes every descendant `svg` as an icon. A Caustic icon (`svg[data-icon]`) still takes the size's icon step; any other inline svg is an illustration and keeps its own size.
