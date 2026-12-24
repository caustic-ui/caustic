---
'@caustic-ui/react': minor
---

Rows inside another surface start on the line of its title. `ListDescription`, `List`, `SettingsList` and `Table` already lose their fill inside a `Card`, `WellCardPanel`, `Dialog`, `Sheet`, `Popover`, `FloatingPanel` or a separated `Accordion` item, but they kept the side padding of the rows, so the text stood up to 16px inside the title. Now the text and the hairlines line up with the title, and the hover and selection fill reaches 8px past them. The same holds when you set `variant="ghost"` yourself in one of these surfaces.

- `flush` on `ListDescription` is unchanged: the same start line, and a fill as wide as the text.
- In a flush `Card` or `WellCardPanel` and in a `SidePanel`, which have no inset of their own, the rows keep their padding.
- `CodeDiff` is unchanged: its header band and changed lines are a visible face, and that face stays on the line.

**What to change in your code.** Remove a negative margin or a `px-0` you added to line these rows up. If you removed the padding of a surface with a class (`<Card className="p-0">`), use `flush` instead, or the text touches the edge.
