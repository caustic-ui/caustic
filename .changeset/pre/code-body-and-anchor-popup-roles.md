---
'@caustic-ui/tokens': minor
'@caustic-ui/react': minor
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

Two new space roles name spaces that had only a raw step before (#165).

- **`code-body`** is the room between the edge of a code or diff body and its first and last line: 4 in compact density, 8 by default and in spacious. Write `py-code-body`. The lines pad their own sides.
- **`anchor-popup`** is the distance between an anchor and the box that floats beside it: 8 in every density. It is an offset, not a gap between siblings, so `caustic check` does not offer it for a raw `gap-8`. Pass 8 as `sideOffset`, or read the variable where CSS places the box:

```css
.chart-tooltip {
  margin-top: var(--cs-space-anchor-popup);
}
```

`Select`, `Combobox`, `DatePicker` and `SuggestionList` take their distance from `anchor-popup`. It was 8 and stays 8.

**What you will see.** With `data-density="compact"`, the body of a `CodeDiff` has 4 above the first line and below the last one (was 8). Nothing else changes: `CodeBlock` keeps its 16, and `Menu`, `Tooltip`, `Popover` and `ColorPicker` keep their distance.

**What to change in your code.** Nothing. Where you suppressed `space-raw-step` for a code body, use `py-code-body` and remove the comment.
