---
'@caustic-ui/react': minor
---

New `SuggestionList` and `suggestionInputProps`: a listbox of suggestions (slash commands, mentions) that opens above or below an existing `Textarea`, `Input` or `Composer` while the user types in it. DOM focus stays in the field, Up, Down, Enter, Tab and Escape on the field drive the list, and the caller controls `open`, `activeIndex`, `onSelect` and `onOpenChange`, so trigger rules stay in the app. Options are the `Combobox` option rows (`leading`, `description`, `meta`, `badge`).
