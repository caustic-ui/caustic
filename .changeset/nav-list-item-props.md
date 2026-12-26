---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

`NavListItem` and `NavListSubItem` have `itemProps`: attributes and a `ref` for the outer `li`. Every other prop still goes to the link or button inside it, so a list that mounts only the rows in view had no place for `aria-posinset`, `aria-setsize` or the ref that measures a row.

```tsx
<NavListItem itemProps={{ 'aria-posinset': 41, 'aria-setsize': 500, ref: measureRow }}>
  Run 41
</NavListItem>
```

`className` and `style` merge with those of the row, and `data-*` keys are accepted. The type is exported as `NavListItemElementProps`. In a windowed list, set `aria-posinset` and `aria-setsize` on every mounted row. The space for a leading icon is computed from the mounted rows only, so labels can shift while scrolling if only some rows have an icon.

**What to change in your code.** Nothing.
