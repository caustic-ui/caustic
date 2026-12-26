---
name: caustic
version: 2.0.0-alpha.4
description: "Use when building or editing UI with the Caustic design system (@caustic-ui/react): product apps, workspaces, agent sessions, dashboards, settings, forms, or editorial pages. Finds the right Caustic components and Composition Archetypes with the `caustic` CLI, expands their API only as needed, styles with Caustic tokens, and checks the result with `npx @caustic-ui/cli check` and `audit`. Not for UI that does not use Caustic."
---

Caustic is a React component library and compiled design language for high-craft product UI and agent workflows: monochrome ink first, opaque matte surfaces, and disciplined spatial rhythm. This skill gets you from a brief to a screen built from the right Caustic components, without reading the whole library.

You never need the Caustic source. Everything you need comes from the `caustic` CLI (package `@caustic-ui/cli`; run it as
`npx @caustic-ui/cli` when it is not on PATH) and the references next to this file.

## When to use it

- The project depends on `@caustic-ui/react`, or the user asks for a Caustic screen, component or mockup.
- You are about to write JSX that imports from `@caustic-ui/react`, or to review code that does.
- You need to know which Caustic component fits a need ("a mode switch in a toolbar", "an approval from the agent").

## Setup

Before you write any code, run `npx @caustic-ui/cli info` (add `--json` to parse it). It lists the installed Caustic packages and
their versions, the catalog version and digest, the tokens version and whether this skill is up to date. Use it to
learn what is installed instead of guessing, and stop to tell the user when `@caustic-ui/react` or `@caustic-ui/tokens` is
missing. Then run `npx @caustic-ui/cli` once for the component count, categories and the next commands. Neither changes anything.
If a command exits with 2, the catalog could not be read: report that, do not guess the API.

When you cannot run the CLI (`discover`, `show`, `grammar`, `tokens --values`, `icons`) or the MCP server, `@caustic-ui/catalog`
bundles `grammar.md`, `guide.md`, `archetype-graph.json`, `catalog.json`, `agent-index.json`, `docs-catalog.json`, `icons.json`, `ir-fingerprint.json`, `token-scales.json`, `exports-manifest.json`, and `archetype.schema.json`.

### Fonts

`@caustic-ui/tokens` is 100% pure MIT: it ships zero font binaries and emits zero remote `@import` calls in `caustic.css` or `styles.css` (safe for Electron CSP and offline apps). Run `npx @caustic-ui/cli fonts [cdn|local|next|system]` (or pass `--fonts <mode>` to `npx @caustic-ui/cli init`) to set up **Geist**, **Geist Mono**, and **SUIT Variable** (Hangul):

- `cdn`: Google Fonts + jsDelivr `<link>` tags for standard web apps.
- `next`: `next/font/google` (`Geist`, `Geist_Mono`) + `--cs-font-*` CSS wiring + SUIT Variable.
- `local`: downloads `SUIT-Variable.woff2` (v2.0.5, SHA-256 verified) + `OFL.txt` locally, writes `fonts.css`, and guides local `@fontsource-variable/geist` / `@fontsource-variable/geist-mono` install for Electron/Vite/offline apps.
- `system`: zero external requests, using OS native fallbacks (`Apple SD Gothic Neo`, `Malgun Gothic`, `system-ui`).

Read a reference only when the step below sends you to it.

## Workflow

1. **Plan.** Run `npx @caustic-ui/cli plan "<requirement>"` with the request in plain English words. It returns a frame only when the request needs one, the sections, and for every slot the first pick with the reason, what else fits, how many, and what stays when it is empty; modules are laid out inside. Ask for one section or one item and you get only that. Build the layout as printed: the group kinds, the `gap-*` and `p-*` names, and the component in `[ ]` that builds a group. `npx @caustic-ui/cli show <archetype id>` adds the method: why it has this shape, what to keep, what may vary, and what happens with little, much, long or no content and in a narrow window. To change a pick, run `npx @caustic-ui/cli compose <id…> --slot <slot>=<id>` and fix what its diagnostics say. `plan` picks by words, so compare what each pick is best for with what the request means. When a pick is wrong, or the words pick nothing, choose by meaning from the list (`plan` prints it when it has no pick, `npx @caustic-ui/cli archetypes` always) and run `npx @caustic-ui/cli plan "<requirement>" --use <id,...>`: a frame and its sections, sections, or one module. When nothing in the list does the work, build from the closest modules, components (step 2) and `npx @caustic-ui/cli grammar` (M1/M2/M3 surface modes, Ink-first, role-named spacing, Card Soup ban), and say in one line why nothing fits; do not force a similar archetype on it.
2. **Route.** For a need no slot of the plan covers, `npx @caustic-ui/cli find "<need>"` ranks fitting components;
   `npx @caustic-ui/cli list --tree` shows the set by category.
   Narrow with `--scope core|studio|all`, `--category`. → [reference/routing.md](reference/routing.md)
3. **Expand.** Run `npx @caustic-ui/cli show <id…> --depth api` for all chosen components to get full Root **and Compound Sub-part** props, defaults, `labelRequired`, guidance, and `consider` alternatives before writing JSX.
   → [reference/composition.md](reference/composition.md)
4. **Build.** Compose parts inside their parents, pass labels, style with token utilities only (spacing by relationship role: `gap-blocks`, `gap-sections`, `p-card`), prefer Caustic layout primitives (`AutoGrid`, `BentoGrid`, `SplitLayout`, `PageContainer`) and `@container` queries over custom CSS grids or `md:` breakpoints (reserve hand-written grids for fixed-track UI or PL6 bespoke compositions), pick `variant` by role (emphasis law below; never decorative `tone="info|success|warning"`), and never nest `<Card>` inside `<Card>` or wrap plain sections in Card Soup.
   → [reference/tokens.md](reference/tokens.md)
5. **Check.** `npx @caustic-ui/cli check <files…>`. Fix every error; read each warning and fix it or say why it stays. Each
   finding names its rule and a fix. → [reference/check.md](reference/check.md)
   Then measure the running app: `npx @caustic-ui/cli audit <url> [--route /path]` for the screens you changed. It finds
   rows off their shared edge, handles beside their line, focus rings around regions, nested outlines and hidden navigation,
   in both themes. Add `--viewport 390x844` for a narrow window, and use `--cdp <address>` for a screen behind a sign-in that
   the user has open in a browser. A `not run:` line is a rule that did not check the page. It needs Playwright; when it exits
   with 2, tell the user what it prints.
   → [reference/check.md](reference/check.md#audit)
6. **Critique.** One short pass against the Caustic Design Grammar: hierarchy, density, ink first, depth, agent screens,
   focus. Fix what it finds, then run `check` and `audit` again. → [reference/critique.md](reference/critique.md)

**Emphasis law.** Emphasis rises by fill: `ghost`, then `soft`, then `solid`. The role decides the rung (`npx @caustic-ui/cli grammar emphasis`), the same in light and dark, and the defaults already follow it, so leave `variant` unset unless the element plays another role. `outline` is not a rung: it is the exception for a boundary on a surface of the same lightness. Two containers one level apart never both draw a line. At most one `solid` action per band, and one more in each open floating layer (dialog, sheet, popover, side panel). A container inside another surface (`Card` in a `Dialog`, `SettingsList` in a `Card`) turns `ghost` on its own: give it a heading and space instead of a fill or a border, and never build a third enclosure.

**Disclosure law.** Fold only what saves reading time: five items or fewer, or a line or two of text, stay open. A change of status never opens or closes anything. The system may open a fold, with `revealOn="attention"` (an approval, a failure) or `revealOn="navigate"` (a link leads inside); only the person closes it. Never derive `open` from a status. One group carries one badge, chip or dot, and headers and sidebars speak in numbers and icons (`npx @caustic-ui/cli grammar disclosure`).

**Panes.** Panes of a workspace touch and share one hairline, their headers have the height of the application header, and each pane has one entry. At desktop widths the main navigation and the search stay visible (`npx @caustic-ui/cli grammar page-layout`).

**Units.** A screen has four units. Ask in order, and the first yes names the unit: cannot be split further, or its parts work as one body (component); divides the whole window into places (frame); a purpose of the screen is gone without it (section); one item less without it (module). A pane or an overlay is a place, not a unit. Filter archetypes with `npx @caustic-ui/cli archetypes --unit <unit>`. The `jobs` line of `npx @caustic-ui/cli show <id>` says what a component can do at a place, the main job first.

Keep the loop small: route and expand only what the current region needs, and check before you critique.

## Commands

| Command | What it gives | Read |
|---|---|---|
| `npx @caustic-ui/cli info [--json]` | Installed packages and versions, catalog digest, IR fingerprint, tokens version, skill version. Run it first | this file |
| `npx @caustic-ui/cli plan "<requirement>" [--use id1,id2] [--json]` | What to build: a frame when needed, the sections, and a pick for every slot with the reason; or the list to choose from by meaning. `--use` plans your choice. Start here | this file |
| `npx @caustic-ui/cli discover [--scope core\|studio\|all] [--category c]` | Every frame, section, module and component in one line each | [routing](reference/routing.md) |
| `npx @caustic-ui/cli archetypes [--unit frame\|section\|module] [--place page\|pane\|overlay] [--family f] [--surface m] [--density d] [--scroll s] [--after id] [--inside id] [--limit n]` | Archetypes by what they are, what they follow, or the slot they can stand in | [routing](reference/routing.md) |
| `npx @caustic-ui/cli compose [--root id] <id…> [--slot name=id1,id2 \| --slot host.name=id]` | Your own choice of archetypes, modules and components put together, and what does not fit | [routing](reference/routing.md) |
| `npx @caustic-ui/cli list [--tree] [--scope core\|studio\|all] [--category c]` | Every component, one line each (id, category, intent) | [routing](reference/routing.md) |
| `npx @caustic-ui/cli find "<need>" [--scope core\|studio\|all] [--category c]` | Ranked fits for a need, plus "also consider" siblings | [routing](reference/routing.md) |
| `npx @caustic-ui/cli icons [query] [--category c] [--domain d] [--solid]` | Search 331 MIT icons exported from `@caustic-ui/react/icons` (never hand-code `<svg>`) | [composition](reference/composition.md) |
| `npx @caustic-ui/cli show <id…> [--depth brief\|api\|full]` | A component: intent and jobs -> Root & Compound Sub-part props -> full descriptions & anatomy. An archetype: its layout, a pick for every slot, and its method | [composition](reference/composition.md) |
| `npx @caustic-ui/cli grammar [domain]` | design grammar by domain (run it without a domain for the list) | this file |
| `npx @caustic-ui/cli tokens [group]` | The token utilities you may use, by group | [tokens](reference/tokens.md) |
| `npx @caustic-ui/cli tokens --values [group\|scales]` | Semantic colors (light/dark), elevation/shadow, motion (UI durations + springs), and IR numeric scales with every space role in compact, default and spacious density. Sizes and colours your app's theme changes show both values, as `grammar` does | [tokens](reference/tokens.md) |
| `npx @caustic-ui/cli fonts [cdn\|local\|next\|system] [--dir path]` | Configure Geist, Geist Mono, and SUIT Variable (auto-detects Electron, Next.js, or web) | [tokens](reference/tokens.md) |
| `npx @caustic-ui/cli prompt <id>` | A ready prompt: install paths, fit rules, what not to change, checks and the source | this file |
| `npx @caustic-ui/cli mcp` | The same lookups as a local MCP server on stdio (16 tools: `discover_components`, `list_archetypes`, `compose_archetypes`, `list_components`, `find_components`, `find_icons`, `component_info`, `docs`, `prompt`, `tokens`, `fonts`, `grammar`, `check`, `audit`, `plan`, `info` + 10 `caustic://*` resources). Run as `npx -y -p @caustic-ui/cli@next -p @modelcontextprotocol/sdk@1.32.2 caustic mcp` | this file |
| `npx @caustic-ui/cli add <id…> [--install]`, `npx @caustic-ui/cli diff`, `npx @caustic-ui/cli update` | Copy components from the registry into the app, compare copies, bring them up to date. Needs `caustic.json` from `npx @caustic-ui/cli init` | this file |
| `npx @caustic-ui/cli init --client claude\|agents\|cursor\|vscode [--dry-run]` | Writes the Caustic Constitution block into CLAUDE.md, AGENTS.md or `.cursor/rules/caustic.mdc`, and sets `mcp` config | this file |
| `npx @caustic-ui/cli check <files…> [--json] [--rules a,b] [--advisory] [--github] [--list-rules]` | Static check of code against tokens, component APIs, layout/typography/geometry rules, and CSS | [check](reference/check.md) |
| `npx @caustic-ui/cli audit <url> [--route path] [--theme light\|dark\|both] [--rules a,b] [--advisory] [--json]` | Opens the running app in a browser and measures what code does not show. Only reads and presses Tab. Needs Playwright | [check](reference/check.md#audit) |

Every command takes `--json` when you want to parse the output. The bundled context and IR data live in
`@caustic-ui/catalog/{grammar.md,guide.md,catalog.json,agent-index.json,archetype-graph.json,icons.json,ir-fingerprint.json,token-scales.json,exports-manifest.json,archetype.schema.json}`.

## Routing rules

Categories and keywords guide discovery; `intent` and `consider` confirm the fit.

- **Categories guide.** Route a need with `find "<need>"` or inspect a category via `discover` / `list --category <c>` to compare sibling components.
- **`consider` is a suggestion.** "Also consider Tabs when the choice swaps a whole panel" means look at Tabs too, not
  that the first component is wrong. Read the `when` and decide.
- **Applied fit is real.** A component may serve a secondary use beyond its primary example (a segmented control can act as
  local navigation). When you adapt one beyond its usual intent, say why in one line (in your reply or a code comment).
- **Use the whole tree.** Before you hand-build something, check `npx @caustic-ui/cli list --tree` for a component that already
  does it. Before you settle on the obvious component, check other components in the same category. Do not force a
  component into a place just to use more of the library.
- **Composition first.** If a component lists parts, use them; if it is built from other Caustic components, do not
  rebuild those by hand.

## Defaults, not bans

Some layouts are where every generator lands. They are defaults to question, not errors:

- A page made only of `Card` and `Button`. Ask which regions want a `Table`, a `List`, a `SectionHeader` with plain
  content, a `SidePanel`, or no container at all.
- A grid of same-size cards with an icon, a heading and a line of text as the page structure.
- A big number with a small label as the hero of every section (a big number belongs where it really matters).
- A modal for a task that needs neither interruption nor protected focus; prefer inline or a side panel.
- A solid fill on several buttons in one region.

If the brief asks for one of these, build it and keep it. If it does not, pick deliberately.

## Output

When you finish, say which archetypes you used, any component you adapted beyond its usual intent and why, and the
last `npx @caustic-ui/cli check` and `npx @caustic-ui/cli audit` summaries (or say that the app was not running).
