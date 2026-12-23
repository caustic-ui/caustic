---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

Archetype packs (`CAUSTIC_ARCHETYPE_PACKS`) must name spacing by space role: `rhythm`, `topology.gap`, zone `pad` and mix `gap` take a role such as `sections`, `columns`, `blocks`, `title-desc` or `card`, not a raw step such as `gap-24`. A pack that still uses a raw step or an earlier role name (`stack`, `part`, `band`, `lockup`) fails to load. The built-in archetypes now pick each role by the relationship it spaces (`validateArchetypeSpaceRoles` in `@caustic-ui/catalog` lists the rule), so several recommended sizes changed: for example `blockGap` is `blocks` instead of `part`, columns side by side use `columns`, and the space around a horizontal rule is `divider`.
