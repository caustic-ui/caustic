---
'@caustic-ui/react': patch
---

`Message` keeps wide children (long URLs, `pre` blocks) inside its column (`min-w-0` and a `minmax(0, 1fr)` track on the root and the body). The `Chip` label shrinks and truncates with an ellipsis. `SettingsRow` no longer renders an empty notes block, or its 8px gap, when `notes` renders nothing.
