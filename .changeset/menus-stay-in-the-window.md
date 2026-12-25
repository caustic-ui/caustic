---
'@caustic-ui/react': patch
'@caustic-ui/catalog': patch
---

A floating `Menu` that is longer than the window stays 8px inside it and scrolls (#147). It used to run past the edge, most often when it opened upward near the bottom, and the items outside could not be reached.

The other floating panels follow the same rule. `Popover`, `Combobox`, `DatePicker` and `ColorPickerPopover` keep 8px to the edge of the window. `DatePicker` and `ColorPickerPopover` scroll when the window is shorter than they are. The popup `Combobox` scrolls only its list, so the search and the footer stay in view.

The arrow keys, Home and End now keep the active option of `Combobox` and `SuggestionList` in view in a list that scrolls.
