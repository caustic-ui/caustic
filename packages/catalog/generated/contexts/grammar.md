# Caustic Design Grammar (v2.0.0)

> Typed generative grammar for Caustic interfaces across seven domains: Boundary, Spatial, Sizing, Typography, Geometry, Composition, and Page Layout & Shells.

This file is generated from `@caustic-ui/catalog` (`generated/bundles/grammar.json`). Run `npx @caustic-ui/cli tokens --values` for semantic color, elevation, and motion values.

## Domain A: Boundary & Surface Law (BL1-BL3)

### BL1: Boundary Escalation

- **Escalation order:** `space` -> `surface` -> `hairline`
- **Rule:** Separate content using the weakest sufficient boundary signal in order: Space -> Surface -> 1px Hairline. Never combine redundant boundaries for the same grouping.
- Do not add a default outline border to a resting bg-surface sheet sitting on bg-bg; surface contrast already defines the boundary.
- Do not nest a bordered card inside another card.
- Do not combine a resting hairline edge with a floating drop shadow on the same element.
- Do not stack border and recessed fill emphasis on the same control: SegmentedControl soft uses a borderless recessed track with a flat thumb (zero thumb shadow or ring), outline uses a bordered transparent track, and ghost is bare trackless; Button and IconButton keep soft, outline, and ghost visually distinct.
- Never highlight selected or active sidebar and navigation list rows with pure white bg-surface or bg-surface-raised; always use the muted bg-fill-selected state layer across light and dark themes.

### BL2: 3-Mode Surface-Gap Inversion Matrix

Higher framing tightness inverts external gaps: unframed content breathes with wide gaps, standalone matte cards use medium gaps, and framed bento trays collapse bezel and tile gaps to 4px while keeping generous 24px internal sheet padding.

| Mode | Surfaces | Outer Bezel | Gap | Inner Pad | Concentric |
|---|---|---|---|---|---|
| **M1 Unframed** | bg-bg | none | gap-24 (block) / gap-48 (section) | none | n/a |
| **M2 Standalone Matte** | bg-surface on bg-bg | none | gap-16 (grid) / gap-24 (editorial) | 24px (`p-card`) | md (14px) |
| **M3 Framed Bento Shell** | bg-bg-sunken + 1px border-subtle tray wrapping bg-surface sheets | 4px (`p-4`) | gap-4 | 24px (`p-card`) | outer - 4px = inner (lg 18px -> md 14px, xl 24px -> lg 18px) |

### BL3: Hairline Governance

- **Symmetric band divider:** Separate equal vertical bands with 1:1 optical symmetry: 24px gap before the rule and 24px top padding after the rule. (`gap-24 + border-t border-border-subtle pt-24`).
- **Resting card borders:** Resting bg-surface cards on bg-bg carry no default outline border; apply shadow-edge only when a resting sheet sits on a same-luminance surface.
- **Table headers:** Do not paint table headers with a heavy bg-bg-sunken fill; keep the header light and separate it from rows with a single 1px border-border-subtle bottom rule.

## Domain B: Spatial Decision Matrix & Jump Ratio (SL1-SL4)

### SL1: Role Separation & Legal Margin Exemptions

Separate sibling elements exclusively with parent gap utilities (flex/grid gap-*). Padding belongs to containers; margin is reserved strictly for the four legal exemptions.

- **Forbidden sibling utilities:** `mt-*`, `mb-*`, `ml-*`, `ms-*`, `mr-*`, `me-*`, `space-y-*`, `space-x-*`
- **Four legal margin exemptions:**
  - **reset** (`m-0, mx-0, my-0`): Explicitly zero inherited browser or prose element margins.
  - **auto** (`mx-auto, ml-auto, ms-auto, mr-auto, me-auto, mt-auto`): Horizontal centering or pushing trailing controls to the opposite rail edge.
  - **negative-bleed** (`-mx-*, -mb-*, -mt-*, -mr-*, -ms-*, -me-*`): Optical bleed for divided footers, hairline alignment, and full-bleed dividers.
  - **design-allow** (`Documented geometry exceptions in designAllow`): Audited internal component geometry offsets that cannot be expressed as flex/grid gaps.

### SL2: Minimum Jump Ratio

- **Minimum tier jump:** >= 2x across adjacent hierarchy tiers.
- **Lockup-to-control jump:** 4x (gap-4 (label + description) -> gap-16 (stacked input or content block)).
- **Rule:** Every step up in structural hierarchy increases separation by at least 2x so grouping reads instantaneously; a text lockup stepping to a stacked input or content block jumps 4x (4px -> 16px).

### SL3: Canonical Relationship-to-Token Decision Table

Choose spacing by structural relationship and density profile rather than guessing raw pixel numbers.

| Relationship | Tier | Product Default | Spacious | Compact |
|---|---|---|---|---|
| Editorial 2-Tone title + subtitle | `T0` | gap-0 | gap-0 | gap-0 |
| Control/row label + description (T0 Lockup) | `T0` | gap-4 | gap-4 | gap-2 |
| Icon to label / Bento bezel & tile (T1) | `T1` | gap-4 / p-4 | gap-8 / p-4 | gap-4 |
| Inline action group / filter chips / list item internals (T2) | `T2` | gap-8 | gap-12 | gap-4 |
| Stacked label+description to input control | `T2-T3` | gap-16 | gap-16 | gap-12 |
| Section header to section content / card internal stack (T3) | `T3` | gap-16 | gap-24 | gap-12 |
| Card/sheet/dialog standard internal padding (T3) | `T3` | p-24 (p-card) | p-24 / p-32 | p-16 (p-card-sm) |
| Standalone card grid / form field stack (T4) | `T4` | gap-16 / gap-24 | gap-24 / gap-32 | gap-12 |
| Top-level page section separation (T5) | `T5` | gap-32 / gap-48 | gap-64 / gap-96 | gap-24 |

### SL4: Polar 10-Step Canonical Ladder & Unified Surface Paddings

Use only the 10-step canonical ladder (0, 4, 8, 12, 16, 24, 32, 48, 64, 96) for layout gaps and paddings; intermediate steps exist only for audited micro-geometry inside primitives.

- **Canonical 10-step ladder (px):** `0`, `4`, `8`, `12`, `16`, `24`, `32`, `48`, `64`, `96`
- **Semantic gap aliases:** `none` 0px, `xs` 4px, `sm` 8px, `md` 12px, `lg` 16px, `xl` 24px, `2xl` 32px, `3xl` 48px, `4xl` 64px, `5xl` 96px
- **Unified surface paddings:** `card-sm` 16px, `card` 24px, `panel` 24px, `section` 48px, `section-lg` 64px, `page` 48px, `pad-control-x` 12px, `pad-control-y` 6px

## Domain C: Sizing & Density Law (SZ1-SZ2)

### SZ1: 4-Family Screen Sizing & Density Scale

Each component family scales height, horizontal padding, text role, and icon size together so sizes stay visually proportional.

| Family | Scale | Default | Compact Delta | Notes |
|---|---|---|---|---|
| **Field & Button** | `xs` 28px, `sm` 32px, `md` 36px, `lg` 40px | `md` | -4px | Buttons share the 28/32/36/40 ladder (md=36px; compact 24/28/32/36). Input and field family controls (Input, Textarea, Select, Combobox, NumberField, NumberStepper, TagInput, DatePicker, PickerTrigger) use sm 32, md 36, lg 40 (compact 28/32/36) in outline, soft, or ghost variants. SegmentedControl uses 2px track padding with outer heights matching 28/32/36/40 (soft default, outline, or ghost; zero thumb shadow or ring). ToggleGroup (soft default or ghost) and ButtonGroup share p-2 track padding with 24/28/32/36 item sizes. Large controls step up text and icon together (text-prose + size-icon-lg). |
| **Static Badge** | `xs` 20px, `sm` 24px, `md` 28px, `lg` 32px | `xs` | n/a | Non-interactive status, count, and category pills; never used as clickable filters. |
| **Interactive Chip** | `xs` 24px, `sm` 28px, `md` 32px, `lg` 36px | `sm` | n/a | Interactive filter, toggle, and removable chips; xs starts at 24px to satisfy the interactive hit-target floor. |
| **Row (List & Table)** | `xs` 28px, `sm` 32px, `md` 36px, `lg` 40px, `xl` 44px, `2xl` 48px | `md` | -4px | Table, list, and option rows default to row-md (36px) matching 14/20 body text and the 36px md trigger height. Menu, NavList, and ListRowButton option rows step xs 28, sm 32, md 36, lg 40 (while field-backed Select and Combobox follow the sm 32 / md 36 / lg 40 field ladder); Timeline selectable rows use a single canonical solid inverted look (no variant prop); data-density="compact" steps every row down 4px (24/28/32/36/40/44). |

### SZ2: Icon Box Alignment, Stroke Scaling, Hit Target Floor & Box-Sizing

- **Icon scale:** `xs` 12px, `sm` 14px, `md` 16px, `lg` 20px, `xl` 24px
- **Icon box:** Wrap leading and trailing icons next to text in a 1lh box (h-[1lh]) so the glyph centers optically on the text cap height. Scale 24x24 icon strokes proportionally (1.5 for default and muted = 1.0px at 16px; 1.85 or Optical Solid for selected; never non-scaling-stroke) so dense glyphs stay crisp without merging at 12-16px.
- **Multi-line alignment:** Use items-start whenever accompanying text can wrap to multiple lines; reserve items-center strictly for single-line controls.
- **Hit target floor:** >= 24px
- **Box sizing:** `box-sizing: border-box`

## Domain D: Typography & Pairing Grammar (TL1-TL4)

### TL1: 12px-Floor 10-Step UI Scale & Responsive Step-Down

Minimum size floor: 12px. Below 720px (breakpoint.compact), the top four roles (display-lg, display, stat, title-lg) automatically step down one tier via CSS custom properties.

| Role | Family | Size / Line-Height | Weight | Tracking | Below 720px |
|---|---|---|---|---|---|
| `caption` | ui | 12/16px | 400 | 0.01em | same |
| `small` | ui | 13/18px | 400 | 0.005em | same |
| `body` | ui | 14/20px | 400 | 0em | same |
| `prose` | ui | 16/24px | 400 | 0.005em | same |
| `title-sm` | ui | 16/22px | 500 | -0.01em | same |
| `title` | ui | 20/28px | 400 | -0.015em | same |
| `title-lg` | ui | 24/32px | 400 | -0.015em | 20/28px |
| `stat` | ui | 30/40px | 400 | -0.02em | 24/32px |
| `display` | ui | 36/44px | 400 | -0.02em | 30/40px |
| `display-lg` | ui | 48/52px | 400 | -0.025em | 36/44px |
| `code-sm` | mono | 12/18px | 400 | 0em | same |
| `code` | mono | 13/24px | 400 | 0em | same |

### TL2: Weight Governance & 5-Tier Ink Hierarchy

- **Regular (400, `font-normal`):** Display roles, section headings, body copy, prose, stat values, and table data cells.
- **Medium (500, `font-medium`):** Control labels, title-sm subheadings, KPI eyebrows, table headers, and interactive row labels.
- **Banned weights:** `font-semibold`, `font-bold`, `font-extrabold`, `font-black`
- **Ink hierarchy:** `text` (Primary titles, active labels, values, and primary icons.) -> `text-secondary` (Descriptions, supporting subtitles, table headers, and secondary labels.) -> `text-tertiary` (Timestamps, counts, footnotes, and quiet metadata.) -> `text-placeholder` (Empty input and picker placeholders (placeholder:text-text-placeholder).) -> `text-disabled` (Disabled controls and non-interactive unavailable labels.)
- **Slot color ownership:** Never override child slot ink from an ancestor via invasive selectors such as [&_[data-slot=...]]:text-text; every slot owns its own semantic text token.

### TL3: 4 Canonical Typographic Pairing Formulas

Pair hierarchy through size and ink contrast rather than heavy weights.

| Code | Pairing | Primary Slot | Secondary / Supporting | Gap Rule |
|---|---|---|---|---|
| `TL3-1` | **Editorial 2-Tone** | text-display / text-title-lg / text-title font-normal text-text text-balance | Same or one-step smaller role, font-normal text-text-secondary text-pretty | gap-0 (zero gap; line-height provides the cadence) |
| `TL3-2` | **Label + Description Lockup** | text-body font-medium text-text | text-small font-normal text-text-secondary text-pretty | gap-4 lockup (compact: gap-2); gap-16 before stacked controls |
| `TL3-3` | **KPI / Metric Card** | text-stat font-normal tabular-nums text-text | Eyebrow: text-small font-medium text-text-secondary; Delta/meta: text-small font-normal text-text-tertiary + optional Badge size="xs" | gap-4 eyebrow-to-stat or gap-16 card internal stack inside p-card (24px) |
| `TL3-4` | **Data Table** | Cells: text-body font-normal text-text (numeric cells add tabular-nums) | Headers: text-caption font-medium text-text-secondary on light surface; Sub-labels: text-small font-normal text-text-tertiary | Row height row-md (36px), compact 32px; 1px border-border-subtle row dividers |

### TL4: Wrapping, Ligatures, Measure, Tracking & Hangul

- **Headings:** Apply text-balance to multi-word headings and titles (title-sm through display-lg).
- **Ligature suppression (>= 24px):** `title-lg`, `stat`, `display`, `display-lg` apply `font-variant-ligatures: none; font-feature-settings: "liga" 0, "ss01";`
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

## Domain E: Geometry & Concentricity Law (GL1-GL3)

### GL1: Squircle Radius Scale

- **Squircle scaling:** 1.65x under `corner-shape: squircle`, 0.941x circular fallback.
- **Base radii:** `none` 0px, `xs` 6px, `sm` 10px, `md` 14px, `lg` 18px, `xl` 24px, `full` full pill
- **Full pill rule:** General interactive controls (Button, IconButton, Pagination, Tabs soft, Breadcrumb soft) default to radius="md" (squircle; Breadcrumb ghost defaults to radius="sm"); rounded-full is opt-in on single-piece controls and stays the default on pill/circular items (Badge, Chip, Avatar, Switch, Radio). Multi-child containers cap at block radii (none through xl).

### GL2: Concentric Inner Radius & Nesting

- **Formula:** innerRadius = outerRadius - bezel (step down one radius token per padded nesting layer)
- **Concentric inner radius map:** `none` -> `none`, `xs` -> `xs`, `sm` -> `xs`, `md` -> `sm`, `lg` -> `md`, `xl` -> `lg`, `full` -> `full`
- **Nesting rule:** Nested surfaces and inner tracks step down one radius token per padded layer (outer - bezel = inner) and inherit corner-shape.

### GL3: Single Depth Cue & Overlay-Only Default Shadow

- **Rule:** An element carries at most one depth cue in a given state: resting shadow-edge (or inset-ring) XOR floating shadow-sm / shadow-md / shadow-lg. Only overlay/floating components (Toast, Popover, Menu, Dialog, Sheet, Tooltip, FloatingBar, Select popup, Combobox popup, CommandPalette popup, DatePicker popup, ColorPicker popup, AgentRequest review) default to shadow >= sm (Tooltip applies shadow-sm internally without a shadow prop); inline shadow-surface components with a shadow prop (Card, WellCard, SidePanel, standalone Calendar, ThemeGallery, Accordion, ChoiceTiles, PropertyStack, StackRow) default to shadow="none", while Composer and ScrollRail carry no resting drop shadow and expose no shadow prop (color/canvas drag thumbs keep --cs-elevation-thumb for contrast over arbitrary gradients).
- **Resting cue:** shadow-edge (1px inset border-subtle hairline)
- **Floating cues:** `shadow-sm`, `shadow-md`, `shadow-lg`

## Domain F: Creative Composition Grammar (CG)

### Mood Invariants (5)

1. **Monochrome ink first.** Chrome is neutral gray and emphasis is inverse ink (surface-inverse + text-inverse). Chromatic hues appear only for status or category meaning.
2. **Emphasis budget.** At most one Button solid ink action per viewport band. Reserve variant="solid" for primary CTAs (Button, IconButton), Toast surface, and ColorPicker popup surface; non-CTA display and inspector primitives (including AgentRequest with soft, outline, or ghost) use soft, outline, or ghost, while single-design components (FloatingBar, Calendar, SidePanel, Timeline, Progress, Separator, and solid-track Slider) expose no variant prop. Button and IconButton support solid (primary ink), soft (matte recessed fill), outline (matte surface with a subtle 1px hairline border), and ghost (quiet bare inline); in light mode balance soft, outline, and ghost cleanly without combining border and fill emphasis on one control.
3. **Opaque 4-step matte surfaces.** Layer surfaces cleanly across bg-sunken -> bg -> surface -> surface-raised without backdrop blur or translucent chrome noise. Selected or active sidebar and navigation list rows use the muted bg-fill-selected state layer (never pure white bg-surface or bg-surface-raised) across light and dark themes.
4. **1px hairline diagram grammar.** Structural diagrams use 1px vector-effect="non-scaling-stroke", 0.1 4 dotted guides with round caps, and hollow junction nodes filled with their parent surface.
5. **Calm 400/500 typography.** Establish hierarchy through scale, measure, and five-tier ink contrast with regular (400) headings/body and medium (500) labels; never shout with semibold or bold.

### Generative Composition Archetypes (12)

| Archetype | Tier | Family | Mode | Width | Topology | Pairings |
|---|---|---|---|---|---|---|
| `asymmetric-narrative-chapter` (**Asymmetric Narrative Chapter**) | `section` | `narrative` | `M1/M2` | `page-lg` | `dual-weighted` | `TL3-1` |
| `concentric-bento-tray` (**Concentric Bento Tray**) | `section` | `showcase` | `M3` | `page-lg` | `bento-grid` | `TL3-1`, `TL3-3` |
| `borderless-ruled-flow` (**Borderless Ruled Flow**) | `section` | `configuration` | `M1` | `page-narrow` | `vertical-stack` | `TL3-2` |
| `recessed-metric-well` (**Recessed Metric Well**) | `section` | `analytics` | `M2/M3` | `page-xl` | `vertical-stack` | `TL3-3`, `TL3-4` |
| `pinned-footer-comparison-grid` (**Pinned-Footer Comparison Grid**) | `section` | `comparison` | `M2` | `page-lg` | `uniform-grid` | `TL3-1`, `TL3-3` |
| `contextual-product-shell` (**Contextual Product Shell**) | `app-frame` | `navigation-frame` | `M2` | `full` | `tri-pane` | `TL3-2`, `TL3-4` |
| `centered-reading-rail` (**Centered Reading Rail**) | `section` | `reading-viewer` | `M1/M2` | `page-narrow` | `vertical-stack` | `TL3-1`, `TL3-2` |
| `centered-focus-stage` (**Centered Focus Stage**) | `solo-screen` | `configuration` | `M1/M2` | `page-narrow` | `centered-focus` | `TL3-1`, `TL3-2` |
| `master-detail-split` (**Master-Detail Split**) | `app-frame` | `review-triage` | `M1/M2` | `full` | `dual-weighted` | `TL3-2`, `TL3-4` |
| `filterable-collection-index` (**Filterable Collection Index**) | `section` | `collection` | `M1/M2` | `page-xl` | `header-canvas-footer` | `TL3-2`, `TL3-4` |
| `chronological-activity-spine` (**Chronological Activity Spine**) | `section` | `reading-viewer` | `M1` | `page-md` | `gutter-track` | `TL3-2`, `TL3-4` |
| `sticky-rail-workspace` (**Sticky Rail Workspace**) | `section` | `ledger` | `M1/M2` | `page-md` | `sticky-sidebar` | `TL3-1`, `TL3-2` |

#### Asymmetric Narrative Chapter (`asymmetric-narrative-chapter`, `section`/`narrative`, `M1/M2`)

Asymmetric 5:7 two-column editorial chapter contrasting an unframed copy rail against an elevated matte visual stage.
- **Best for:** Product narrative sections, landing chapters, feature walkthroughs, and docs introductions.
- **Classification:** tier `section`, family `narrative` (secondary `showcase`), flow `vertical`
- **Page & scroll:** `page-lg`, density `spacious`, measure `measure-narrow`, scroll `document`
- **Topology:** `dual-weighted` (`minmax(0, 5fr) minmax(0, 7fr)`), `gap-32`, `items-center`, collapse below `900px`
- **Rhythm:** section `gap-48`, block `gap-24`, lockup `gap-0`, pad `none`, divider `none`
- **Typography pairings:** `TL3-1`
- **Spatial signature:** page-lg, spacious, 5:7 split, M1 copy-rail (measure-narrow) + M2 visual-stage, TL3-1
- **Zones:**
  - `copy-rail` (`bg-bg`, supporting, pad `none`, `measure-narrow`, `TL3-1`): Unframed editorial 2-tone narrative copy rail holding heading, concise lead, and single primary action.
  - `visual-stage` (`bg-surface`, focal, pad `p-card`): Elevated matte canvas anchoring an interactive preview, live telemetry stage, or 1px diagram.
- **Mixes:** `concentric-bento-tray` [stack-band, surface-shift, gap-48]: Transition directly from M1/M2 chapter to recessed M3 bento tray separated by gap-48 without a horizontal hairline.; `borderless-ruled-flow` [stack-band, symmetric-hairline, gap-48]: Follow spacious opening chapter with unframed M1 ruled detail bands below a 1:1 divider.; `pinned-footer-comparison-grid` [stack-band, surface-shift, gap-48]: Pair narrative problem statement above equal-height comparison columns.; `centered-focus-stage` [stack-band, space-only, gap-64]: Conclude product narrative with a single centered conversion gate.
- **Avoid:** Symmetric 50/50 text walls without focal hierarchy or figure-ground contrast between rail and stage; Wrapping the copy rail inside a bordered container when the background surface already holds the hierarchy

#### Concentric Bento Tray (`concentric-bento-tray`, `section`/`showcase`, `M3`)

Recessed M3 bezel tray (bg-bg-sunken + p-4 + rounded-lg) hugging asymmetric bg-surface sheets (gap-4, rounded-md, p-card).
- **Best for:** Feature showcases, capability matrices, theme galleries, and dense multi-tile KPI clusters.
- **Classification:** tier `section` (also fits `panel`), family `showcase` (secondary `analytics`), flow `vertical`
- **Page & scroll:** `page-lg`, density `default`, measure `measure-body`, scroll `document`
- **Topology:** `bento-grid` (`repeat(3, minmax(0, 1fr)) (1..4 columns with 1..4 cell column spans)`), `gap-4`, `items-stretch`, collapse below `900px`
- **Rhythm:** section `gap-32`, block `gap-4`, lockup `gap-4`, pad `p-card`, divider `none`
- **Typography pairings:** `TL3-1`, `TL3-3`
- **Spatial signature:** page-lg, M3 3-col bento grid, p-4 outer bezel + gap-4 tiles, p-card inner sheets, TL3-1/TL3-3
- **Zones:**
  - `outer-tray` (`bg-bg-sunken`, chrome, pad `p-4`): Recessed outer bezel (bg-bg-sunken + 1px subtle border + p-4) tightly framing inner matte tiles.
  - `focal-tile` (`bg-surface`, focal, pad `p-card`, `measure-body`, `TL3-1`, accepts `panel`/`analytics`/`showcase`): Hero bento sheet carrying rich interactive visual or primary feature narrative with concentric md corners.
  - `supporting-tiles` (`bg-surface`, supporting, pad `p-card`, `measure-narrow`, `TL3-3`): Peer asymmetric matte sheets presenting secondary metrics, compact visuals, or short claims.
- **Mixes:** `asymmetric-narrative-chapter` [stack-band, surface-shift, gap-48]: Anchor a recessed M3 bento showcase directly beneath an unframed M1/M2 narrative intro separated by gap-48.; `recessed-metric-well` [nest-inside, surface-shift, gap-4, slot:kpi-tray]: Serve as the top KPI bezel inside a full analytics dashboard stage.; `borderless-ruled-flow` [stack-band, symmetric-hairline, gap-48]: Follow a tight bento showcase with quiet unframed specification rows separated by a 1:1 divider.; `pinned-footer-comparison-grid` [stack-band, surface-shift, gap-48]: Pair visual bento capabilities above standalone plan comparison columns.
- **Avoid:** Mismatched inner and outer corner radii (must step down lg -> md or xl -> lg) or bezel larger than 4px; Uniform 3x3 equal grid squares that lose asymmetric focal hierarchy or card clutter outside the tray

#### Borderless Ruled Flow (`borderless-ruled-flow`, `section`/`configuration`, `M1`)

Unframed vertical sections on bg-bg separated by symmetric 1:1 hairlines (gap-24 + border-t + pt-24) instead of bordered containers.
- **Best for:** Workspace settings, account preferences, multi-section forms, and configuration pages.
- **Classification:** tier `section` (also fits `panel`), family `configuration` (secondary `reading-viewer`), flow `vertical`
- **Page & scroll:** `page-narrow`, density `default`, measure `measure-body`, scroll `document`
- **Topology:** `vertical-stack` (`minmax(0, 1fr)`), `gap-48`, `items-stretch`
- **Rhythm:** section `gap-48`, block `gap-24`, lockup `gap-4`, pad `none`, divider `gap-24 + border-t border-border-subtle pt-24`
- **Typography pairings:** `TL3-2`
- **Spatial signature:** page-narrow, M1 single column, gap-48 sections, 1:1 ruled bands, measure-body, TL3-2
- **Zones:**
  - `section-band` (`bg-bg`, primary, pad `none`, `measure-body`, `TL3-2`): Unframed vertical section sitting directly on canvas separated by symmetric 24px-above / 24px-below 1px hairlines.
  - `inline-row` (`bg-bg`, supporting, pad `none`, `measure-body`, `TL3-2`): Compact single setting or preference row aligned without outer box borders.
- **Mixes:** `asymmetric-narrative-chapter` [stack-band, symmetric-hairline, gap-48]: Introduce an unframed settings or documentation flow after an editorial header band.; `centered-reading-rail` [nest-inside, space-only, gap-32, slot:inline-artifact]: Embed ruled configuration controls inline along a centered reading column.; `recessed-metric-well` [stack-band, surface-shift, gap-48]: Place quota/usage M3 metrics above unframed billing or configuration rules.; `sticky-rail-workspace` [companion-pane, space-only, gap-32]: Use borderless ruled form sections as the left primary flow alongside a sticky summary sheet.; `centered-focus-stage` [stack-band, space-only, gap-48]: Pair multi-step setup inside a focused stage before expanding into full ruled preferences.
- **Avoid:** Boxing every settings section or form group in bordered surface containers when hairlines suffice; Adding a top hairline without symmetric gap-24 above and pt-24 below (violates BL3)

#### Recessed Metric Well (`recessed-metric-well`, `section`/`analytics`, `M2/M3`)

Wide analytics stage pairing an M3 KPI tray (tabular-nums) with standalone M2 chart sheets and a light-header data grid.
- **Best for:** Analytics dashboards, billing overviews, usage telemetry, and financial summaries.
- **Classification:** tier `section`, family `analytics` (secondary `ledger`), flow `vertical`
- **Page & scroll:** `page-xl`, density `default`, measure `none`, scroll `document`
- **Topology:** `vertical-stack` (`minmax(0, 1fr)`), `gap-48`, `items-stretch`
- **Rhythm:** section `gap-48`, block `gap-24`, lockup `gap-4`, pad `p-card`, divider `none`
- **Typography pairings:** `TL3-3`, `TL3-4`
- **Spatial signature:** page-xl, M3 p-4/gap-4 kpi-tray + M2 gap-24 chart/data sheets, TL3-3 stat + TL3-4 grid
- **Zones:**
  - `kpi-tray` (`bg-bg-sunken`, focal, pad `p-4`, `TL3-3`, accepts `panel`/`analytics`): M3 recessed horizontal metric bezel holding light-weight tabular KPI figures and deltas.
  - `chart-sheet` (`bg-surface`, primary, pad `p-card`): Standalone matte visualization canvas using semantic category colors strictly for data series.
  - `data-grid` (`bg-surface`, supporting, pad `p-card`, `TL3-4`, accepts `panel`/`collection`/`ledger`): Structured tabular breakdown with light header row and 1px horizontal row dividers.
- **Mixes:** `filterable-collection-index` [stack-band, surface-shift, gap-48]: Follow top-level M3 telemetry trays with a filterable M1/M2 operational records band.; `chronological-activity-spine` [stack-band, surface-shift, gap-48]: Append an unframed M1 event spine beneath telemetry summaries.; `concentric-bento-tray` [contains, surface-shift, gap-4, slot:kpi-tray]: Compose asymmetric KPI + chart sub-tiles inside the top recessed tray.; `borderless-ruled-flow` [stack-band, surface-shift, gap-48]: Pair quota telemetry above unframed billing or threshold rules.; `contextual-product-shell` [nest-inside, pane-hairline, slot:work-stage]: Host recessed telemetry stage inside the center work-stage of a full workspace chrome.
- **Avoid:** Rendering raw HTML numbers without tabular-nums on KPI tiles or numeric data columns; Painting data-grid column headers with heavy sunken background fills instead of light 1px bottom dividers

#### Pinned-Footer Comparison Grid (`pinned-footer-comparison-grid`, `section`/`comparison`, `M2`)

Equal-height M2 matte columns in an auto-fit grid with top-ruled action footers horizontally aligned along the bottom edge.
- **Best for:** Plan tiers, model comparisons, review options, template pickers, and tier matrices.
- **Classification:** tier `section`, family `comparison` (secondary `narrative`), flow `vertical`
- **Page & scroll:** `page-lg`, density `default`, measure `measure-narrow`, scroll `document`
- **Topology:** `uniform-grid` (`repeat(auto-fit, minmax(17.5rem, 1fr))`), `gap-24`, `items-stretch`
- **Rhythm:** section `gap-48`, block `gap-24`, lockup `gap-16`, pad `p-card`, divider `none`
- **Typography pairings:** `TL3-1`, `TL3-3`
- **Spatial signature:** page-lg, auto-fit 17.5rem+ M2 grid, gap-24, p-card, bottom-pinned divided footers, TL3-1/TL3-3
- **Zones:**
  - `peer-sheet` (`bg-surface`, primary, pad `p-card`, `measure-narrow`, `TL3-1`): Standalone matte comparison sheet framing tier headline, price figure, and feature list.
  - `pinned-footer` (`bg-surface`, focal, pad `p-card`, `TL3-3`): Bottom-locked footer carrying a single solid primary CTA on the recommended tier and quiet secondary triggers elsewhere.
- **Mixes:** `asymmetric-narrative-chapter` [stack-band, surface-shift, gap-48]: Place comparison columns beneath a narrative framing band separated by gap-48.; `concentric-bento-tray` [stack-band, surface-shift, gap-48]: Follow tier sheets with a recessed M3 feature matrix tray.; `sticky-rail-workspace` [stack-band, surface-shift, gap-48]: Transition from tier comparison selection straight into a sticky checkout flow.; `recessed-metric-well` [stack-band, surface-shift, gap-48]: Pair usage summary tiers with comparison upgrade cards.
- **Avoid:** Nesting bordered sheets inside peer sheets or placing solid high-contrast CTAs on every column simultaneously; Allowing unconstrained media heights or variable bullet counts to desynchronize footer baselines

#### Contextual Product Shell (`contextual-product-shell`, `app-frame`/`navigation-frame`, `M2`)

Full-viewport compact multi-pane workbench dividing an open central work stage from crisp 248px nav and 320px inspector rails.
- **Best for:** Design editors, code-review studios, visual builders, and multi-pane IDEs.
- **Classification:** tier `app-frame`, family `navigation-frame` (secondary `authoring`), flow `fixed`
- **Page & scroll:** `full`, density `compact`, measure `none`, scroll `independent-panes`
- **Topology:** `tri-pane` (`248px minmax(0, 1fr) 320px`), `gap-0`, `items-stretch`, collapse below `900px`
- **Rhythm:** section `gap-24`, block `gap-8`, lockup `gap-2`, pad `p-16`, divider `none`
- **Typography pairings:** `TL3-2`, `TL3-4`
- **Spatial signature:** full, compact, 248px + 1fr + 320px shell, independent single scroll panes (PL4), TL3-2/TL3-4
- **Zones:**
  - `top-chrome` (`bg-bg`, chrome, pad `p-12`): Compact top workspace bar hosting context switcher, global search trigger, and primary publish action.
  - `navigation-pane` (`bg-bg`, supporting, pad `p-12`, `TL3-2`, accepts `panel`/`navigation-frame`/`collection`): Tree or workspace hierarchy rail with independent vertical scroll.
  - `work-stage` (`bg-bg`, focal, pad `p-16`, accepts `section`/`panel`): Open M1 central workspace stage framing canvas, code diff, telemetry, or multi-column board.
  - `inspector-pane` (`bg-surface`, supporting, pad `p-16`, `TL3-4`, accepts `panel`/`record-detail`/`review-triage`/`messaging`/`reading-viewer`): Compact property inspector with dense 28px/32px controls and tabular numerals.
- **Mixes:** `centered-reading-rail` [contains, pane-hairline, slot:inspector-pane]: Host an agent session transcript rail inside the inspector pane or center stage alongside the workbench.; `master-detail-split` [contains, pane-hairline, slot:work-stage]: Swap the central stage for a split review queue when navigating workspace issues.; `recessed-metric-well` [contains, space-only, gap-24, slot:work-stage]: Render live telemetry inside the main work-stage when switching to workspace metrics.
- **Avoid:** Creating nested conflicting scrollbars inside panes instead of giving each pane min-h-0 flex-1 overflow-y-auto; Using relaxed 40px controls and bloated 24px+ padding inside dense compact inspector rails

#### Centered Reading Rail (`centered-reading-rail`, `section`/`reading-viewer`, `M1/M2`)

Single centered 68ch reading column aligning prose, agent transcripts, inline tool blocks, and diffs to one optical scan line.
- **Best for:** Agent sessions, technical articles, changelogs, and long-form reviews.
- **Classification:** tier `section` (also fits `panel`), family `reading-viewer` (secondary `narrative`), flow `vertical`
- **Page & scroll:** `page-narrow`, density `default`, measure `measure-prose`, scroll `document`
- **Topology:** `vertical-stack` (`minmax(0, 68ch)`), `gap-32`, `items-stretch`
- **Rhythm:** section `gap-32`, block `gap-16`, lockup `gap-4`, pad `p-card`, divider `none`
- **Typography pairings:** `TL3-1`, `TL3-2`
- **Spatial signature:** page-narrow, measure-prose (68ch), gap-32 turns, M1 prose + M2 inline artifacts, TL3-1/TL3-2
- **Zones:**
  - `reading-column` (`bg-bg`, primary, pad `none`, `measure-prose`, `TL3-1`): Unframed single-column prose, changelog narrative, or conversational turns pinned to measure-prose (68ch).
  - `inline-artifact` (`bg-surface`, focal, pad `p-card`, `measure-prose`, `TL3-2`, accepts `panel`/`reading-viewer`/`configuration`/`showcase`/`analytics`): Grounded matte block elevating interactive tool calls or inline approvals without modal interruption.
- **Mixes:** `contextual-product-shell` [companion-pane, pane-hairline]: Dock the reading rail inside an outer workspace shell with file tree or inspector panes.; `chronological-activity-spine` [contains, space-only, gap-24, slot:inline-artifact]: Embed structured execution steps inline between conversational prose turns.; `sticky-rail-workspace` [companion-pane, space-only, gap-32]: Add a sticky outline rail alongside long technical articles.; `borderless-ruled-flow` [stack-band, symmetric-hairline, gap-32]: Follow a long-form brief with unframed configuration rows.
- **Avoid:** Allowing conversational turns or prose blocks to stretch wide past measure-prose (68ch); Interrupting the inline scan flow with blocking modal overlays for routine single-step approvals

#### Centered Focus Stage (`centered-focus-stage`, `solo-screen`/`configuration`, `M1/M2`)

Optically centered viewport stage isolating one verification, sign-in, or multi-step wizard sheet inside measure-narrow (45ch).
- **Best for:** Authentication, OTP verification, multi-step onboarding wizards, invite acceptance, and empty-workspace activation.
- **Classification:** tier `solo-screen` (also fits `section`), family `configuration` (secondary `narrative`), flow `fixed`
- **Page & scroll:** `page-narrow`, density `spacious`, measure `measure-narrow`, scroll `viewport-stage`
- **Topology:** `centered-focus` (`minmax(0, 45ch)`), `gap-24`, `items-center`
- **Rhythm:** section `gap-32`, block `gap-24`, lockup `gap-4`, pad `p-card`, divider `none`
- **Typography pairings:** `TL3-1`, `TL3-2`
- **Spatial signature:** viewport-stage, optical center, M2 focus-sheet (measure-narrow 45ch, p-card), spacious gap-24, TL3-1/TL3-2
- **Zones:**
  - `stage-backdrop` (`bg-bg`, chrome, pad `p-24`): Calm distraction-free neutral backdrop isolating one high-focus interaction.
  - `focus-sheet` (`bg-surface`, focal, pad `p-card`, `measure-narrow`, `TL3-1`, accepts `panel`/`configuration`/`ledger`): Single centered matte frame holding sign-in fields, verification code cells, multi-step progress, or empty activation.
- **Mixes:** `borderless-ruled-flow` [contains, symmetric-hairline, gap-24, slot:focus-sheet]: Separate optional secondary account recovery links beneath a primary auth form with a 1:1 divider.; `asymmetric-narrative-chapter` [stack-band, space-only, gap-48]: Anchor an unframed narrative chapter above an interactive activation stage.; `sticky-rail-workspace` [stack-band, surface-shift, gap-48]: Hand off completed workspace creation cleanly to plan/checkout confirmation.
- **Avoid:** Stretching authentication or wizard fields wider than measure-narrow (45ch); Placing competing high-emphasis solid actions inside the single focus gate

#### Master-Detail Split (`master-detail-split`, `app-frame`/`review-triage`, `M1/M2`)

Full-bleed 320px/1fr dual-pane split separating an unboxed scannable index rail from an independently scrolling matte detail canvas.
- **Best for:** Inboxes, support ticket queues, issue triage, run review queues, CRM contact browsers, and notifications.
- **Classification:** tier `app-frame` (also fits `section`), family `review-triage` (secondary `record-detail`, `messaging`), flow `fixed`
- **Page & scroll:** `full`, density `default`, measure `measure-body`, scroll `independent-panes`
- **Topology:** `dual-weighted` (`minmax(20rem, 22.5rem) minmax(0, 1fr)`), `gap-0`, `items-stretch`, collapse below `900px`
- **Rhythm:** section `gap-24`, block `gap-16`, lockup `gap-4`, pad `p-card`, divider `gap-24 + border-t border-border-subtle pt-24`
- **Typography pairings:** `TL3-2`, `TL3-4`
- **Spatial signature:** full, 320px-360px bg-bg index-rail + 1fr bg-surface detail-canvas (PL4 dual scroll), TL3-2/TL3-4
- **Zones:**
  - `index-rail` (`bg-bg`, supporting, pad `p-12`, `TL3-2`): Dense unboxed row index with quiet active selection fill, status indicator, and single scroll owner.
  - `detail-canvas` (`bg-surface`, focal, pad `p-card`, `measure-body`, `TL3-2`, accepts `panel`/`section`/`record-detail`/`review-triage`/`reading-viewer`/`messaging`): Primary matte reading and decision canvas featuring item header, primary action bar, and hairline-ruled detail bands.
- **Mixes:** `chronological-activity-spine` [contains, symmetric-hairline, gap-24, slot:detail-canvas]: Render the selected item execution log or reply history inside detail-canvas beneath a 1:1 divider.; `filterable-collection-index` [companion-pane, space-only, gap-16, slot:index-rail]: Pair compact filter controls with the index-rail without card wrappers.; `contextual-product-shell` [nest-inside, pane-hairline, slot:work-stage]: Mount inside the main workspace chrome work-stage when paired with a far-left navigation rail.; `centered-reading-rail` [contains, space-only, gap-24, slot:detail-canvas]: Constrain long-form comments or agent threads inside detail-canvas to comfortable prose measure.
- **Avoid:** Wrapping every item inside the master index-rail in standalone bordered boxes instead of subtle selection tint on bg-bg; Creating nested double scrollbars instead of independent single scroll containers per pane (PL4)

#### Filterable Collection Index (`filterable-collection-index`, `section`/`collection`, `M1/M2`)

Operational directory contrasting an unframed M1 search/filter toolbar above a light-header M2 matte data surface and pagination bar.
- **Best for:** Order tables, member directories, project lists, asset inventories, and filterable management screens.
- **Classification:** tier `section` (also fits `panel`), family `collection` (secondary `pipeline`), flow `vertical`
- **Page & scroll:** `page-xl`, density `default`, measure `none`, scroll `document`
- **Topology:** `header-canvas-footer` (`minmax(0, 1fr)`), `gap-16`, `items-stretch`
- **Rhythm:** section `gap-32`, block `gap-16`, lockup `gap-4`, pad `none`, divider `none`
- **Typography pairings:** `TL3-2`, `TL3-4`
- **Spatial signature:** page-xl, M1 header-toolbar + gap-16 + M2 collection-grid + footer-bar, TL3-2/TL3-4
- **Zones:**
  - `header-toolbar` (`bg-bg`, supporting, pad `none`, `TL3-2`): Open control strip sitting directly on background without a box wrapper, carrying one solid creation CTA.
  - `collection-grid` (`bg-surface`, focal, pad `none`, `TL3-4`, accepts `panel`/`collection`): Clean matte data surface with light border-b column headers, 1px horizontal row dividers, and tabular numbers.
  - `footer-bar` (`bg-bg`, chrome, pad `none`, `TL3-2`): Quiet bottom summary count and page navigation bar aligned below the collection.
- **Mixes:** `recessed-metric-well` [stack-band, surface-shift, gap-48]: Place recessed M3 KPI summaries above the operational directory only when top-level aggregates are requested.; `master-detail-split` [companion-pane, pane-hairline]: Open a trailing slide-over or split detail canvas when inspecting a selected directory record.; `sticky-rail-workspace` [companion-pane, space-only, gap-24]: Pair collection results with a sticky summary or facet filter sidebar on wide screens.; `borderless-ruled-flow` [stack-band, symmetric-hairline, gap-48]: Place directory retention settings beneath a horizontal 1:1 divider.
- **Avoid:** Injecting decorative KPI trays above an operational directory when no summary telemetry was requested; Boxing the search and filter toolbar inside an outer matte sheet instead of letting it rest on bg-bg

#### Chronological Activity Spine (`chronological-activity-spine`, `section`/`reading-viewer`, `M1`)

Unframed M1 chronological vertical spine connecting deployments, audit entries, or execution steps with 1px hairlines and tabular timestamps.
- **Best for:** Audit logs, deployment pipelines, incident status pages, release feeds, and agent execution traces.
- **Classification:** tier `section` (also fits `panel`), family `reading-viewer` (secondary `review-triage`, `messaging`), flow `vertical`
- **Page & scroll:** `page-md`, density `default`, measure `measure-body`, scroll `document`
- **Topology:** `gutter-track` (`minmax(0, 1fr)`), `gap-32`, `items-stretch`
- **Rhythm:** section `gap-32`, block `gap-16`, lockup `gap-4`, pad `none`, divider `gap-24 + border-t border-border-subtle pt-24`
- **Typography pairings:** `TL3-2`, `TL3-4`
- **Spatial signature:** page-md, M1 unframed vertical spine, measure-body, gap-32 bands, gap-16 entries, tabular-nums, TL3-2/TL3-4
- **Zones:**
  - `date-band` (`bg-bg`, supporting, pad `none`, `measure-body`, `TL3-2`): Chronological group heading separated from prior days or releases by a symmetric 1:1 hairline.
  - `event-spine` (`bg-bg`, focal, pad `none`, `measure-body`, `TL3-4`): Unframed vertical spine connecting deployment steps, audit events, or execution traces cleanly on background.
- **Mixes:** `recessed-metric-well` [stack-band, surface-shift, gap-48]: Follow uptime or deploy frequency summary metrics with the unframed chronological spine.; `master-detail-split` [nest-inside, symmetric-hairline, gap-24, slot:detail-canvas]: Show chronological step traces inside a selected triage detail canvas.; `sticky-rail-workspace` [companion-pane, space-only, gap-32]: Pair release timeline primary stream with a sticky environment or filter summary rail.; `centered-reading-rail` [nest-inside, space-only, gap-24, slot:inline-artifact]: Embed compact step trace spines inline within long-form postmortems.
- **Avoid:** Boxing every timeline entry into standalone bordered cards instead of connecting nodes along a quiet 1px spine; Omitting tabular-nums on timestamps or painting neutral activity rows with decorative status fills

#### Sticky Rail Workspace (`sticky-rail-workspace`, `section`/`ledger`, `M1/M2`)

Asymmetric sticky-companion split pairing an unframed M1 primary flow against a pinned M2 summary or outline rail offset by shell-header-h.
- **Best for:** Checkout and upgrade flows, documentation pages with sticky outlines, invoice reviews, and resource detail screens.
- **Classification:** tier `section`, family `ledger` (secondary `record-detail`, `configuration`, `reading-viewer`), flow `vertical`
- **Page & scroll:** `page-md`, density `default`, measure `measure-body`, scroll `sticky-companion`
- **Topology:** `sticky-sidebar` (`minmax(0, 1fr) minmax(12.5rem, 20rem)`), `gap-32`, `items-start`, collapse below `1024px`, stickyOffset `var(--cs-shell-header-h, 48px)`
- **Rhythm:** section `gap-48`, block `gap-24`, lockup `gap-4`, pad `p-card`, divider `gap-24 + border-t border-border-subtle pt-24`
- **Typography pairings:** `TL3-1`, `TL3-2`
- **Spatial signature:** page-md, sticky-companion 1fr + 320px/200px, M1 primary-flow + M2 sticky-rail, sticky top-shell-header-h, TL3-1/TL3-2
- **Zones:**
  - `primary-flow` (`bg-bg`, primary, pad `none`, `measure-body`, `TL3-1`, accepts `section`/`panel`): Unframed primary decision, configuration, or long-form content stream resting directly on background.
  - `sticky-rail` (`bg-surface`, focal, pad `p-card`, `measure-narrow`, `TL3-2`, accepts `panel`/`ledger`/`record-detail`/`reading-viewer`): Elevated matte summary, pricing ledger, or sticky outline rail holding itemized totals and the single primary action.
- **Mixes:** `borderless-ruled-flow` [contains, symmetric-hairline, gap-48, slot:primary-flow]: Structure the left primary-flow as unframed M1 ruled bands contrasting cleanly against the right M2 sticky-rail.; `pinned-footer-comparison-grid` [stack-band, surface-shift, gap-48]: Transition from tier selection columns straight into sticky checkout summary.; `chronological-activity-spine` [contains, symmetric-hairline, gap-32, slot:primary-flow]: Display invoice or resource change history inside the primary-flow beside sticky metadata.; `centered-reading-rail` [companion-pane, space-only, gap-32]: Attach a sticky outline rail beside a 68ch documentation column.; `filterable-collection-index` [companion-pane, space-only, gap-24]: Pair line-item collections alongside a sticky summary ledger.
- **Avoid:** Wrapping both primary-flow and sticky-rail in equal-weight matte sheets so neither side holds hierarchy; Omitting shell-header-h sticky top offset or placing overflow-hidden on an ancestor that disables sticky positioning

### Creative Anti-Patterns (9)

| Anti-Pattern | Violates | Symptom | Remedy |
|---|---|---|---|
| **Card Soup** (`card-soup`) | `BL1` | Wrapping every group in a bordered card or nesting cards inside cards. | Escalate boundaries strictly as Space -> Surface -> Hairline; reserve cards for distinct peers. |
| **Double Depth** (`double-depth`) | `GL3` | Combining shadow-edge or a 1px border with shadow-sm/md/lg on the same resting or floating element. | Use shadow-edge only for resting elements and a single elevation shadow only for floating elements. |
| **Proximity Inversion** (`proximity-inversion`) | `SL2` | Inner group gaps equal or exceed outer container gaps, blurring which label owns which control. | Maintain at least a 2x jump ratio across tiers and 4x (4px -> 16px) from lockup to stacked control. |
| **Margin Drift** (`margin-drift`) | `SL1` | Pushing siblings apart with ad-hoc mt-*, mb-*, ml-*, or space-y-* classes. | Move sibling spacing to parent flex/grid gap-* and keep margins strictly to the four legal exemptions. |
| **Flat Size Scaling** (`flat-size-scaling`) | `SZ1` | Growing control height from sm to lg while leaving font size, icon size, or padding static. | Couple height, padding, text role, and icon size across every step of the sizing family. |
| **Multi-Line Centering** (`multi-line-centering`) | `SZ2` | Using items-center on a row whose text wraps, leaving the leading icon floating between lines. | Use items-start and place the icon in a 1lh box aligned to the first line of text. |
| **Multi-Primary Competition** (`multi-primary-competition`) | `CG` | Rendering two or more Button variant="solid" ink actions inside the same viewport band. | Keep one solid primary action per band and step secondary commands down to soft, outline, or ghost. |
| **Raised Active Nav Row** (`raised-active-nav-row`) | `BL1` | Highlighting selected or active sidebar and navigation list rows with pure white bg-surface or bg-surface-raised instead of the muted state layer. | Apply the muted bg-fill-selected state layer for active sidebar and navigation list rows across both light and dark themes. |
| **Decorative Chromaticity** (`decorative-chromaticity`) | `CG` | Applying status or category hues to decorative banners, brand tints, or neutral chrome. | Keep chrome neutral monochrome ink; reserve color exclusively for state (status) and classification (category). |

## Domain G: Page Layout & Shell Policies (PL1-PL6)

App shells, purpose-built page layouts, and core structural primitives share four page-width tokens, fixed shell chrome dimensions, predictable responsive collapse breakpoints, and single-scroll-owner panes.

### Page Layout & Shell Policies (PL1-PL6)

- **PL1 Page Width 4-Tier Tokens:** Constrain centered page content with PageContainer or the four semantic max-w-page-* tokens (max-w-page-narrow 52rem, max-w-page-md 64rem, max-w-page-lg 72rem, max-w-page-xl 80rem) or full for full-bleed workspaces; never write ad-hoc max-w-[Nrem] page wrappers.
- **PL2 Shell Chrome Proportions:** Size persistent shell chrome from the --cs-shell-* tokens (48px sticky header, 60px optional AppShellRail, 220px/248px navigation sidebar, 320px/360px list/grid tracks, 320px inspector, 200px outline rail) so landmarks remain stable across routes.
- **PL3 Responsive Collapse & Gutters:** Collapse layout chrome progressively across four breakpoints: below 720px display typography steps down one tier, below 900px AppShell sidebars collapse into a Sheet and SplitLayout / ResizableSplit stack vertically, below 1024px inspector splits stack when stackBelow="lg", and below 1280px AppShellAside rails hide. Scale horizontal gutters from 16px to 32px in product views and from 24px to 48px in editorial views.
- **PL4 Single Scroll Owner & Sticky Offset Contract:** Give each independent vertical or horizontal region inside a workspace shell a single scroll owner (min-h-0 flex-1 overflow-y-auto, or AppShell with contained=true) to avoid nested double scrollbars. Offset sticky inner headers, rails, and SplitLayout columns by var(--cs-shell-header-h, 48px).
- **PL5 Core Structure vs. Product Composition:** Core @caustic-ui/react ships domain-agnostic Layout Primitives (11) and the unified AppShell. Compose domain-specific workspace shells and page templates in product code from these primitives rather than adding custom shell wrappers.
- **PL6 Grid-Track vs Token Policy:** Custom CSS Grid track templates (grid-cols-[...] and grid-rows-[...]) are legitimate for proportional pane splits and asymmetric columns, while container max-widths, paddings, and gaps must use PageContainer and semantic tokens (max-w-page-*, p-*, gap-*).

### Page Width Tokens

| Token | Size (rem) | Size (px) | Use Case |
|---|---|---|---|
| `page-narrow` | `52rem` | `832px` | Settings forms, single-column wizards, status pages, and focused reading flows. |
| `page-md` | `64rem` | `1024px` | Activity feeds, checkout flows, and moderate two-column product screens. |
| `page-lg` | `72rem` | `1152px` | Resource detail views, pricing comparisons, documentation guides, and editorial chapters. |
| `page-xl` | `80rem` | `1280px` | Executive dashboards, telemetry stages, data collections, and marketplace galleries. |
| `full` | `100%` | `100%` | Full-bleed workspace shells, kanban boards, calendars, and workbenches. |

### Shell Chrome Dimensions

| Token | CSS Variable | Size (px) | Role |
|---|---|---|---|
| `shell-header-h` | `--cs-shell-header-h` | 48px | Sticky application top bar and AppShellSidebarHeader baseline height. |
| `shell-rail` | `--cs-shell-rail` | 60px | Optional far-left product or organization icon rail via AppShellRail. |
| `shell-sidebar-sm` | `--cs-shell-sidebar-sm` | 220px | Compact AppShellSidebar width and secondary navigation rail. |
| `shell-sidebar-md` | `--cs-shell-sidebar-md` | 248px | Standard AppShellSidebar width and AutoGrid small card minimum width. |
| `shell-list` | `--cs-shell-list` | 320px | Standard AutoGrid medium item width and master list pane width. |
| `shell-list-lg` | `--cs-shell-list-lg` | 360px | Wide AutoGrid large item width and spacious list pane width. |
| `shell-inspector` | `--cs-shell-inspector` | 320px | Trailing inspector width in AppShellAside (width="inspector") and SplitLayout rails. |
| `shell-toc` | `--cs-shell-toc` | 200px | Sticky on-this-page outline width in AppShellAside (width="toc") and SplitLayout (ratio="main-toc"). |
