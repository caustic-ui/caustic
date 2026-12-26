---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

`List` takes `rowActionsLabel`, the name of the group of hover actions in a row. The group was always named "Row actions" in English. Unset, the buttons are no group; each button keeps the name of its action. Nothing changes on screen.

**What to change in your code.** To keep the group:

```tsx
<List rowActions="hover" rowActionsLabel="Row actions">
```
