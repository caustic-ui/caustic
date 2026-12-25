---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

`plan` and `compose` print what may vary in every archetype they lay out, and when. Before, only `show` did, so a choice of shape never reached someone who built from the plan.

A pricing section has a second shape to choose: one recessed tray around all plans with only the recommended one raised, for a page that pushes one plan. A surface for each plan stays the usual shape. On the tray the other actions are `outline`, because a `soft` fill does not show there.

The title of a section is larger on a public page. Inside `stacked-section-page`, `plan` gives the titles over a whole section `text-display` and `gap-display-desc-sm`, and does not name `SectionHeader`, which stops at `text-title-lg`. Inside a product nothing changes. `@caustic-ui/catalog` exports `isPublicPage` and `publicPageHeading`.

`caustic check` accepts padding on `<Card variant="ghost">`, which has none of its own, so a plan without a surface can keep the inset of the raised one beside it.
