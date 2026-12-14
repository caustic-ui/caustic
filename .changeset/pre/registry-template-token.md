---
'@caustic-ui/cli': minor
---

Registry items can have the kind `template`: page files that use other items through `registryDependencies`. `add`, `diff` and `update` send the token in `CAUSTIC_REGISTRY_TOKEN` as `Authorization: Bearer <token>` to an https registry (or http on localhost), and refuse to send it over plain http to another host.
