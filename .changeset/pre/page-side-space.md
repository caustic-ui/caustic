---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

A page built from `plan` has the same space at its sides as every other page, also in a narrow window.

- The header, the body and the footer of `stacked-section-page` are each a `PageContainer` with `width="full"`. Before, `plan` gave the body and the footer `p-page`, which is 64px on each side in spacious density: at 390px only 262px were left for the content, now 342px. The three also start on one line in every window; the header used to start further out.
- `sticky-rail-workspace` on its own stands in a `PageContainer`. It had no space at its sides, so in a narrow window its text touched the edges.
- The stage of `contextual-product-shell` has no inset and no scroll of its own when it holds `master-detail-split`, whose panes have both.
- Sections with backgrounds in turn have the section space above and below only.

`@caustic-ui/catalog` exports `layoutComponentHow`, `standsInPageContainer` and `givesUpScroll`.
