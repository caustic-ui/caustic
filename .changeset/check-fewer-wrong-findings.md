---
'@caustic-ui/cli': patch
'@caustic-ui/catalog': patch
---

`caustic check` reports fewer things that are not faults, and two it missed.

Caught now by `css-component-override`: a class variant that selects a part of a component (`[&_[data-slot=table-cell]]:text-body`), once per part of a class string, and a CSS selector on the ending or a piece of a slot (`[data-slot$="-row"]`).

No longer reported:

- `token-literal`: colours in a mask, which are opacity.
- `compose-multi-primary`, `multi-primary-competition` and the other rules about elements that render together: conditions joined with `||` are read, so `step === 'c'` beside `step === 'a' || step === 'b'` is one button at a time. A list whose items pick between a solid and a quieter button counts as one.
- `variant-drift`: buttons in different rows of a band, or in the body and the `footer` slot of a layer. Fields, notices and containers still count over the whole band.
- `layout-hairline-padding`: table rows, rows of a fixed height that centre their content, panel outlines, panes that fill the space left, and class lists with a part from another file. A class string shared through a const is reported once.
- `class-variant-override`: padding on `<Textarea variant="bare">`. `css-component-override`: rules that only set the drag region of a desktop window. `ghost-negative-margin`: a margin equal to the padding on the same element. `icon-role-mismatch`: an icon in a square slot beside a title and its description. `typo-heading-balance`: figures, codes and monograms in a title size. `layout-sibling-margin`: a margin put on a component part, which `css-component-override` reports.
- `compose-outside-parent`: parts whose parent may be in another file. The error for a part outside its parent in a complete tree stays.

`variant-role-mismatch` names the value of every role for an `outline`, so a Cancel button is sent to `soft` or `ghost` and not to `solid`.
