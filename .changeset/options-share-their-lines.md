---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

The name, the figure, the facts and the action of `choice-offer` are now its direct children. `Switcher alignParts` lines up direct children, so a price with one more line under it moves the list in every option, not in its own alone. The space between the parts is the same as before.

`plan`, `show` and `compose` now print the space on both sides of a hairline: `pt-divider` below it, and a note when the gap above it is narrower than the divider space.

The mark of an option, such as "Recommended", stands on the line of its name, so the sentence below it is as wide as in the other options. An option no longer has a text measure as its largest width: two options, or a column in a narrow window, fill their space.
