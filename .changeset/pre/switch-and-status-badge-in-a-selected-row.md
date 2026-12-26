---
'@caustic-ui/tokens': patch
'@caustic-ui/react': patch
'@caustic-ui/catalog': patch
---

A `Switch` that is on, and a `Badge` or a category `Chip` with `variant="outline"`, can be seen inside a selected row. A selected item inverts to ink with paper text, but these kept the colours made for the page: the track of a neutral switch was the colour of the row itself (1:1), a status track was as low as 1.3:1 against the row, and an outline badge or category chip wrote its dark text on the dark row.

- **`Switch`, on, neutral tone.** Inside a selected row the track is the inverted text colour and the thumb is the colour of the row. The track has 9.1:1 against the row in light and 12:1 in dark. A switch that is off or disabled has not changed.
- **`Badge variant="outline"` with a status tone.** Inside a selected row it is filled with the solid colour of its tone and takes the text colour made for that fill. The colours are the same in light and dark, and the text has at least 4.9:1 in all four tones. The size of the badge does not change.
- **`Switch`, on, with a status tone.** The track keeps its colour. Inside a selected row it has a 1px line inside its edge, made from the inverted text colour, with 4.6:1 against the row in light and 5.8:1 in dark. The size of the switch does not change.
- **`Badge` and `Chip`, `variant="outline"` with `tone="category"`.** Inside a selected row they are filled with the solid colour of their category and take its dark text. The text has at least 4.6:1 in all nine categories; it had 1.1:1 to 1.7:1. In a chip the count, the token icon and the label of a running chip follow that text, and hover and press make the fill lighter, so the text stays readable. A chip that is on keeps its pale face, with the dark text on it.
- **Keyboard focus.** The focus line of a control inside a selected row now has at least 3:1 against the row. It had 2.3:1 in light and 2.6:1 in dark. On a filled category chip the focus line of the remove button is the text colour of the chip.

In increased contrast these badges, chips and switches also draw a line that stands off the row. The thumb of a switch with a status tone draws one too, because white is about 2.2:1 on green, yellow and blue. In forced colours they use the system colours of the row.

**What you will see.** Only these parts inside a selected row look different, for example in a `Timeline` with `selectionMode="single"` or in your own row with the `selected` class. Outside a selected row nothing has changed. Neutral and soft badges keep their colours, and so do chips with a status tone. A menu or popover opened from a selected row keeps its normal colours.

**What to change in your code.** Nothing. If you changed the colours of a switch, a badge or a category chip inside a selected row to work around this, you can remove that code.
