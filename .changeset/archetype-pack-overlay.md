---
'@caustic-ui/cli': minor
---

New `overlayArchetypePacks(catalog, packs)`: merges archetype packs over the core archetypes and rebuilds the archetype graph, so `archetypes` and `compose` can work on the merged set. It fails when an id is defined twice or when a core archetype names a pack archetype in `mixes[].with`.
