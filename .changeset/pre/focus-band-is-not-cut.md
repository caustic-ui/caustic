---
'@caustic-ui/react': patch
---

The focus band is no longer cut at the edge of a box that clips or scrolls. It was 1px short on these: a `NavList` item or a `ListRowButton` as wide as its scroll box, an `inset="end"` button at the end of a `SettingsList` row, the copy button of a `flush` `ListDescription`, and a help mark in the first or last line of a `Dialog`, `Sheet` or `Popover` body.

`NavList` items and `ListRowButton` now draw the band inside their own edge everywhere. `Button`, `IconButton` and `InfoTip` do so inside `SettingsList`, `ListDescription`, `ScrollArea` and the bodies of `Dialog`, `Sheet` and `Popover`. A solid button keeps the band outside its fill.

**What to change in your code.** Nothing. You can remove classes that moved the band inside by hand.
