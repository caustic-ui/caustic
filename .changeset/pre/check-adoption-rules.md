---
'@caustic-ui/cli': patch
---

New `caustic check` rules: `css-component-override` (app CSS that restyles a Caustic component through its `data-slot` or a `.cs-*` class, or uses `!important` there), `class-variant-override` (fill, shadow, ring, border, radius or padding classes on a component that has a `variant` prop) and `inline-svg` (a hand-written `<svg>` in a file that uses `@caustic-ui/react`). `token-literal` now also reports a literal stacking order such as `z-[999]` or `style={{ zIndex: 50 }}`; use the layer tokens (`z-(--cs-z-popover)`).

`compose-multi-primary` and `multi-primary-competition` no longer report buttons in sibling branches that can never render together (#150): `step === 'a'` with `step === 'b'` or `step !== 'a'`, `ready` with `!ready`, and the same with ternaries that return `null` on either side. A set of siblings counts by the largest number of buttons that can render at the same time. Conditions that call a function or assign a value are not trusted.

New `caustic check` rules for space roles. `space-role-misuse` (warning) reports a role of the wrong kind: an inset role in a gap (`gap-dialog`) or a gap role in a padding (`p-cards`). The kind of each role comes from the generated role table, so a role made for both kinds passes either way. `space-raw-step` (advisory, shown with `--advisory`) reports a raw ladder step on a gap or padding (`gap-24`, `p-16`) and lists the roles of the fitting kind with the same default size as candidates, to be picked by relationship and not by size. Zero, hairline steps, off-ladder steps (already `layout-polar-ladder`) and margins pass.

New `caustic check` rule `ghost-negative-margin` (warning): a ghost `Button` or `IconButton` moved sideways with a negative margin, in `className` or in `style`. Its fix names the `inset` value that does the same.
