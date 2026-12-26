# @caustic-ui/tokens

## 2.0.0-alpha.5

### Minor Changes

- d727097: Two new space roles name spaces that had only a raw step before (#165).
  
  - **`code-body`** is the room between the edge of a code or diff body and its first and last line: 4 in compact density, 8 by default and in spacious. Write `py-code-body`. The lines pad their own sides.
  - **`anchor-popup`** is the distance between an anchor and the box that floats beside it: 8 in every density. It is an offset, not a gap between siblings, so `caustic check` does not offer it for a raw `gap-8`. Pass 8 as `sideOffset`, or read the variable where CSS places the box:
  
  ```css
  .chart-tooltip {
    margin-top: var(--cs-space-anchor-popup);
  }
  ```
  
  `Select`, `Combobox`, `DatePicker` and `SuggestionList` take their distance from `anchor-popup`. It was 8 and stays 8.
  
  **What you will see.** With `data-density="compact"`, the body of a `CodeDiff` has 4 above the first line and below the last one (was 8). Nothing else changes: `CodeBlock` keeps its 16, and `Menu`, `Tooltip`, `Popover` and `ColorPicker` keep their distance.
  
  **What to change in your code.** Nothing. Where you suppressed `space-raw-step` for a code body, use `py-code-body` and remove the comment.
- 7809aad: The space roles with two sizes, `cell`, `bar` and `bubble`, now pad one side too: `pt-cell`, `pb-cell`, `ps-cell` and `pe-cell` (#168). Before, only `p-`, `px-` and `py-` existed, so `pb-cell` produced no CSS and nothing said so.
  
  `pt-` and `pb-` take the block size of the role, `ps-` and `pe-` its inline size, and all four follow density. One side wins over `p-`, `px-` and `py-` on the same element:
  
  ```tsx
  <div className="p-card-sm pb-cell">…</div>
  ```
  
  `cn()` merges them like any padding: `cn('pb-cell', 'p-24')` is `p-24`, and `cn('p-24', 'pb-cell')` keeps both.
  
  There is no `pl-` or `pr-` for these three roles. `ps-` and `pe-` are the same sides and also turn with the text direction.
  
  **`caustic check`.** `space-raw-step` offers the one-sided forms where their size fits (`pb-8` can be `pb-cell`). `token-unknown-class` reports a padding of these roles that has no CSS, such as `pl-cell`, and names the one to use (`ps-cell`). Your own classes, such as `top-bar`, are still left alone.
  
  **What to change in your code.** Nothing. If `caustic check` now reports `pl-cell` or `pr-cell`, that class never had an effect: write `ps-cell` or `pe-cell`.

### Patch Changes

- fa6855c: Neutral soft parts are readable inside a selected row (#166). A selected item inverts to ink with paper text, but a soft `Badge` in it kept its page fill, so in light it showed light text on a light fill (1.4:1), and in dark the reverse (1.3:1). The `selected` utility now gives neutral fills inside it a fill of the ink. The text of that badge has 7.1:1 in light and 8.6:1 in dark.
  
  The same fix reaches every neutral fill in a selected item: soft `Button`, `IconButton` and `Chip` with their hover and pressed states, `Kbd`, the neutral `Avatar`, the token form of `Badge`, and soft fields with their placeholder. The hover of an outline `Button`, `IconButton` or number field in there no longer turns to the page colour. A focused field in there shows its halo, which was almost the colour of the row. In forced colours and increased contrast these parts are readable in a selected item too, and keep a visible edge.
  
  **What you will see.** These parts are now a quiet dark fill on the ink in light, and a quiet light fill in dark, instead of a patch in the page colour. Status and category colours have not changed, and neither has anything outside a selected item. A menu or popover opened from a selected row keeps its normal colours.
  
  **What to change in your code.** Nothing. If you set `--color-surface-muted` or `--color-bg-sunken` on parts inside a selected row to work around this, you can remove it. Your own element in a selected row gets the new fill from the classes `bg-surface-muted` and `bg-bg-sunken`; `var(--cs-color-surface-muted)` still names the page's fill there.
- 51b50e4: A `Switch` that is on, and a `Badge` or a category `Chip` with `variant="outline"`, can be seen inside a selected row. A selected item inverts to ink with paper text, but these kept the colours made for the page: the track of a neutral switch was the colour of the row itself (1:1), a status track was as low as 1.3:1 against the row, and an outline badge or category chip wrote its dark text on the dark row.
  
  - **`Switch`, on, neutral tone.** Inside a selected row the track is the inverted text colour and the thumb is the colour of the row. The track has 9.1:1 against the row in light and 12:1 in dark. A switch that is off or disabled has not changed.
  - **`Badge variant="outline"` with a status tone.** Inside a selected row it is filled with the solid colour of its tone and takes the text colour made for that fill. The colours are the same in light and dark, and the text has at least 4.9:1 in all four tones. The size of the badge does not change.
  - **`Switch`, on, with a status tone.** The track keeps its colour. Inside a selected row it has a 1px line inside its edge, made from the inverted text colour, with 4.6:1 against the row in light and 5.8:1 in dark. The size of the switch does not change.
  - **`Badge` and `Chip`, `variant="outline"` with `tone="category"`.** Inside a selected row they are filled with the solid colour of their category and take its dark text. The text has at least 4.6:1 in all nine categories; it had 1.1:1 to 1.7:1. In a chip the count, the token icon and the label of a running chip follow that text, and hover and press make the fill lighter, so the text stays readable. A chip that is on keeps its pale face, with the dark text on it.
  - **Keyboard focus.** The focus line of a control inside a selected row now has at least 3:1 against the row. It had 2.3:1 in light and 2.6:1 in dark. On a filled category chip the focus line of the remove button is the text colour of the chip.
  
  In increased contrast these badges, chips and switches also draw a line that stands off the row. The thumb of a switch with a status tone draws one too, because white is about 2.2:1 on green, yellow and blue. In forced colours they use the system colours of the row.
  
  **What you will see.** Only these parts inside a selected row look different, for example in a `Timeline` with `selectionMode="single"` or in your own row with the `selected` class. Outside a selected row nothing has changed. Neutral and soft badges keep their colours, and so do chips with a status tone. A menu or popover opened from a selected row keeps its normal colours.
  
  **What to change in your code.** Nothing. If you changed the colours of a switch, a badge or a category chip inside a selected row to work around this, you can remove that code.

## 2.0.0-alpha.4

### Minor Changes

- 3b23ae0: High contrast has one set of rules for every part. In forced colours (Windows high contrast) the colour tokens become system colours: paper is `Canvas`, text and every edge `CanvasText`, what is not available `GrayText`, and what is chosen or focused `Highlight`. Edges and rings drawn as a shadow are kept. This brings back what was lost there: the current `NavList` row, the chosen `ListRowButton`, the highlighted `Menu` item, a pressed `IconButton`, the `Switch`, the bar of `Progress`, radio circles, the edge of `Button`, `Input`, `Select` and number fields, and the edge of cards, lists and tables.
  
  With `prefers-contrast: more` (or `data-contrast="more"`), a control, a chosen item or a highlighted item that showed only by a pale fill draws a line inside its edge, and the edge of an invalid field is as dark as its text. Nothing changes outside these two modes.
  
  New utilities for your own elements: `contrast-edge` (a fill without an edge), `contrast-selected` (a choice drawn without `bg-fill-selected`), `contrast-cursor` (the item under the arrow keys) and `contrast-keep` (a colour that is the content).
  
  **What to change in your code.** Nothing. An element of yours that draws focus with `box-shadow: var(--cs-focus)` now takes the matching outline in forced colours, so a rule you added for that can go. So can a rule that repairs one of the parts above.

### Patch Changes

- 6d90985: `shadow-focus` is one line on an element with a border. It was a box shadow, and a shadow cannot paint on a border, so the border split the band into two lines (a focused `WellCard`, for example). The utility is now the same 2px outline as `focus-ring`: it covers a border and an inset edge alike, keeps the shadow the element already has, and shows in forced colours. It also wins over `outline-none` on the same element. An element with a border class and no focus class of its own no longer shows a 3px band.
  
  **What to change in your code.** Nothing if you use `shadow-focus` or `focus-ring`. `var(--shadow-focus)` is gone: use the utility. `var(--cs-focus)` is still a box shadow, so use it only on an element without a border.

## 2.0.0-alpha.3

### Minor Changes

- bcc72c0: Component spacing now follows the space roles. This changes what is on screen; colours do not change.
  
  - **Header, body and footer.** The space between them is a share of the surface inset: an inset of 12 gives 12 under the header and 8 above the footer, 16 gives 12 and 8, 24 gives 20 and 12, 32 gives 28 and 16. This applies to `Card`, `Dialog`, `Sheet`, `AgentRequest` and `Popover`. At the default size a `Card` goes from 16 and 16 to 20 and 12, and a `Dialog` with a title from 16 and 36 to 20 and 12. The blocks in a body follow the inset too (8, 12, 16, 24).
  - **Horizontal rules.** The space above and below a rule between two parts is 24, and never more than the inset of the surface: divided `CardFooter`, `Dialog` and `Sheet` with `dividers`, the `AgentRequest` proposal footer, `FloatingPanel` (16, was 12) a divided `SectionHeader` (24 above the rule, was 16) and the `SidePanel` footer (24 at md, was 16).
  - **`Popover`** md has an inset of 16 (was 24). `InfoTip` follows. The blocks in an xs popover are 12 apart, so a label stays closer to its own field.
  - **Header rows.** Icon, title and actions are 12 apart in `Card` and the centred `Dialog` with a title (was 16), `FloatingPanel` (was 8), `SidePanel` (was 16), the `SettingsList` title row (was 8) and the `AppShell` sidebar header (was 8).
  - **Buttons.** Buttons in a group are as far apart as the icon and label inside them: 4 for xs buttons in `Alert`, `Toast`, `EmptyState` and `AgentRequest` (was 8). `SidePanel` footer buttons are 8 apart (was 12). `Message` action icons are 4 apart (was 8).
  - **`Tooltip`** keeps 12 between the text and the shortcut (was 8); xs stays at 8.
  - **`SectionHeader`** keeps 4 between the title and the description (was 8).
  - **`PageContainer`** with `density="product"` keeps 28 between sections (was 32).
  - **`NavList`** session rows are 4 apart (was 1).
  - **`Chip`** that is a button is never lower than 24px. An xs chip was 22px in compact density.
  
  New: the space role `bar` (`px-bar`, 16) for the sides of a top bar, and the utilities `surface-inset-8`, `-12`, `-16`, `-24` and `-32`. Put one next to `p-surface`, or next to an inset role of the same size such as `p-card`, and `gap-header-body`, `gap-blocks` and `gap-body-footer` inside it follow that inset.
  
  `caustic check` reads `surface-inset-<px>`: `layout-proximity` compares `gap-blocks`, `gap-header-body` and `gap-body-footer` at the size they have in that surface, not at their default.
  
  If you corrected any of these gaps with your own classes, remove the correction.
- 93ad3b5: Density now changes spacing, not only heights. Without `data-density` nothing changes on screen.
  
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
- 41b910a: One emphasis law for every component: emphasis rises by fill (`ghost`, then `soft`, then `solid`), the role of an element picks the step, and the step is the same in light and dark. `outline` is no longer a step; it is for a boundary on a surface of the same lightness.
  
  **What looks different**
  
  - **Fields are filled.** `Input`, `Textarea`, `Select`, `Combobox`, `NumberField`, `NumberStepper`, `TagInput`, `OtpInput`, `PickerTrigger`, `DatePicker` and the fields inside `GradientEditor` are `soft` by default (they were `outline`): a recessed fill with no line in light, and one faint line in dark. To keep the old look, set `variant="outline"`, or set it once on `Field` for the control inside it.
  - **Disabled fields** have no line in light. Their fill and text colour show the state.
  - **`Alert`** is `soft` by default (it was `outline`): a tinted fill and no line. Its quiet actions sit one shade deeper than the alert. To keep the old look, set `variant="outline"`.
  - **`Table` and `CodeDiff`** have a new variant, `surface`, and it is the default (they were `outline`): the same fill without the line around it. To keep the line, set `variant="outline"`.
  - **`Terminal`** `framed`, and the `soft` wells of `ConstraintsControl`, `AlignmentPad` and `AngleDial`, have no line in light. `Terminal` has none in dark either.
  - **A container inside another surface has no fill.** `Card`, `SettingsList`, `List`, `ListDescription`, `Table` and `CodeDiff` turn `ghost` inside a `Card`, `WellCard` panel, `SettingsList`, `Dialog`, `Sheet`, `Popover`, `SidePanel`, `FloatingPanel` or separated `Accordion` item when `variant` is not set. `Card` has a new `ghost` variant for this: no fill, no line and no padding, so its content lines up with the surface around it. Leave `gap-sections` above it so it reads as its own part. To keep the old look, set the variant: `<Card variant="surface">`, `<SettingsList variant="surface">`, `<List variant="grouped">`, `<ListDescription variant="surface">`, `<Table variant="outline">`, `<CodeDiff variant="outline">`.
  - Tags in a `soft` `TagInput` are lighter than the field, so they stay visible.
  
  **`subtle` is deprecated.** On `Message`, `ActivityTree`, `InspectorBindings` and `GradientEditorStrip` it still works for this alpha and looks like `soft`; the next alpha removes it. Use `soft`. The shared `Variant` type no longer has it.
  
  **New token** `--cs-color-field-edge` (`field-edge` in Tailwind) is the line of a `soft` field: transparent in light, a faint line in dark. `--cs-field-edge-strength` sets its strength, for example `0%` for no line. The theme editor has a control for it, and `exportCss`, `colourVars` and share links carry it. Older links and saved themes open as before. In `@caustic-ui/tokens/theme-input`, `DEFAULT_MODES` (one per appearance) replaces `DEFAULT_MODE`, and `ModeInputs` has a `fieldEdge`.
  
  **New `caustic check` rules**
  
  - `enclosure-depth` (error): a third box around the same content.
  - `nested-outline` (warning): two boxes one level apart that both draw a line.
  - `variant-role-mismatch` (warning): a container that keeps its fill inside another surface. `outline` on a component with a role is an advisory.
  - `variant-drift` (warning): three variants of one component in the same band.
  - `prop-deprecated` now reports `subtle`.
  - `layout-card-in-card` accepts an inner `Card` that is `ghost`, by name or because its `variant` is unset.
  
  **Grammar.** `caustic grammar emphasis` prints the law and the table of roles. A dialog, sheet, popover or side panel may have one primary action of its own. Archetype zones have an optional `rung` (`ghost` or `soft`). A pack without it still loads: the zone takes `ghost` on `bg-bg` and `soft` on any other surface.
- 421ab9c: Emphasis inside body text has its own weight. This changes what is on screen.
  
  - **`--cs-weight-emphasis`** (600) and its utility `font-emphasis`. Headings, labels and buttons keep 400 and 500. A theme may set the token between 500 and 600.
  - **`<b>` and `<strong>`** use this weight wherever Caustic styles load, instead of the browser's bold (700). A component that uses them for a title or a label keeps its own weight.
  - **`Alert`** lead-ins and **`TimelineStrong`** go from 500 to 600. Emphasised words in **`Message`** go from 700 to 600. In **`Thinking`**, and in paragraphs of **`Card`**, **`WellCard`** and **`Accordion`**, they go from 700 to 600 and take the primary text colour. The same holds in **`CardDescription`** and **`PopoverDescription`**.
  - **`Thinking`** has no vertical line beside the open thought; the indent shows what it belongs to.
  - **`Message`** paragraphs are further apart: 12 at `sm` and `md`, 16 at `lg` (was 8). The space follows the size of the type and does not narrow in compact density.
  - **Theme editor.** Heading weight can be 600. Links and stored themes made before this open unchanged.
  - **Font download.** The default fonts are variable, so 600 adds nothing. Library fonts are now requested with 400, 500 and 600. For the Latin characters this adds about 8 KB to Poppins, 15 KB to IBM Plex Serif, 10 KB to IBM Plex Mono and up to 20 KB to Open Sans; the other variable families add nothing. DM Mono has no 600 and is still requested with 400 and 500.
  
  New in the grammar: clause TL5 on long-form reading, with the anti-patterns Weight-only Emphasis and Railed Nesting. `caustic check` accepts `font-emphasis` inside body text, and `typo-semibold-banned` reports it on a heading, a label, a table header or a button. If a heading really needs it, record why with `caustic-disable-next-line typo-semibold-banned: <reason>`.
- b50fa94: Keyboard focus is one line. It used to show as two: the edge of the control, a gap, then a ring. This changes how every focused element looks.
  
  - **Text fields** (`Input`, `Textarea`, `Composer`, `NumberField`, `NumberStepper`, `TagInput`, `OtpInput`, and the search field of `Combobox` and `CommandPalette`) keep a quiet 1px edge and add a soft halo outside it. The edge no longer turns dark. `Composer` no longer draws a ring around the whole box. An invalid field keeps its danger edge.
  - **Everything else** (buttons, chips, checkboxes, rows, cards, tabs, sliders and the rest) wears a 2px band in a mid gray that sits on its own edge, with no gap. It keeps at least 3:1 against every surface in light and dark. An invalid checkbox, select or picker trigger wears the band in the danger colour.
  - **Select and picker triggers** take the band, because they have no caret. While open they show the quiet edge and halo.
  - **Selected swatches and theme cards** show the band in place of the selection outline while focused. On `ColorWell` that band is twice as wide, so a selected one still stands out.
  - **Regions, table rows, tab panels and controls in a parent that clips** draw the band inside their edge. `ResizeHandle` shows focus on its line alone. The thumb of the colour plane and the gradient handles grow instead, because no single gray is sure to show on a picture.
  - **Forced colours** (Windows high contrast) now show an outline on every focused element. Most controls showed nothing there before.
  
  Focus on a mouse click has not changed: it shows on the same elements as before.
  
  **Tokens.** The `focus-ring` utility is now an outline (`2px`, offset `-1px`) instead of a box shadow, so it covers a border and works together with your own `box-shadow`. `--cs-color-focus-ring` is a mid gray instead of full ink, on two new gray steps: `--cs-gray-light-550` and `--cs-gray-dark-650`. `--cs-focus` and `shadow-focus` draw the same band as a shadow. `--cs-color-focus-field-border` is the quiet edge instead of a dark line. In increased contrast all of them stay strong.
  
  **What to change in your code.**
  
  - Remove any edge you restate beside `var(--cs-focus)`, for example `focus-visible:shadow-[inset_0_0_0_1px_...,var(--cs-focus)]`. Use `focus-visible:focus-ring`; it covers the edge.
  - Inside a parent that clips, add `focus-visible:-outline-offset-2`. On bare text, add `focus-visible:outline-offset-0`.
  - `--cs-focus-offset` no longer affects focus, because there is no gap to colour. It stays only as the colour of the ring around the presence dot of `Avatar`. If you set it for focus, remove it.
  
  Grammar clause IL1 states the rule, and the browser tests of the components now fail on a gap, a second line or a mark that a parent cuts.
- 27f8ebc: Icons take their size from the text beside them. This changes what is on screen; control heights do not change.
  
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
- 19ce037: Details from a visual review.
  
  - **`List`** rows at md with a description are 60 high (were 66). Rows without one stay 52.
  - **`NavList`** draws no line beside a nested list; the indent shows the level.
  - **`BentoGrid`** in tray mode and **`WellCard`** have a lighter outline in light. Dark is unchanged. The colour is the new token `--cs-color-tray-edge` (`border-tray-edge`).
  - **The `gap` prop** of `AutoGrid`, `BentoGrid`, `MasonryGrid`, `ScrollRail` and `Switcher` follows density. lg is the space between cards (12, 16, 32 in compact, default and spacious) and xl stays wider than it (16, 24, 48). The default density looks the same.
  - **Two new space roles for display titles.** `gap-display-desc` (16) goes around `text-display-lg` and `gap-display-desc-sm` (8) around `text-display`: the space from an eyebrow to the title and from the title to its description. Other titles keep `gap-title-desc` (4).
- c087268: Selected items stay readable under the pointer, and four components behave in narrow parents and at other text scales.
  
  - A selected `Chip` (the flip chips of `PositionSize` too), a chosen `ChoiceGroup` card and the chosen `Timeline` row keep their ink face on hover and press. The neutral hover fill is opaque, so it replaced the ink and left the paper text on a pale face at about 1.2:1. The swipe actions of `ListRow` had the same fault and now step like a solid `Button`. The row being edited in `PropertyStack` turned to paper on hover and now stays ink. `Calendar`, `ColorPicker`, `AutoLayout` and `ConstraintsControl` no longer apply the hover fill to a selected item at all.
  - Tertiary text inside a selected item is a little stronger (64% instead of 56% paper on ink), so it reads at 4.5:1 in light.
  - `Switcher` with `equalWidth` keeps the height of its children while it is stacked. Buttons were squashed to the height of their label.
  - `Accordion` and `Disclosure` no longer grow past a narrow parent when they hold a wide child such as a code block; the child scrolls.
  - `Stepper` in a very narrow row collapses to its marks. Names were squeezed to nothing without collapsing, and the fine grooves ran into a block. A name may take two lines; past that, only the current step keeps its name. A pressable step gives its name the same width as one that is not pressable.
  - The result of a `ToolCall` and the actions of a `SettingsNote` start at the text of their row at every text scale and density. They were 2 to 4px off when the scale changed the icon size.
  
  Removed the tokens `--cs-size-icon-send`, `--cs-size-kbd-icon-xs`, `--cs-size-kbd-icon-md` and `--cs-size-kbd-icon-lg` with their spacing utilities. No component has used them since icons follow the text beside them; use `size-icon-<text role>` or `size-icon-only-<text role>`.
- 076fbe5: The canonical spacing ladder now includes 20 and 28: `0, 4, 8, 12, 16, 20, 24, 28, 32, 48, 64, 96`. `caustic check` no longer reports `gap-20`, `p-28` and the other 20 and 28 spacing utilities as `layout-polar-ladder`; 6, 10 and 14 are still reported. The emitted CSS does not change.
- 48da3ee: **Three space roles, and a bar has a height.** `gap-label-value` (8 compact, 12 default and spacious) is the space between a name and its value on one line. `gap-text-rows` (4, 8, 8) is the space between lines of text that have no inset of their own, such as bulleted items; list rows with an inset keep `gap-rows`. `gap-footer-items` (8, 12, 12) is the space between the items of one footer row, the counterpart of `gap-header-items`.
  
  `bar` now has two axes like `cell`: `p-bar` is 12 above and below and 16 at the sides, `py-bar` and `px-bar` take one axis. `px-bar` keeps its size. The variable `--cs-space-bar` is now `--cs-space-bar-x` and `--cs-space-bar-y`, and there is no `--spacing-bar`, so utilities other than padding no longer take `bar`. A bar whose height is a shell size keeps `px-bar` alone.
- 955b058: Space role tokens. Layout spacing is named by what it separates, not by its size: `gap-title-desc`, `gap-icon-text`, `gap-blocks`, `gap-header-body`, `gap-sections`, `p-card`, `px-option` and the other roles that `npx @caustic-ui/cli grammar spatial` lists. Each role is a `--cs-space-<role>` variable and a Tailwind spacing name, and `data-density` on the root element sets its size (see the entry about density).
  
  A singular name is the inside of a thing (`p-card`), a plural is the space between equals (`gap-cards`), `A-B` is the space between two different parts in reading order (`gap-icon-text`) and `<part>-items` the space between the items of one part (`gap-header-items`). `cell` and `bubble` have two axes: `p-cell`, `px-cell` and `py-cell` are utilities over `--cs-space-cell-x` and `--cs-space-cell-y`, with no `--spacing-cell`. `buttons` and `buttons-sm` read the `icon-text` and `icon-text-sm` variables. `header-body`, `blocks` and `body-footer` are a share of the surface inset (5/6, 0.7, 1/2); the default is the share of a 24px inset (20, 16, 12). `divider` spaces both sides of a horizontal rule (`gap-divider border-t pt-divider`).
  
  Breaking for code that used the earlier role names: rename `lockup` to `title-desc`, `label` to `label-field`, `help` to `field-help`, `glyph` to `icon-text`, `inline` to `chips`, `actions` to `buttons`, `tools` to `icon-buttons`, `nav` to `options`, `group` to `row-groups`, `head` to `header-items`, `part` to `header-body` or `body-footer`, `tile` to `bento-tiles`, `lead` to `heading-content`, `stack` to `sections`, `band` to `page-sections`, `turn` to `turns`, `beat` to `turn-items`, `trace` to `tool-rows`, `item` to `option`, `notice` to `alert`, `tip` to `tooltip`, `bezel` to `tray`, and `py-cell-y` / `py-bubble-y` to `py-cell` / `py-bubble`. Some renamed roles have a new default size: `tooltip` is 12 (was 8), `options` 4 (was 2), `sections` 28 (was 32), `header-body` 20 and `body-footer` 12 (`part` was 24), and `bubble` is 16 by 12 (was 12 by 8).
  
  The rename alone does not change what components render. The gaps that do change in this release are listed in the entry about component spacing.
  
  The corners of the inner panel of a `WellCard` keep following its shell at sm and md. The rename had left one variable behind, which made them square; the gateway now refuses a component that reads a custom property nothing declares.

### Patch Changes

- 0cd3708: Toned and category controls keep their hue on hover and press (#152). Hover and press now move the face toward its own ink with the new `<tone>-solid-hover`, `<tone>-solid-pressed`, `<tone>-wash-hover`, `<tone>-wash-pressed` and `category-<hue>-face-hover` / `-pressed` tokens, instead of laying a gray fill over it. The mixed `InspectorBindings` selector follows the same rule.
  
  `IconButton` toned variants now use the same tone faces as `Button`. This is a visible change: a danger solid icon button is a deeper red with a white icon, and soft tones in dark get a dark face.
  
  The danger solid hover and press steps are smaller, so its white label keeps 4.5:1 contrast. The warning wash pressed step is a little smaller too, so warning text on it keeps 4.5:1 in light.

## 2.0.0-alpha.2

### Minor Changes

- 253abd2e: New `@caustic-ui/tokens/theme-input` subpath exporting `ThemeState`, `RANGE`, `sanitizeTheme`, `exportCss`, `encodeTheme`, `decodeTheme`, font metadata, and scoped theme custom-property helpers.
- 253abd2e: Semantic colors and increased-contrast overrides now resolve live from primitive CSS custom properties driven by 14 `:root` theme inputs (`--cs-paper-hue`, `--cs-paper-chroma`, `--cs-ink-hue`, `--cs-ink-chroma`, `--cs-shadow-strength`, and `--cs-hue-*`); `tokens.mjs` exposes `corner`, `typeCompact`, `tintInputs`, and `depthShadows`.
- 253abd2e: `contrast.json` now records a full hue sweep (`sweep`, `worstHue`, top-level `hueSweep`) across the theme input range.
- 68d247f2: Add 17 contrast-verified `--cs-color-terminal-*` ANSI & selection tokens and `--cs-font-terminal` (`D2Coding` + `Geist Mono`) (#142).

## 2.0.0-alpha.1

### Minor Changes

- 5e2170e: New `--cs-corner-shape` token (`squircle` where `corner-shape` is supported, `round` elsewhere). The radius tokens are scaled for the squircle, so plain CSS now writes `border-radius: var(--cs-radius-sm); corner-shape: var(--cs-corner-shape);` and gets the same corner as a `rounded-sm` element.
- b92969d: Dark `bg-sunken` is now darker than `bg`, so wells, tracks and the inset `AppShell` frame read as recessed in both themes. The dark neutral ladder keeps its 11 steps: its low steps move down one place (`50` is the new deepest value, 0.105; `100` to `400` hold the former `50` to `300`; the former `400`, used by no semantic token, is gone), and the semantic tokens move with them, so every dark semantic value except `bg-sunken` is unchanged. Code that reads `--cs-gray-dark-50` to `--cs-gray-dark-400` directly gets the new values; semantic tokens are the supported interface. No `bg-stage` token is added: the inset stage stays `bg`.
- daafb09: Increased-contrast branch: under `@media (prefers-contrast: more)`, or on `:root[data-contrast="more"]`, the hairlines (`border-subtle`, `border`, `border-strong`) and the quiet text steps (`text-secondary`, `text-tertiary`, `text-placeholder`) are raised in both themes. Every other token is unchanged, and the checker verifies the new pairs.

### Patch Changes

- ce964d7: Category `Badge` and `Chip` with `variant="outline"` or `"ghost"` read in dark: they use the new per-theme `category-<hue>-text` token instead of `category-<hue>-ink`, which has one dark value in both themes and is meant for a pale face. Adds the `category-<hue>-text` tokens (with contrast rules on `surface` and `surface-raised`) and `categoryTextClass`.

## 2.0.0-alpha.0

### Major Changes

- Pre-release Caustic 2.0.0-alpha.0 (next): 3-axis Archetype Knowledge Graph (`tier`, `family`, `topology.kind`, `flowAxis`, directional slot mixes), 3-Hop CLI & MCP discovery (`discover` / `discover_components`, `archetypes` / `list_archetypes`, `compose` / `compose_archetypes`), React 19 RSC `'use client'` boundaries & ref/style composition hardening, strict AST/CSS `caustic check` parity, and lockstep documentation/showcase fixes.

## 1.2.0

### Minor Changes

- Polar monochrome renewal, Design Grammar v2, dedicated MIT `@caustic-ui/icons` package, unified Electron-ready `AppShell`, and 11 core layout primitives:
  
  - **New package `@caustic-ui/icons`**: 330 dedicated geometric glyphs engineered on a 24x24 optical grid with G2 squircle geometry and optical weight emphasis (`muted`, `default`, `selected` / Optical Solid), replacing `@solar-icons/react` and `lucide-react` with zero runtime dependencies.
  - **Unified `AppShell`**: Absorbs `DualRailShell` via optional `AppShellRail`, adds desktop/Electron connected chrome (`variant="connected"`, `headerSpan="full"`, `trafficLightInset`, `AppShellHeader draggable`), and exports standalone `AppShellSidebarTrigger`, `AppShellAsideTrigger`, and `useAppShell()`.
  - **Core Layout Primitives (11)**: Consolidates Core structural layout primitives to `PageContainer`, `BentoGrid`, `SplitLayout`, `AutoGrid`, `ResizableSplit`, `ScrollRail`, `Cover`, `AspectFrame`, `MasonryGrid`, `OverflowCluster`, and `Switcher`. Domain-specific shells and SaaS templates move out of Core.
  - **Polar Design Grammar v2 (`CL`/`SL`/`TL`/`GL`/`PL1–PL6`)**: Compiled pure-TypeScript grammar SSOT (`grammar.json`, `DESIGN.md`, `llms.txt`), semantic `--cs-page-*` / `--cs-shell-*` layout tokens, normalized 400/500 typography, concentric squircle geometry, and expanded `caustic check` / `caustic grammar` / MCP tooling.
  - **Zero-Redistribution Pure-MIT Fonts & `caustic fonts` Helper**: Removes bundled font binaries (`SUIT-Variable.woff2`, `OFL.txt`, `fonts.css`) and `tokens-fonts` from `@caustic-ui/tokens` and the registry so all five packages ship 100% pure MIT with zero remote `@import` calls; exports `fontHref`, `suitFontHref`, and `hangulUnicodeRange` from `@caustic-ui/tokens/tokens`; adds `caustic fonts [cdn|local|next|system]`, `caustic init --fonts`, and structured font setup guidance in `caustic mcp` and `SKILL.md`.
  - **Migration notes**:
    - Replace `@solar-icons/react` or `lucide-react` icon usages with `@caustic-ui/icons` or `@caustic-ui/react/icons`.
    - Use unified `<AppShell>` (with optional `<AppShellRail>`) instead of removed `DualRailShell`, `TopNavShell`, or `CanvasShell`.
    - Removed extra emphasis tiers (`subtle`/`outline`) on `Button` in favor of the 3-tier `solid | soft | ghost` system, and simplified `List` variants to `grouped | ghost`.

## 1.1.0

### Minor Changes

- 3b1a307: Remove the looping agent utilities that no component uses: the `.cs-agent` ring and the `.cs-orb` orb (with `.cs-sm`, `.cs-lg`, `.cs-dot`) from the base CSS, and the `agent-rim` and `animate-agent` Tailwind utilities. Repeating motion is kept for indicators of running work, so the `orb` utility stays for running items.
  
  The agent pin of `CanvasComment` keeps its spectrum orb but no longer spins: the pin names the author, it is not running work.

## 1.0.0

### Major Changes

- First stable release, published under the `@caustic-ui` scope (packages were `@caustic/*` before 1.0).
  
  - 105 components, each shipped in the npm package and in the registry (`npx @caustic-ui/cli add <id>`), with `diff` and `update` for copied files.
  - `tone` only on status components and on button, icon-button, chip, checkbox, switch, slider and radio-group; `shadow` only on floating components and the surface components listed in PRINCIPLES (B14); `font-mono` only for code.
  - `caustic check` covers tokens, props, composition, motion and accessibility, and reads copied Caustic files in an app.
  - Agent context: `llms.txt`, one markdown file per component, `caustic prompt`, `caustic info`, `caustic init --client`, `caustic plan`, an MCP server and `DESIGN.md`.
  - Docs site and hosted registry: https://rengod95.github.io/caustic/.
  - Dark secondary text is lighter (gray-300 0.72 to 0.76).

## 0.1.0

First packaged release: ESM build with type declarations, the Caustic registry (`caustic add`), and shared versioning through changesets.
