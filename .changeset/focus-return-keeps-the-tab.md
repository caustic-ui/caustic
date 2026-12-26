---
'@caustic-ui/react': patch
---

Closing a `Dialog` or `Sheet` no longer changes the selected tab. When the confirm button closed the dialog and selected another tab in one update, the opener was gone, focus went to the first tab, and that tab was selected again. `onValueChange` fired although nobody touched the tabs.

Focus now skips controls that Tab cannot reach (`tabindex="-1"`), and a group such as a tab list hands it to its selected item. A tab that opened the dialog itself, for example with a shortcut, does not take the focus back when another tab is selected by then. The same holds for `data-autofocus` on a box around such a group: the first focus lands on the selected item and not on the first one.

**What to change in your code.** Nothing. You can remove an `activationMode="manual"` that was there only to avoid the jump.
