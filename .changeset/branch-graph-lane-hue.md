---
'@caustic-ui/react': minor
'@caustic-ui/catalog': minor
---

**A lane of `BranchGraph` keeps its colour.** An automatic lane colour used to follow the place of the lane in the list, so removing or filtering one lane recoloured the ones after it, and the tenth lane repeated the first colour. The graph now gives each lane id the first free hue and keeps it while the graph is mounted, also when the lane leaves and comes back. When more than nine lanes are on screen, the rest are neutral: their name and position tell them apart. Nothing changes on first render with nine lanes or fewer. To keep a colour across screens and reloads, store a hue with the branch and pass it as `color`.
