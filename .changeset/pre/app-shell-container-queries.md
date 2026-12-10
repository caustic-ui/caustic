---
'@caustic-ui/react': minor
---

`AppShell` breakpoints (900px sidebar, 1280px aside) are now container queries on the shell's own width instead of viewport media queries, so an embedded shell or a scaled root (CSS zoom) lays out against the width it actually has. `AppShell` renders one extra wrapper (`data-slot="app-shell-frame"`) that is the query container; give the shell a definite width, since a shrink-wrapped parent collapses an inline-size container. `AppShellSidebarTrigger` decides between the docked sidebar and the Sheet from that same width.
