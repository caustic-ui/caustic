---
'@caustic-ui/react': patch
---

`SegmentedControl`, `Tabs` and `ToggleGroup` no longer re-render forever in a DOM without layout (jsdom, linkedom): a measured box with a non-finite value now counts as no indicator.
