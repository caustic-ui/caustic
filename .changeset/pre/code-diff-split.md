---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

`CodeDiff` `layout="split"` shows the old text on the left and the new text on the right (#156). The default stays `unified`.

```tsx
<CodeDiff
  aria-label="Changes to parser.ts"
  filename="parser.ts"
  layout="split"
  labels={{ before: 'Version 3', after: 'Version 4' }}
>
  <CodeDiffLine oldNumber={12} number={12}>…</CodeDiffLine>
  <CodeDiffLine kind="remove" number={13}>…</CodeDiffLine>
  <CodeDiffLine kind="add" number={13}>…</CodeDiffLine>
</CodeDiff>
```

- Removed lines and the added lines after them pair by position, and the shorter side stays empty. A comment sits under its own side.
- `oldNumber` on `CodeDiffLine` is the old number of an unchanged line. Without it the left number of that line stays blank.
- `labels.before` and `labels.after` name the columns. Without them no heading row shows, and screen readers get "Before" and "After".
- Under 720px of its own width, and in the server render, the diff draws one column. The layout does not change while focus is inside the lines.
- `wrap` is on by default while two columns show. `wrap={false}` scrolls both columns together.
- A line inside your own component cannot be paired: it spans both columns.
- The hunk header draws an edge in forced colours and in increased contrast, in both layouts.

**What to change in your code.** Nothing.
