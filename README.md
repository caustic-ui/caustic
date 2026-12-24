<p align="center">
  <a href="https://caustic-ui.github.io/caustic/">
    <img src="./docs/assets/social-preview.png" alt="Caustic — UI that stays disciplined even when AI writes the code." width="100%" />
  </a>
</p>

<div align="center">
  <p><strong>Most UI kits hand you files and hope your codebase survives.</strong></p>
  <p>
    Caustic extracts craft into a compiled design language, exposes it natively over CLI and MCP, and enforces every spacing, hierarchy, and color rule statically before code merges.
  </p>
  <p>
    <a href="https://caustic-ui.github.io/caustic/"><strong>Explore the Docs</strong></a> ·
    <a href="https://caustic-ui.github.io/caustic/showcase"><strong>Live SaaS Showcase</strong></a> ·
    <a href="https://caustic-ui.github.io/caustic/design-language"><strong>Design Language</strong></a> ·
    <a href="https://caustic-ui.github.io/caustic/agents"><strong>Agent Harness &amp; MCP</strong></a>
  </p>
  <p>
    <a href="https://www.npmjs.com/package/@caustic-ui/react"><img src="https://img.shields.io/npm/v/@caustic-ui/react?color=18181b&label=npm" alt="npm version" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-18181b" alt="MIT License" /></a>
    <a href="https://github.com/caustic-ui/caustic/actions/workflows/verify.yml"><img src="https://img.shields.io/github/actions/workflow/status/caustic-ui/caustic/verify.yml?branch=main&color=18181b&label=verify" alt="CI verify status" /></a>
  </p>
</div>

---

## Why Teams Outgrow Copy-Paste Component Kits

Every prompt and every starter template now looks the same: loud gradients, cards stacked inside cards, guessed spacing, and generic aesthetics that instantly signal disposable software.

Worse, once your codebase goes past a handful of screens — or once Cursor, Claude Code, and Codex start shipping changes — plain copy-paste kits give you zero architectural resistance. Props get hallucinated, spacing drifts, contrast silently breaks, and every new page erodes product trust.

Caustic is built on a different premise: **taste is not magic — it can be extracted, codified, and verified.**

1. **Extract** — Structural patterns, spatial ratios, surface contrast rules, and 6-state edge cases distilled from real B2B software rather than decorative galleries.
2. **Codify** — Locked into a machine-readable design language (`grammar.json`, `grammar.md`, and `@caustic-ui/catalog`) instead of forgotten prose wikis.
3. **Verify** — Enforced offline and in CI with `caustic check` — stopping nested cards, raw literal colors, off-scale gaps, banned font weights, and unlabelled controls before review.

---

## Static Governance in Practice

`caustic check` parses your React/JSX AST alongside your built `@caustic-ui/react` theme and reports exact rule violations with actionable fixes:

```text
$ npx @caustic-ui/cli check src/
ERR   layout-card-in-card   src/billing/panel.tsx:18     Flatten nested Card -> separate groups with space, surface contrast, or a 1px hairline
ERR   token-literal         src/billing/panel.tsx:24     Replace hardcoded fill with a semantic surface or status token
WARN  typo-semibold-banned  src/settings/row.tsx:11      Drop font-semibold -> use 400 (body) or 500 (label/title-sm) hierarchy
WARN  prop-missing-label    src/agent/toolbar.tsx:9      Icon-only IconButton requires a readable label
```

You get proof that the interface held together — not optimism that an LLM remembered your style guide.

---

## Native Agent Harness: CLI + MCP Server

`@caustic-ui/cli` treats coding agents as first-class operators inside your repository rather than pasting prompt snippets from a browser:

- **One-command repo wiring**: `npx @caustic-ui/cli init --client claude` (also supports `cursor`, `vscode`, `agents`, or generic `.mcp.json` + skills) configures rules, workflows, and local catalog access in one step.
- **Built-in MCP server (`npx -y -p @caustic-ui/cli@next -p @modelcontextprotocol/sdk@1.32.2 caustic mcp`)**: Exposes **16 structured tools** (`discover_components`, `list_archetypes`, `compose_archetypes`, `list_components`, `find_components`, `find_icons`, `component_info`, `docs`, `tokens`, `fonts`, `plan`, `prompt`, `check`, `audit`, `grammar`, `info`) plus **9 live `caustic://` grammar, IR, and knowledge-graph resources** over stdio — so agents look up frames, sections and modules and query exact props, tokens, and static rules before writing a line of JSX.
- **Intent-to-layout planner (`caustic plan`)**: Turns a brief into what to build: a frame when the screen needs one, its sections, and for every slot a component or module with the reason, what else fits, and what stays when it is empty.
- **Diffable source ownership (`caustic add / diff / update`)**: Install components as packages or pull editable source directly into your app with hash tracking so upstream fixes merge cleanly without clobbering local adaptations.

```bash
npx @caustic-ui/cli@next init --client claude
npx @caustic-ui/cli@next discover
npx @caustic-ui/cli@next plan "workspace account settings and preferences"
npx @caustic-ui/cli@next compose contextual-product-shell --slot work-stage=borderless-ruled-flow
npx @caustic-ui/cli@next check src/
```

---

## Start From the Live Docs

Inspect the system interactively before installing anything:

| Destination | What You Can Inspect | Link |
|---|---|---|
| **Live Documentation** | Full component specs, keyboard behavior, and API tables | [caustic-ui.github.io/caustic](https://caustic-ui.github.io/caustic/) |
| **SaaS Showcase** | Multi-screen workflows (Overview, Billing, Onboarding, Team) in light & dark | [Explore Showcase](https://caustic-ui.github.io/caustic/showcase) |
| **Design Language** | Orthogonal grammar rules (`BL` / `SL` / `SZ` / `TL` / `GL` / `CG` / `PL`), boundaries, and layout archetypes | [Read Design Language](https://caustic-ui.github.io/caustic/design-language) |
| **Agent Grammar & Principles** | Component selection rules, compiled markdown grammar, and CLI + MCP workflow | [Explore Agents Guide](https://caustic-ui.github.io/caustic/agents) |
| **Caustic Icons** | 330 dedicated MIT icons with optical weight states and SVG / JSX copy | [Browse 330 Icons](https://caustic-ui.github.io/caustic/icons) |

---

## Quick Start

Requirements: **React 19** (`^19`), **Tailwind CSS 4** (`^4`), and **Node.js ≥ 20.10** (Node 20+ for CLI).

> **v2.0.0-alpha.3 (`@next`)**: During the 2.0 alpha prerelease, append `@next` to install or run v2 packages (`npm install @caustic-ui/react@next`, `npx @caustic-ui/cli@next …`). Stable v1 remains on `@latest`.

### Option A — Install packages

```bash
npm install @caustic-ui/react@next
```

Import the stylesheet once in your Tailwind CSS v4 entry file (replaces `@import "tailwindcss";`):

```css
/* src/index.css */
@import "@caustic-ui/react/styles.css";
```

Configure **Geist**, **Geist Mono**, and **SUIT Variable** (Hangul) for your runtime (`cdn`, `next`, `local` for Electron/offline, or `system` fallback) — `styles.css` never makes hidden CDN calls:

```bash
npx @caustic-ui/cli@next fonts
```

```tsx
import {
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellSidebar,
  AppShellSidebarTrigger,
  Button,
} from '@caustic-ui/react';
import { Plus } from '@caustic-ui/react/icons';

export function WorkspaceApp() {
  return (
    <AppShell variant="connected" headerSpan="full" trafficLightInset>
      <AppShellHeader draggable>
        <AppShellSidebarTrigger />
        <Button size="sm" iconStart={<Plus />}>
          New workspace
        </Button>
      </AppShellHeader>
      <AppShellSidebar>Navigation</AppShellSidebar>
      <AppShellMain>Content</AppShellMain>
    </AppShell>
  );
}
```

### Option B — Pull editable component source via CLI

```bash
npx @caustic-ui/cli@next init
npx @caustic-ui/cli@next add button field segmented-control app-shell --install
npx @caustic-ui/cli@next check src/
```

---

## Packages (MIT Core)

Five lockstep-versioned MIT packages, auditable line by line:

| Package | Role | Install |
|---|---|---|
| [`@caustic-ui/react`](./packages/react/README.md) | React 19 UI primitives, layout primitives, unified `AppShell`, and Agent UI | `npm install @caustic-ui/react` |
| [`@caustic-ui/icons`](./packages/icons/README.md) | 330 dedicated MIT icons with `muted` / `default` / `selected` emphasis | `npm install @caustic-ui/icons` |
| [`@caustic-ui/tokens`](./packages/tokens/README.md) | Semantic light/dark/compact tokens, Tailwind v4 `@theme`, Hangul tracking & font URLs | `npm install @caustic-ui/tokens` |
| [`@caustic-ui/catalog`](./packages/catalog/README.md) | Compiled catalog JSON, Design Grammar v2, and compiled context docs | `npm install @caustic-ui/catalog` |
| [`@caustic-ui/cli`](./packages/cli/README.md) | Registry CLI (`add`/`diff`/`update`), font helper (`fonts`), planner (`plan`), linter (`check`), MCP server | `npx @caustic-ui/cli init` |

---

## Specifications & Contributing

- [Foundation (`docs/FOUNDATION.md`)](./docs/FOUNDATION.md) · [Principles (`docs/PRINCIPLES.md`)](./docs/PRINCIPLES.md) · [Design Grammar (`packages/catalog/generated/contexts/grammar.md`)](./packages/catalog/generated/contexts/grammar.md)
- [Contributing (`CONTRIBUTING.md`)](./.github/CONTRIBUTING.md) · [Changelog (`CHANGELOG.md`)](./CHANGELOG.md) · [Security (`SECURITY.md`)](./.github/SECURITY.md)

## License

[MIT](./LICENSE) — all five `@caustic-ui/*` packages are 100% pure MIT with zero third-party font or icon redistribution (see [ICONS-NOTICE.md](./packages/react/ICONS-NOTICE.md)).
