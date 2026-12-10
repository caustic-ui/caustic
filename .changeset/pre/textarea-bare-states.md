---
'@caustic-ui/react': patch
---

`Textarea` with `variant="bare"` draws nothing of its own in any state: the disabled fill and edge, the invalid edge and the forced-colors border and focus outline now apply to `outline`, `soft` and `ghost` only. The surrounding box owns those states.
