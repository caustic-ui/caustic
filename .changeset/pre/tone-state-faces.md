---
'@caustic-ui/react': patch
'@caustic-ui/tokens': patch
---

Toned and category controls keep their hue on hover and press (#152). Hover and press now move the face toward its own ink with the new `<tone>-solid-hover`, `<tone>-solid-pressed`, `<tone>-wash-hover`, `<tone>-wash-pressed` and `category-<hue>-face-hover` / `-pressed` tokens, instead of laying a gray fill over it. The mixed `InspectorBindings` selector follows the same rule.

`IconButton` toned variants now use the same tone faces as `Button`. This is a visible change: a danger solid icon button is a deeper red with a white icon, and soft tones in dark get a dark face.

The danger solid hover and press steps are smaller, so its white label keeps 4.5:1 contrast. The warning wash pressed step is a little smaller too, so warning text on it keeps 4.5:1 in light.
