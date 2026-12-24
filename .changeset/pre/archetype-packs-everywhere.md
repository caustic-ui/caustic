---
'@caustic-ui/cli': minor
---

**Archetype packs work everywhere, and `plan` says when nothing fits.** `discover`, `plan`, `info` and the MCP tools now read the packs in `CAUSTIC_ARCHETYPE_PACKS`, as `archetypes` and `compose` already did, and every answer names the pack an archetype comes from (`origin`). The MCP server reads the packs once when it starts; a pack that cannot be merged is reported in the same words as in the CLI, and the tools that do not use archetypes keep working. A pack file that is missing or is not JSON is now an error message, not a stack trace.

When no archetype covers a requirement, `plan` returns an empty `archetypes` and lists up to three similar ones in `near`, with the words they mention and lack. It no longer falls back to `borderless-ruled-flow`.
