---
'@caustic-ui/react': minor
---

`ListDescription` `valueWrap` (and `ListDescriptionRow valueWrap`): values wrap over several lines instead of truncating to one, and each term aligns to the first line of its value. The value cell is now a `div`, so a `ul` fits inside it. `termWidth="xs"` is a 64px term column.
