---
'@caustic-ui/cli': minor
'@caustic-ui/catalog': minor
---

For two to four options that people compare part by part, such as plans, `plan`, `show`, `compose` and the MCP tools now name `Switcher` with `alignParts` and `threshold="lg"` in place of `AutoGrid`. Prices, lists and actions then start on one line, four options stand in one row, and a narrow container has one column. Galleries, rows of figures and grids with something else in them keep `AutoGrid` or `BentoGrid`. `@caustic-ui/catalog` exports `layoutComponents` and `LAYOUT_COMPONENT_HOW`.

Three slots have a different first pick:

- The small tiles of `concentric-bento-tray` take a feature tile first, then a figure.
- The evidence of `approval-request` takes facts first, then a list of the things it touches, a command and a diff. The list is new.
- `site-mark` of `stacked-section-page` takes the mark first, not a list of links.
