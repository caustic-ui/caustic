---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

**The CLI, the MCP server and the catalog bundles speak in frames, sections and modules. The zone blueprints are gone from them (breaking).**

`caustic plan` now says what to build: a frame only when the request needs one, the sections, and for every slot the first pick with the reason, what else fits, how many, and what stays when it is empty. Modules are laid out inside, and the spacing and the component that builds each group are named. A request about one item gets that module alone. `caustic compose` takes modules and components in a slot (`--slot data-grid=table`), and `caustic show <archetype>` prints its layout and its method.

What to change:

- `archetypes --tier` is `--unit frame|section|module`, with `--place page|pane|overlay` for sections; `app-frame` and `solo-screen` are frames, and `panel` is a section with `--place pane`. `--topology` is gone. The MCP `list_archetypes` has the same arguments, and `scrollModel` is only `scroll`.
- `plan --json` has `layout`, `components` and `next` in place of `byCategory` and `prompts`. `archetypes` entries are short, with `unit` and `in`.
- `compose --json` lists ids in `sequence` and `slots[].items`; the whole archetypes are in `layout`, `layoutPrimitives` is gone, and a diagnostic has `ids` instead of `archetypes`. `compose-multiple-app-frames`, `compose-app-frame-in-sequence`, `compose-solo-screen-mixed` and `compose-solo-stage-adapted` are now `compose-frame-in-sequence`; `compose-topology-fatigue` is `compose-grid-fatigue`.
- `catalog.json`, `docs-catalog.json` and `grammar.json` hold archetypes with `unit`, `layout` and `method`. `agent-index.json` has a short entry per archetype. `archetype-graph.json` has `slots`, `standsIn` and `families` in place of `slotCompat`, `facets` and `superGraph`.
- An archetype pack (`CAUSTIC_ARCHETYPE_PACKS`) has to be written as units; `archetype.schema.json` has every field. A pack in the old form is refused with one line that says what changed. The rules of the core archetypes apply to packs too.
- `@caustic-ui/catalog`: `buildArchetypeGraph` and `composeArchetypes` take a `UnitLibrary`, `scoreArchetypes` takes unit archetypes, and `CatalogArchetype` is `UnitArchetype`.

New in `@caustic-ui/catalog`: `JOB_CHOICES` and `componentChoices` give the order in which to try the components of a job and when each is right, and `layoutComponent` names the component that builds a group. The MCP resources `caustic://archetype-graph.json` and `caustic://agent-index.json` include the archetype packs of the server. `unitProblems` also reports a mix that names a slot which does not take its partner.
