---
'@caustic-ui/catalog': patch
---

The size texts of `accordion`, `agent-request`, `alias-chain`, `caption`, `section-header`, `textarea`, `tooltip`, `well-card` and `list-description` state the sizes the components build (for example Accordion rows md 48 and lg 56, Caption md 14 / 20, Tooltip padding 4 and 8 at xs). A test now checks every size text in the catalog for numbers its component cannot produce.
