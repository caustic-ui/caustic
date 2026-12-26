---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

`GradientEditorStrip` has no built-in name. `GradientEditor` names its strip with `labels.stops`; it was always "Gradient stops" in English. A strip used on its own has a name when you pass `aria-label`. Nothing changes on screen.

**What to change in your code.** To keep the name on a strip of your own:

```tsx
<GradientEditor.Strip aria-label="Gradient stops" stopLabel={stopLabel} stops={stops} />
```
