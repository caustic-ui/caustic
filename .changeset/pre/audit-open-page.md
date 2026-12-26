---
'@caustic-ui/cli': minor
'@caustic-ui/catalog': patch
---

`caustic audit` measures a page that is already open, at the window sizes you choose, and says which rules did not run (#164).

```sh
npx @caustic-ui/cli audit http://localhost:5173 --viewport 1440x900 --viewport 390x844
npx @caustic-ui/cli audit --cdp http://127.0.0.1:9222
```

- `--cdp <address>` connects to a browser started with `--remote-debugging-port` (Chrome also needs `--user-data-dir=<folder>`) and measures the page it has open, for example one behind a sign-in. Give the address of the page too when several tabs are open. The page is not loaded, reloaded or closed, and its size, focus and scroll position are put back. `--theme` and `--route` cannot be combined with it.
- On an open page `audit-region-focus` runs only when `--rules` names it, because it presses Tab.
- `--viewport <width>x<height>` can be repeated. The default is still 1440x900, or the size of the open page with `--cdp`. Each finding has its `viewport`, and the same fault at two sizes is two findings.
- A `not run:` line names each skipped rule with the reason. With `--json`, `rules` lists every rule for each page and size with `status` `ran` or `skipped`. When no rule could run, the exit code is 2 and not 0.
- The MCP tool `audit` takes `cdp` and `viewports`, and needs no `url` with `cdp`.
- Playwright is still needed. `--cdp` needs version 1.60 or newer, but no browser download.

**What to change in your code.** Nothing. A script that reads the text output now finds the window size after the address: `http://localhost:5173/ at 1440x900`.
