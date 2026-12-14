# @caustic-ui/cli

`@caustic-ui/cli` prevents AI UI drift and gives teams full ownership of `@caustic-ui/react` source files. It installs the offline agent skill and catalog (`init`), plans layouts before JSX is written (`plan`), serves live component context (`mcp`), copies diffable source files (`add` / `diff` / `update`), and catches design or accessibility violations offline (`check`).

## Install

```sh
npm i -D @caustic-ui/cli        # or: pnpm add -D @caustic-ui/cli
npx @caustic-ui/cli             # catalog status and the next commands
npx @caustic-ui/cli init        # write caustic.json and install the agent skill into .claude/skills/caustic
```

Requires Node 20 or newer. `check` reads the stylesheet of the installed `@caustic-ui/react` (an optional peer dependency),
or the `styles.css` that `add` copied into the app. The other commands need only the catalog.

## Commands

Every command takes `--json`, which writes structured output to stdout. Text output lists one line per component.

| Command | What it does |
|---|---|
| `npx @caustic-ui/cli` | Catalog status and the next commands to run. |
| `npx @caustic-ui/cli discover [--scope core\|studio\|all] [--category c]` | Compact map of components grouped by category plus Hop 0 Archetype Super-Graph. |
| `npx @caustic-ui/cli archetypes [--tier t] [--family f] [--topology k] [--surface m] [--density d] [--scroll s] [--after id] [--before id] [--inside id] [--slot s] [--q text] [--limit n]` | Hop 1 faceted filter and graph-neighbor walk across the Archetype Knowledge Graph. |
| `npx @caustic-ui/cli compose [--root id] <id…> [--slot name=id1,id2 \| --slot host.name=id]` | Hop 2 assemble multi-band or slot-nested Zone Blueprints with transition boundaries, rhythm checks, and layout primitives. |
| `npx @caustic-ui/cli list [--tree] [--scope core\|studio\|all] [--category c]` | All components, one line each. `--tree` groups them by category. |
| `npx @caustic-ui/cli find "<need>" [--scope core\|studio\|all] [--category c] [--limit n]` | Ranks components for a need written in plain words, each with its category, and lists alternatives under "also consider". `--category` filters results strictly to that category. |
| `npx @caustic-ui/cli icons [query] [--category c] [--domain d] [--solid] [--limit n]` | Searches the 330 MIT icons exported from `@caustic-ui/react/icons` (by name, kebab slug, tags, category, domain, or Optical Solid support), or prints the category/domain summary when bare. |
| `npx @caustic-ui/cli show <id…> [--depth brief\|api\|full]` | Component detail. `brief` gives the intent, category, import line and parts. `api` adds props, sub-part props, defaults, flags, pairs, consider, guidance and the label requirement. `full` adds prop descriptions and part anatomy. Takes ids (`segmented-control`) or export names (`SegmentedControlItem`). |
| `npx @caustic-ui/cli tokens [group] [--values [--theme light\|dark]]` | Token utilities by group (`color`, `size`, `spacing`, `radius`, `shadow`, `text`, `font`, `motion`, `tracking`, `blur`, `breakpoint`, `z`, `opacity`, `material`). `--values` lists semantic color, elevation (shadow), motion (UI durations + springs), and IR numeric scales (`--values scales`). |
| `npx @caustic-ui/cli prompt <id> [--no-source] [--registry dir]` | One prompt that installs and fits a component. It includes the component's source when copied into the app via `add` or read from `--registry`; `--no-source` leaves the source out. |
| `npx @caustic-ui/cli plan "<requirement>"` | A compositional screen plan for a requirement: Grammar Archetypes, category-grouped components, install commands and prompts. |
| `npx @caustic-ui/cli info` | Installed versions, catalog digest, IR fingerprint, token count and the installed skill. |
| `npx @caustic-ui/cli docs guide` | The bundled guide document as plain text. |
| `npx @caustic-ui/cli grammar [domain]` | Prints machine-readable Design Grammar v2 domains (`boundary`, `spatial`, `sizing`, `typography`, `geometry`, `composition`, `page-layout`). |
| `npx @caustic-ui/cli fonts [cdn\|local\|next\|system] [--dir path] [--force]` | Configures Geist, Geist Mono, and SUIT Variable fonts for your runtime (auto-detects Electron `local`, Next.js `next`, or web `cdn`). `local` downloads `SUIT-Variable.woff2` (v2.0.5, SHA-256 verified) and `OFL.txt` and generates a local `fonts.css`. |
| `npx @caustic-ui/cli check <files…> [--rules a,b] [--github] [--advisory] [--list-rules]` | Checks code against the tokens, component APIs, layout/typography/geometry rules, and CSS. `--rules` runs only the named rules, `--github` prints GitHub annotations, `--advisory` also shows advisory findings, and `--list-rules` lists every rule. Rules and files listed as `ignoreRules` and `ignoreFiles` in `.caustic/config.json` are skipped. |
| `npx @caustic-ui/cli init [--dir path] [--force] [--no-skill] [--no-client] [--target dir] [--alias a] [--css file] [--registry url] [--fonts cdn\|local\|next\|system]` | Writes `caustic.json`, which records the component folder, import alias, stylesheet entry and registry, and installs the agent skill into `.claude/skills/caustic`. `--dir` changes the skill folder, `--no-skill` skips the skill, `--no-client` skips client config injection, `--force` rewrites an existing `caustic.json`, and `--fonts` configures or recommends runtime font setup. |
| `npx @caustic-ui/cli init --client claude\|agents\|cursor\|vscode [--dry-run]` | Writes or refreshes the Caustic block in `CLAUDE.md`, `AGENTS.md` or `.cursor/rules/caustic.mdc`. For `claude`, `cursor`, and `vscode`, also adds the `caustic` MCP server to `.mcp.json`, `.cursor/mcp.json`, or `.vscode/mcp.json`. Only the text between the Caustic markers is replaced, and other entries stay. `--dry-run` prints the diff instead of writing. |
| `npx @caustic-ui/cli add <id…> [--force] [--install] [--registry location]` | Copies components, with the components and styles they use, from the registry into the app. A file that differs from the registry is not overwritten unless `--force` is given. `--install` runs the package install command. `--registry` reads from another registry location, in place of `CAUSTIC_REGISTRY` and the one in `caustic.json`. |
| `npx @caustic-ui/cli diff [id…] [--registry location]` | Shows how the app's copies differ from the registry. Prints `the app matches the registry` when nothing differs. |
| `npx @caustic-ui/cli update [id…] [--force] [--dry-run] [--install] [--registry location]` | Brings copies up to date. Files you edited are kept. A file that both you and the registry changed is refused unless `--force` is given. `--dry-run` previews the changes. |
| `npx -y -p @caustic-ui/cli@next -p @modelcontextprotocol/sdk@1.32.2 caustic mcp` | Runs the local MCP server on stdio. See [For agents](#for-agents). |

## Exit codes

- `0`: the command succeeded.
- `1`: bad usage or an unknown id. The closest ids are printed; fix the call or the code.
  - `check` exits `1` when it finds errors.
  - `add` exits `1` when it keeps an existing file that differs from the registry, and `update` exits `1` when it
    refuses a conflicting file.
- `2`: the catalog or an input could not be read. This is an environment problem, not a code problem.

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
catalog: 2.0.0-alpha.2, 119 components, 14 archetypes
  built from @caustic-ui/react 2.0.0-alpha.2, @caustic-ui/tokens 2.0.0-alpha.2
...
tokens: Caustic 2.0.0-alpha.2, 126 semantic tokens, package 2.0.0-alpha.2
```

## For agents

Run the local MCP server with this command. It exposes all 15 tools (`discover_components`, `list_archetypes`, `compose_archetypes`, `list_components`, `find_components`, `find_icons`, `component_info`, `docs`, `prompt`, `tokens`, `fonts`, `grammar`, `check`, `plan`, and `info`) and 10 `caustic://*` resources over stdio:

```sh
npx -y -p @caustic-ui/cli@next -p @modelcontextprotocol/sdk@1.32.2 caustic mcp
```

`npx @caustic-ui/cli docs guide` prints the bundled agent guide as plain text.
`npx @caustic-ui/cli init --client <client>` writes the Caustic block and the MCP entry for an agent client (see the table
above). The installed skill covers the sequence: route a need with `find`, read the details with `show --depth api`,
write the code with the token utilities from `tokens`, then run `check`.

## Environment variables

- `CAUSTIC_CATALOG`: path to another `catalog.json` build. The default is the catalog that `@caustic-ui/catalog` ships.
- `CAUSTIC_REGISTRY`: registry location for `add`, `diff` and `update`, in place of the one in `caustic.json`. `prompt`
  reads component source from it too.
- `CAUSTIC_REGISTRY_TOKEN`: token for a registry that needs one. `add`, `diff` and `update` send it as
  `Authorization: Bearer <token>`, only over https (or http to localhost).
