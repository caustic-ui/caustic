---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

`GridTracks` is named by its `heading`, also inside `AutoLayout`. It was always "Grid tracks" in English unless you passed `aria-label`, which still wins. Without a heading and without `aria-label` the group has no name. Nothing changes on screen.

**What to change in your code.** To keep the name where there is no heading, pass it next to the labels you already give:

```tsx
<GridTracks aria-label="Grid tracks" {...labels} />
```
