# Caustic: instructions for agents working in this repository

Read `.github/CONTRIBUTING.md` first. It defines the roles, the component rules and the review checks.

## Commands

Node and pnpm versions come from `package.json` (`engines`, `packageManager`). The commands below are the canonical public ones.

- `pnpm install --frozen-lockfile`: install.
- `pnpm typecheck`: TypeScript check.
- `pnpm tokens` / `pnpm tokens:check`: build the design tokens, or check the contrast rules and that the committed `packages/tokens/dist` matches a fresh build (run `pnpm tokens` after a token or version change).
- `pnpm icons` / `pnpm icons:check`: generate or verify the committed `@caustic-ui/icons` SVG/TS/JSON metadata (330 glyphs).
- `pnpm registry:build` / `pnpm registry:check`, `pnpm catalog` / `pnpm catalog:check`: regenerate or verify the component registry (`apps/docs/public/registry/`) and the agent catalog (`packages/catalog/generated/`).
- `pnpm check`: the full check, in order: G0 (foundation), G2 (static rules, `pnpm check:static [id…]`) and the system-wide E2E / invariant suites. `pnpm check:selftest` tests the rules themselves.
- `pnpm test`: the full React browser E2E & structural sweep suite (axe, geometry, scenarios, reduced motion, portal container, catalog size drift) plus CLI `check` contract suite. Run at the end of cross-package or pre-merge changes.
- Purpose-scoped suites (pick based on what changed — see table below):
  - `pnpm test:catalog` (alias `pnpm test:check`): CLI `check`, MCP, registry, plan, prompt, client, agent-context, IR parity, and docs-drift contract gates (~7s).
  - `pnpm test:behavior`: React Playwright E2E scenarios, portal container invariant, and reduced-motion sweep (scenarios parallelized across 6–8 workers; override with `CAUSTIC_SCENARIOS_CONCURRENCY=N`).
  - `pnpm test:geometry`: runtime DOM hit-target (>= 24px), 12px type floor, concentric radius, and box-sizing sweep across public components.
  - `pnpm test:a11y`: Playwright + `axe-core` WCAG contrast & landmark/ARIA sweep in light and dark themes (parallelized across 6–8 workers; override with `CAUSTIC_AXE_CONCURRENCY=N`).
- `pnpm lint:strict`, `pnpm fmt:check`, `pnpm knip`, `pnpm depcruise`: code quality checks (`oxlint --deny-warnings`, `oxfmt --check`, `knip`, and `dependency-cruiser`; all four pass with zero warnings/errors and are required before merge).
- `pnpm docs:dev` / `pnpm docs:build`: documentation site.

### When to run which test

| Change scope | Required checks |
|---|---|
| `packages/tokens/**`, `*.variants.ts`, sizing/radius/color CSS | `pnpm tokens:check` · `pnpm check:static` · `pnpm test:geometry` · `pnpm test:a11y` |
| `packages/catalog/**`, `packages/cli/**`, skills, MCP, grammar/archetypes | `pnpm catalog:check` · `pnpm depcruise` · `pnpm test:catalog` |
| `packages/react/src/components/**` behavior, state, keyboard, portals | `pnpm check:static` · `pnpm test:behavior` (+ `pnpm test:a11y` if markup/ARIA/colors changed) |
| `apps/docs/**` | `pnpm typecheck` · `pnpm docs:build` |
| Cross-package refactor / pre-merge / release | `pnpm build` · `pnpm typecheck` · `pnpm test:catalog` · `pnpm test` |

## Rules

- Run only the commands a change needs, once, at the end. Do not poll or loop on slow commands.
- Do not format the whole repository (`pnpm fmt`) inside a feature change; it creates conflicts for other contributors.
- Do not disable or bypass checks (`--no-verify`, lint disables, skipped tests).
- **No ad-hoc unit tests**: Do not write standalone unit tests, SSR `renderToStaticMarkup` tests, or one-off single-component PR regression test files. Enforce correctness through static/structural/dependency/parity gates (`typecheck`, `lint:strict`, `knip`, `depcruise`, `check:static`, `ir/tokens/catalog/registry:check`, `docs-drift`, `ir-cli-mcp-parity`) and real-browser E2E suites (`axe`, `geometry`, `reduced-motion`, `portal-container`, `test:install`, or declarative `packages/react/tests/scenarios/<id>.scenarios.ts`).
- TypeScript: no `as` (except `as const`), no `!`, no `any`, no `@ts-ignore`.
- Keep this repository free of personal tooling: no machine-specific paths, no private scripts, no personal workflow commands.
