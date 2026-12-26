---
'@caustic-ui/tokens': patch
'@caustic-ui/react': patch
'@caustic-ui/catalog': patch
---

A `Switch` that is on, and a status `Badge` with `variant="outline"`, can be seen inside a selected row. A selected item inverts to ink with paper text, but these two kept the colours made for the page: the track of the switch was the colour of the row itself (1:1), and the badge wrote its dark status text on the dark row.

- **`Switch`, on, neutral tone.** Inside a selected row the track is the inverted text colour and the thumb is the colour of the row. The track has 9.1:1 against the row in light and 12:1 in dark. A switch that is off or disabled has not changed.
- **`Badge variant="outline"` with a status tone.** Inside a selected row it is filled with the solid colour of its tone and takes the text colour made for that fill. The colours are the same in light and dark, and the text has at least 4.9:1 in all four tones. The size of the badge does not change.
- **Keyboard focus.** The focus line of a control inside a selected row now has at least 3:1 against the row. It had 2.3:1 in light and 2.6:1 in dark.

In increased contrast these badges and switches also draw a line that stands off the row. In forced colours they use the system colours of the row.

**What you will see.** Only these parts inside a selected row look different, for example in a `Timeline` with `selectionMode="single"` or in your own row with the `selected` class. Outside a selected row nothing has changed. Neutral badges, soft badges and category badges keep their colours, and so does a switch with a status tone. A menu or popover opened from a selected row keeps its normal colours.

**What to change in your code.** Nothing. If you changed the colours of a switch or a status badge inside a selected row to work around this, you can remove that code.
