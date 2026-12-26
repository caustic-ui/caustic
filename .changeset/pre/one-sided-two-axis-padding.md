---
'@caustic-ui/tokens': minor
'@caustic-ui/react': minor
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

The space roles with two sizes, `cell`, `bar` and `bubble`, now pad one side too: `pt-cell`, `pb-cell`, `ps-cell` and `pe-cell` (#168). Before, only `p-`, `px-` and `py-` existed, so `pb-cell` produced no CSS and nothing said so.

`pt-` and `pb-` take the block size of the role, `ps-` and `pe-` its inline size, and all four follow density. One side wins over `p-`, `px-` and `py-` on the same element:

```tsx
<div className="p-card-sm pb-cell">…</div>
```

`cn()` merges them like any padding: `cn('pb-cell', 'p-24')` is `p-24`, and `cn('p-24', 'pb-cell')` keeps both.

There is no `pl-` or `pr-` for these three roles. `ps-` and `pe-` are the same sides and also turn with the text direction.

**`caustic check`.** `space-raw-step` offers the one-sided forms where their size fits (`pb-8` can be `pb-cell`). `token-unknown-class` reports a padding of these roles that has no CSS, such as `pl-cell`, and names the one to use (`ps-cell`). Your own classes, such as `top-bar`, are still left alone.

**What to change in your code.** Nothing. If `caustic check` now reports `pl-cell` or `pr-cell`, that class never had an effect: write `ps-cell` or `pe-cell`.
