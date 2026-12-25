---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

**`caustic plan` answers more of what a request says.**

- A slot that takes several kinds of content shows first what the request speaks of: a command, changed code, the files to delete or an amount. Without such a word the order of the slot stays.
- Under a pick, `plan` names another archetype of the same family that matches almost as well, with what it is best for. A pack may have one for the special case, such as a step that cannot be undone. `plan --json` has them in `others`.

`@caustic-ui/catalog` exports `fillsForRequest`.
