---
'@caustic-ui/cli': minor
'@caustic-ui/catalog': minor
---

**New command `caustic audit <url>`.** It opens a running app in a browser and measures what static checks cannot see: a list row that starts at another x or has another height than the rest (`audit-axis-drift`), a resize handle beside the line it moves (`audit-handle-offset`), a focus ring around a region instead of a control (`audit-region-focus`, the only error), an outlined box directly inside an outlined box (`audit-nested-outline`), navigation or search only behind a menu button at a desktop width (`audit-hidden-nav`), and strong colour over a large part of the first screen (`audit-chroma-area`, advisory). Every finding names the element, a selector, the measured values and the fix.

- Options: `--route` (repeatable), `--theme light|dark|both` (both by default), `--rules`, `--advisory` and `--json`. Severities and exit codes are those of `check`.
- It only reads: it opens the pages you name, measures them and presses Tab. It never clicks, types or submits.
- It needs Playwright, a new optional peer dependency. Without it the command prints how to install it and exits 2.
- The MCP server has the same check as the tool `audit`. The guide, the skill and the block `init --client` writes now send agents to `audit` where they said to check by eye.

**`grammar` and `tokens --values` read the theme of your app.** They follow the `--cs-*` overrides in the stylesheet `caustic.json` names, and in the files it imports by path, to every value built on them. A value that differs is printed with the default: `dialog` (this app: 28px, default: 24px). With `--json` the changes are under `appTheme`. `tokens --values scales` now also lists every space role and every `surface-inset-<px>` in compact, default and spacious density.
