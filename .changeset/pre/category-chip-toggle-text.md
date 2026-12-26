---
'@caustic-ui/react': patch
---

The text of an outline category `Chip` that is on can be read in the dark theme. The chip takes the pale face of its hue when it is on, but it kept the light text made for the dark page, so the text had the colour of the face. It now takes the ink made for that face, and so does its count, in both themes.

**What to change in your code.** Nothing.
