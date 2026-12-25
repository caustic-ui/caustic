---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

**`caustic plan` answers more of what a request says.**

- A slot that takes several kinds of content shows first what the request speaks of: a command, changed code, the files to delete or an amount. Without such a word the order of the slot stays.
- Under a pick, `plan` names another archetype of the same family that matches almost as well, with what it is best for. A pack may have one for the special case, such as a step that cannot be undone. `plan --json` has them in `others`.
- The parts a request lists for a page each get their section: "a landing page with a hero, features and pricing" lays out the features and the plans too, in that order. Plans open a pricing page.
- A listed part without a section, such as testimonials or an FAQ, is named in a note with what to do. So is a section beyond the four archetypes one answer lays out.
- A number in the request counts: "four plans" lays out four. For more or fewer than a slot holds, the line of the slot says what its archetype does then, and `plan --json` has it in `asked`. What the page width may change to stands beside the width.
- A chart inside a section that already switches the period no longer gets a switch of its own: the slot says which one around it does this. `plan --json` and `compose --json` have it in `doneBy`.

`@caustic-ui/catalog` exports `fillsForRequest`.

What follows a colon or stands in brackets describes the thing before it: "the price: Free ($0), Team ($24)" asks for a pricing section, not for sections called Free and Team.
