---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

More of the text that Caustic writes itself can be set through a prop, so a page in another language has no English left for a screen reader. Unset, each text stays as it was.

- **`ReadingOrder`**: `instructions` (the hidden hint) and `announce` (the live messages), with the names and the event shape of a reorderable `List`.
- **`TagInput`**: `removeLabel`, `addedLabel` and `removedLabel`.
- **`ChannelSlider`**: `labels` with `lightness`, `chroma`, `hue`, `saturation` and `hex`.
- **`ActivityTree`**: `callLabel` and `failedCallLabel`, the hidden words before a tool call.
- **`AppShellSidebar`**: `closeLabel`, the close button of the mobile navigation sheet.
- **`ColorTile`**: `passLabel` and `failLabel`, the hidden result of an audit.
- **`TokenDiff`**: `changeLabel`, the accessible name of a row.
- **`ResizableSplit`**: `collapsedLabel`, the value text of the handle of a collapsed panel.
- **`AutoLayout`**: `labels.paddingTopShort`, `paddingRightShort`, `paddingBottomShort` and `paddingLeftShort`, the letters T, R, B and L.
- **`PropertyStack`**: `labels.color`, the swatch button of a paint row. The styles button, the replace-all button, the opacity field and the close button of a detail now have an English name when their label is not set; they had none.

**What to change in your code.** Nothing. To translate a text, pass its prop:

```tsx
<TagInput
  removeLabel="Entfernen:"
  addedLabel={(tags) => `Hinzugefügt: ${tags.join(', ')}`}
  removedLabel={(tag) => `Entfernt: ${tag}`}
/>
```
