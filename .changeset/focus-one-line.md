---
'@caustic-ui/react': minor
'@caustic-ui/tokens': minor
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

Keyboard focus is one line. It used to show as two: the edge of the control, a gap, then a ring. This changes how every focused element looks.

- **Text fields** (`Input`, `Textarea`, `Composer`, `NumberField`, `NumberStepper`, `TagInput`, `OtpInput`, and the search field of `Combobox` and `CommandPalette`) keep a quiet 1px edge and add a soft halo outside it. The edge no longer turns dark. `Composer` no longer draws a ring around the whole box. An invalid field keeps its danger edge.
- **Everything else** (buttons, chips, checkboxes, rows, cards, tabs, sliders and the rest) wears a 2px band in a mid gray that sits on its own edge, with no gap. It keeps at least 3:1 against every surface in light and dark. An invalid checkbox, select or picker trigger wears the band in the danger colour.
- **Select and picker triggers** take the band, because they have no caret. While open they show the quiet edge and halo.
- **Selected swatches and theme cards** show the band in place of the selection outline while focused. On `ColorWell` and the rounds of `ContextAnalytics` that band is twice as wide, so a selected one still stands out.
- **Regions, table rows, tab panels and controls in a parent that clips** draw the band inside their edge. `ResizeHandle` shows focus on its line alone. The thumb of the colour plane and the gradient handles grow instead, because no single gray is sure to show on a picture.
- **Forced colours** (Windows high contrast) now show an outline on every focused element. Most controls showed nothing there before.

Focus on a mouse click has not changed: it shows on the same elements as before.

**Tokens.** The `focus-ring` utility is now an outline (`2px`, offset `-1px`) instead of a box shadow, so it covers a border and works together with your own `box-shadow`. `--cs-color-focus-ring` is a mid gray instead of full ink, on two new gray steps: `--cs-gray-light-550` and `--cs-gray-dark-650`. `--cs-focus` and `shadow-focus` draw the same band as a shadow. `--cs-color-focus-field-border` is the quiet edge instead of a dark line. In increased contrast all of them stay strong.

**What to change in your code.**

- Remove any edge you restate beside `var(--cs-focus)`, for example `focus-visible:shadow-[inset_0_0_0_1px_...,var(--cs-focus)]`. Use `focus-visible:focus-ring`; it covers the edge.
- Inside a parent that clips, add `focus-visible:-outline-offset-2`. On bare text, add `focus-visible:outline-offset-0`.
- `--cs-focus-offset` no longer affects focus, because there is no gap to colour. It stays only as the colour of the ring around the presence dot of `Avatar`. If you set it for focus, remove it.

Grammar clause IL1 states the rule, and the browser tests of the components now fail on a gap, a second line or a mark that a parent cuts.
