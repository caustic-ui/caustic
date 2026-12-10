---
'@caustic-ui/react': patch
---

`Dialog role="alertdialog"` skips disabled candidates when it places first focus, so a disabled first footer button no longer leaves focus outside the dialog.
