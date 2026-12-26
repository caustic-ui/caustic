# @caustic-ui/cli

`@caustic-ui/cli` prevents AI UI drift and gives teams full ownership of `@caustic-ui/react` source files. It installs the offline agent skill and catalog (`init`), plans layouts before JSX is written (`plan`), serves live component context (`mcp`), copies diffable source files (`add` / `diff` / `update`), catches design or accessibility violations offline (`check`), and measures the running app in a browser (`audit`).

## Install

```sh
npm i -D @caustic-ui/cli        # or: pnpm add -D @caustic-ui/cli
npx @caustic-ui/cli             # catalog status and the next commands
npx @caustic-ui/cli init        # write caustic.json and install the agent skill into .claude/skills/caustic
```

Requires Node 20 or newer. `check` reads the stylesheet of the installed `@caustic-ui/react` (an optional peer dependency),
or the `styles.css` that `add` copied into the app. `audit` needs Playwright (an optional peer dependency, see
[Audit a running app](#audit-a-running-app)). The other commands need only the catalog.

## Commands

Every command takes `--json`, which writes structured output to stdout. Text output lists one line per component.

| Command | What it does |
|---|---|
| `npx @caustic-ui/cli` | Catalog status and the next commands to run. |
| `npx @caustic-ui/cli discover [--scope core\|studio\|all] [--category c]` | Every frame, section and module, and the components by category, one line each. |
| `npx @caustic-ui/cli archetypes [--unit frame\|section\|module] [--place page\|pane\|overlay] [--family f] [--surface m] [--density d] [--scroll s] [--after id] [--before id] [--inside id] [--slot s] [--q text] [--limit n]` | Finds archetypes by unit, by the place a section may stand, by family or words, by what follows or precedes them, or by the slot they can stand in (`--inside contextual-product-shell --slot inspector-pane`). What clashes there comes last and says why. |
| `npx @caustic-ui/cli compose [--root id] <id…> [--slot name=id1,id2 \| --slot host.name=id]` | Puts archetypes and components together: the layout, what parts neighbours, and what does not fit. A slot takes a section, a module or a component (`--slot data-grid=table`); slots left open keep their recommendation. Exits 1 on an error. |
| `npx @caustic-ui/cli list [--tree] [--scope core\|studio\|all] [--category c]` | All components, one line each. `--tree` groups them by category. |
| `npx @caustic-ui/cli find "<need>" [--scope core\|studio\|all] [--category c] [--limit n]` | Ranks components for a need written in plain words, each with its category, and lists alternatives under "also consider". `--category` filters results strictly to that category. |
| `npx @caustic-ui/cli icons [query] [--category c] [--domain d] [--solid] [--limit n]` | Searches the 331 MIT icons exported from `@caustic-ui/react/icons` (by name, kebab slug, tags, category, domain, or Optical Solid support), or prints the category/domain summary when bare. |
| `npx @caustic-ui/cli show <id…> [--depth brief\|api\|full]` | For an archetype: its layout with a pick for every slot, where it can stand, and its method (why it has this shape, what to keep, what may vary, and what happens with little, much, long or no content and in a narrow window). For a component: `brief` gives the intent, category, import line and parts. `api` adds props, sub-part props, defaults, flags, pairs, consider, guidance and the label requirement. `full` adds prop descriptions and part anatomy. Takes ids (`segmented-control`) or export names (`SegmentedControlItem`). |
| `npx @caustic-ui/cli tokens [group] [--values [--theme light\|dark]]` | Token utilities by group (`color`, `size`, `spacing`, `radius`, `shadow`, `text`, `font`, `motion`, `tracking`, `blur`, `breakpoint`, `z`, `opacity`, `material`). `--values` lists semantic color, elevation (shadow), motion (UI durations + springs), and IR numeric scales (`--values scales`), with every space role and `surface-inset-*` in compact, default and spacious density. Values your app's theme changes are printed with the default (see [Your theme](#your-theme)). |
| `npx @caustic-ui/cli prompt <id> [--no-source] [--registry dir]` | One prompt that installs and fits a component. It includes the component's source when copied into the app via `add` or read from `--registry`; `--no-source` leaves the source out. |
| `npx @caustic-ui/cli plan "<requirement>" [--use id1,id2]` | What to build for a requirement: a frame when it needs one, the sections, and for every slot the first pick with the reason, what else fits, how many, and what stays when it is empty; modules are laid out inside. A request about one item gets the module alone. It picks by words and says what each pick is best for. When the words pick nothing it lists every archetype by what it is best for (a large library: by family), to choose from by meaning; `--use` plans the ones you chose and says what does not fit. |
| `npx @caustic-ui/cli info` | Installed versions, catalog digest, IR fingerprint, token count and the installed skill. |
| `npx @caustic-ui/cli docs guide` | The bundled guide document as plain text. |
| `npx @caustic-ui/cli grammar [domain]` | Prints machine-readable Design Grammar v2, all of it or one domain (`npx @caustic-ui/cli --help` lists the domains), with the sizes of your app's theme beside the defaults (see [Your theme](#your-theme)). |
| `npx @caustic-ui/cli fonts [cdn\|local\|next\|system] [--dir path] [--force]` | Configures Geist, Geist Mono, and SUIT Variable fonts for your runtime (auto-detects Electron `local`, Next.js `next`, or web `cdn`). `local` downloads `SUIT-Variable.woff2` (v2.0.5, SHA-256 verified) and `OFL.txt` and generates a local `fonts.css`. |
| `npx @caustic-ui/cli check <files…> [--rules a,b] [--github] [--advisory] [--list-rules]` | Checks code against the tokens, component APIs, layout/typography/geometry rules, and CSS. `--rules` runs only the named rules, `--github` prints GitHub annotations, `--advisory` also shows advisory findings, and `--list-rules` lists every rule. Rules and files listed as `ignoreRules` and `ignoreFiles` in `.caustic/config.json` are skipped. |
| `npx @caustic-ui/cli audit <url> [--viewport WxH]… [--theme light\|dark\|both] [--route path]… [--rules a,b] [--advisory]` | Opens a running app in a browser and measures what code does not show. See [Audit a running app](#audit-a-running-app). |
| `npx @caustic-ui/cli audit [url] --cdp <address> [--viewport WxH]… [--rules a,b] [--advisory]` | Measures the page a running browser has open, without reloading it. See [A page that is already open](#a-page-that-is-already-open). |
| `npx @caustic-ui/cli init [--dir path] [--force] [--no-skill] [--no-client] [--target dir] [--alias a] [--css file] [--registry url] [--fonts cdn\|local\|next\|system]` | Writes `caustic.json`, which records the component folder, import alias, stylesheet entry and registry, and installs the agent skill into `.claude/skills/caustic`. `--dir` changes the skill folder, `--no-skill` skips the skill, `--no-client` skips client config injection, `--force` rewrites an existing `caustic.json`, and `--fonts` configures or recommends runtime font setup. |
| `npx @caustic-ui/cli init --client claude\|agents\|cursor\|vscode [--dry-run]` | Writes or refreshes the Caustic block in `CLAUDE.md`, `AGENTS.md` or `.cursor/rules/caustic.mdc`. For `claude`, `cursor`, and `vscode`, also adds the `caustic` MCP server to `.mcp.json`, `.cursor/mcp.json`, or `.vscode/mcp.json`. Only the text between the Caustic markers is replaced, and other entries stay. `--dry-run` prints the diff instead of writing. |
| `npx @caustic-ui/cli add <id…> [--force] [--install] [--registry location]` | Copies components, with the components and styles they use, from the registry into the app. A file that differs from the registry is not overwritten unless `--force` is given. `--install` runs the package install command. `--registry` reads from another registry location, in place of `CAUSTIC_REGISTRY` and the one in `caustic.json`. |
| `npx @caustic-ui/cli diff [id…] [--registry location]` | Shows how the app's copies differ from the registry. Prints `the app matches the registry` when nothing differs. |
| `npx @caustic-ui/cli update [id…] [--force] [--dry-run] [--install] [--registry location]` | Brings copies up to date. Files you edited are kept. A file that both you and the registry changed is refused unless `--force` is given. `--dry-run` previews the changes. |
| `npx -y -p @caustic-ui/cli@next -p @modelcontextprotocol/sdk@1.32.2 caustic mcp` | Runs the local MCP server on stdio. See [For agents](#for-agents). |

## Exit codes

- `0`: the command succeeded.
- `1`: bad usage or an unknown id. The closest ids are printed; fix the call or the code.
  - `check` and `audit` exit `1` when they find errors.
  - `add` exits `1` when it keeps an existing file that differs from the registry, and `update` exits `1` when it
    refuses a conflicting file.
- `2`: the catalog or an input could not be read; for `audit`, Playwright is missing, the page did not open or no rule
  could run. This is an environment problem, not a code problem.

## Audit a running app

`check` reads code. `audit` opens the running app and measures the rendered page:

```sh
npm i -D playwright && npx playwright install chromium   # once
npx @caustic-ui/cli audit http://localhost:5173 --route /inbox --route /settings
```

```text
http://localhost:5173/inbox at 1440x900
  light, dark: [audit-axis-drift] (warning) li.row "Sent"
    at #folders > li:nth-child(3)
    Its content starts at x 16px; 4 of 5 rows in this list start at 12px, so it sits 4px to the right.
    → Give this row the same start padding (and border width) as the other rows.

0 errors, 1 warning in 2 pages
```

| Rule | Severity | Finds |
|---|---|---|
| `audit-axis-drift` | warning | One row of a list that starts at another x, or has another height, than the rest |
| `audit-handle-offset` | warning | A resize handle whose centre is not on the line it moves |
| `audit-region-focus` | error | A keyboard focus ring around a region instead of a control |
| `audit-nested-outline` | warning | An outlined box directly inside another outlined box |
| `audit-hidden-nav` | warning | Main navigation or search only behind a menu button at a desktop width |
| `audit-chroma-area` | advisory | Strong colour over more than a tenth of the first screen |

- **It only reads.** It opens the pages you name, measures them and presses Tab to follow the focus. It never clicks,
  types, submits or deletes, and does not open menus or dialogs. The page itself runs as it does in any browser, so its own
  requests are sent; point it at a development server.
- `--route` names paths on the address to measure instead of the address itself. `--theme` is `both` by default and sets
  the system colour scheme and `data-theme`. `--rules` runs only the named rules, and `--advisory` shows advisory findings.
- `--viewport` sets the window size, 1440x900 by default. Repeat it to measure several:
  `--viewport 1440x900 --viewport 390x844`. Each finding names its size, and the same fault at two sizes is two findings.
- The page is measured as it first loads. A page behind a sign-in shows its sign-in screen; use `--cdp` for the page after it.
- A rule that did not run is named with the reason: `not run: audit-hidden-nav on http://localhost:5173/ at 390x844: it
  needs a window at least 1024px wide`. With `--json`, `rules` lists every rule for each page and size, with `status` `ran` or
  `skipped` and the `reason`. When no rule ran, the exit code is `2`.
- A rule that cannot tell a fault from an intended difference (an indented tree row, centred content, a table, a virtual
  list) says nothing. A clean run is not a full review.
- For an Electron app, give the address of the renderer's dev server, or use `--cdp`.

### A page that is already open

`--cdp` measures a page in a browser that is already running, for example one behind a sign-in. Start the browser
or Electron app with `--remote-debugging-port=9222`, go to the screen, and run the audit. Chrome also needs
`--user-data-dir=<folder>`: it ignores the port on your everyday profile, so sign in once in that new one.

```sh
npx @caustic-ui/cli audit --cdp http://127.0.0.1:9222                                # the only open tab
npx @caustic-ui/cli audit http://localhost:5173/inbox --cdp http://127.0.0.1:9222    # one of several
```

- The page is measured in the theme and at the size it has. It is not loaded, reloaded or closed. `--theme` and `--route`
  cannot be combined with `--cdp`.
- `--viewport` resizes the page for the measurement. The size, focus and scroll position are put back at the end, also after
  Ctrl-C. A process that is killed outright cannot do that; then close the tab and open it again.
- `audit-region-focus` is skipped, because pressing Tab moves the focus and can close an open menu. Name it to run it:
  `--rules audit-region-focus`. `audit-chroma-area` is skipped when the page is scrolled.
- Addresses are printed without their query and hash, which can hold a token.
- It needs Playwright 1.60 or newer, but not the browser download.
- Anyone who can reach the debugging port controls that browser. Keep it on your own machine and close it afterwards.

## Your theme

`grammar` and `tokens --values` read the theme of the project they run in: the stylesheet named by `css` in `caustic.json`
and the files it imports by path. Overrides of `--cs-*` in `:root` and `[data-theme]` blocks are followed to everything
built on them, in both themes and in every density, and a changed value is printed beside the default:

```text
`dialog` (this app: 28px, default: 24px)
```

`--json` lists the changes under `appTheme`. Without `caustic.json`, or without overrides, the output is the default.

## Example

```text
$ npx @caustic-ui/cli find "a settings form with on/off options" --limit 3
find "a settings form with on/off options"
 1. settings-list  SettingsList (list)
      A settings section: a title over a surface of rows, each pairing a label with its control.
 2. switch         Switch (form)
      Turn a setting on or off with an effect that applies at once, with no save step.
 3. checkbox       Checkbox (form)
      Mark options on or off in a form that is saved, with a mixed state for a partly checked set.
also consider:
  - list-row-button: the rows open a view or select an item rather than set a value (from settings-list)
  - field: one form field with its own label, help text and error, such as in a dialog (from settings-list)
  - accordion: the sections should collapse to save room on a long page (from settings-list)
  - icon-button: the toggle lives in a toolbar or row as an icon (from switch)
  - choice-group: each option needs a description, a price or a larger target (from checkbox)

$ npx @caustic-ui/cli show switch --depth api
Switch (switch), form, scope: core
Turn a setting on or off with an effect that applies at once, with no save step.
import { Switch } from '@caustic-ui/react';
props of Switch:
  checked?: boolean
  defaultChecked?: boolean = false
  disabled?: boolean
  onCheckedChange?: (checked: boolean) => void
  size?: xs | sm | md* | lg
  tone?: neutral* | success | warning | danger | info
a11y: needs an accessible name (aria-label, aria-labelledby or label)

$ npx @caustic-ui/cli info
...
catalog: 2.0.0-alpha.5, 117 components, 32 archetypes
  built from @caustic-ui/react 2.0.0-alpha.5, @caustic-ui/tokens 2.0.0-alpha.5
...
tokens: Caustic 2.0.0-alpha.5, 128 semantic tokens, package 2.0.0-alpha.5
```

## For agents

Run the local MCP server with this command. It exposes all 16 tools (`discover_components`, `list_archetypes`, `compose_archetypes`, `list_components`, `find_components`, `find_icons`, `component_info`, `docs`, `prompt`, `tokens`, `fonts`, `grammar`, `check`, `audit`, `plan`, and `info`) and 10 `caustic://*` resources over stdio:

```sh
npx -y -p @caustic-ui/cli@next -p @modelcontextprotocol/sdk@1.32.2 caustic mcp
```

The `audit` tool uses the Playwright installed in the project the server runs in.

`npx @caustic-ui/cli docs guide` prints the bundled agent guide as plain text.
`npx @caustic-ui/cli init --client <client>` writes the Caustic block and the MCP entry for an agent client (see the table
above). The installed skill covers the sequence: plan the screen with `plan`, route a single need with `find`, read the details with `show --depth api`,
write the code with the token utilities from `tokens`, then run `check` on the code and `audit` on the running app.

## Environment variables

- `CAUSTIC_CATALOG`: path to another `catalog.json` build. The default is the catalog that `@caustic-ui/catalog` ships.
- `CAUSTIC_ARCHETYPE_PACKS`: archetype pack files merged over the core archetypes, separated like `PATH`. A pack is
  `{ "name": "...", "archetypes": [...] }`; each archetype follows `@caustic-ui/catalog/archetype.schema.json` and the
  rules of the core ones. Every answer names the pack an archetype comes from.
- `CAUSTIC_REGISTRY`: registry location for `add`, `diff` and `update`, in place of the one in `caustic.json`. `prompt`
  reads component source from it too.
- `CAUSTIC_REGISTRY_TOKEN`: token for a registry that needs one. `add`, `diff` and `update` send it as
  `Authorization: Bearer <token>`, only over https (or http to localhost).
