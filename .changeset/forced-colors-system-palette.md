---
'@caustic-ui/tokens': minor
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

Forced colours (Windows high contrast) have one rule for every part. The colour tokens become system colours there: paper is `Canvas`, text and every edge `CanvasText`, what is not available `GrayText`, and what is chosen or focused `Highlight`. Edges and rings drawn as a shadow are kept, pale faces draw an edge, and `bg-fill-selected` inverts to the system highlight with everything inside it. With `prefers-contrast: more`, a control or a chosen item that showed only by a pale fill draws a line inside its edge. Nothing changes outside these two modes.

New utilities for your own elements, which do nothing outside forced colours: `forced-edge` (a fill without an edge), `forced-selected` (a choice drawn without `bg-fill-selected`) and `forced-cursor` (the item under the arrow keys).

**What to change in your code.** Nothing. An element of yours that draws focus with `box-shadow: var(--cs-focus)` now takes the matching outline in forced colours, so a rule you added for that can go.
