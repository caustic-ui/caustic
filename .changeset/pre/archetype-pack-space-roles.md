---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

Archetype packs (`CAUSTIC_ARCHETYPE_PACKS`) must name spacing by space role: `rhythm`, `topology.gap`, zone `pad` and mix `gap` take a role such as `sections`, `columns`, `blocks`, `title-desc` or `card`, not a raw step such as `gap-24`. A pack that still uses a raw step or an earlier role name (`stack`, `part`, `band`, `lockup`) fails to load. The built-in archetypes now pick each role by the relationship it spaces (`validateArchetypeSpaceRoles` in `@caustic-ui/catalog` lists the rule), so several recommended sizes changed: for example `blockGap` is `blocks` instead of `part`, columns side by side use `columns`, and the space around a horizontal rule is `divider`.

Loading a pack now also checks the meaning of each role, the same check the built-in archetypes pass: a role that exists but does not fit the relationship (`topology.gap: 'fields'` on a stack) is refused, and the error names the archetype, the field and the roles it may take. A pack that still uses raw steps gets one line per field with what to write instead (`rhythm.sectionGap is "gap-24"; write sections, divider or turns`). `archetypeSpaceRoleRules` in `@caustic-ui/catalog` returns the allowed roles per field.

`caustic compose` now finds the archetypes of a pack. It listed them in `archetypes` but answered `unknown archetype` when asked to compose one.

The text of the built-in archetypes names regions, never components: five `collapseBelow` reasons and one zone role were reworded, and `pnpm catalog` now refuses an archetype text that holds an exported component name (`componentNameProblems` in `@caustic-ui/catalog`).
