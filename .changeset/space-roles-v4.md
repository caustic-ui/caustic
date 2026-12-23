---
'@caustic-ui/tokens': minor
'@caustic-ui/react': patch
---

Space role tokens. Layout spacing is named by what it separates, not by its size: `gap-title-desc`, `gap-icon-text`, `gap-blocks`, `gap-header-body`, `gap-sections`, `p-card`, `px-option` and the other roles that `npx @caustic-ui/cli grammar spatial` lists. Each role is a `--cs-space-<role>` variable and a Tailwind spacing name, and `data-density` on the root element sets its size (see the entry about density).

A singular name is the inside of a thing (`p-card`), a plural is the space between equals (`gap-cards`), `A-B` is the space between two different parts in reading order (`gap-icon-text`) and `<part>-items` the space between the items of one part (`gap-header-items`). `cell` and `bubble` have two axes: `p-cell`, `px-cell` and `py-cell` are utilities over `--cs-space-cell-x` and `--cs-space-cell-y`, with no `--spacing-cell`. `buttons` and `buttons-sm` read the `icon-text` and `icon-text-sm` variables. `header-body`, `blocks` and `body-footer` are a share of the surface inset (5/6, 0.7, 1/2); the default is the share of a 24px inset (20, 16, 12). `divider` spaces both sides of a horizontal rule (`gap-divider border-t pt-divider`).

Breaking for code that used the earlier role names: rename `lockup` to `title-desc`, `label` to `label-field`, `help` to `field-help`, `glyph` to `icon-text`, `inline` to `chips`, `actions` to `buttons`, `tools` to `icon-buttons`, `nav` to `options`, `group` to `row-groups`, `head` to `header-items`, `part` to `header-body` or `body-footer`, `tile` to `bento-tiles`, `lead` to `heading-content`, `stack` to `sections`, `band` to `page-sections`, `turn` to `turns`, `beat` to `turn-items`, `trace` to `tool-rows`, `item` to `option`, `notice` to `alert`, `tip` to `tooltip`, `bezel` to `tray`, and `py-cell-y` / `py-bubble-y` to `py-cell` / `py-bubble`. Some renamed roles have a new default size: `tooltip` is 12 (was 8), `options` 4 (was 2), `sections` 28 (was 32), `header-body` 20 and `body-footer` 12 (`part` was 24), and `bubble` is 16 by 12 (was 12 by 8).

The rename alone does not change what components render. The gaps that do change in this release are listed in the entry about component spacing.

The corners of the inner panel of a `WellCard` keep following its shell at sm and md. The rename had left one variable behind, which made them square; the gateway now refuses a component that reads a custom property nothing declares.
