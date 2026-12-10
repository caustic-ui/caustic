---
'@caustic-ui/tokens': minor
---

Dark `bg-sunken` is now darker than `bg`, so wells, tracks and the inset `AppShell` frame read as recessed in both themes. The dark neutral ladder keeps its 11 steps: its low steps move down one place (`50` is the new deepest value, 0.105; `100` to `400` hold the former `50` to `300`; the former `400`, used by no semantic token, is gone), and the semantic tokens move with them, so every dark semantic value except `bg-sunken` is unchanged. Code that reads `--cs-gray-dark-50` to `--cs-gray-dark-400` directly gets the new values; semantic tokens are the supported interface. No `bg-stage` token is added: the inset stage stays `bg`.
