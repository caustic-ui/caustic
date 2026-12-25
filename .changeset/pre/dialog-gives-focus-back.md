---
'@caustic-ui/react': patch
'@caustic-ui/catalog': patch
---

`Dialog` and `Sheet` give the focus back when they close, also without a `trigger`. A dialog opened with `open` alone left the focus on the page body, so a keyboard user started again from the top.

Focus returns to the element that had it when the dialog opened. If that element is gone (a deleted row, a menu item), focus goes to the control that opened its menu or popover, else to the first control of the nearest element around it that is left.

**What to change in your code.** Nothing. `onCloseAutoFocus` with `preventDefault()` still decides, and focus that already moved out of the dialog stays there. You can remove code that stored the opener and focused it on close.
