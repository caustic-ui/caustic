---
'@caustic-ui/react': patch
'@caustic-ui/catalog': patch
---

A `Tooltip` no longer opens for focus that moved on its own. When a `Dialog`, `Sheet` or `Popover` opened and its first control was a help mark, the bubble came up at once and covered the title. The same happened on the trigger when a `Dialog`, `Popover` or `Menu` closed. Tab to the control or point at it, and the tooltip opens as before.

`data-autofocus` now sets the first focus of every `Dialog` and `Sheet`, not only of an alert dialog. Put it on a control, or on a box around it. The text of an input is selected.

**What to change in your code.** Nothing. In a form, put `data-autofocus` on the first field: without it focus starts on the first control, which is often a help mark or the close button.
