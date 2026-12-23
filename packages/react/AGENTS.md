# @caustic-ui/react for agents

Before building UI with this package, load the `caustic` skill (install it with `npx @caustic-ui/cli init`) and run `npx @caustic-ui/cli info` for workspace status and versions.
Navigate layouts with the 3-Hop Archetype Graph: `npx @caustic-ui/cli discover` (Hop 0) → `npx @caustic-ui/cli archetypes --family <f>` (Hop 1) → `npx @caustic-ui/cli compose <ids>` (Hop 2), or use `npx @caustic-ui/cli plan "<screen>"` / `npx @caustic-ui/cli find "<need>"`, then inspect APIs with `npx @caustic-ui/cli show <ids> --depth api`.
Consult `npx @caustic-ui/cli grammar` for Design Grammar v2 (`BL / SL / SZ / TL / GL / CG / PL`), configure runtime fonts with `npx @caustic-ui/cli fonts`, or connect the local MCP server (`npx -y -p @caustic-ui/cli@next -p @modelcontextprotocol/sdk@1.32.2 caustic mcp`).
Style with token utilities only (no literals, no `dark:`), then run `npx @caustic-ui/cli check <files>` and fix every error. On the running app, `npx @caustic-ui/cli audit <url>` measures alignment, focus rings and nested outlines.
