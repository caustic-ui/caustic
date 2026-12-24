---
'@caustic-ui/react': minor
'@caustic-ui/catalog': minor
---

**Breaking: `ContextAnalytics` is removed**, with `ContextAnalyticsRound`, `ContextAnalyticsSegment`, their types and their variants. Its scale and layout were fixed: at low use the twelve columns and the composition bar shrank to slivers, and the legend wrapped unevenly in a narrow panel. How to scale and lay out such a chart depends on the app, so the app builds it.

What to build instead:

- **How full the window is:** `<Progress kind="meter" value={used} max={limit} high={threshold} label="Context window" valueText="42k of 200k tokens" />`. It turns to the warning tone at `high` and to danger at `max`.
- **What fills it:** a list with one row per part: the name, the number and a `Progress` with `tone="category"` and a `category` per part. Set `max` to the used tokens, not to the window, so small shares stay readable. For one stacked bar, use a flex row of spans with `bg-category-blue`, `bg-category-teal`, `bg-category-green` and `bg-category-yellow`.
- **Use per round:** a row of buttons whose bars scale to the largest round, not to the window. Put the exact number in a `Tooltip` on each button and in its `aria-label`.

Keep the names and numbers in text. The category colours are data colours, and some are under 3:1 on a white surface, so colour alone must not carry the meaning.
