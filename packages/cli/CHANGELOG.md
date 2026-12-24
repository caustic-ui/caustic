# @caustic-ui/cli

## 2.0.0-alpha.3

### Minor Changes

- 955b058: Archetype packs (`CAUSTIC_ARCHETYPE_PACKS`) must name spacing by space role: `rhythm`, `topology.gap`, zone `pad` and mix `gap` take a role such as `sections`, `columns`, `blocks`, `title-desc` or `card`, not a raw step such as `gap-24`. A pack that still uses a raw step or an earlier role name (`stack`, `part`, `band`, `lockup`) fails to load. The built-in archetypes now pick each role by the relationship it spaces (`validateArchetypeSpaceRoles` in `@caustic-ui/catalog` lists the rule), so several recommended sizes changed: for example `blockGap` is `blocks` instead of `part`, columns side by side use `columns`, and the space around a horizontal rule is `divider`.
  
  Loading a pack now also checks the meaning of each role, the same check the built-in archetypes pass: a role that exists but does not fit the relationship (`topology.gap: 'fields'` on a stack) is refused, and the error names the archetype, the field and the roles it may take. A pack that still uses raw steps gets one line per field with what to write instead (`rhythm.sectionGap is "gap-24"; write sections, divider or turns`). `archetypeSpaceRoleRules` in `@caustic-ui/catalog` returns the allowed roles per field.
  
  `caustic compose` now finds the archetypes of a pack. It listed them in `archetypes` but answered `unknown archetype` when asked to compose one.
  
  The text of the built-in archetypes names regions, never components: five `collapseBelow` reasons and one zone role were reworded, and `pnpm catalog` now refuses an archetype text that holds an exported component name (`componentNameProblems` in `@caustic-ui/catalog`).
- b590698: **New command `caustic audit <url>`.** It opens a running app in a browser and measures what static checks cannot see: a list row that starts at another x or has another height than the rest (`audit-axis-drift`), a resize handle beside the line it moves (`audit-handle-offset`), a focus ring around a region instead of a control (`audit-region-focus`, the only error), an outlined box directly inside an outlined box (`audit-nested-outline`), navigation or search only behind a menu button at a desktop width (`audit-hidden-nav`), and strong colour over a large part of the first screen (`audit-chroma-area`, advisory). Every finding names the element, a selector, the measured values and the fix.
  
  - Options: `--route` (repeatable), `--theme light|dark|both` (both by default), `--rules`, `--advisory` and `--json`. Severities and exit codes are those of `check`.
  - It only reads: it opens the pages you name, measures them and presses Tab. It never clicks, types or submits.
  - It needs Playwright, a new optional peer dependency. Without it the command prints how to install it and exits 2.
  - The MCP server has the same check as the tool `audit`. The guide, the skill and the block `init --client` writes now send agents to `audit` where they said to check by eye.
  
  **`grammar` and `tokens --values` read the theme of your app.** They follow the `--cs-*` overrides in the stylesheet `caustic.json` names, and in the files it imports by path, to every value built on them. A value that differs is printed with the default: `dialog` (this app: 28px, default: 24px). With `--json` the changes are under `appTheme`. `tokens --values scales` now also lists every space role and every `surface-inset-<px>` in compact, default and spacious density.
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
- 9a3f7b2: **`revealOn` on everything that folds.** `AccordionItem`, `Disclosure`, `ToolCall`, `Thinking`, collapsible `ActivityTree` steps, `TreeItem`, `NavListItem`, `NavListSubItem`, `BranchGraphTrunk` and `BranchGraphLane` take `revealOn="attention"` (something inside waits for the person or failed) or `revealOn="navigate"` (a link or a search result leads inside). The fold opens when the signal is set. It has no way to close: clearing the signal leaves the fold open, and a fold the person closed stays closed while the signal lasts. Clear it and set it again to open once more. A controlled fold gets the request through its change handler. In an `Accordion` with `type="single"`, `navigate` takes the place of the open item as a press does, and `attention` waits while another item is open. If you open or close a row from its status, replace that with `revealOn`. Nothing changes for code that does not set it.
  
  **Grammar: disclosure, panes, identity hues.** The new domain `disclosure` (`npx @caustic-ui/cli grammar disclosure`) has three clauses. DL1: five items or fewer, or up to two lines of text, are not folded. DL2: the system may open a fold, only the person closes it, and a change of status moves nothing. DL3: one decorative signal per group, and chrome speaks in numbers and icons. Page policies PL7 to PL9 cover adjacent panes, the shared header line and pane tiers, and PL3 now keeps the main navigation and the search visible on desktop. The mood invariant `identity-hues` says how colour tells objects apart. TL3 allows at most four text roles in one region. New anti-patterns: Hollow Accordion, Auto-Collapse Flicker, Signal Noise, Narrated Chrome, Hidden Navigation, Floating Columns and Duplicate Entry.
  
  **Eleven new `check` rules.** Warnings: `type-role-count`, `raised-active-row`, `hairline-asymmetry`, `layout-tier-jump`, `control-size-mixed`, `geometry-nested-radius`, `layout-nested-scroll`. Advisories (`--advisory`): `fold-threshold`, `signal-budget`, `typo-multiline-centered`, `typo-mono-prose`. Each one stays silent when the file does not state both facts it compares.
  
  **Clauses name the `audit` rules that measure them.** The grammar prints them next to the `check` rules, and `clauseChecks` in `grammar.json` has a new field `audits`. `audit-nested-outline` no longer pairs the frame of an `AppShell` with a box inside it.
  
  **Archetype packs.** The insets of an archetype are checked like its gaps: a zone takes the inset of a region (`card`, `panel`, `section` …), `tray` inside an edge, and `bar` or `cell` on a ruled band. A pack with the inset of a control, such as `chip`, is refused with the roles it may use.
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
- 955b058: `grammar.json` is version 2.1.0 and names values instead of writing pixels: theme tokens (`field-md`, `text-body`, `radius-md`), space roles (`gap-sections`, `p-card`) and invariants (`{ value, unit, reason }`) for the few values no theme may change. A theme or density can now change every value without making the grammar wrong.
  
  Breaking for readers of the removed pixel fields: `BL2.modes[].gapPx`, `innerPadPx` and `outerBezelPx`, `BL3.symmetricBandRule.gapPx` and `paddingTopPx`, `GL1.baseRadiiPx`, `SZ1.families[].heightsPx` and `compactDeltaPx`, `SZ2.hitTargetFloorPx` and `iconScalePx`, `SL4.canonicalLadderPx` and `surfacePaddingsPx`, `TL1.minFloorPx`, `responsiveBreakpointPx` and the `sizePx` / `lineHeightPx` / `compactBelow720Px` fields of `uiScale` and `codeScale`, `TL4.ligatureSuppression.fromSizePx`, and `pagePolicies.pageWidths[].px` and `shellDimensions[].px`. Read the named token or role instead and resolve its size from `@caustic-ui/tokens` (`SPACE_ROLE_SCALE` and `THEME_TOKEN_DEFAULT` in `@caustic-ui/catalog`).
  
  SL3 now states the naming rule for space roles and the surface ratios, splits the surface parts into `header-body` and `body-footer`, and adds rows for the new relationships. The badge and chip heights are control tokens and follow density like the controls beside them.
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
- 076fbe5: The canonical spacing ladder now includes 20 and 28: `0, 4, 8, 12, 16, 20, 24, 28, 32, 48, 64, 96`. `caustic check` no longer reports `gap-20`, `p-28` and the other 20 and 28 spacing utilities as `layout-polar-ladder`; 6, 10 and 14 are still reported. The emitted CSS does not change.
- 48da3ee: **Three space roles, and a bar has a height.** `gap-label-value` (8 compact, 12 default and spacious) is the space between a name and its value on one line. `gap-text-rows` (4, 8, 8) is the space between lines of text that have no inset of their own, such as bulleted items; list rows with an inset keep `gap-rows`. `gap-footer-items` (8, 12, 12) is the space between the items of one footer row, the counterpart of `gap-header-items`.
  
  `bar` now has two axes like `cell`: `p-bar` is 12 above and below and 16 at the sides, `py-bar` and `px-bar` take one axis. `px-bar` keeps its size. The variable `--cs-space-bar` is now `--cs-space-bar-x` and `--cs-space-bar-y`, and there is no `--spacing-bar`, so utilities other than padding no longer take `bar`. A bar whose height is a shell size keeps `px-bar` alone.

### Patch Changes

- 0cd3708: New `caustic check` rules: `css-component-override` (app CSS that restyles a Caustic component through its `data-slot` or a `.cs-*` class, or uses `!important` there), `class-variant-override` (fill, shadow, ring, border, radius or padding classes on a component that has a `variant` prop) and `inline-svg` (a hand-written `<svg>` in a file that uses `@caustic-ui/react`). `token-literal` now also reports a literal stacking order such as `z-[999]` or `style={{ zIndex: 50 }}`; use the layer tokens (`z-(--cs-z-popover)`).
  
  `compose-multi-primary` and `multi-primary-competition` no longer report buttons in sibling branches that can never render together (#150): `step === 'a'` with `step === 'b'` or `step !== 'a'`, `ready` with `!ready`, and the same with ternaries that return `null` on either side. A set of siblings counts by the largest number of buttons that can render at the same time. Conditions that call a function or assign a value are not trusted.
  
  New `caustic check` rules for space roles. `space-role-misuse` (warning) reports a role of the wrong kind: an inset role in a gap (`gap-dialog`) or a gap role in a padding (`p-cards`). The kind of each role comes from the generated role table, so a role made for both kinds passes either way. `space-raw-step` (advisory, shown with `--advisory`) reports a raw ladder step on a gap or padding (`gap-24`, `p-16`) and lists the roles of the fitting kind with the same default size as candidates, to be picked by relationship and not by size. Zero, hairline steps, off-ladder steps (already `layout-polar-ladder`) and margins pass.
  
  New `caustic check` rule `ghost-negative-margin` (warning): a ghost `Button` or `IconButton` moved sideways with a negative margin, in `className` or in `style`. Its fix names the `inset` value that does the same.
- 85a65a7: `caustic check` reports fewer things that are not faults, and two it missed.
  
  Caught now by `css-component-override`: a class variant that selects a part of a component (`[&_[data-slot=table-cell]]:text-body`), once per part of a class string, and a CSS selector on the ending or a piece of a slot (`[data-slot$="-row"]`).
  
  No longer reported:
  
  - `token-literal`: colours in a mask, which are opacity.
  - `compose-multi-primary`, `multi-primary-competition` and the other rules about elements that render together: conditions joined with `||` are read, so `step === 'c'` beside `step === 'a' || step === 'b'` is one button at a time. A list whose items pick between a solid and a quieter button counts as one.
  - `variant-drift`: buttons in different rows of a band, or in the body and the `footer` slot of a layer. Fields, notices and containers still count over the whole band.
  - `layout-hairline-padding`: table rows, rows of a fixed height that centre their content, panel outlines, panes that fill the space left, and class lists with a part from another file. A class string shared through a const is reported once.
  - `class-variant-override`: padding on `<Textarea variant="bare">`. `css-component-override`: rules that only set the drag region of a desktop window. `ghost-negative-margin`: a margin equal to the padding on the same element. `icon-role-mismatch`: an icon in a square slot beside a title and its description. `typo-heading-balance`: figures, codes and monograms in a title size. `layout-sibling-margin`: a margin put on a component part, which `css-component-override` reports.
  - `compose-outside-parent`: parts whose parent may be in another file. The error for a part outside its parent in a complete tree stays.
  
  `variant-role-mismatch` names the value of every role for an `outline`, so a Cancel button is sent to `soft` or `ghost` and not to `solid`.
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
- Updated dependencies [b00bf26]
- Updated dependencies [955b058]
- Updated dependencies [b590698]
- Updated dependencies [0d999d8]
- Updated dependencies [85a65a7]
- Updated dependencies [bcc72c0]
- Updated dependencies [93ad3b5]
- Updated dependencies [9a3f7b2]
- Updated dependencies [41b910a]
- Updated dependencies [421ab9c]
- Updated dependencies [b50fa94]
- Updated dependencies [955b058]
- Updated dependencies [27f8ebc]
- Updated dependencies [19ce037]
- Updated dependencies [cc81955]
- Updated dependencies [c087268]
- Updated dependencies [076fbe5]
- Updated dependencies [48da3ee]
- Updated dependencies [955b058]
- Updated dependencies [e06929e]
- Updated dependencies [0cd3708]
  - @caustic-ui/react@2.0.0-alpha.3
  - @caustic-ui/catalog@2.0.0-alpha.3

## 2.0.0-alpha.2

### Minor Changes

- 0c34497d: Add `overlayArchetypePacks(catalog, packs)` and `CAUSTIC_ARCHETYPE_PACKS` loading to merge archetype packs over the core archetype graph.
- eca9a899: Support `template` registry items and `CAUSTIC_REGISTRY_TOKEN` bearer authentication (enforcing HTTPS or localhost).
- 96246107: Add `caustic icons` CLI and `find_icons` MCP tool + `caustic://icons.json` resource, AST-based `caustic show --depth api` extraction, compact `grammar.md`, advisory grammar checks, and `pro/` registry routing.

### Patch Changes

- Updated dependencies
  - @caustic-ui/catalog@2.0.0-alpha.2
  - @caustic-ui/tokens@2.0.0-alpha.2

## 2.0.0-alpha.1

### Minor Changes

- ae51a78: New `caustic check` warning `layout-section-gap`: two or more `SettingsList`, `Card` or `WellCard` that are direct children of a plain container with no `gap-*` or `space-y-*` touch at 0px. Containers with a dynamic `className` or a props spread are skipped.

### Patch Changes

- a6cf661: `caustic check` now reports retired 1.0 colour utilities (`text-text-primary`, `border-border-default`, `bg-neutral-selected`) as `token-unknown-class`, including inside template-literal branches. `Combobox` accepts the input attributes it forwards (`placeholder`) without `prop-unknown`. `layout-polar-ladder` checks single-side padding and every margin side, and its fix states the rounding rule for midpoint values.
- Updated dependencies [14f1300]
- Updated dependencies [9e5b139]
- Updated dependencies [75f75c0]
- Updated dependencies [b5c9252]
- Updated dependencies [885d569]
- Updated dependencies [34233af]
- Updated dependencies [ce964d7]
- Updated dependencies [38fcc36]
- Updated dependencies [3f304fb]
- Updated dependencies [0708596]
- Updated dependencies [d2444d7]
- Updated dependencies [892f215]
- Updated dependencies [2027b50]
- Updated dependencies [1a688a1]
- Updated dependencies [627f34a]
- Updated dependencies [40d22bd]
- Updated dependencies [8b3e8da]
- Updated dependencies [23626ac]
- Updated dependencies [3b311d6]
- Updated dependencies [e066f6c]
- Updated dependencies [2ebcc61]
- Updated dependencies [383f71a]
- Updated dependencies [d34cbdb]
- Updated dependencies [cb624b3]
- Updated dependencies [1ccac7d]
- Updated dependencies [604bc60]
- Updated dependencies [0adb75f]
- Updated dependencies [f9fa2e7]
- Updated dependencies [431b6e4]
- Updated dependencies [2ec9c98]
- Updated dependencies [c3fa3fb]
- Updated dependencies [af7be72]
- Updated dependencies [7dea6e2]
- Updated dependencies [9b37652]
- Updated dependencies [7f95c5e]
- Updated dependencies [e0032b1]
- Updated dependencies [ecca8f1]
- Updated dependencies [8db4c84]
- Updated dependencies [3470dbe]
  - @caustic-ui/react@2.0.0-alpha.1
  - @caustic-ui/catalog@2.0.0-alpha.1

## 2.0.0-alpha.0

### Major Changes

- Pre-release Caustic 2.0.0-alpha.0 (next): 3-axis Archetype Knowledge Graph (`tier`, `family`, `topology.kind`, `flowAxis`, directional slot mixes), 3-Hop CLI & MCP discovery (`discover` / `discover_components`, `archetypes` / `list_archetypes`, `compose` / `compose_archetypes`), React 19 RSC `'use client'` boundaries & ref/style composition hardening, strict AST/CSS `caustic check` parity, and lockstep documentation/showcase fixes.

### Patch Changes

- Updated dependencies
  - @caustic-ui/react@2.0.0-alpha.0
  - @caustic-ui/catalog@2.0.0-alpha.0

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

### Patch Changes

- Updated dependencies
  - @caustic-ui/react@1.2.0
  - @caustic-ui/catalog@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies [3b1a307]
  - @caustic-ui/react@1.1.0
  - @caustic-ui/catalog@1.1.0

## 1.0.0

### Major Changes

- First stable release, published under the `@caustic-ui` scope (packages were `@caustic/*` before 1.0).
  
  - 105 components, each shipped in the npm package and in the registry (`npx @caustic-ui/cli add <id>`), with `diff` and `update` for copied files.
  - `tone` only on status components and on button, icon-button, chip, checkbox, switch, slider and radio-group; `shadow` only on floating components and the surface components listed in PRINCIPLES (B14); `font-mono` only for code.
  - `caustic check` covers tokens, props, composition, motion and accessibility, and reads copied Caustic files in an app.
  - Agent context: `llms.txt`, one markdown file per component, `caustic prompt`, `caustic info`, `caustic init --client`, `caustic plan`, an MCP server and `DESIGN.md`.
  - Docs site and hosted registry: https://rengod95.github.io/caustic/.
  - Dark secondary text is lighter (gray-300 0.72 to 0.76).

### Patch Changes

- Updated dependencies
  - @caustic-ui/react@1.0.0
  - @caustic-ui/catalog@1.0.0

## 0.1.0

First packaged release: ESM build with type declarations, the Caustic registry (`caustic add`), and shared versioning through changesets.
