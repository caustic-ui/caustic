---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

`PolicyFindingsSummary` has no English on screen. A chip shows the mark of its severity (a cross, a warning triangle, a check) and the number, instead of "1 error", "2 warnings" and "38 pass". `countLabel` sets the text of a chip. The summary is no longer a group named "Summary"; it is a group when you pass `aria-label`.

`labels` on `PolicyFindingsSummary` and `PolicyFindingsList` sets the hidden words "Error", "Warning" and "Pass", which a screen reader reads.

**What to change in your code.** To keep the words:

```tsx
<PolicyFindingsSummary
  aria-label="Summary"
  counts={counts}
  countLabel={(severity, count) =>
    severity === 'pass' || count === 1 ? `${count} ${severity}` : `${count} ${severity}s`
  }
/>
```
