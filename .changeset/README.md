# Changesets

Describe a user-visible change with `pnpm changeset` (pick the packages and the bump, write one or two sentences).
`@caustic-ui/react`, `@caustic-ui/tokens`, `@caustic-ui/icons`, `@caustic-ui/catalog` and `@caustic-ui/cli` are versioned together, so any one of them
bumps all five. `pnpm version-packages` applies the changesets and writes the CHANGELOG files; then run `pnpm registry:build`
and commit (the registry items carry the version). `pnpm release` publishes (see CONTRIBUTING.md, "Releasing").
