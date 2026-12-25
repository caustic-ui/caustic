---
'@caustic-ui/react': patch
'@caustic-ui/catalog': patch
---

`SectionHeader` keeps its text together in a narrow place. An action that did not fit beside the title used to land between the title and the description. It now goes under the description, 12px below it, and the root has `data-stacked`. A header with room for both looks the same as before.

The action now comes after the description in the DOM at every width, so Tab and screen readers meet the title, the description and then the action.

**What to change in your code.** Nothing, unless you select the inner parts. `section-header-row` is now the box around the text and the action, and `section-header-text` is inside it with the eyebrow, title and description.
