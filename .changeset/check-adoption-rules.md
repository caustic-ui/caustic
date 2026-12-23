---
'@caustic-ui/cli': patch
---

New `caustic check` rules: `css-component-override` (app CSS that restyles a Caustic component through its `data-slot` or a `.cs-*` class, or uses `!important` there), `class-variant-override` (fill, shadow, ring, border, radius or padding classes on a component that has a `variant` prop) and `inline-svg` (a hand-written `<svg>` in a file that uses `@caustic-ui/react`). `token-literal` now also reports a literal stacking order such as `z-[999]` or `style={{ zIndex: 50 }}`; use the layer tokens (`z-(--cs-z-popover)`).

`compose-multi-primary` and `multi-primary-competition` no longer report buttons in sibling branches that can never render together (#150): `step === 'a'` with `step === 'b'` or `step !== 'a'`, `ready` with `!ready`, and the same with ternaries that return `null` on either side. A set of siblings counts by the largest number of buttons that can render at the same time. Conditions that call a function or assign a value are not trusted.
