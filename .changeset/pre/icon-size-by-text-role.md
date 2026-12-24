---
'@caustic-ui/react': minor
'@caustic-ui/tokens': minor
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

Icons take their size from the text beside them. This changes what is on screen; control heights do not change.

An icon is the font size times 1.15, snapped to the icon scale (12, 14, 16, 20, 24): 14 beside `text-caption`, `text-small` and code, 16 beside `text-body`, 20 beside `text-prose` and `text-title-sm`, 24 from `text-title` up. An icon-only button takes one step more. Sizes below run xs, sm, md, lg.

- **`IconButton`** and **`ToggleGroup`** items: 16, 20, 20, 24 (was 14, 16, 16, 20). The send button of `Composer` goes from 16 to 20.
- **`SegmentedControl`** items without a label: 16, 20, 20, 20 (was 14, 16, 16, 16). **`FloatingBar`** items: 16, 16, 16, 20 (was 12, 14, 14, 16).
- **`NumberStepper`** minus and plus: 20, 20, 24 at sm, md, lg (was 16). **`Pagination`** with `stepLabel="icon"`: 16, 16, 20, 20; with words 14, 14, 16, 16 (both were 14, 16, 16, 20). **`Table`** page buttons, the `ColorPicker` paint types and the inline `InfoTip`: 16 (was 14).
- **`Alert`**: 14, 14, 16, 16 (was 16, 16, 20, 20). **`Toast`**: 14, 16, 16, 16 (was 16, 16, 20, 20). The text starts that much further to the left.
- **`Badge`** icons: 14, 14, 16, 16 (was 12, 14, 14, 16). The remove button of **`Chip`**: 14, 14, 16, 16 (was 12, 14, 14, 16). **`Kbd`** icons: 14, 14, 14, 20 (was 12, 12, 14, 16). Badges and keys with an icon are up to 4px wider.
- **`Input`**, **`NumberField`**, **`PickerTrigger`** and **`DatePicker`** at `lg`: 20 (was 16). The chevron at `sm`: 16 (was 14), in `Select` too. The check of the chosen option in `Select` and `Combobox` at `sm`: 16 (was 14).
- **`NavList`** at `lg`: 16 (was 20), because its text is the same as at `md`. The `sm` chevron and the done check: 16 (was 14).
- **`Accordion`** chevrons follow the size: 14, 16, 16, 20 (was 16). **`ActivityTree`** steps: 14, 14, 16, 20 (was 14, 14, 14, 16). The **`Tree`** chevron: 14 and 16 at sm and md (was 12).
- 16 (was 14) beside body text in **`ToolCall`**, **`Thinking`**, the `Calendar` title, `SectionHeaderLink`, `SettingsNote`, `ListAddRow` and `ComposerChip`. The text of `ToolCall` and `Thinking` starts 2px further in and lines up with the result under it.
- Small marks in `InspectorBindings`, `AliasChain`, `ChangeDetail`, `BranchGraph`, `Terminal`, `PositionSize`, `AutoLayout` and `ConstraintsControl` follow their text too.

New:

- **Tokens** `--cs-icon-<text role>` and `--cs-icon-only-<text role>`, with the utilities `size-icon-body` and `size-icon-only-body`. The type scale of the theme editor moves them, and an exported theme carries the ones that moved.
- **Grammar** clause SZ3 with the anti-pattern Tiled Glyph.
- **`caustic check`** rule `icon-role-mismatch` (warning): an icon with a stated size beside text with a stated role that do not fit. It stays silent when either one cannot be known.

If you set icon sizes inside these components with your own classes, remove them or name them by role.
