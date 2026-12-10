---
'@caustic-ui/cli': minor
---

New `caustic check` warning `layout-section-gap`: two or more `SettingsList`, `Card` or `WellCard` that are direct children of a plain container with no `gap-*` or `space-y-*` touch at 0px. Containers with a dynamic `className` or a props spread are skipped.
