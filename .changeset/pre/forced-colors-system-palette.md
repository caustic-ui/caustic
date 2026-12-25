---
'@caustic-ui/tokens': minor
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

High contrast has one set of rules for every part. In forced colours (Windows high contrast) the colour tokens become system colours: paper is `Canvas`, text and every edge `CanvasText`, what is not available `GrayText`, and what is chosen or focused `Highlight`. Edges and rings drawn as a shadow are kept. This brings back what was lost there: the current `NavList` row, the chosen `ListRowButton`, the highlighted `Menu` item, a pressed `IconButton`, the `Switch`, the bar of `Progress`, radio circles, the edge of `Button`, `Input`, `Select` and number fields, and the edge of cards, lists and tables.

With `prefers-contrast: more` (or `data-contrast="more"`), a control, a chosen item or a highlighted item that showed only by a pale fill draws a line inside its edge, and the edge of an invalid field is as dark as its text. Nothing changes outside these two modes.

New utilities for your own elements: `contrast-edge` (a fill without an edge), `contrast-selected` (a choice drawn without `bg-fill-selected`), `contrast-cursor` (the item under the arrow keys) and `contrast-keep` (a colour that is the content).

**What to change in your code.** Nothing. An element of yours that draws focus with `box-shadow: var(--cs-focus)` now takes the matching outline in forced colours, so a rule you added for that can go. So can a rule that repairs one of the parts above.
