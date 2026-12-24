---
'@caustic-ui/tokens': patch
'@caustic-ui/react': patch
---

`shadow-focus` is one line on an element with a border. It was a box shadow, and a shadow cannot paint on a border, so the border split the band into two lines (a focused `WellCard`, for example). The utility is now the same 2px outline as `focus-ring`: it covers a border and an inset edge alike, keeps the shadow the element already has, and shows in forced colours. It also wins over `outline-none` on the same element. An element with a border class and no focus class of its own no longer shows a 3px band.

**What to change in your code.** Nothing if you use `shadow-focus` or `focus-ring`. `var(--shadow-focus)` is gone: use the utility. `var(--cs-focus)` is still a box shadow, so use it only on an element without a border.
