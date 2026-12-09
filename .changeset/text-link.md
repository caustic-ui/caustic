---
'@caustic-ui/react': minor
---

New `TextLink`: an inline text link for an action inside a sentence. It is a `<button>` by default and styles the child with `asChild` (an anchor or a router link). It has no control box, so it keeps the line height and baseline of the text around it; it keeps a hairline underline at rest and `quiet` keeps the sentence colour. `caustic check` now suggests `TextLink` for a raw `<button>` as well.
