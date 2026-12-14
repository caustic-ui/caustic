---
'@caustic-ui/react': minor
---

New `PortalContainerContext` and `usePortalContainer`. Menu, Select, Popover, Tooltip, Dialog, Sheet, CommandPalette, DatePicker, Combobox, SuggestionList and the ColorPicker popover mount their portal in the element the context provides, so a scoped subtree such as a themed preview keeps its floating layers and their CSS variables. Without a provider they mount in `document.body` as before.
