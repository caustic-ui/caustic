---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

`ChangeDetail` has no English on screen. The tag of a row shows a pencil, a plus or a minus instead of "MOD", "ADD" or "DEL". The new `labels` prop sets the tag texts (`mod`, `add`, `del`) and the accessible name of a row (`change`), which is still the English "Modified …, from … to …" when unset.

**What to change in your code.** To keep the words:

```tsx
<ChangeDetail labels={{ mod: 'MOD', add: 'ADD', del: 'DEL' }}>
```
