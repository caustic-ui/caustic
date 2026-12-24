---
'@caustic-ui/react': patch
'@caustic-ui/tokens': patch
'@caustic-ui/catalog': patch
---

Selected items stay readable under the pointer, and four components behave in narrow parents and at other text scales.

- A selected `Chip` (the flip chips of `PositionSize` too), a chosen `ChoiceGroup` card and the chosen `Timeline` row keep their ink face on hover and press. The neutral hover fill is opaque, so it replaced the ink and left the paper text on a pale face at about 1.2:1. The swipe actions of `ListRow` had the same fault and now step like a solid `Button`. The row being edited in `PropertyStack` turned to paper on hover and now stays ink. `Calendar`, `ColorPicker`, `AutoLayout` and `ConstraintsControl` no longer apply the hover fill to a selected item at all.
- Tertiary text inside a selected item is a little stronger (64% instead of 56% paper on ink), so it reads at 4.5:1 in light.
- `Switcher` with `equalWidth` keeps the height of its children while it is stacked. Buttons were squashed to the height of their label.
- `Accordion` and `Disclosure` no longer grow past a narrow parent when they hold a wide child such as a code block; the child scrolls.
- `Stepper` in a very narrow row collapses to its marks. Names were squeezed to nothing without collapsing, and the fine grooves ran into a block. A name may take two lines; past that, only the current step keeps its name. A pressable step gives its name the same width as one that is not pressable.
- The result of a `ToolCall` and the actions of a `SettingsNote` start at the text of their row at every text scale and density. They were 2 to 4px off when the scale changed the icon size.

Removed the tokens `--cs-size-icon-send`, `--cs-size-kbd-icon-xs`, `--cs-size-kbd-icon-md` and `--cs-size-kbd-icon-lg` with their spacing utilities. No component has used them since icons follow the text beside them; use `size-icon-<text role>` or `size-icon-only-<text role>`.
