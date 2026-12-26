---
'@caustic-ui/cli': minor
'@caustic-ui/catalog': patch
---

`caustic check` no longer reports a chart drawn by hand as `inline-svg`. The rule asks for an icon from `@caustic-ui/react/icons`, and no icon replaces a chart, so every chart needed a disable comment. A chart is now told from its code: it is larger than an icon, and the place, size or outline of its shapes is calculated from data. Hand-drawn icons are still reported, also when they map over a list of paths or have a name.

If the check cannot see the shapes, because another file or a library draws them, mark the chart:

```tsx
<svg ref={ref} role="graphics-document" aria-label="Orders per month" className="h-240 w-full" />
```

**What to change in your code.** Nothing. You can remove `caustic-disable-next-line inline-svg` comments above charts.
