---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

**Archetypes are frames, sections and modules, and `plan` says what to put in every slot (breaking).**

A screen has four units. A frame gives the window its places, a section finishes one purpose, a module is one item, and a component is React code. There are 32 archetypes: 5 frames, 10 sections and 17 modules. The ids of the fourteen you know are the same. Each archetype has a nested layout, whose slots say what may stand in them, how many, and what stays when they are empty. Each also has a method: why it has this shape, what to keep, what may vary, and what happens with little, much, long or missing content and in a narrow window.

`caustic plan` gives a frame only when the request needs one, then the sections, and for every slot the first pick with the reason and what else fits. A request about one item gets that module alone. When nothing covers the request, `archetypes` is empty and `near` lists up to three similar ones. `caustic compose` takes modules and components in a slot (`--slot data-grid=table`), and `caustic show <archetype>` prints the layout and the method.

Archetype packs (`CAUSTIC_ARCHETYPE_PACKS`) are read by every command and MCP tool, and each answer names the pack an archetype comes from (`origin`). A pack file that is missing or is not JSON gives an error message, not a stack trace.

What to change from `2.0.0-alpha.3`:

- **CLI and MCP arguments.** `archetypes --tier` is `--unit frame|section|module`, with `--place page|pane|overlay` for sections; what was an `app-frame` or a `solo-screen` is a frame or a section, and a `panel` is a section with `--place pane`. `--topology` is gone. The MCP tool `list_archetypes` has the same arguments, and takes `scroll`, no longer `scrollModel`.
- **`plan --json`.** `layout`, `components` and `next` replace `byCategory` and `prompts`. The entries of `archetypes` are short, with `unit` and `in`.
- **`compose --json`.** `sequence` and `slots[].items` hold ids, and the whole archetypes are in `layout`. `layoutPrimitives` is gone, and a diagnostic has `ids` in place of `archetypes`. `compose-frame-in-sequence` replaces `compose-multiple-app-frames`, `compose-app-frame-in-sequence`, `compose-solo-screen-mixed` and `compose-solo-stage-adapted`; `compose-grid-fatigue` replaces `compose-topology-fatigue`.
- **Bundles.** In `catalog.json`, `docs-catalog.json` and `grammar.json` an archetype has `unit`, `layout` and `method` in place of `tier`, `zones`, `topology` and `rhythm`. `agent-index.json` has a short entry per archetype. `archetype-graph.json` has `slots`, `standsIn` and `families` in place of `slotCompat`, `facets` and `superGraph`.
- **Your own packs.** Write them as frames, sections and modules; `archetype.schema.json` has every field. A pack in the old form is refused with one line that says what changed, and the rules of the core archetypes apply to packs too.
- **`@caustic-ui/catalog` functions.** `buildArchetypeGraph` and `composeArchetypes` take a `UnitLibrary` (the archetypes, and the jobs from `jobsByComponent(catalog)`), and `scoreArchetypes` takes the new archetypes.
- **`@caustic-ui/catalog` names.**
  - `CompositionArchetype` and `CompositionArchetypesSchema` are now `UnitArchetypeSchema`, and the type `CompositionArchetypeGrammar` is `UnitArchetype`.
  - `validateSl2Rhythm`, `validateArchetypeSpaceRoles`, `archetypeSpaceRoleRules` and `validateArchetypeRungs` are one function, `unitProblems(library)`, which checks a whole set and says what to change.
  - `ZONE_SURFACES` and `ZONE_BORDERS` are `BOX_SURFACES` and `BOX_BORDERS`, `ZONE_EMPHASES` is `SLOT_EMPHASES`, and their types follow. `ComposeSlotPlacement` is `ComposePlacement`, and `ArchetypeSlotCompat` is `ArchetypeSlotEntry`.
  - Gone with the old form: `defineArchetype`, `canonicalSignature`, `zoneRung`, `ARCHETYPE_TIERS`, `TOPOLOGY_KINDS`, `FLOW_AXES`, `ZONE_ALIGNS`, `ARCHETYPE_DIVIDER_RULES`, and the types of tiers, zones, topology and rhythm.

New in the data and in `@caustic-ui/catalog`:

- Every catalog entry has `jobs`: what the component can do at a place of a screen, such as `pick-view` or `show-status`, with its main job first. The list is empty for a component that only gives a surface, a layout or a place. `caustic show`, the MCP tool `component_info` and the bundles carry it.
- `UNIT_ARCHETYPES` holds the archetypes. `slotFits(library, archetype)` lists what can stand in each slot, `placesFor(library, id)` lists every slot something can stand in, and `placementProblems(path, child)` checks one placement.
- `componentsFor`, `componentChoices` and `JOB_CHOICES` give the components for a job, the order in which to try them and when each is right. `layoutComponent` names the component that builds a group.
