# Caustic Design Grammar (v2.1.0)

> Typed generative grammar for Caustic interfaces: one section per design domain, plus page layout and shell policies.

This file is generated from `@caustic-ui/catalog` (`generated/bundles/grammar.json`). Run `npx @caustic-ui/cli tokens --values` for semantic color, elevation, and motion values.

One domain at a time: `npx @caustic-ui/cli grammar <domain>` or MCP `grammar` with `domain`, where the domain is `boundary`, `spatial`, `sizing`, `typography`, `geometry`, `composition`, `emphasis`, `alignment`, `focus`, `disclosure`, `page-layout`.

## Domain A: Boundary & Surface Law (BL1-BL3)

### BL1: Boundary Escalation

> Checks: `geometry-boundary-double` advisory, `layout-card-in-card` error, `enclosure-depth` error, `nested-outline` warning, `raised-active-row` warning. Not caught, review by eye: Choosing space before surface before hairline for a new grouping.

- **Escalation order:** `space` -> `surface` -> `hairline`
- **Hairline:** 1px. Same in every theme and density (border, divide-y); thicker lines read as frames.
- **Rule:** Separate content using the weakest sufficient boundary signal in order: Space -> Surface -> Hairline. Never combine redundant boundaries for the same grouping.
- Do not add a default outline border to a resting bg-surface sheet sitting on bg-bg; surface contrast already defines the boundary.
- Do not nest a bordered card inside another card.
- Never put a third enclosure inside two others: count every surface, tray and bordered box around the content, and separate the innermost group with space instead.
- Do not combine a resting hairline edge with a floating drop shadow on the same element.
- Do not stack border and recessed fill emphasis on the same control: SegmentedControl soft uses a borderless recessed track with a flat thumb (zero thumb shadow or ring), outline uses a bordered transparent track, and ghost is bare trackless; Button and IconButton keep soft, outline, and ghost visually distinct.
- Never highlight selected or active sidebar and navigation list rows with pure white bg-surface or bg-surface-raised; always use the muted bg-fill-selected state layer across light and dark themes.

### BL2: 3-Mode Surface-Gap Inversion Matrix

> Checks: `layout-section-gap` warning. Not caught, review by eye: Which surface mode a group takes and its gap tier; the rule only finds sibling surfaces with no gap.

Higher framing tightness inverts external gaps: unframed content breathes with wide gaps, standalone matte cards use medium gaps, and framed bento trays collapse to p-tray and gap-bento-tiles while sheets keep full p-card padding.

| Mode | Surfaces | Outer Bezel | Gap | Inner Pad | Concentric |
|---|---|---|---|---|---|
| **M1 Unframed** | bg-bg | none | `sections` (28px by default) block, `page-sections` (48px by default) section | none | n/a |
| **M2 Standalone Matte** | bg-surface on bg-bg | none | `cards` (16px by default) grid, `sections` (28px by default) editorial | `card` (24px by default) | radius-md |
| **M3 Framed Bento Shell** | bg-bg-sunken + hairline border-subtle tray wrapping bg-surface sheets | `tray` (4px by default) | `bento-tiles` (4px by default) tile | `card` (24px by default) | outer - tray inset = inner (radius-lg -> radius-md, radius-xl -> radius-lg) |

- **M1 Unframed** (`unframed`): Content sits directly on bg-bg separated by rhythm and optional symmetric hairlines.
- **M2 Standalone Matte** (`standalone-matte`): Independent resting matte sheets on bg-bg with no outer tray and no default outline border.
- **M3 Framed Bento Shell** (`framed-bento-shell`): Recessed tray tightly hugs bright matte sheets with a p-tray outer bezel and gap-bento-tiles between tiles while inner sheet content keeps full p-card padding.

### BL3: Hairline Governance

> Checks: `layout-hairline-padding` advisory, `hairline-asymmetry` warning. Component gates (Caustic source): `space.hairline-rule`. Not caught, review by eye: A rule whose parent gap or surface inset is set in another file, card borders and table headers.

- **Symmetric band divider:** Separate equal vertical bands with the divider role above the rule (gap) and below it (top padding): a line has no inside, so the space is the same on both of its sides. Role `divider` (24px by default): `gap-divider + border-t border-border-subtle pt-divider`.
- **Resting card borders:** Resting bg-surface cards on bg-bg carry no default outline border; apply shadow-edge only when a resting sheet sits on a same-luminance surface.
- **Table headers:** Do not paint table headers with a heavy bg-bg-sunken fill; keep the header light and separate it from rows with a single hairline border-border-subtle bottom rule.

## Domain B: Spatial Decision Matrix & Jump Ratio (SL1-SL4)

### SL1: Role Separation & Legal Margin Exemptions

> Checks: `layout-sibling-margin` warning, `ghost-negative-margin` warning. Component gates (Caustic source): `space.sibling-margin`. Not caught, review by eye: A negative margin on another element that differs from the padding of that element.

Separate sibling elements exclusively with parent gap utilities (flex/grid gap-*). Padding belongs to containers; margin is reserved strictly for the four legal exemptions.

- **Forbidden sibling utilities:** `mt-*`, `mb-*`, `ml-*`, `ms-*`, `mr-*`, `me-*`, `space-y-*`, `space-x-*`
- **Four legal margin exemptions:**
  - **reset** (`m-0, mx-0, my-0`): Explicitly zero inherited browser or prose element margins.
  - **auto** (`mx-auto, ml-auto, ms-auto, mr-auto, me-auto, mt-auto`): Horizontal centering or pushing trailing controls to the opposite rail edge.
  - **negative-bleed** (`-mx-*, -mb-*, -mt-*, -mr-*, -ms-*, -me-*`): Only by the padding the element has on that side (AL1), so its content stays on the edge while its face reaches outward: a ghost control through inset, a hover row, a divided footer or full-bleed divider that pads its content back in. Any other distance is an offset picked by eye.
  - **design-allow** (`Documented geometry exceptions in designAllow`): Audited internal component geometry offsets that cannot be expressed as flex/grid gaps.

### SL2: Minimum Jump Ratio

> Checks: `layout-proximity` warning, `layout-tier-jump` warning. Component gates (Caustic source): `space.proximity`. Not caught, review by eye: The jump between two space roles, and between tiers that sit in different files.

- **Minimum tier jump:** >= 2x across adjacent hierarchy tiers.
- **Lockup-to-control jump:** 4x (gap-title-desc (title + description) -> gap-blocks (stacked control); `title-desc` (4px by default) -> `blocks` (16px by default)).
- **Rule:** Every step up in structural hierarchy at least doubles the separation so grouping reads instantly; roles keep this order in every density.

### SL3: Relationship-to-Role Decision Table

> Checks: `space-raw-step` advisory, `space-surface-inset` warning. Component gates (Caustic source): `space.surface-inset`, `space.size-ladder`. Not caught, review by eye: Which relationship row a space belongs to; the rule only points at raw steps that name no relationship, and its candidates are guesses by size.

Pick the role by relationship; the theme and density set its size.

**Naming:** A role name says which relationship it spaces. A singular word is the inside of that thing (p-card), also when the thing has a name of two words (py-code-body is the inside of a code body). A plural is the space between equals (gap-cards). A-B is the space between two different parts, in reading order (gap-icon-text). <part>-items is the space between the mixed items inside one part (gap-header-items). The only modifiers are -sm and -side (side by side instead of stacked). Choose the role whose relationship matches, never one that happens to have the same size; when its size looks wrong, report the mismatch instead of borrowing another role. Layout primitives (AutoGrid, Switcher, ScrollRail, Separator) have no role of their own: they take a gap option and the caller picks the role.

| Relationship | Tier | Role | Compact | Default | Spacious |
|---|---|---|---|---|---|
| Editorial 2-Tone title + subtitle | `T0` | none | 0px | 0px | 0px |
| Title + description lockup | `T0` | `title-desc` | 2px | 4px | 4px |
| Largest display title (text-display-lg) with its eyebrow and description | `T2` | `display-desc` | 12px | 16px | 16px |
| Display title (text-display) with its eyebrow and description | `T1` | `display-desc-sm` | 4px | 8px | 8px |
| Label above its field | `T1` | `label-field` | 4px | 8px | 8px |
| Label beside its control | `T2` | `label-field-side` | 12px | 16px | 16px |
| Name and value on one line (a price row, a fact row) | `T2` | `label-value` | 8px | 12px | 12px |
| Field to its help or error text | `T0` | `field-help` | 4px | 4px | 4px |
| Icon to text | `T1` | `icon-text` | 4px | 8px | 8px |
| Small icon to text (badges, breadcrumbs, help text) | `T0` | `icon-text-sm` | 4px | 4px | 4px |
| Avatar, thumbnail or large icon to text | `T2` | `media-text` | 8px | 12px | 12px |
| Chips, badges and meta items on a line | `T1` | `chips` | 4px | 8px | 8px |
| Buttons in a row, the same as the gap between icon and label inside them (small buttons: buttons-sm) | `T1` | `buttons` | 4px | 8px | 8px |
| Button group to button group | `T2` | `button-groups` | 8px | 12px | 12px |
| Icon buttons in a toolbar | `T0` | `icon-buttons` | 2px | 4px | 4px |
| List and table rows | `T0` | `rows` | 0px | 0px | 0px |
| Lines of text with no inset of their own (bulleted items, fact rows) | `T1` | `text-rows` | 4px | 8px | 8px |
| Options in a menu, select or navigation list | `T0` | `options` | 2px | 4px | 4px |
| Groups of list rows | `T1` | `row-groups` | 4px | 8px | 8px |
| Items inside one header row | `T2` | `header-items` | 8px | 12px | 12px |
| Items inside one footer row (links, a note and its action) | `T2` | `footer-items` | 8px | 12px | 12px |
| Content blocks in a body; lockup to stacked control | `T3` | `blocks` | 12px | 16px | 16px |
| Heading of an unframed section to its content | `T3` | `heading-content` | 12px | 16px | 16px |
| Field to field (fieldset to fieldset: fieldsets) | `T3` | `fields` | 12px | 16px | 16px |
| Surface header to body | `T3` | `header-body` | 12px | 20px | 20px |
| Surface body to footer | `T3` | `body-footer` | 8px | 12px | 12px |
| Above and below a horizontal rule (gap above, padding below) | `T3` | `divider` | 16px | 24px | 24px |
| Card padding (dialogs and sheets: dialog) | `T3` | `card` | 16px | 24px | 24px |
| Inset of a bar: top bar, action bar, pane footer (px-bar alone when a shell size sets the height) | `T3` | `bar` | 12px | 16px | 16px |
| Edge of a code or diff body to its first and last line (py-code-body; the lines pad their own sides) | `T1` | `code-body` | 4px | 8px | 8px |
| Anchor to the box that floats beside it (a listbox, a calendar), set as its offset and never as a gap between siblings | `T1` | `anchor-popup` | 8px | 8px | 8px |
| Choice tiles in a grid | `T3` | `tiles` | 8px | 12px | 12px |
| Card grid (bento tiles: bento-tiles) | `T4` | `cards` | 12px | 16px | 32px |
| Large columns side by side | `T4` | `columns` | 24px | 32px | 48px |
| Sections inside one column | `T4` | `sections` | 24px | 28px | 48px |
| Top-level page sections | `T5` | `page-sections` | 32px | 48px | 96px |
| Conversation turns (lines in a turn: turn-items; tool rows: tool-rows) | `T4` | `turns` | 16px | 24px | 32px |

Set data-density on the root element: "compact" or "spacious"; without it the default column applies. Every role follows, and so do the utilities built on them. Compact is the default page one step closer: control, field and row heights step down, insets and gaps narrow together, and the parts of a surface keep their share of its inset. Spacious gives air between surfaces only: cards, columns, sections, page sections, turns and the section and page insets grow, while heights and everything inside a surface keep the default. data-density="desktop" is about field heights and keeps the default spacing. Density belongs to the root element; a nested element cannot set its own.

**Surface ratios:** header-body, blocks and body-footer are a share of the surface inset: the share of the inset, rounded to a multiple of four pixels with a tie going up. Their default is the share of the card inset, so a smaller surface gets proportionally smaller parts. A surface states its inset once with the utility surface-inset-<default inset in pixels> and pads itself with p-surface, or with an inset role of the same size (surface-inset-24 with p-card); gap-header-body, gap-blocks and gap-body-footer inside it follow. The stated inset narrows with compact density as the inset roles do, so a raw padding step beside it would fall out of proportion. A horizontal rule between two parts of a surface takes divider on both sides, never more than the inset of that surface.

| Role | Share of the inset | Inset 12px | Inset 16px | Inset 24px | Inset 32px |
|---|---|---|---|---|---|
| `header-body` | 5/6 (0.8333333333333334) | 12px | 12px | 20px | 28px |
| `blocks` | 7/10 (0.7) | 8px | 12px | 16px | 24px |
| `body-footer` | 1/2 (0.5) | 8px | 8px | 12px | 16px |

### SL4: Space Roles, Size Steps & Raw Steps

> Checks: `layout-polar-ladder` warning, `token-literal` error, `space-role-misuse` warning, `space-raw-step` advisory. Component gates (Caustic source): `space.polar-ladder`, `space.legacy-space`.

Name layout spacing by role. Each role points at a step on the canonical ladder, and a theme rescales the size steps the roles use. Where one size of a component is a role and the sizes beside it are not, those use density steps (px-step-<default size in pixels>), which narrow in compact density with the role, so the sizes stay apart and in order. Off-ladder raw steps are only for audited micro-geometry inside primitives; layout gaps and paddings never use them.

- **Canonical 12-step ladder (raw steps, px):** `0`, `4`, `8`, `12`, `16`, `20`, `24`, `28`, `32`, `48`, `64`, `96`. A raw step is named by its size (gap-24 is 24px), so it is the same in every theme and density.
- **Off-ladder raw steps (px, audited micro-geometry inside primitives only):** `6`, `10`, `14`
- **Role sizes off the canonical ladder:** `title-desc` 2px compact; `icon-buttons` 2px compact; `options` 2px compact
- **Size steps (`gap-*`):** `gap-xs` (4px by default), `gap-sm` (8px by default), `gap-md` (12px by default), `gap-lg` (16px by default), `gap-xl` (24px by default), `gap-2xl` (32px by default), `gap-3xl` (48px by default), `gap-4xl` (64px by default), `gap-5xl` (96px by default)
- **Padding steps (`pad-*`):** `pad-control-x` (12px by default), `pad-control-y` (6px by default), `pad-card-sm` (16px by default), `pad-card` (24px by default), `pad-panel` (24px by default), `pad-section` (48px by default), `pad-section-lg` (64px by default), `pad-page` (48px by default)

Inset roles go with `p-*`, `px-*`, `py-*`, and on one side with `pt-*`, `pb-*`, `ps-*`, `pe-*` (a two-axis role has no `pl-*` or `pr-*`); gap roles go with `gap-*`; `both` goes with either. Density columns as in SL3.

| Role | Kind | Compact | Default | Spacious |
|---|---|---|---|---|
| `chip` | inset | 4px | 8px | 8px |
| `option` | inset | 8px | 12px | 12px |
| `cell` | inset, two-axis: the columns are `px-cell`, `py-cell` is 4px / 8px / 8px; `p-cell` sets both; one side: `pt-cell`, `pb-cell` (block size), `ps-cell`, `pe-cell` (inline size) | 12px | 16px | 16px |
| `bubble` | inset, two-axis: the columns are `px-bubble`, `py-bubble` is 8px / 12px / 12px; `p-bubble` sets both; one side: `pt-bubble`, `pb-bubble` (block size), `ps-bubble`, `pe-bubble` (inline size) | 12px | 16px | 16px |
| `tooltip` | inset | 8px | 12px | 12px |
| `alert` | inset | 8px | 12px | 12px |
| `popover` | inset | 12px | 16px | 16px |
| `card-sm` | inset | 12px | 16px | 16px |
| `card` | inset | 16px | 24px | 24px |
| `dialog` | inset | 16px | 24px | 24px |
| `panel` | inset | 16px | 24px | 24px |
| `bar` | inset, two-axis: the columns are `px-bar`, `py-bar` is 8px / 12px / 12px; `p-bar` sets both; one side: `pt-bar`, `pb-bar` (block size), `ps-bar`, `pe-bar` (inline size) | 12px | 16px | 16px |
| `tray` | inset | 4px | 4px | 4px |
| `code-body` | inset | 4px | 8px | 8px |
| `section` | inset | 32px | 48px | 64px |
| `page` | inset | 24px | 48px | 64px |
| `divider` | both | 16px | 24px | 24px |
| `title-desc` | gap | 2px | 4px | 4px |
| `display-desc` | gap | 12px | 16px | 16px |
| `display-desc-sm` | gap | 4px | 8px | 8px |
| `label-field` | gap | 4px | 8px | 8px |
| `label-field-side` | gap | 12px | 16px | 16px |
| `label-value` | gap | 8px | 12px | 12px |
| `field-help` | gap | 4px | 4px | 4px |
| `icon-text` | gap | 4px | 8px | 8px |
| `icon-text-sm` | gap | 4px | 4px | 4px |
| `media-text` | gap | 8px | 12px | 12px |
| `chips` | gap | 4px | 8px | 8px |
| `buttons` | gap, alias of `icon-text` | 4px | 8px | 8px |
| `buttons-sm` | gap, alias of `icon-text-sm` | 4px | 4px | 4px |
| `button-groups` | gap | 8px | 12px | 12px |
| `icon-buttons` | gap | 2px | 4px | 4px |
| `rows` | gap | 0px | 0px | 0px |
| `text-rows` | gap | 4px | 8px | 8px |
| `options` | gap | 2px | 4px | 4px |
| `row-groups` | gap | 4px | 8px | 8px |
| `fields` | gap | 12px | 16px | 16px |
| `fieldsets` | gap | 24px | 32px | 32px |
| `header-items` | gap | 8px | 12px | 12px |
| `footer-items` | gap | 8px | 12px | 12px |
| `header-body` | gap, 5/6 of the `card` inset | 12px | 20px | 20px |
| `blocks` | gap, 7/10 of the `card` inset | 12px | 16px | 16px |
| `body-footer` | gap, 1/2 of the `card` inset | 8px | 12px | 12px |
| `bento-tiles` | gap | 4px | 4px | 4px |
| `tiles` | gap | 8px | 12px | 12px |
| `cards` | gap | 12px | 16px | 32px |
| `columns` | gap | 24px | 32px | 48px |
| `heading-content` | gap | 12px | 16px | 16px |
| `sections` | gap | 24px | 28px | 48px |
| `page-sections` | gap | 32px | 48px | 96px |
| `turns` | gap | 16px | 24px | 32px |
| `turn-items` | gap | 4px | 8px | 8px |
| `tool-rows` | gap | 0px | 0px | 0px |
| `anchor-popup` | gap | 8px | 8px | 8px |

## Domain C: Sizing & Density Law (SZ1-SZ3)

### SZ1: 4-Family Screen Sizing & Density Scale

> Checks: `control-size-mixed` warning. Component gates (Caustic source): `geometry.size-family-coupling`. Not caught, review by eye: Controls on one line that sit in different wrappers or take their size at run time, and two buttons of different sizes.

Each component family scales height, horizontal padding, text role, and icon size together so sizes stay visually proportional.

| Family | Scale | Default | Compact | Notes |
|---|---|---|---|---|
| **Field & Button** | `field-xs` (28px by default, 24px compact), `field-sm` (32px by default, 28px compact), `field-md` (36px by default, 32px compact), `field-lg` (40px by default, 36px compact) | `md` | One notch down (field-compact). | Buttons use the whole ladder; field family controls (Input, Textarea, Select, Combobox, NumberField, NumberStepper, TagInput, DatePicker, PickerTrigger) use field-sm to field-lg in outline, soft, or ghost variants. SegmentedControl matches the field heights with a p-segment-pad track; ToggleGroup and ButtonGroup share that track pad with field-compact items. Large controls step up text and icon together (text-prose + size-icon-prose). |
| **Static Badge** | `control-xs` (20px by default, 18px compact), `control-sm` (24px by default, 22px compact), `control-md` (28px by default, 24px compact), `control-lg` (32px by default, 28px compact) | `xs` | Follows the control tokens, so badges keep their proportion to neighbouring controls. | Non-interactive status, count, and category pills; never used as clickable filters. |
| **Interactive Chip** | `control-sm` (24px by default, 22px compact), `control-md` (28px by default, 24px compact), `control-lg` (32px by default, 28px compact), `field-md` (36px by default, 32px compact) | `sm` | Follows the control tokens like the controls beside it; an interactive chip never goes under the hit-target floor (SZ2). | Interactive filter, toggle, and removable chips; xs starts at the interactive hit-target floor in the default density. |
| **Row (List & Table)** | `row-xs` (28px by default, 24px compact), `row-sm` (32px by default, 28px compact), `row-md` (36px by default, 32px compact), `row-lg` (40px by default, 36px compact), `row-xl` (44px by default, 40px compact), `row-2xl` (48px by default, 44px compact) | `md` | One notch down (row-compact). | Table, list, and option rows default to row-md, matching text-body and the field-md trigger height. Menu, NavList, and ListRowButton option rows step row-xs to row-lg (while field-backed Select and Combobox follow the field ladder); Timeline selectable rows use a single canonical solid inverted look (no variant prop). |

### SZ2: Icon Box Alignment, Stroke Scaling, Hit Target Floor & Box-Sizing

> Checks: `typo-multiline-centered` advisory. Not caught, review by eye: Icon boxes, stroke scaling, the hit target floor and box sizing, and a text that wraps without a class that says so. In Caustic components the browser geometry suite of the Caustic repository measures the hit target floor and border-box sizing.

- **Icon scale:** `icon-xs` (12px by default), `icon-sm` (14px by default), `icon-md` (16px by default), `icon-lg` (20px by default), `icon-xl` (24px by default)
- **Icon box:** Wrap leading and trailing icons next to text in a 1lh box (h-[1lh]) so the glyph centers optically on the text cap height. Scale 24x24 icon strokes proportionally (1.5 for default and muted, a one-pixel line at icon-md; 1.85 or Optical Solid for selected; never non-scaling-stroke) so dense glyphs stay crisp without merging at icon-xs to icon-md.
- **Multi-line alignment:** Use items-start whenever accompanying text can wrap to multiple lines; reserve items-center strictly for single-line controls.
- **Hit target floor:** >= 24px. WCAG 2.2 target size; no theme or density shrinks it.
- **Box sizing:** `box-sizing: border-box`

### SZ3: Icon Size by Text Role

> Checks: `icon-role-mismatch` warning. Not caught, review by eye: Icons whose size or text role is set in another file, icon-only buttons drawn by hand, tiles behind glyphs, and one icon per kind of object.

An icon takes its size from the text beside it: the font size times the ratio, snapped to the nearest step of the icon scale. Name it by the role (size-icon-body with text-body), and a theme that changes the type scale moves the icon with the text. Ratio: 1.15.

| Icon | Beside text | Icon-only button |
|---|---|---|
| `icon-caption` (14px by default) | `text-caption` (12px/16px by default) | `icon-only-caption` (16px by default) |
| `icon-small` (14px by default) | `text-small` (13px/18px by default) | `icon-only-small` (16px by default) |
| `icon-body` (16px by default) | `text-body` (14px/20px by default) | `icon-only-body` (20px by default) |
| `icon-prose` (20px by default) | `text-prose` (16px/24px by default) | `icon-only-prose` (24px by default) |
| `icon-title-sm` (20px by default) | `text-title-sm` (16px/22px by default) | `icon-only-title-sm` (24px by default) |
| `icon-title` (24px by default) | `text-title` (20px/28px by default) | same (the scale ends here) |
| `icon-title-lg` (24px by default) | `text-title-lg` (24px/32px by default) | same (the scale ends here) |
| `icon-stat` (24px by default) | `text-stat` (30px/40px by default) | same (the scale ends here) |
| `icon-display` (24px by default) | `text-display` (36px/44px by default) | same (the scale ends here) |
| `icon-display-lg` (24px by default) | `text-display-lg` (48px/52px by default) | same (the scale ends here) |
| `icon-code-sm` (14px by default) | `text-code-sm` (12px/18px by default) | `icon-only-code-sm` (16px by default) |
| `icon-code` (14px by default) | `text-code` (13px/24px by default) | `icon-only-code` (16px by default) |

- **Label:** In a row with more than one text, the label decides, not the meta or the shortcut after it.
- **No label:** A button without a label takes one step more than the same button with one (size-icon-only-body), because the icon carries the weight of the label too. IconButton does this for you.
- **No background:** Icons have no background. A tile behind an icon is for the face of an object, the way an avatar is for a person, and one kind of object keeps one icon everywhere.
- **Emphasis:** Emphasise an icon with size or with the selected stroke (SZ2), never with a background colour.
- **Own box:** A mark inside its own control (the check of a checkbox, the circle of a step), a drag handle and a picture above centred text follow their box and not the text.

## Domain D: Typography & Pairing Grammar (TL1-TL5)

### TL1: Type Floor, 10-Step UI Scale & Responsive Step-Down

> Checks: `token-unknown-class` error, `token-literal` error. Component gates (Caustic source): `type.no-semibold-arbitrary`.

Minimum size floor: 12px. Smaller text stops being legible. Below the responsive breakpoint, the top four roles (display-lg, display, stat, title-lg) step down one tier. Responsive breakpoint: 720px. The compact breakpoint (breakpoint.compact in the tokens); a theme changes sizes, not this switch point.

| Role (size/line-height) | Family | Weight | Tracking | Below 720px |
|---|---|---|---|---|
| `text-caption` (12px/16px by default) | `ui` | 400 | 0.01em | same |
| `text-small` (13px/18px by default) | `ui` | 400 | 0.005em | same |
| `text-body` (14px/20px by default) | `ui` | 400 | 0em | same |
| `text-prose` (16px/24px by default) | `ui` | 400 | 0.005em | same |
| `text-title-sm` (16px/22px by default) | `ui` | 500 | -0.01em | same |
| `text-title` (20px/28px by default) | `ui` | 400 | -0.015em | same |
| `text-title-lg` (24px/32px by default) | `ui` | 400 | -0.015em | steps down to `text-title` (20px/28px by default) |
| `text-stat` (30px/40px by default) | `ui` | 400 | -0.02em | steps down to `text-title-lg` (24px/32px by default) |
| `text-display` (36px/44px by default) | `ui` | 400 | -0.02em | steps down to `text-stat` (30px/40px by default) |
| `text-display-lg` (48px/52px by default) | `ui` | 400 | -0.025em | steps down to `text-display` (36px/44px by default) |
| `text-code-sm` (12px/18px by default) | `mono` | 400 | 0em | same |
| `text-code` (13px/24px by default) | `mono` | 400 | 0em | same |

### TL2: Weight Governance & 5-Tier Ink Hierarchy

> Checks: `typo-semibold-banned` warning, `typo-placeholder-token` warning, `geometry-slot-override` warning. Component gates (Caustic source): `type.no-semibold-arbitrary`, `type.placeholder-token`, `geometry.no-box-content-specificity`. Not caught, review by eye: Picking the right ink tier for a role.

- **Regular (400, `font-normal`):** Display roles, section headings, body copy, prose, stat values, and table data cells.
- **Medium (500, `font-medium`):** Control labels, title-sm subheadings, KPI eyebrows, table headers, and interactive row labels.
- **Emphasis (`weight-emphasis` (600 by default), `font-emphasis`):** Emphasised words inside body text, with primary ink (TL5). Not for headings, labels or buttons.
- **Banned weights:** `font-semibold`, `font-bold`, `font-extrabold`, `font-black`
- **Ink hierarchy:** `text` (Primary titles, active labels, values, and primary icons.) -> `text-secondary` (Descriptions, supporting subtitles, table headers, and secondary labels.) -> `text-tertiary` (Timestamps, counts, footnotes, and quiet metadata.) -> `text-placeholder` (Empty input and picker placeholders (placeholder:text-text-placeholder).) -> `text-disabled` (Disabled controls and non-interactive unavailable labels.)
- **Slot color ownership:** Never override child slot ink from an ancestor via invasive selectors such as [&_[data-slot=...]]:text-text; every slot owns its own semantic text token.

### TL3: 4 Canonical Typographic Pairing Formulas

> Checks: `type-role-count` warning. Not caught, review by eye: Which pairing a block uses, and the roles that components inside a region bring along. The type roles and inks inside each pairing are checked by the TL1 and TL2 rules.

Pair hierarchy through size and ink contrast rather than heavy weights. A region combines one pairing for its title with one for its content; tell further levels apart by ink, not by another size.

**Text roles in one region:** at most 4 count. The richest pairing needs three text roles (cells, headers and sub-labels of a data table), and the title above it adds one. A role beyond that is a size without a level of its own; code roles name a voice and do not count.

| Code | Pairing | Primary Slot | Secondary / Supporting | Gap Rule | Notes |
|---|---|---|---|---|---|
| `TL3-1` | **Editorial 2-Tone** | text-display / text-title-lg / text-title font-normal text-text text-balance | Same or one-step smaller role, font-normal text-text-secondary text-pretty | none (zero gap; line-height provides the cadence) | Headline and continuation lead read as one calm editorial statement in two ink tones. |
| `TL3-2` | **Label + Description Lockup** | text-body font-medium text-text | text-small font-normal text-text-secondary text-pretty | gap-title-desc between label and description; gap-blocks before stacked controls | Pair inline form or preference rows with compact controls under data-density="compact" so label and control align cleanly. |
| `TL3-3` | **KPI / Metric Card** | text-stat font-normal tabular-nums text-text | Eyebrow: text-small font-medium text-text-secondary; Delta/meta: text-small font-normal text-text-tertiary + optional Badge size="xs" | gap-title-desc eyebrow-to-stat or gap-blocks card internal stack inside p-card | Keep stat numerals light (400) and tabular so columns of KPIs align without visual shout. |
| `TL3-4` | **Data Table** | Cells: text-body font-normal text-text (numeric cells add tabular-nums) | Headers: text-caption font-medium text-text-secondary on light surface; Sub-labels: text-small font-normal text-text-tertiary | Row height row-md (compact density steps it down); hairline border-border-subtle row dividers | Avoid bolding primary table columns or shading headers with bg-bg-sunken. |

### TL4: Wrapping, Ligatures, Measure, Tracking & Hangul

> Checks: `typo-heading-balance` advisory, `typo-kicker-tracking` warning, `typo-stat-tabular` warning, `typo-raw-measure` warning, `typo-mono-prose` advisory. Component gates (Caustic source): `type.heading-balance`, `type.kicker-tracking`, `type.stat-tabular-nums`, `type.semantic-measure`.

- **Headings:** Apply text-balance to multi-word headings and titles (title-sm through display-lg).
- **Ligature suppression (`text-title-lg` and up):** `title-lg`, `stat`, `display`, `display-lg` apply `font-variant-ligatures: none; font-feature-settings: "liga" 0, "ss01";`
- **Descriptions:** Apply text-pretty to descriptions, subtitles, and paragraph copy to prevent orphan words.
- **Measure tokens:** `max-w-measure-narrow` (45ch), `max-w-measure-body` (60ch), `max-w-measure-prose` (68ch)
- **Kicker tracking:** `tracking-kicker` (0.05em Latin, 0em Korean)
- **Tabular numerals:** Apply tabular-nums on text-stat, counters, pricing, timestamps, progress readouts, and numeric table columns.
- **Monospace:** Restrict font-mono (Geist Mono) strictly to code, diffs, CLI commands, and literal token identifiers; prose numbers inherit the UI sans.
- **Hangul:** Korean text resolves to SUIT Variable (v2.0.5, unicode-range scoped to Hangul and CJK punctuation) with -0.01em tracking under [lang|="ko"], 0em kicker tracking, and word-break: keep-all; when SUIT is not loaded, the stack falls back to Apple SD Gothic Neo and Malgun Gothic.
- **Font setup:** Zero font redistribution: @caustic-ui/tokens ships font stacks and URL constants only (pure MIT) and never emits remote @import calls in caustic.css or styles.css. Run `npx @caustic-ui/cli fonts [cdn|local|next|system]`.
  - `cdn`: Standard web apps: add Google Fonts <link> for Geist and Geist Mono plus jsDelivr <link> for SUIT Variable v2.0.5.
  - `next`: Next.js apps: load Geist and Geist_Mono via next/font/google, bind --cs-font-ui and --cs-font-mono to their CSS variables, and load SUIT Variable via <link> or local self-hosting.
  - `local`: Electron, offline, or strict-CSP apps: run npx @caustic-ui/cli fonts local to download SUIT-Variable.woff2 (SHA-256 verified) and OFL.txt, write local fonts.css, and install geist or @fontsource-variable/geist locally.
  - `system`: Zero external font requests: rely on OS native fallbacks (Apple SD Gothic Neo, Malgun Gothic, system-ui, ui-monospace) with Hangul tracking intact.
  - URLs: Geist and Geist Mono `https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400..600&display=swap`; SUIT Variable stylesheet `https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2.0.5/fonts/variable/woff2/SUIT-Variable.css`; SUIT Variable font file `https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2.0.5/fonts/variable/woff2/SUIT-Variable.woff2`
  - Hangul unicode-range: `U+1100-11FF, U+3000-303F, U+3130-318F, U+A960-A97F, U+AC00-D7A3, U+D7B0-D7FF, U+FF00-FFEF`

### TL5: Long-Form Reading Rhythm

> Checks: `typo-semibold-banned` warning, `layout-sibling-margin` warning. Component gates (Caustic source): `type.emphasis-heading`. Not caught, review by eye: The size of the paragraph gap, primary ink on emphasised words, one signal per kind of content, and indent before a vertical rule.

- **Paragraphs:** Separate paragraphs with space, never with a looser line height. The space comes from the type, so density does not narrow it. Gap between paragraphs >= 2 x (line height - font size).
- **Emphasis:** Emphasised words inside body text take the emphasis weight and primary ink together (font-emphasis text-text). On a surface whose text has its own ink, such as a soft status notice or an inverse surface, they keep that ink.
- **Headings:** Headings, labels and buttons stay on font-normal and font-medium. A heading takes font-emphasis only when those two cannot show the difference, and the reason is recorded next to it.
- **One signal per kind of content:** When one flow mixes kinds of content (a reply, a thought, a tool result), tell each kind apart with one signal: material, size or ink. Do not add a rule or a border on top of it.
- **Nesting:** Show nesting with an indent before a vertical rule: space first, then surface, then a line (BL1).

## Domain E: Geometry & Concentricity Law (GL1-GL3)

### GL1: Squircle Radius Scale

> Checks: `geometry-container-full-radius` warning, `token-literal` error, `token-unknown-class` error. Component gates (Caustic source): `geometry.container-no-full-radius`.

- **Squircle scaling:** 1.65x under `corner-shape: squircle`, 0.941x circular fallback.
- **Base radii:** `radius-none` (0px by default), `radius-xs` (6px by default), `radius-sm` (10px by default), `radius-md` (14px by default), `radius-lg` (18px by default), `radius-xl` (24px by default), `radius-full` (999px by default)
- **Full pill rule:** General interactive controls (Button, IconButton, Pagination, Tabs soft, Breadcrumb soft) default to radius="md" (squircle; Breadcrumb ghost defaults to radius="sm"); rounded-full is opt-in on single-piece controls and stays the default on pill/circular items (Badge, Chip, Avatar, Switch, Radio). Multi-child containers cap at block radii (none through xl).

### GL2: Concentric Inner Radius & Nesting

> Checks: `geometry-nested-radius` warning. Not caught, review by eye: A radius set by a component or in another file, and layers more than one step apart. In Caustic components the browser geometry suite of the Caustic repository measures that a nested radius never exceeds its parent radius.

- **Formula:** innerRadius = outerRadius - bezel (step down one radius token per padded nesting layer)
- **Concentric inner radius map:** `none` -> `none`, `xs` -> `xs`, `sm` -> `xs`, `md` -> `sm`, `lg` -> `md`, `xl` -> `lg`, `full` -> `full`
- **Nesting rule:** Nested surfaces and inner tracks step down one radius token per padded layer (outer - bezel = inner) and inherit corner-shape.

### GL3: Single Depth Cue & Overlay-Only Default Shadow

> Checks: `geometry-depth-double` error. Component gates (Caustic source): `geometry.single-depth-cue`.

- **Rule:** An element carries at most one depth cue in a given state: resting shadow-edge (or inset-ring) XOR floating shadow-sm / shadow-md / shadow-lg. Only overlay/floating components (Toast, Popover, Menu, Dialog, Sheet, Tooltip, FloatingBar, Select popup, Combobox popup, CommandPalette popup, DatePicker popup, ColorPicker popup, AgentRequest review) default to shadow >= sm (Tooltip applies shadow-sm internally without a shadow prop); inline shadow-surface components with a shadow prop (Card, WellCard, SidePanel, standalone Calendar, ThemeGallery, Accordion, ChoiceTiles, PropertyStack, StackRow) default to shadow="none", while Composer and ScrollRail carry no resting drop shadow and expose no shadow prop (color/canvas drag thumbs keep --cs-elevation-thumb for contrast over arbitrary gradients).
- **Resting cue:** shadow-edge (inset border-subtle hairline)
- **Floating cues:** `shadow-sm`, `shadow-md`, `shadow-lg`

## Domain F: Creative Composition Grammar (CG)

### Mood Invariants (6)

1. **Monochrome ink first** (`monochrome-ink-first`). Chrome is neutral gray and emphasis is inverse ink (surface-inverse + text-inverse). Chromatic hues appear only for status or category meaning. Checks: `compose-decorative-button-tone` warning, `token-unknown-class` error. On the running app (`npx @caustic-ui/cli audit <url>`): `audit-chroma-area` advisory. Component gates (Caustic source): `color.slot-only`, `color.literal-color`.
2. **Emphasis budget** (`emphasis-budget`). At most one Button solid ink action per viewport band, and one more in each open floating layer (dialog, sheet, popover, side panel), because a layer is a band of its own. Reserve variant="solid" for primary CTAs (Button, IconButton), Toast surface, and ColorPicker popup surface; non-CTA display and inspector primitives (including AgentRequest with soft, outline, or ghost) use soft, outline, or ghost, while single-design components (FloatingBar, Calendar, SidePanel, Timeline, Progress, Separator, and solid-track Slider) expose no variant prop. The role of an action picks its rung (EL2): solid for the primary action, soft for a secondary one, ghost for a quiet one; never combine border and fill emphasis on one control. Checks: `compose-multi-primary` warning, `multi-primary-competition` advisory.
3. **Opaque 4-step matte surfaces** (`opaque-matte-surfaces`). Layer surfaces cleanly across bg-sunken -> bg -> surface -> surface-raised without backdrop blur or translucent chrome noise. Selected or active sidebar and navigation list rows use the muted bg-fill-selected state layer (never pure white bg-surface or bg-surface-raised) across light and dark themes. Checks: `token-unknown-class` error. Not caught, review by eye: Translucent fills built from allowed tokens.
4. **Hairline diagram grammar** (`hairline-diagram-language`). Structural diagrams use hairline strokes with vector-effect="non-scaling-stroke", 0.1 4 dotted guides with round caps, and hollow junction nodes filled with their parent surface. Review: Diagram strokes, dotted guides and junction nodes are drawn by hand in SVG, so no static rule checks them; they are reviewed by eye.
5. **Calm typography** (`calm-typography`). Establish hierarchy through scale, measure, and five-tier ink contrast with regular (400) headings/body and medium (500) labels. Emphasised words inside body text take the emphasis weight; never shout with semibold or bold. Checks: `typo-semibold-banned` warning. Component gates (Caustic source): `type.no-semibold-arbitrary`.
6. **Identity hues** (`identity-hues`). Colour may tell objects of one kind apart (people, branches, series), and only with category hues. Give them out in one fixed order: the category numbers from the first, or, where status colours stand beside them, with green, yellow and coral last. An object keeps its hue on every screen, also when the objects around it are filtered, sorted or removed, so store the hue with the object and never derive it from its place in a list. Tell apart no more objects by colour than there are category hues: past that, use a name, an avatar or a position, never a repeated or a mixed hue. Review: Which object a hue belongs to, and whether it is the same object on another screen, is known only from the data, so no rule can tell; compare the same object on two screens and with a filter on.

### Archetypes (32)

An archetype is a frame, a section or a module, described without components: a nested layout, what each of its slots takes, how many, and what stays when it is empty. The 32 archetypes are not printed here. Look them up:

- **From a requirement:** `npx @caustic-ui/cli plan "<requirement>"` / MCP `plan` picks a frame when the request needs one, the sections for it, and a component or module for every slot. When its words pick nothing, it lists what each archetype is best for: choose by meaning and give the ids to `--use` (MCP `use`).
- **By what you need:** `npx @caustic-ui/cli archetypes [--unit frame|section|module] [--place page|pane|overlay] [--family <f>] [--inside <id> --slot <s>]` / MCP `list_archetypes`
- **One in full:** `npx @caustic-ui/cli show <id>` / MCP `component_info` prints the layout, the picks for each slot, why it has this shape, what to keep, what may vary and the five content cases.
- **Your own choice:** `npx @caustic-ui/cli compose <id…> [--slot <slot>=<archetype or component id>]` / MCP `compose_archetypes` puts them together and says what does not fit.

| Family | Frames | Sections | Modules |
|---|---|---|---|
| `analytics` | - | `recessed-metric-well` | `metric-figure`, `chart-panel` |
| `collection` | - | `filterable-collection-index` | `record-row` |
| `comparison` | - | `pinned-footer-comparison-grid` | `choice-offer` |
| `configuration` | `centered-focus-stage` | `borderless-ruled-flow` | `setting-row` |
| `conversion` | - | - | `closing-invitation` |
| `entry` | - | `credential-entry-surface` | `focused-step` |
| `ledger` | `sticky-rail-workspace` | - | `summary-ledger` |
| `messaging` | - | `threaded-prompt-stream` | `conversation-turn` |
| `narrative` | `stacked-section-page` | `asymmetric-narrative-chapter` | - |
| `navigation-frame` | `contextual-product-shell` | - | `link-group`, `legal-line` |
| `reading-viewer` | - | `centered-reading-rail`, `chronological-activity-spine` | `event-group`, `event-entry` |
| `record-detail` | - | - | `record-header`, `detail-band` |
| `review-triage` | `master-detail-split` | - | `approval-request` |
| `showcase` | - | `concentric-bento-tray` | `feature-tile` |

**Units:** a screen is built from 4 units. Ask in this order; the first yes names the unit.

1. Can it not be split further, or do its parts work as one body? **component**: React code that cannot be split further, or whose parts work as one body.
2. Does it divide the whole window into places? **frame**: Gives the whole window its places and says what scrolls.
3. If you take it away, is a purpose of the screen gone? **section**: Finishes one purpose of a screen, on the page, in a pane or in an overlay.
4. If you take it away, is there only one item less? **module**: One item made of components and text in a set arrangement.

A slot names the job a component does there, never the component. `npx @caustic-ui/cli show <component>` prints the jobs a component can do.

### Creative Anti-Patterns (25)

| Anti-Pattern | Violates | Symptom | Remedy | Checks |
|---|---|---|---|---|
| **Card Soup** (`card-soup`) | `BL1` | Wrapping every group in a bordered card or nesting cards inside cards. | Escalate boundaries strictly as Space -> Surface -> Hairline; reserve cards for distinct peers. | Checks: `layout-card-soup` warning, `layout-card-in-card` error. |
| **Double Depth** (`double-depth`) | `GL3` | Combining shadow-edge or a hairline border with shadow-sm/md/lg on the same resting or floating element. | Use shadow-edge only for resting elements and a single elevation shadow only for floating elements. | Checks: `geometry-depth-double` error. Component gates (Caustic source): `geometry.single-depth-cue`. |
| **Proximity Inversion** (`proximity-inversion`) | `SL2` | Inner group gaps equal or exceed outer container gaps, blurring which label owns which control. | Maintain at least a 2x jump ratio across tiers and 4x (gap-title-desc -> gap-blocks) from lockup to stacked control. | Checks: `layout-proximity` warning. Component gates (Caustic source): `space.proximity`. |
| **Margin Drift** (`margin-drift`) | `SL1` | Pushing siblings apart with ad-hoc mt-*, mb-*, ml-*, or space-y-* classes. | Move sibling spacing to parent flex/grid gap-* and keep margins strictly to the four legal exemptions. | Checks: `layout-sibling-margin` warning. Component gates (Caustic source): `space.sibling-margin`. |
| **Flat Size Scaling** (`flat-size-scaling`) | `SZ1` | Growing control height from sm to lg while leaving font size, icon size, or padding static. | Couple height, padding, text role, and icon size across every step of the sizing family. | Checks: no app-code rule in `npx @caustic-ui/cli check`. Component gates (Caustic source): `geometry.size-family-coupling`. |
| **Tiled Glyph** (`tiled-glyph`) | `SZ3` | Putting every icon of a list, a menu or a feature row on its own coloured tile, so the tiles are seen before the words. | Set the icon bare beside its label at the size of the text role; keep a tile only for the face of an object. | Review: A tile is right when the icon is the face of an object and wrong when it decorates a label, and only the meaning of the row tells them apart, so it is reviewed by eye. |
| **Multi-Line Centering** (`multi-line-centering`) | `SZ2` | Using items-center on a row whose text wraps, leaving the leading icon floating between lines. | Use items-start and place the icon in a 1lh box aligned to the first line of text. | Checks: `typo-multiline-centered` advisory. Not caught, review by eye: A text that wraps without a class that says so. |
| **Multi-Primary Competition** (`multi-primary-competition`) | `CG` | Rendering two or more Button variant="solid" ink actions inside the same viewport band. | Keep one solid primary action per band and per open floating layer, and step the others down to soft or ghost. | Checks: `compose-multi-primary` warning, `multi-primary-competition` advisory. |
| **Raised Active Nav Row** (`raised-active-nav-row`) | `BL1` | Highlighting selected or active sidebar and navigation list rows with pure white bg-surface or bg-surface-raised instead of the muted state layer. | Apply the muted bg-fill-selected state layer for active sidebar and navigation list rows across both light and dark themes. | Checks: `raised-active-row` warning. Not caught, review by eye: A row whose selected class is built in another file. |
| **Stroke Escalation** (`stroke-escalation`) | `EL1` | Adding a border to a control or a container to make it stand out, or picking outline as a step between soft and solid. | Raise emphasis by fill: move one rung up (ghost, soft, solid), and keep outline for a boundary on a surface of the same lightness. | Checks: `variant-role-mismatch` warning, `geometry-boundary-double` advisory. |
| **Nested Outline** (`nested-outline`) | `EL1` | Two containers one level apart that both draw a line, which reads as a wireframe. | Keep one line per nesting chain: when the parent has a line, separate the child by fill or space. | Checks: `nested-outline` warning. On the running app (`npx @caustic-ui/cli audit <url>`): `audit-nested-outline` warning. |
| **Variant Drift** (`variant-drift`) | `EL3` | The same notice or the same field shown in a different variant from screen to screen or band to band. | Pick the variant by role (EL2) and leave it unset where the default fits, so equal roles look equal. | Checks: `variant-drift` warning. Not caught, review by eye: The same role drawn differently on two screens. |
| **Decorative Chromaticity** (`decorative-chromaticity`) | `CG` | Applying status or category hues to decorative banners, brand tints, or neutral chrome. | Keep chrome neutral monochrome ink; reserve color exclusively for state (status) and classification (category). | Checks: `compose-decorative-button-tone` warning. On the running app (`npx @caustic-ui/cli audit <url>`): `audit-chroma-area` advisory. Not caught, review by eye: A small decorative area of colour; the audit measures only the share of the first screen. |
| **Ghost Offset** (`ghost-offset`) | `AL1` | A control without a face sits on the edge with its box, so its label or glyph floats inward by its own side padding. | Put the label or glyph on the edge with inset and let the hover plate reach outward; never hide the offset with a margin picked by eye. | Checks: `ghost-negative-margin` warning. Not caught, review by eye: A ghost control on the edge with neither a margin nor inset. |
| **Axis Drift** (`axis-drift`) | `AL3` | Stacked regions with different widths or centre lines, or rows of one list with different heights or side padding. | Give stacked siblings one width and one centre line, and set row height and side padding once on the list. | Checks: no app-code rule in `npx @caustic-ui/cli check`. On the running app (`npx @caustic-ui/cli audit <url>`): `audit-axis-drift` warning. Not caught, review by eye: Stacked regions with different widths or centre lines. |
| **Region Focus** (`region-focus`) | `IL1` | A focus ring around a whole pane or scroll region that holds controls of its own. | Send focus straight to the controls inside; leave a region in the tab order only while it overflows and holds nothing operable. | Checks: no app-code rule in `npx @caustic-ui/cli check`. On the running app (`npx @caustic-ui/cli audit <url>`): `audit-region-focus` error. |
| **Weight-only Emphasis** (`weight-only-emphasis`) | `TL5` | Marking a phrase in secondary body text with a heavier weight alone, or with font-medium, so it hardly stands out, least of all in Hangul. | Give the phrase the emphasis weight and primary ink together: font-emphasis text-text. | Review: Whether the text around a phrase is secondary ink depends on what it inherits when rendered, so no static rule can tell; it is reviewed by eye. Weights outside the scale are caught by the TL2 rules. |
| **Railed Nesting** (`railed-nesting`) | `TL5` | Drawing a vertical line beside a nested reply, thought or list to show that it belongs to the text above. | Indent the nested block and leave out the line. | Review: A vertical line can also be a divider, a quote mark or a tree guide, so no static rule can tell it from a nesting rail; it is reviewed by eye. |
| **Hidden Navigation** (`hidden-navigation`) | `PL3` | A desktop screen that shows a menu button where its main navigation or its search should be. | Show the main destinations and the search from the split breakpoint up, and collapse them into a sheet only below the shell breakpoint. | Checks: no app-code rule in `npx @caustic-ui/cli check`. On the running app (`npx @caustic-ui/cli audit <url>`): `audit-hidden-nav` warning. |
| **Floating Columns** (`floating-columns`) | `PL7` | Panes of one workspace set apart by a gap, each with its own frame or corners, so they float like separate cards. | Let the panes touch and draw one hairline on the edge they share. | Review: A gap between two columns is right for page content and wrong between panes, and nothing in the code says which of the two a column is, so it is reviewed by eye. |
| **Duplicate Entry** (`duplicate-entry`) | `PL9` | Two or more buttons on one screen that open the same pane, such as one in the header and one in the sidebar. | Keep the entry closest to where the pane opens and remove the others. | Review: What a button opens is decided in its handler, so no rule can count the entries of a pane; it is reviewed by eye. |
| **Hollow Accordion** (`hollow-accordion`) | `DL1` | Folding a few lines or a handful of items, which leaves a stack of closed rows with next to nothing behind them. | Show the content under a plain heading, and fold only what is long. | Checks: `fold-threshold` advisory. |
| **Auto-Collapse Flicker** (`auto-collapse-flicker`) | `DL2` | A row that is open while it runs and folds by itself when it is done, so the page jumps under the reader. | Leave the open state alone when the status changes, and open with revealOn only when the person is needed. | Review: A fold that closes by itself shows only while the status changes on the running screen, so no static rule sees it; it is reviewed by eye. |
| **Signal Noise** (`signal-noise`) | `DL3` | Rows or headers with several dots, chips and badges side by side. | Keep the signal that changes what the reader does next, and move the others into an overflow control or plain text. | Checks: `signal-budget` advisory. |
| **Narrated Chrome** (`narrated-chrome`) | `DL3` | A header or a sidebar that describes its state in sentences, or announces that there is nothing to show. | Say it with a count or an icon, and show nothing when there is nothing to report. | Review: Whether a text in a header is a title or a sentence about its state is a matter of meaning, so no rule can tell; it is reviewed by eye. |

## Domain G: Emphasis Law (EL1-EL3)

### EL1: Emphasis Ladder

> Checks: `variant-role-mismatch` warning, `nested-outline` warning, `geometry-boundary-double` advisory. On the running app (`npx @caustic-ui/cli audit <url>`): `audit-nested-outline` warning. Not caught, review by eye: Whether an outline sits on a surface of the same lightness.

- **Ladder:** `ghost` -> `soft` -> `solid`
- **Rule:** Emphasis rises by fill: ghost has none, soft lays a quiet fill, solid inverts to ink. A theme changes how a rung is drawn, never which rung a role takes.
- **outline:** outline is not a rung. It is the hairline of BL1 on a control or a container, the exception for a boundary on a surface of the same lightness, where a fill alone would not show.
- Never give one element the same emphasis twice, by a fill and by a border.
- Never draw a line on two containers one level apart: when the parent has a line, the child separates by fill or space.
- Never add a border to raise emphasis; move one rung up instead.
- **Light:** soft is a fill with no line, on fields, notices and containers alike.
- **Dark:** Containers and notices are a fill with no line; only a soft field draws one faint line (field-edge), because its fill sits close to the page.

### EL2: Role-to-Rung Matrix

> Checks: `variant-role-mismatch` warning. Component gates (Caustic source): `emphasis.role-default`. Not caught, review by eye: Which role an action plays; the rule accepts every rung a Button has a role for.

Pick the variant by the role the element plays, not by the component or the look. The default variant of every component is the rung of its role, so leave variant unset unless the element plays another role.

| Role | Rung | Use | Default of |
|---|---|---|---|
| `primary-action` | `solid` | The one action that commits or moves a band forward. | Button |
| `secondary-action` | `soft` | An action beside the primary one. | none |
| `tertiary-action` | `ghost` | A quiet action: cancel, dismiss, toolbar icons. | IconButton, AppShellAsideTrigger, AppShellMobileTrigger, AppShellSidebarTrigger, BreadcrumbEllipsis, Pagination |
| `field` | `soft` | A control that holds a value: inputs, selects, tracks, option cards. | Input, Textarea, Select, Combobox, NumberField, NumberStepper, TagInput, OtpInput, PickerTrigger, DatePicker, Field, GradientEditor, SegmentedControl, ToggleGroup, ButtonGroup, ChannelSlider, AngleDial, AlignmentPad, ConstraintsControl, InspectorBindings, CopyLine, ChoiceGroup, ChoiceTiles |
| `notice` | `soft` | An inline message with a status. | Alert, AgentRequest |
| `section-container` | `soft` | A surface that groups content on the page. | Card, SettingsList, List, ListDescription, Table, CodeDiff, Terminal, CodeBlock, Message |
| `nested-container` | `ghost` | A group inside another surface. | Accordion, NavList, Breadcrumb, ActivityTree, PropertyStack, StackRow, ReadingOrder, PaintWell, StrokeEditor, TextProperties |
| `inline-control` | `ghost` | A control inside a row, a cell or a line of text. | ListRowButton |

**Nesting:** Card, SettingsList, List, ListDescription, Table, CodeDiff take the nested-container rung on their own inside another surface (Card, WellCardPanel, SettingsList, Dialog, AlertDialog, Sheet, Popover, SidePanel, FloatingPanel). Separate the nested group with its own heading and space.

### EL3: Rung Uniformity

> Checks: `variant-drift` warning. Not caught, review by eye: The same role drawn differently on two screens; the rule compares variants inside one band.

- **Rule:** Inside one band the same role takes the same rung, and one component shows at most two variants. A third one means a role was picked by look.
- **Most variants of one component in a band:** 2 count. With three looks of one component side by side no look carries a meaning; no theme changes that.

## Domain H: Alignment Law (AL1-AL3)

### AL1: Optical Start Edge

> Checks: `ghost-negative-margin` warning. Not caught, review by eye: A ghost control left on the edge with its box, and text or icons that start beside the edge. In Caustic components the browser geometry suite of the Caustic repository measures that the label or glyph of an inset control sits on the edge.

- **Rule:** A region has one start edge. Every child lines up on it by the ink the eye sees, not by its box; the end edge follows the same rule.
- **Controls without a face:** A control with no face at rest (ghost) puts its label or glyph on the edge, and its hover plate reaches outward. A control with a visible face puts that face on the edge.
- **Outward distance:** outward distance = side padding of the control at its size and density
- **How:** Set inset="start", "end" or "both" on a ghost Button or IconButton. On an element of your own, bleed by the same inset role it pads with (-mx-<role> with px-<role>).
- **Clipping parents:** A container that clips or scrolls keeps side padding for the outward distance and the focus ring; without it the plate and the ring are cut.

### AL2: Leading-Slot Column

> Review: Where the title text starts depends on the rendered slot and gap, so no static rule checks the column below it; it is reviewed by eye.

- **Rule:** When a group opens with a leading icon or media slot, everything below the title (body, fields, button row) starts on the text column of the title, not under the slot.
- **Column:** indent = leading slot size + space between the slot and the title
- **Source:** Take both parts from the tokens the title row uses, so the column holds in every density, or place the content in the same grid column as the title.

### AL3: Shared Axis

> Checks: no app-code rule in `npx @caustic-ui/cli check`. On the running app (`npx @caustic-ui/cli audit <url>`): `audit-axis-drift` warning, `audit-handle-offset` warning. Not caught, review by eye: The width and centre line of stacked regions, a list with fewer than four rows, and controls from different owners on one line. In Caustic components the browser geometry suite of the Caustic repository measures the row height and side padding of a list and that a resize handle is centred on its line.

- **Stacked regions:** Sibling regions stacked in one flow share one width and one centre line.
- **List rows:** Rows of one list share one height and one side padding; the heading row of a group is no exception.
- **Controls from different owners:** Controls from different owners on one line, such as window controls beside application controls, share the centre line of the first row. Move the control to that line; never shrink it to fit.
- **Handles:** A point that moves something, such as a resize handle, sits exactly on the centre of the line it moves.

## Domain I: Focus Law (IL1)

### IL1: Focus Lands on Operables

> Checks: no app-code rule in `npx @caustic-ui/cli check`. On the running app (`npx @caustic-ui/cli audit <url>`): `audit-region-focus` error. Not caught, review by eye: A small container that takes focus, and the look of the focus mark. In Caustic components the browser suites of the Caustic repository check the tab stop of a scroll region and fail on a gap, a second line or a focus mark that a parent cuts.

- **Rule:** Keyboard focus goes only to what can be operated.
- **Containers:** A container such as a scroll region or a pane takes focus only while its content overflows and holds nothing operable, so a keyboard can still scroll it. Once a control appears inside, the control is the tab stop.
- **Focus ring:** Focus is one line on one element, never two. A control wears one band in a mid neutral (focus-ring) that hugs its own edge without a gap, covers that edge, and keeps 3:1 against the surface it sits on. On a button filled with ink or a solid tone the band stands wholly outside the edge, still without a gap, because the fill would hide the half that covers it. A text field has a caret, so it keeps its quiet edge and adds only a soft halo outside it (focus-field); a trigger that opens a list has no caret and takes the band. The band follows the box of one control and shares its corner centre (GL2). A scroll region that takes focus, or a control inside a parent that clips, draws the band inside its own edge.

## Domain J: Disclosure Law (DL1-DL3)

### DL1: Fold Threshold

> Checks: `fold-threshold` advisory. Not caught, review by eye: Folded content that comes from data or from another component, and whether a long text is worth folding.

- **Rule:** Fold only what saves the reader time. A short list or a short text stays open on the page, because a closed row costs a press and says less than the content it hides.
- **Items that stay open:** up to 5 count. Items up to this number are read in one look, so they are never folded; a count does not change with the theme.
- **Lines that stay open:** up to 2 count. Lines of text at the body measure up to this number take about the room of the closed row that would hide them.

### DL2: State Ownership & Lifecycle Invariance

> Review: Whether a fold closes by itself shows only while the status changes on the running screen, so no static rule checks it; watch one item go from waiting to done and see that nothing opens, closes or moves. In Caustic components the behaviour scenarios of the Caustic repository check the open state and the place of an element from running to done.

- **Rule:** The system may open a fold; only the person closes it.
- **When the system opens:** The system opens a fold in two cases: something in it waits for the person (an approval, a failure to look at), or a link or a search result leads into it, which opens every fold above the target.
- **Ownership:** Once open, a fold belongs to the person. It stays open when the cause is gone, and a fold the person closed stays closed while the cause lasts. Restoring the state after a reload gives back the last choice of the person, so it is not an exception.
- **Status:** A plain change of status (waiting, running, done) never opens or closes anything.
- **Place and height:** An element keeps its place and its height while it waits, runs, finishes or fails. Only the inside of its status slot changes.
- **How:** Pass revealOn="attention" or revealOn="navigate" to the folding component: it opens, and has no way to close. Do not derive open from a status.

### DL3: Signal Budget

> Checks: `signal-budget` advisory. Not caught, review by eye: Two signals in one group, signals drawn from a list, sentences in chrome, and regions without a job.

- **Rule:** A dot, a chip and a badge are signals without a sentence. One group carries one of them; the rest go into an overflow control (OverflowCluster) or become plain text.
- **Signals in one group:** 1 count. With several signals side by side none of them says where to look first; no theme changes that.
- **Chrome:** Chrome such as a header or a sidebar speaks in numbers and icons, never in sentences. When it has nothing to report, it shows nothing.
- **Purpose:** Every region has a job. Leave out a band or a head that has none.
- **Choices:** Offer one default and one alternative. Further choices go behind one control.

## Domain K: Page Layout & Shell Policies (PL1-PL9)

App shells, purpose-built page layouts, and core structural primitives share four page-width tokens, fixed shell chrome dimensions, predictable responsive collapse breakpoints, and single-scroll-owner panes.

### Page Layout & Shell Policies (PL1-PL9)

- **PL1 Page Width 4-Tier Tokens:** Constrain centered page content with PageContainer or the four semantic max-w-page-* tokens or full for full-bleed workspaces; never write ad-hoc max-w-[Nrem] page wrappers. Checks: `token-literal` error, `typo-raw-measure` warning. Not caught, review by eye: Picking the width tier for the page.
- **PL2 Shell Chrome Proportions:** Size persistent shell chrome from the shell-* tokens below so landmarks remain stable across routes. Review: AppShell, AppShellAside and SplitLayout take their chrome sizes from the shell tokens. No static rule checks custom shell chrome in app code, so it is reviewed by eye.
- **PL3 Responsive Collapse & Gutters:** Collapse layout chrome progressively across four breakpoints: below type display typography steps down one tier, below shell AppShell sidebars collapse into a Sheet and SplitLayout / ResizableSplit stack vertically, below split inspector splits stack when stackBelow="lg", and below aside AppShellAside rails hide. Scale horizontal gutters from px-lg to px-2xl in product views and from px-xl to px-3xl in editorial views. Collapsing is for narrow screens: from the split breakpoint up, the main navigation and the search stay on the screen and are never only behind a button. Breakpoints: `type` 720px, `shell` 900px, `split` 1024px, `aside` 1280px. Viewport widths where the layout components switch; a theme changes sizes, not these switch points. Gutters: product `px-lg` (16px by default) to `px-2xl` (32px by default), editorial `px-xl` (24px by default) to `px-3xl` (48px by default). Checks: `css-custom-layout` warning. On the running app (`npx @caustic-ui/cli audit <url>`): `audit-hidden-nav` warning. Not caught, review by eye: Collapse order of shell regions at each breakpoint.
- **PL4 Single Scroll Owner & Sticky Offset Contract:** Give each independent vertical or horizontal region inside a workspace shell a single scroll owner (min-h-0 flex-1 overflow-y-auto, or AppShell with contained=true) to avoid nested double scrollbars. Offset sticky inner headers, rails, and SplitLayout columns by var(--cs-shell-header-h). Checks: `layout-nested-scroll` warning. Not caught, review by eye: Scroll owners in different files, and the offset of sticky headers and rails.
- **PL5 Core Structure vs. Product Composition:** Core @caustic-ui/react ships domain-agnostic Layout Primitives (11) and the unified AppShell. Compose domain-specific workspace shells and page templates in product code from these primitives rather than adding custom shell wrappers. Checks: `compose-reinvented` warning. Not caught, review by eye: Whether a product shell belongs in the core library.
- **PL6 Grid-Track vs Token Policy:** Custom CSS Grid track templates (grid-cols-[...] and grid-rows-[...]) are legitimate for proportional pane splits and asymmetric columns, while container max-widths, paddings, and gaps must use PageContainer and semantic tokens (max-w-page-*, p-*, gap-*). Checks: `css-custom-layout` warning, `token-literal` error.
- **PL7 Adjacent Panes:** The panes of a workspace are the tightest framing there is, so BL2 taken to its end leaves no space between them: neighbouring panes touch, and one hairline on the shared edge, drawn by one of the two, is all that separates them. Review: A gap between two columns is right for page content and wrong between panes, and nothing in the code says which of the two a column is, so it is reviewed by eye.
- **PL8 Chrome Baseline Continuity:** A pane may have a header and a footer of its own. Its header takes the height of the application header (shell-header-h) and the same text baseline, so the bars of all panes read as one line. A pane adds a frame and not a mood: the tone of its surface stays that of the region around it. Review: The height of a pane header is set by its content and by the pane component, often in another file, so no static rule compares it with the application header; it is reviewed by eye. AppShellHeader and AppShellSidebarHeader take their height from the shell token.
- **PL9 Pane Tiers:** A pane is one of three kinds: always present, called up and docked, or a floating window, which follows the shadow rule of GL3. One entry opens a pane, never two. The minimum width of a pane is a shell token, and the main pane takes the space that is left. Review: What a button opens is decided in its handler, so no rule can count the entries of a pane; it is reviewed by eye.

### Page Width Tokens

| Token | Use Case |
|---|---|
| `page-narrow` (52rem = 832px by default) | Settings forms, single-column wizards, status pages, and focused reading flows. |
| `page-md` (64rem = 1024px by default) | Activity feeds, checkout flows, and moderate two-column product screens. |
| `page-lg` (72rem = 1152px by default) | Resource detail views, pricing comparisons, documentation guides, and editorial chapters. |
| `page-xl` (80rem = 1280px by default) | Executive dashboards, telemetry stages, data collections, and marketplace galleries. |
| `full` (100%) | Full-bleed workspace shells, kanban boards, calendars, and workbenches. |

### Shell Chrome Dimensions

| Token | CSS Variable | Role |
|---|---|---|
| `shell-header-h` (48px by default) | `--cs-shell-header-h` | Sticky application top bar and AppShellSidebarHeader baseline height. |
| `shell-rail` (60px by default) | `--cs-shell-rail` | Optional far-left product or organization icon rail via AppShellRail. |
| `shell-sidebar-sm` (220px by default) | `--cs-shell-sidebar-sm` | Compact AppShellSidebar width and secondary navigation rail. |
| `shell-sidebar-md` (248px by default) | `--cs-shell-sidebar-md` | Standard AppShellSidebar width and AutoGrid small card minimum width. |
| `shell-list` (320px by default) | `--cs-shell-list` | Standard AutoGrid medium item width and master list pane width. |
| `shell-list-lg` (360px by default) | `--cs-shell-list-lg` | Wide AutoGrid large item width and spacious list pane width. |
| `shell-inspector` (320px by default) | `--cs-shell-inspector` | Trailing inspector width in AppShellAside (width="inspector") and SplitLayout rails. |
| `shell-toc` (200px by default) | `--cs-shell-toc` | Sticky on-this-page outline width in AppShellAside (width="toc") and SplitLayout (ratio="main-toc"). |
