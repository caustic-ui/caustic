---
'@caustic-ui/tokens': minor
---

Increased-contrast branch: under `@media (prefers-contrast: more)`, or on `:root[data-contrast="more"]`, the hairlines (`border-subtle`, `border`, `border-strong`) and the quiet text steps (`text-secondary`, `text-tertiary`, `text-placeholder`) are raised in both themes. Every other token is unchanged, and the checker verifies the new pairs.
