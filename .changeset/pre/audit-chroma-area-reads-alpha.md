---
'@caustic-ui/cli': patch
---

`caustic audit` no longer takes an opaque colour whose blue channel is 0 for a transparent one. `audit-chroma-area` skipped pure red, yellow, green and orange backgrounds, so a first screen filled with `rgb(255, 0, 0)` was not reported while `rgb(255, 0, 1)` was.

**What to change in your code.** Nothing. A page with a large area in such a colour can now get this advisory finding.
