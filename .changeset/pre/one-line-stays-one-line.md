---
'@caustic-ui/react': patch
---

Text that should stay on one line does. The title and meta of `ListRowButton` wrapped instead of truncating, because a balance or pretty wrap on the same element takes back the `nowrap`. The same fault is fixed in `ListDescription` values, `Stepper` labels, `List` headings, titles and descriptions, `Timeline` titles, `AppTile`, `SidePanel` and `CodeDiff` titles, `SystemRow` and the `AgentRequest` subtitle.

**What to change in your code.** Nothing. If you wrapped such a text in your own `truncate` element, you can remove it. Where you want several lines in a `ListDescription`, set `valueWrap`.
