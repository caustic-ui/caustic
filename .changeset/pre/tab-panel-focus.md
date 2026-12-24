---
'@caustic-ui/react': patch
---

**A tab panel is a tab stop only while it holds no control.** `TabsContent` always took focus, so Tab stopped on the whole panel and drew a ring around it before it reached the first control inside. Now Tab goes from the tabs straight to that control. A panel of text alone still takes focus, so a keyboard can reach and scroll it. Pass `tabIndex` to decide it yourself.
