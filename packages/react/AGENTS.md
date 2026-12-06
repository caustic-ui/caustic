# @caustic-ui/react for agents

Before building UI with this package, load the `caustic` skill (install it with `npx @caustic-ui/cli init`) and run `npx @caustic-ui/cli discover` for workspace status and orientation.
Use `npx @caustic-ui/cli plan "<screen>"` to map screen regions, `npx @caustic-ui/cli find "<need>"` to pick components, and `npx @caustic-ui/cli show <ids> --depth api` for their API.
Consult `npx @caustic-ui/cli grammar` for Design Grammar v2 (`BL / SL / SZ / TL / GL / CG / PL`).
Style with token utilities only (no literals, no `dark:`), then run `npx @caustic-ui/cli check <files>` and fix every error.
