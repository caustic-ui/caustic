---
'@caustic-ui/react': patch
'@caustic-ui/catalog': patch
---

`Alert` and the header of `SettingsList` keep their text readable in a narrow place, as `SectionHeader` does.

- `Alert`: actions that leave the message less than 160px go under it, on its start line, and wrap if they need to. They used to squeeze the message to one word per line and then cover it. The dismiss button stays on the first line.
- `SettingsList`: an `end` that does not fit beside the title goes under the description. It used to overlap the title. It now comes after the description in the DOM at every width.

With room for both, they look the same as before.

**What to change in your code.** Nothing, unless you select the inner parts or call `alertVariants`. In `Alert`, `alert-body` and `alert-action` are now inside `alert-row`. In `SettingsList`, `settings-list-end` is now a child of `settings-list-header`. The `both` axis of `alertVariants` is now `dismissible`.
