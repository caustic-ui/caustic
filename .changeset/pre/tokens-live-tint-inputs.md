---
'@caustic-ui/tokens': minor
---

Semantic colours and increased-contrast overrides now resolve live from primitive CSS custom properties (`var()` / `color-mix()`), driven by 14 new `:root` theme inputs (`--cs-paper-hue`, `--cs-paper-chroma`, `--cs-ink-hue`, `--cs-ink-chroma`, `--cs-shadow-strength`, and `--cs-hue-{green,yellow,coral,blue,purple,cobalt,teal,orange,pink}`). Depth elevations (`sm`, `md`, `lg`) scale with `--cs-shadow-strength` while component-geometry `thumb` shadows keep their weight; `--cs-black-a5..a24` follow `gray-light-950`; `:root[data-contrast="more"] :where([data-theme="light"])` raises nested light subtrees; and `tokens.mjs` exposes `corner`, `typeCompact`, `tintInputs`, and `depthShadows`.
