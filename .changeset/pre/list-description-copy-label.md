---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

`ListDescription` takes `copyLabel`, so a page in another language names all its copy buttons once: `copyLabel={(term) => ...}`. A `ListDescriptionRow` can still set its own. Unset, the name stays "Copy <term>".

With `valueWrap`, the term shares the baseline of the first line of its value. Beside a `code` value it stood 2px above. The copy button is centred on that first line and no longer makes the row taller.
