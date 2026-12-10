---
'@caustic-ui/react': minor
---

`MenuItem` with `role="menuitemradio"` or `role="menuitemcheckbox"` now draws its own selection mark: a trailing check when `selected`, and an empty box of the same size when not, so the end content lines up across the items. Items that already draw their own check in `end` or `icon` should drop it.
