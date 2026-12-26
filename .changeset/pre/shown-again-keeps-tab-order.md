---
'@caustic-ui/react': patch
---

Tab goes straight to the first control in a scroll region or tab panel that was hidden or not yet in the page. Such a container could stay a tab stop of its own, with a focus ring around all of it, in two cases:

- A `ScrollArea` in a view that stays mounted while it is hidden (`inert`, `visibility: hidden`), when it mounted or its content changed in that time. `ScrollRail`, `CopyLine`, `CodeBlock`, `CodeDiff` and `ToolCallOutput` had the same fault.
- A `TabsContent` with `asChild`, whose element enters the page only when its tab is selected.

A hidden region now keeps its last state and is measured again when it shows. A region or panel of text alone is still a tab stop.

**What to change in your code.** Nothing.
