---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

**`caustic plan` lets the agent choose by meaning when words are not enough.**

`plan` matches the words of a request, which misses long sentences and requests from other trades. When its words pick nothing, it now prints what every archetype is best for, in about 4,000 characters; a library too large for that shows how many each family has, and `archetypes --unit <u> --family <f>` opens one. Choose from it and run `plan "<requirement>" --use <id,...>` for the layout and a pick for every slot. A choice that does not fit together gives the diagnostics of `compose` and exits with 1.

- Every pick says what it is best for, and how to choose another.
- A second section is added only when it names a part of the request the first one leaves open, so a request about deleting files no longer gets a sign-in form.
- `caustic archetypes` without filters, or with only `--unit` and `--family`, prints that list. `--json` is as before.
- MCP: `plan` takes `use`, and `list_archetypes` takes `brief: true`.
- `plan --json`: `choose`, `choices`, `parts` and `diagnostics` are new, archetypes have `bestFor`, and `near` is only there when the list is folded.
- `show <archetype> --json` and `component_info` leave out `sampleQueries`; `catalog.json` still has them.
