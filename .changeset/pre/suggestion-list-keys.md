---
'@caustic-ui/react': patch
---

`SuggestionList` no longer chooses an option on the Enter that commits an IME composition (`keyCode` 229), on `Shift+Enter`, `Cmd/Ctrl+Enter` or `Shift+Tab`: those keys reach the field untouched. `onSelect` receives a second argument, the trigger (`"enter"`, `"tab"` or `"press"`).
