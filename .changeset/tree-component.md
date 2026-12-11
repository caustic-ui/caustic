---
'@caustic-ui/react': minor
---

New `Tree` and `TreeItem`: a hierarchy of rows that open and close, such as files and folders. One row is selected (`value`, `defaultValue`, `onValueChange`) and the open branches are a list of values (`expanded`, `defaultExpanded`, `onExpandedChange`). Rows come in two sizes (`md` 28, `sm` 24), with optional indent guides, a leading `icon` and `openIcon`, an `end` slot for counts and status letters, and `branch`, `loading`, `muted` and `disabled` rows. The keyboard follows the tree pattern: arrows, Home, End, Enter, Space and typeahead, with one row in the tab order.
