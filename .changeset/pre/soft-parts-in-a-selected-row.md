---
'@caustic-ui/tokens': patch
'@caustic-ui/react': patch
'@caustic-ui/catalog': patch
---

Neutral soft parts are readable inside a selected row (#166). A selected item inverts to ink with paper text, but a soft `Badge` in it kept its page fill, so in light it showed light text on a light fill (1.4:1), and in dark the reverse (1.3:1). The `selected` utility now gives neutral fills inside it a fill of the ink. The text of that badge has 7.1:1 in light and 8.6:1 in dark.

The same fix reaches every neutral fill in a selected item: soft `Button`, `IconButton` and `Chip` with their hover and pressed states, `Kbd`, the neutral `Avatar`, the token form of `Badge`, and soft fields with their placeholder. The hover of an outline `Button`, `IconButton` or number field in there no longer turns to the page colour. A focused field in there shows its halo, which was almost the colour of the row. In forced colours and increased contrast these parts are readable in a selected item too, and keep a visible edge.

**What you will see.** These parts are now a quiet dark fill on the ink in light, and a quiet light fill in dark, instead of a patch in the page colour. Status and category colours have not changed, and neither has anything outside a selected item. A menu or popover opened from a selected row keeps its normal colours.

**What to change in your code.** Nothing. If you set `--color-surface-muted` or `--color-bg-sunken` on parts inside a selected row to work around this, you can remove it. Your own element in a selected row gets the new fill from the classes `bg-surface-muted` and `bg-bg-sunken`; `var(--cs-color-surface-muted)` still names the page's fill there.
