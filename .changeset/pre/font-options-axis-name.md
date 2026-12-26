---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

`FontOptions` names the slider and the field of an axis with the `label` of that axis as it is. It added the English word "axis" ("Weight axis"). Nothing changes on screen.

**What to change in your code.** To keep the word, or if a test finds the slider by its name, put it in the label:

```tsx
<FontOptions axes={[{ tag: 'wght', label: 'Weight axis', min: 200, max: 800 }]} />
```
