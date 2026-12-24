---
'@caustic-ui/tokens': minor
'@caustic-ui/react': minor
'@caustic-ui/catalog': minor
---

Details from a visual review.

- **`List`** rows at md with a description are 60 high (were 66). Rows without one stay 52.
- **`NavList`** draws no line beside a nested list; the indent shows the level.
- **`BentoGrid`** in tray mode and **`WellCard`** have a lighter outline in light. Dark is unchanged. The colour is the new token `--cs-color-tray-edge` (`border-tray-edge`).
- **The `gap` prop** of `AutoGrid`, `BentoGrid`, `MasonryGrid`, `ScrollRail` and `Switcher` follows density. lg is the space between cards (12, 16, 32 in compact, default and spacious) and xl stays wider than it (16, 24, 48). The default density looks the same.
- **Two new space roles for display titles.** `gap-display-desc` (16) goes around `text-display-lg` and `gap-display-desc-sm` (8) around `text-display`: the space from an eyebrow to the title and from the title to its description. Other titles keep `gap-title-desc` (4).
