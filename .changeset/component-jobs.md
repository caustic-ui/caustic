---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

Every catalog entry now has `jobs`: what the component can do at a place of a screen, such as `pick-view` or `show-status`, with its main job first. The list is empty for a component that only gives a surface, a layout or a place. `caustic show`, the MCP `component_info` tool, `agent-index.json`, `catalog.json` and `docs-catalog.json` carry it. `@caustic-ui/catalog` exports `COMPONENT_JOBS`, `jobsByComponent(catalog)` and `componentsFor(jobs, job)`.

`grammar.md` and the skill now define the four units of a screen (frame, section, module, component) and the four questions that tell them apart.
