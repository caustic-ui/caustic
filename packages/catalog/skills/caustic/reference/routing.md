# Routing: from a need to a component

Load this in step 2 (Route) of the workflow, or whenever you are unsure which Caustic component fits.

Routing follows `discover` (categories + Hop 0 Super-Graph) → `archetypes` (Hop 1 facet/graph walk) → `compose` (Hop 2 multi-band / slot-tree assembly) → `find` (keywords + intent) → `show` (`consider`).

## Reading `discover`, `archetypes`, `compose`, and `plan`

- `npx @caustic-ui/cli discover [--scope core|studio|all] [--category c]`: prints a compact directory of components
  grouped by `category` (`id` and `intent`, defaulting to `--scope core` with the hidden studio count noted) plus the
  Hop 0 Archetype Super-Graph (14 functional families, tier distribution, and inter-family connections).
- `npx @caustic-ui/cli archetypes [--tier t] [--family f] [--topology k] [--surface m] [--after id] [--before id] [--inside id] [--slot s] [--q text]`:
  Hop 1 graph/facet walker returning compact 1-line summaries of matching archetypes without loading full definitions.
- `npx @caustic-ui/cli compose <id…> [--slot name=id1,id2]`: Hop 2 multi-band or nested assembler returning full
  Zone Blueprints, pairwise transition boundaries (curated or Grammar-derived), conflict & rhythm diagnostics, and
  derived Core Layout Primitives.
- `npx @caustic-ui/cli plan "<requirement>" [--json]`: single-pass lexical planner returning candidate archetypes and
  category-grouped component candidates.
- `npx @caustic-ui/cli list [--tree] [--scope core|studio|all] [--category c]`: lists every component (`id`, `name`,
  `category`, `intent`), or `--tree` grouped by `category`.

## Reading `find`

`npx @caustic-ui/cli find "<need>" [--scope core|studio|all] [--category c] [--limit n]` takes the need in plain words
("switch between design and code mode in the titlebar") and searches `intent`, `category`, `keywords`, and names. It returns:

- **Fits**, ranked: `id`, `name`, `category`, and the one-line `intent`. `--limit n` changes how many (default 8);
  `--scope` filters `core`, `studio`, or `all`; `--category` narrows or prioritizes a category.
- **Also consider**: siblings that the fits point to, each with its `when` and the fit it came from ("tabs: the
  choice swaps a whole panel of content under it (from segmented-control)").

Phrase the need as the job, not the widget: "pick one of three views" routes better than "pill buttons". If the top
fit is weak, inspect a category directly with `npx @caustic-ui/cli list --category <category>` or `discover`.

## Reading `show`

`npx @caustic-ui/cli show <id…> [--depth brief|api|full]` expands one or more components in three depths. Ask for the least you need.

| Depth | Contains | Use it to |
|---|---|---|
| `brief` (default) | `name`, `id`, `category`, `scope`, `intent`, the `import` line, `parts` (with their `parent`), and extra exports | confirm the choice |
| `api` | `brief` plus Root and Compound Sub-part props (`exportProps` with types, defaults, and required markers), `labelRequired` (`a11y`), `flags`, `pairs`, `consider`, and `guidance` | write the JSX |
| `full` | `api` plus prop descriptions and part `anatomy` (`slot`, `required`, `description`) | inspect detailed prop behavior and part slots |

Field meanings:

- `pairs`: components it is often placed with. A good next `show`.
- `consider`: `{ id, when }`, a sibling that may fit a nearby need better. A pointer, never a prohibition.
- `guidance`: up to three notes the props do not tell you. Read them; they are short for a reason.
- `flags.agent`: the component may use the agent utilities (`orb`, `shimmer`, `spectrum-*`). `flags.floating`: it floats and may take a `shadow`. `flags.field`: it owns its focus styling.

## Choosing among candidates

1. **Match the job and the region.** Two components can live in the same category and serve different contexts: a select in a form, a
   segmented control in a toolbar. Check each candidate's `intent` and `guidance` against your region.
2. **Count the options.** Few short options visible at once → `SegmentedControl`, `RadioGroup`, or `ToggleGroup`; many or long → `Select` or `Combobox`.
3. **Read every `consider.when`** (the also-consider list of `find`, or `show --depth api`). If one describes your case, switch. If none does, keep your first fit.
4. **Prefer the specific over the generic.** A `PolicyFindings` list beats a `List` of hand-made rows for findings;
   a `WellCard` with the figure in its panel beats a `Card` with a big number. A generic container is the fallback, not the start.
5. **Prefer composition over assembly.** If a component already composes the pieces (a `Composer` with chips and a
   mode switch, a `PropertyStack` with its rows), use it rather than arranging the pieces yourself.
6. **Agent things get agent components.** Anything the agent says, plans, asks or touches has dedicated agent components
   (`category: agent`). Use those instead of restyling a generic component in agent colours.

## Using the whole tree without forcing

- Run `npx @caustic-ui/cli list --tree` once per screen. Scan each category for a component that already does what you were about
  to hand-build: a key hint, a description list, an empty state, a reading-order list.
- Coverage is not a goal. A screen that uses twelve components well beats one that uses forty to show range. Do not
  add a component the region does not need.
- Adapting is allowed. You may use a component for a secondary job when the brief asks for it (a `Timeline` as an
  activity feed, a `SegmentedControl` as local navigation). Keep its accessibility contract, and say why in one line.
- If nothing fits, build the smallest thing from tokens and layout primitives, and say what you looked for. Do not
  bend a component against its intent to avoid that.
