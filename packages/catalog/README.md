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
| `@caustic-ui/catalog/archetype.schema.json` | JSON Schema Draft 2020-12 for `CompositionArchetype` IR definitions |
| `@caustic-ui/catalog/catalog.json` | L2 agent catalog of components, Root + Sub-part `exportProps`, tokens, and guide |
| `@caustic-ui/catalog/docs-catalog.json` | Full human documentation bundle (examples, slots, keyboard, pointer, a11y notes) |
| `@caustic-ui/catalog/exports-manifest.json` | Workspace and published subpath exports manifest across `@caustic-ui/*` packages |
| `@caustic-ui/catalog/grammar.json` | Machine-readable Design Grammar v2 (`BL`, `SL`, `SZ`, `TL`, `GL`, `CG`, `EL`, `AL`, `IL`, `DL`, `PL1–PL9`) |
| `@caustic-ui/catalog/icons.json` | Metadata for all 330 MIT icons exported from `@caustic-ui/react/icons` (names, kebab slugs, categories, domains, tags, Optical Solid support) |
| `@caustic-ui/catalog/ir-fingerprint.json` | Layer 0 IR `dsFingerprint` and SHA-256 hashes of all foundation/grammar/rule inputs |
| `@caustic-ui/catalog/token-scales.json` | Canonical numeric token scales, size ladders (`row`/`field`/`control`/`icon`), `iconStrokeSpec`, `zIndex`, `blur`, and breakpoints |
| `@caustic-ui/catalog/grammar.md` | Compiled Markdown reference for Design Grammar v2 |
| `@caustic-ui/catalog/guide.md` | Authored guide for choosing, adapting, and checking components |
| `@caustic-ui/catalog/skills/*` | Packaged Caustic agent skills |

## License

MIT
