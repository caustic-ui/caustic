# `@caustic-ui/catalog`

Agent Context & Governance Hub for Caustic: routing catalog, Design Grammar v2 specification, rule predicates, constitution, and prompt/context emitters. Built so Claude Code, Cursor, Codex, MCP servers, and static checks enforce your UI rules without guessing component props or semantic tokens.

## Install

```bash
npm install @caustic-ui/catalog
```

## Subpath Exports

| Import | Description |
|---|---|
| `@caustic-ui/catalog` | Typed loaders (`loadAgentIndex`, `loadCatalog`, `loadDocsCatalog`), path helpers (`bundlesDir`, `contextsDir`, `skillsDir`), schemas, `CORE_DESIGN_CONSTITUTION`, rule predicates, `AGENT_HEADER`, and prompt/markdown emitters (`promptFor`, `componentPrompt`, `renderComponentApi`) |
| `@caustic-ui/catalog/agent-index.json` | L1 compact routing directory + Composition Archetypes |
| `@caustic-ui/catalog/archetype-graph.json` | Compiled Top-Down Archetype Knowledge Graph IR (facets, Super-Graph, adjacency lists, slot compatibility) |
| `@caustic-ui/catalog/catalog.json` | L2 agent catalog of components, Root + Sub-part `exportProps`, tokens, and guide |
| `@caustic-ui/catalog/docs-catalog.json` | Full human documentation bundle (examples, slots, keyboard, pointer, a11y notes) |
| `@caustic-ui/catalog/grammar.json` | Machine-readable Design Grammar v2 (`BL`, `SL`, `SZ`, `TL`, `GL`, `CG`, `PL1–PL6`) |
| `@caustic-ui/catalog/grammar.md` | Compiled Markdown reference for Design Grammar v2 |
| `@caustic-ui/catalog/guide.md` | Authored guide for choosing, adapting, and checking components |
| `@caustic-ui/catalog/skills/*` | Packaged Caustic agent skills |

## License

MIT
