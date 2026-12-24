---
'@caustic-ui/tokens': minor
'@caustic-ui/react': minor
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

Density now changes spacing, not only heights. Without `data-density` nothing changes on screen.

**`data-density="compact"`** on the root element used to lower controls, fields and rows only. Now every space role narrows with them:

- Cards, dialogs and side panels have an inset of 16 (was 24), small cards and popovers 12 (was 16). The parts keep their share of the inset: a `Card` has 12 under the header, 12 between blocks and 8 above the footer (was 20, 16 and 12).
- Fields are 12 apart (was 16), labels 4 above their field (was 8), buttons 4 apart (was 8), cards 12 (was 16), sections 24 (was 28), page sections 32 (was 48) and conversation turns 16 (was 24).
- Rows of `List` and `SettingsList`, `Table` cells, `Accordion` headers, `SidePanel` bands, `Alert`, `Toast`, `Tooltip`, `Message`, `EmptyState` and `WellCard` narrow above and below as well as at the sides.
- `Table` rows from sm to lg are 4 lower (md 40, was 44), and `ChoiceTiles`, `ChoiceGroup` cards and `FileUpload` narrow their insets.
- Every size of a component stays apart from the next one. A `Card` is 8, 12, 16 and 24 from xs to lg (12, 16, 24 and 32 by default).
- `PageContainer` with its default rhythm keeps 24 between sections and 16 above and below, the same as `density="compact"`.

**`data-density="spacious"`** is new. Only the space between surfaces grows: cards 32 (was 16), columns 48 (32), sections 48 (28), page sections 96 (48), turns 32 (24), `py-section` and `px-page` 64 (48), `py-section-lg` 96 (64). `PageContainer` with its default rhythm keeps 48 between sections and 48 above and below, the same as `density="editorial"`. Heights and everything inside a surface stay as they are.

`data-density="desktop"` still changes field heights only. The fixed rhythms of `PageContainer` (`compact`, `editorial`, `spacious`) do not add to the density of the root.

**Theme editor and `@caustic-ui/tokens/theme-input`.** Roomy and Comfortable no longer make controls taller (they added 4px and 8px); they widen the space between surfaces. Compact and Cozy narrow spacing together with the heights. Saved themes and links keep their level, so a theme saved at Roomy or Comfortable gets regular heights and wider spacing: export it again to update a stylesheet you already use. `exportCss` and `sharedVars` include the spacing, and `densitySpace` and `densityVars` are new.

**New utilities.** `p-surface`, `px-surface` and `py-surface` pad a surface with the inset it states with `surface-inset-<px>`. The stated inset follows density, so a raw padding beside it (`surface-inset-24 p-24`) is wrong in compact: use `p-surface` or `p-card`. `gap-step-<px>` and `p-step-<px>` (4, 8, 12, 16, 24, 32, 48) are ladder steps that narrow in compact density, for the sizes beside a role.

**New `caustic check` rule** `space-surface-inset` (warning): a surface whose padding is not the inset it states, in any density.

If your app sets `data-density="compact"` and corrected the spacing with its own classes, remove the correction.
