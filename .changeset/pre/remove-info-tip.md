---
'@caustic-ui/react': minor
'@caustic-ui/catalog': minor
'@caustic-ui/cli': patch
---

**Breaking: `InfoTip` is removed**, with `InfoTipProps`, `InfoTipTriggerProps` and `InfoTipButtonSize`. It was an `IconButton` and a `Popover` put together, so the app writes the two itself and has all their props.

What to write instead depends on who needs the text. A `Tooltip` alone does not replace every `InfoTip`: it opens on hover and keyboard focus, and a tap opens nothing.

```tsx
// A short extra hint that nobody needs in order to finish the task
<Tooltip content="Kept for 30 days.">
  <IconButton label="About retention" size="xs" radius="full"><Info /></IconButton>
</Tooltip>

// Help that touch users must be able to read, or that holds links
<Popover aria-label="About retention" side="top"
  anchor={<IconButton label="About retention" size="xs" radius="full"><Info /></IconButton>}>
  <PopoverDescription>Kept for 30 days.</PopoverDescription>
</Popover>
```

`Info` comes from `@caustic-ui/react/icons`. The `Popover` is what `InfoTip` drew. Text that everyone needs belongs in a visible description, such as `description` of `SettingsRow` or `SectionHeader`.

- **Props.** `label` becomes the `label` of the `IconButton` and the `aria-label` of the `Popover`; leave the `aria-label` out when the panel has a `title`. `triggerProps` go on the `IconButton`, and `side`, `align`, `open`, `defaultOpen` and `onOpenChange` on the `Popover`. `InfoTip` opened on the top side, and a `Popover` opens at the bottom unless `side` is set.
- **`buttonSize="inline"` (20px) has no equivalent.** The smallest `IconButton` is `xs`, 28px, so a label line that held the inline button can become taller.
- **Files copied with `caustic add`** stay in your app and keep working: `caustic update` reports `info-tip` as removed from the registry and keeps the local files. Naming it, as in `caustic add info-tip` or `caustic update info-tip`, ends with "unknown registry item".

`caustic find` leads from "info icon" and "help button" to `Popover` and `Tooltip`. It also answers a question of filler words only, such as "what is this", when that is a keyword of a component; before, it found nothing.
