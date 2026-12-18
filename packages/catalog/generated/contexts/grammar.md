# Caustic Design Grammar (v2.0.0)

> Typed generative grammar for Caustic interfaces: one section per design domain, plus page layout and shell policies.

This file is generated from `@caustic-ui/catalog` (`generated/bundles/grammar.json`). Run `npx @caustic-ui/cli tokens --values` for semantic color, elevation, and motion values.

## Domain A: Boundary & Surface Law (BL1-BL3)

### BL1: Boundary Escalation

> Checks: `geometry-boundary-double` advisory, `layout-card-in-card` error.

- **Escalation order:** `space` -> `surface` -> `hairline`
- **Rule:** Separate content using the weakest sufficient boundary signal in order: Space -> Surface -> 1px Hairline. Never combine redundant boundaries for the same grouping.
- Do not add a default outline border to a resting bg-surface sheet sitting on bg-bg; surface contrast already defines the boundary.
- Do not nest a bordered card inside another card.
- Do not combine a resting hairline edge with a floating drop shadow on the same element.
- Do not stack border and recessed fill emphasis on the same control: SegmentedControl soft uses a borderless recessed track with a flat thumb (zero thumb shadow or ring), outline uses a bordered transparent track, and ghost is bare trackless; Button and IconButton keep soft, outline, and ghost visually distinct.
- Never highlight selected or active sidebar and navigation list rows with pure white bg-surface or bg-surface-raised; always use the muted bg-fill-selected state layer across light and dark themes.

### BL2: 3-Mode Surface-Gap Inversion Matrix

> Checks: `layout-section-gap` warning.

Higher framing tightness inverts external gaps: unframed content breathes with wide gaps, standalone matte cards use medium gaps, and framed bento trays collapse bezel and tile gaps to 4px while keeping generous 24px internal sheet padding.

| Mode | Surfaces | Outer Bezel | Gap | Inner Pad | Concentric |
|---|---|---|---|---|---|
| **M1 Unframed** | bg-bg | none | gap-24 (block) / gap-48 (section) | none | n/a |
| **M2 Standalone Matte** | bg-surface on bg-bg | none | gap-16 (grid) / gap-24 (editorial) | 24px (`p-card`) | md (14px) |
| **M3 Framed Bento Shell** | bg-bg-sunken + 1px border-subtle tray wrapping bg-surface sheets | 4px (`p-4`) | gap-4 | 24px (`p-card`) | outer - 4px = inner (lg 18px -> md 14px, xl 24px -> lg 18px) |

### BL3: Hairline Governance

> Checks: `layout-hairline-padding` advisory.

- **Symmetric band divider:** Separate equal vertical bands with 1:1 optical symmetry: 24px gap before the rule and 24px top padding after the rule. (`gap-24 + border-t border-border-subtle pt-24`).
- **Resting card borders:** Resting bg-surface cards on bg-bg carry no default outline border; apply shadow-edge only when a resting sheet sits on a same-luminance surface.
- **Table headers:** Do not paint table headers with a heavy bg-bg-sunken fill; keep the header light and separate it from rows with a single 1px border-border-subtle bottom rule.

## Domain B: Spatial Decision Matrix & Jump Ratio (SL1-SL4)

### SL1: Role Separation & Legal Margin Exemptions

> Checks: `layout-sibling-margin` warning.

Separate sibling elements exclusively with parent gap utilities (flex/grid gap-*). Padding belongs to containers; margin is reserved strictly for the four legal exemptions.

- **Forbidden sibling utilities:** `mt-*`, `mb-*`, `ml-*`, `ms-*`, `mr-*`, `me-*`, `space-y-*`, `space-x-*`
- **Four legal margin exemptions:**
  - **reset** (`m-0, mx-0, my-0`): Explicitly zero inherited browser or prose element margins.
  - **auto** (`mx-auto, ml-auto, ms-auto, mr-auto, me-auto, mt-auto`): Horizontal centering or pushing trailing controls to the opposite rail edge.
  - **negative-bleed** (`-mx-*, -mb-*, -mt-*, -mr-*, -ms-*, -me-*`): Optical bleed for divided footers, hairline alignment, and full-bleed dividers.
  - **design-allow** (`Documented geometry exceptions in designAllow`): Audited internal component geometry offsets that cannot be expressed as flex/grid gaps.

### SL2: Minimum Jump Ratio

> Checks: `layout-proximity` warning.

- **Minimum tier jump:** >= 2x across adjacent hierarchy tiers.
- **Lockup-to-control jump:** 4x (gap-4 (label + description) -> gap-16 (stacked input or content block)).
- **Rule:** Every step up in structural hierarchy increases separation by at least 2x so grouping reads instantaneously; a text lockup stepping to a stacked input or content block jumps 4x (4px -> 16px).

### SL3: Canonical Relationship-to-Token Decision Table

> Review: Picking the row is a layout judgement; its values are checked by SL4.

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

> Checks: `layout-polar-ladder` warning, `token-literal` error.

Use only the 10-step canonical ladder (0, 4, 8, 12, 16, 24, 32, 48, 64, 96) for layout gaps and paddings; intermediate steps exist only for audited micro-geometry inside primitives.

- **Canonical 10-step ladder (px):** `0`, `4`, `8`, `12`, `16`, `24`, `32`, `48`, `64`, `96`
- **Semantic gap aliases:** `none` 0px, `xs` 4px, `sm` 8px, `md` 12px, `lg` 16px, `xl` 24px, `2xl` 32px, `3xl` 48px, `4xl` 64px, `5xl` 96px
- **Unified surface paddings:** `card-sm` 16px, `card` 24px, `panel` 24px, `section` 48px, `section-lg` 64px, `page` 48px, `pad-control-x` 12px, `pad-control-y` 6px

## Domain C: Sizing & Density Law (SZ1-SZ2)

### SZ1: 4-Family Screen Sizing & Density Scale

> Checks: component source only.

Each component family scales height, horizontal padding, text role, and icon size together so sizes stay visually proportional.

| Family | Scale | Default | Compact Delta | Notes |
|---|---|---|---|---|
| **Field & Button** | `xs` 28px, `sm` 32px, `md` 36px, `lg` 40px | `md` | -4px | Buttons share the 28/32/36/40 ladder (md=36px; compact 24/28/32/36). Input and field family controls (Input, Textarea, Select, Combobox, NumberField, NumberStepper, TagInput, DatePicker, PickerTrigger) use sm 32, md 36, lg 40 (compact 28/32/36) in outline, soft, or ghost variants. SegmentedControl uses 2px track padding with outer heights matching 28/32/36/40 (soft default, outline, or ghost; zero thumb shadow or ring). ToggleGroup (soft default or ghost) and ButtonGroup share p-2 track padding with 24/28/32/36 item sizes. Large controls step up text and icon together (text-prose + size-icon-lg). |
| **Static Badge** | `xs` 20px, `sm` 24px, `md` 28px, `lg` 32px | `xs` | n/a | Non-interactive status, count, and category pills; never used as clickable filters. |
| **Interactive Chip** | `xs` 24px, `sm` 28px, `md` 32px, `lg` 36px | `sm` | n/a | Interactive filter, toggle, and removable chips; xs starts at 24px to satisfy the interactive hit-target floor. |
| **Row (List & Table)** | `xs` 28px, `sm` 32px, `md` 36px, `lg` 40px, `xl` 44px, `2xl` 48px | `md` | -4px | Table, list, and option rows default to row-md (36px) matching 14/20 body text and the 36px md trigger height. Menu, NavList, and ListRowButton option rows step xs 28, sm 32, md 36, lg 40 (while field-backed Select and Combobox follow the sm 32 / md 36 / lg 40 field ladder); Timeline selectable rows use a single canonical solid inverted look (no variant prop); data-density="compact" steps every row down 4px (24/28/32/36/40/44). |

### SZ2: Icon Box Alignment, Stroke Scaling, Hit Target Floor & Box-Sizing

> Review: Measured in a browser by the geometry suite of this repository.

- **Icon scale:** `xs` 12px, `sm` 14px, `md` 16px, `lg` 20px, `xl` 24px
- **Icon box:** Wrap leading and trailing icons next to text in a 1lh box (h-[1lh]) so the glyph centers optically on the text cap height. Scale 24x24 icon strokes proportionally (1.5 for default and muted = 1.0px at 16px; 1.85 or Optical Solid for selected; never non-scaling-stroke) so dense glyphs stay crisp without merging at 12-16px.
- **Multi-line alignment:** Use items-start whenever accompanying text can wrap to multiple lines; reserve items-center strictly for single-line controls.
- **Hit target floor:** >= 24px
- **Box sizing:** `box-sizing: border-box`

## Domain D: Typography & Pairing Grammar (TL1-TL4)

### TL1: 12px-Floor 10-Step UI Scale & Responsive Step-Down

> Checks: `token-unknown-class` error, `token-literal` error.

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

> Checks: `typo-semibold-banned` warning, `typo-placeholder-token` warning, `geometry-slot-override` warning.

- **Regular (400, `font-normal`):** Display roles, section headings, body copy, prose, stat values, and table data cells.
- **Medium (500, `font-medium`):** Control labels, title-sm subheadings, KPI eyebrows, table headers, and interactive row labels.
- **Banned weights:** `font-semibold`, `font-bold`, `font-extrabold`, `font-black`
- **Ink hierarchy:** `text` (Primary titles, active labels, values, and primary icons.) -> `text-secondary` (Descriptions, supporting subtitles, table headers, and secondary labels.) -> `text-tertiary` (Timestamps, counts, footnotes, and quiet metadata.) -> `text-placeholder` (Empty input and picker placeholders (placeholder:text-text-placeholder).) -> `text-disabled` (Disabled controls and non-interactive unavailable labels.)
- **Slot color ownership:** Never override child slot ink from an ancestor via invasive selectors such as [&_[data-slot=...]]:text-text; every slot owns its own semantic text token.

### TL3: 4 Canonical Typographic Pairing Formulas

> Review: A composition choice; its sizes and inks are checked by TL1 and TL2.

Pair hierarchy through size and ink contrast rather than heavy weights.

| Code | Pairing | Primary Slot | Secondary / Supporting | Gap Rule |
|---|---|---|---|---|
| `TL3-1` | **Editorial 2-Tone** | text-display / text-title-lg / text-title font-normal text-text text-balance | Same or one-step smaller role, font-normal text-text-secondary text-pretty | gap-0 (zero gap; line-height provides the cadence) |
| `TL3-2` | **Label + Description Lockup** | text-body font-medium text-text | text-small font-normal text-text-secondary text-pretty | gap-4 lockup (compact: gap-2); gap-16 before stacked controls |
| `TL3-3` | **KPI / Metric Card** | text-stat font-normal tabular-nums text-text | Eyebrow: text-small font-medium text-text-secondary; Delta/meta: text-small font-normal text-text-tertiary + optional Badge size="xs" | gap-4 eyebrow-to-stat or gap-16 card internal stack inside p-card (24px) |
| `TL3-4` | **Data Table** | Cells: text-body font-normal text-text (numeric cells add tabular-nums) | Headers: text-caption font-medium text-text-secondary on light surface; Sub-labels: text-small font-normal text-text-tertiary | Row height row-md (36px), compact 32px; 1px border-border-subtle row dividers |

### TL4: Wrapping, Ligatures, Measure, Tracking & Hangul

> Checks: `typo-heading-balance` advisory, `typo-kicker-tracking` warning, `typo-stat-tabular` warning, `typo-raw-measure` warning.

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

> Checks: `geometry-container-full-radius` warning, `token-literal` error, `token-unknown-class` error.

- **Squircle scaling:** 1.65x under `corner-shape: squircle`, 0.941x circular fallback.
- **Base radii:** `none` 0px, `xs` 6px, `sm` 10px, `md` 14px, `lg` 18px, `xl` 24px, `full` full pill
- **Full pill rule:** General interactive controls (Button, IconButton, Pagination, Tabs soft, Breadcrumb soft) default to radius="md" (squircle; Breadcrumb ghost defaults to radius="sm"); rounded-full is opt-in on single-piece controls and stays the default on pill/circular items (Badge, Chip, Avatar, Switch, Radio). Multi-child containers cap at block radii (none through xl).

### GL2: Concentric Inner Radius & Nesting

> Review: Measured in a browser by the geometry suite of this repository.

- **Formula:** innerRadius = outerRadius - bezel (step down one radius token per padded nesting layer)
- **Concentric inner radius map:** `none` -> `none`, `xs` -> `xs`, `sm` -> `xs`, `md` -> `sm`, `lg` -> `md`, `xl` -> `lg`, `full` -> `full`
- **Nesting rule:** Nested surfaces and inner tracks step down one radius token per padded layer (outer - bezel = inner) and inherit corner-shape.

### GL3: Single Depth Cue & Overlay-Only Default Shadow

> Checks: `geometry-depth-double` error.

- **Rule:** An element carries at most one depth cue in a given state: resting shadow-edge (or inset-ring) XOR floating shadow-sm / shadow-md / shadow-lg. Only overlay/floating components (Toast, Popover, Menu, Dialog, Sheet, Tooltip, FloatingBar, Select popup, Combobox popup, CommandPalette popup, DatePicker popup, ColorPicker popup, AgentRequest review) default to shadow >= sm (Tooltip applies shadow-sm internally without a shadow prop); inline shadow-surface components with a shadow prop (Card, WellCard, SidePanel, standalone Calendar, ThemeGallery, Accordion, ChoiceTiles, PropertyStack, StackRow) default to shadow="none", while Composer and ScrollRail carry no resting drop shadow and expose no shadow prop (color/canvas drag thumbs keep --cs-elevation-thumb for contrast over arbitrary gradients).
- **Resting cue:** shadow-edge (1px inset border-subtle hairline)
- **Floating cues:** `shadow-sm`, `shadow-md`, `shadow-lg`

## Domain F: Creative Composition Grammar (CG)

### Mood Invariants (5)

1. **Monochrome ink first.** Chrome is neutral gray and emphasis is inverse ink (surface-inverse + text-inverse). Chromatic hues appear only for status or category meaning. Checks: `compose-decorative-button-tone` warning, `token-unknown-class` error.
2. **Emphasis budget.** At most one Button solid ink action per viewport band. Reserve variant="solid" for primary CTAs (Button, IconButton), Toast surface, and ColorPicker popup surface; non-CTA display and inspector primitives (including AgentRequest with soft, outline, or ghost) use soft, outline, or ghost, while single-design components (FloatingBar, Calendar, SidePanel, Timeline, Progress, Separator, and solid-track Slider) expose no variant prop. Button and IconButton support solid (primary ink), soft (matte recessed fill), outline (matte surface with a subtle 1px hairline border), and ghost (quiet bare inline); in light mode balance soft, outline, and ghost cleanly without combining border and fill emphasis on one control. Checks: `compose-multi-primary` warning, `multi-primary-competition` advisory.
3. **Opaque 4-step matte surfaces.** Layer surfaces cleanly across bg-sunken -> bg -> surface -> surface-raised without backdrop blur or translucent chrome noise. Selected or active sidebar and navigation list rows use the muted bg-fill-selected state layer (never pure white bg-surface or bg-surface-raised) across light and dark themes. Checks: `token-unknown-class` error.
4. **1px hairline diagram grammar.** Structural diagrams use 1px vector-effect="non-scaling-stroke", 0.1 4 dotted guides with round caps, and hollow junction nodes filled with their parent surface. Review: Diagram strokes are drawn by hand in SVG; reviewed by eye.
5. **Calm 400/500 typography.** Establish hierarchy through scale, measure, and five-tier ink contrast with regular (400) headings/body and medium (500) labels; never shout with semibold or bold. Checks: `typo-semibold-banned` warning.

### Generative Composition Archetypes (14)

This catalog defines **14** Composition Archetypes across 4 tiers and 14 families. Navigate progressively via the 3-Hop Archetype Knowledge Graph instead of loading the full roster inline:

- **Hop 0 (Super-Graph):** `npx @caustic-ui/cli discover` / MCP `discover_components`
- **Hop 1 (Filter & Graph Walk):** `npx @caustic-ui/cli archetypes --family <f> [--tier t] [--inside id --slot s] [--q terms]` / MCP `list_archetypes`
- **Hop 2 (Compose & Slot Tree):** `npx @caustic-ui/cli compose <id1> <id2…> [--slot s=id]` / MCP `compose_archetypes`

| Family | Count | Primary Tiers | Archetype IDs (sample) |
|---|---:|---|---|
| `analytics` | 1 | section | `recessed-metric-well` |
| `collection` | 1 | section | `filterable-collection-index` |
| `comparison` | 1 | section | `pinned-footer-comparison-grid` |
| `configuration` | 2 | section, solo-screen | `borderless-ruled-flow`, `centered-focus-stage` |
| `entry` | 1 | solo-screen | `credential-entry-surface` |
| `ledger` | 1 | section | `sticky-rail-workspace` |
| `messaging` | 1 | section | `threaded-prompt-stream` |
| `narrative` | 1 | section | `asymmetric-narrative-chapter` |
| `navigation-frame` | 1 | app-frame | `contextual-product-shell` |
| `reading-viewer` | 2 | section | `centered-reading-rail`, `chronological-activity-spine` |
| `review-triage` | 1 | app-frame | `master-detail-split` |
| `showcase` | 1 | section | `concentric-bento-tray` |

### Creative Anti-Patterns (9)

| Anti-Pattern | Violates | Symptom | Remedy | Checks |
|---|---|---|---|---|
| **Card Soup** (`card-soup`) | `BL1` | Wrapping every group in a bordered card or nesting cards inside cards. | Escalate boundaries strictly as Space -> Surface -> Hairline; reserve cards for distinct peers. | Checks: `layout-card-soup` warning, `layout-card-in-card` error. |
| **Double Depth** (`double-depth`) | `GL3` | Combining shadow-edge or a 1px border with shadow-sm/md/lg on the same resting or floating element. | Use shadow-edge only for resting elements and a single elevation shadow only for floating elements. | Checks: `geometry-depth-double` error. |
| **Proximity Inversion** (`proximity-inversion`) | `SL2` | Inner group gaps equal or exceed outer container gaps, blurring which label owns which control. | Maintain at least a 2x jump ratio across tiers and 4x (4px -> 16px) from lockup to stacked control. | Checks: `layout-proximity` warning. |
| **Margin Drift** (`margin-drift`) | `SL1` | Pushing siblings apart with ad-hoc mt-*, mb-*, ml-*, or space-y-* classes. | Move sibling spacing to parent flex/grid gap-* and keep margins strictly to the four legal exemptions. | Checks: `layout-sibling-margin` warning. |
| **Flat Size Scaling** (`flat-size-scaling`) | `SZ1` | Growing control height from sm to lg while leaving font size, icon size, or padding static. | Couple height, padding, text role, and icon size across every step of the sizing family. | Checks: component source only. |
| **Multi-Line Centering** (`multi-line-centering`) | `SZ2` | Using items-center on a row whose text wraps, leaving the leading icon floating between lines. | Use items-start and place the icon in a 1lh box aligned to the first line of text. | Review: Whether text can wrap depends on the content; reviewed by eye. |
| **Multi-Primary Competition** (`multi-primary-competition`) | `CG` | Rendering two or more Button variant="solid" ink actions inside the same viewport band. | Keep one solid primary action per band and step secondary commands down to soft, outline, or ghost. | Checks: `compose-multi-primary` warning, `multi-primary-competition` advisory. |
| **Raised Active Nav Row** (`raised-active-nav-row`) | `BL1` | Highlighting selected or active sidebar and navigation list rows with pure white bg-surface or bg-surface-raised instead of the muted state layer. | Apply the muted bg-fill-selected state layer for active sidebar and navigation list rows across both light and dark themes. | Review: Selected rows are set by state at runtime; reviewed by eye. |
| **Decorative Chromaticity** (`decorative-chromaticity`) | `CG` | Applying status or category hues to decorative banners, brand tints, or neutral chrome. | Keep chrome neutral monochrome ink; reserve color exclusively for state (status) and classification (category). | Checks: `compose-decorative-button-tone` warning. |

## Domain G: Page Layout & Shell Policies (PL1-PL6)

App shells, purpose-built page layouts, and core structural primitives share four page-width tokens, fixed shell chrome dimensions, predictable responsive collapse breakpoints, and single-scroll-owner panes.

### Page Layout & Shell Policies (PL1-PL6)

- **PL1 Page Width 4-Tier Tokens:** Constrain centered page content with PageContainer or the four semantic max-w-page-* tokens (max-w-page-narrow 52rem, max-w-page-md 64rem, max-w-page-lg 72rem, max-w-page-xl 80rem) or full for full-bleed workspaces; never write ad-hoc max-w-[Nrem] page wrappers. Checks: `token-literal` error, `typo-raw-measure` warning.
- **PL2 Shell Chrome Proportions:** Size persistent shell chrome from the --cs-shell-* tokens (48px sticky header, 60px optional AppShellRail, 220px/248px navigation sidebar, 320px/360px list/grid tracks, 320px inspector, 200px outline rail) so landmarks remain stable across routes. Review: Shell chrome sizes come from the shell tokens; reviewed by eye.
- **PL3 Responsive Collapse & Gutters:** Collapse layout chrome progressively across four breakpoints: below 720px display typography steps down one tier, below 900px AppShell sidebars collapse into a Sheet and SplitLayout / ResizableSplit stack vertically, below 1024px inspector splits stack when stackBelow="lg", and below 1280px AppShellAside rails hide. Scale horizontal gutters from 16px to 32px in product views and from 24px to 48px in editorial views. Checks: `css-custom-layout` warning.
- **PL4 Single Scroll Owner & Sticky Offset Contract:** Give each independent vertical or horizontal region inside a workspace shell a single scroll owner (min-h-0 flex-1 overflow-y-auto, or AppShell with contained=true) to avoid nested double scrollbars. Offset sticky inner headers, rails, and SplitLayout columns by var(--cs-shell-header-h, 48px). Review: Nested scroll owners show only in the rendered layout.
- **PL5 Core Structure vs. Product Composition:** Core @caustic-ui/react ships domain-agnostic Layout Primitives (11) and the unified AppShell. Compose domain-specific workspace shells and page templates in product code from these primitives rather than adding custom shell wrappers. Checks: `compose-reinvented` warning.
- **PL6 Grid-Track vs Token Policy:** Custom CSS Grid track templates (grid-cols-[...] and grid-rows-[...]) are legitimate for proportional pane splits and asymmetric columns, while container max-widths, paddings, and gaps must use PageContainer and semantic tokens (max-w-page-*, p-*, gap-*). Checks: `css-custom-layout` warning, `token-literal` error.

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
