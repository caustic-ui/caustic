# @caustic-ui/catalog

## 2.0.0-alpha.4

### Minor Changes

- 1192444: The first title of a public page is `text-display-lg` (48px), so the first window leads. Inside `stacked-section-page`, `plan` and `compose` say so for the first title of the section in `opening`, whichever section that is, with `gap-display-desc` to the text below it in `text-prose`. Every later title over a whole section keeps `text-display` (36px), and nothing changes inside a product.
  
  Below 720px both sizes step down by themselves, to 36px and 30px, so the page needs no size of its own for a narrow window. The title takes up to three lines; what does not fit goes into the text that follows.
  
  In the opening chapter the lead had the size of the headline. Under a title of 48px it is a short text in `text-prose`; in later chapters the two still share one size.
  
  `@caustic-ui/catalog` exports `holdsPageTitle`, and `publicPageHeading` takes `first`.
- 8d7d6dc: **Archetypes are frames, sections and modules, and `plan` says what to put in every slot (breaking).**
  
  A screen has four units. A frame gives the window its places, a section finishes one purpose, a module is one item, and a component is React code. There are 32 archetypes: 5 frames, 10 sections and 17 modules. The ids of the fourteen you know are the same. Each archetype has a nested layout, whose slots say what may stand in them, how many, and what stays when they are empty. Each also has a method: why it has this shape, what to keep, what may vary, and what happens with little, much, long or missing content and in a narrow window.
  
  `caustic plan` gives a frame only when the request needs one, then the sections, and for every slot the first pick with the reason and what else fits. A request about one item gets that module alone. When nothing covers the request, `archetypes` is empty and `near` lists up to three similar ones. `caustic compose` takes modules and components in a slot (`--slot data-grid=table`), and `caustic show <archetype>` prints the layout and the method.
  
  Archetype packs (`CAUSTIC_ARCHETYPE_PACKS`) are read by every command and MCP tool, and each answer names the pack an archetype comes from (`origin`). A pack file that is missing or is not JSON gives an error message, not a stack trace.
  
  What to change from `2.0.0-alpha.3`:
  
  - **CLI and MCP arguments.** `archetypes --tier` is `--unit frame|section|module`, with `--place page|pane|overlay` for sections; what was an `app-frame` or a `solo-screen` is a frame or a section, and a `panel` is a section with `--place pane`. `--topology` is gone. The MCP tool `list_archetypes` has the same arguments, and takes `scroll`, no longer `scrollModel`.
  - **`plan --json`.** `layout`, `components` and `next` replace `byCategory` and `prompts`. The entries of `archetypes` are short, with `unit` and `in`.
  - **`compose --json`.** `sequence` and `slots[].items` hold ids, and the whole archetypes are in `layout`. `layoutPrimitives` is gone, and a diagnostic has `ids` in place of `archetypes`. `compose-frame-in-sequence` replaces `compose-multiple-app-frames`, `compose-app-frame-in-sequence`, `compose-solo-screen-mixed` and `compose-solo-stage-adapted`; `compose-grid-fatigue` replaces `compose-topology-fatigue`.
  - **Bundles.** In `catalog.json`, `docs-catalog.json` and `grammar.json` an archetype has `unit`, `layout` and `method` in place of `tier`, `zones`, `topology` and `rhythm`. `agent-index.json` has a short entry per archetype. `archetype-graph.json` has `slots`, `standsIn` and `families` in place of `slotCompat`, `facets` and `superGraph`.
  - **Your own packs.** Write them as frames, sections and modules; `archetype.schema.json` has every field. A pack in the old form is refused with one line that says what changed, and the rules of the core archetypes apply to packs too.
  - **`@caustic-ui/catalog` functions.** `buildArchetypeGraph` and `composeArchetypes` take a `UnitLibrary` (the archetypes, and the jobs from `jobsByComponent(catalog)`), and `scoreArchetypes` takes the new archetypes.
  - **`@caustic-ui/catalog` names.**
    - `CompositionArchetype` and `CompositionArchetypesSchema` are now `UnitArchetypeSchema`, and the type `CompositionArchetypeGrammar` is `UnitArchetype`.
    - `validateSl2Rhythm`, `validateArchetypeSpaceRoles`, `archetypeSpaceRoleRules` and `validateArchetypeRungs` are one function, `unitProblems(library)`, which checks a whole set and says what to change.
    - `ZONE_SURFACES` and `ZONE_BORDERS` are `BOX_SURFACES` and `BOX_BORDERS`, `ZONE_EMPHASES` is `SLOT_EMPHASES`, and their types follow. `ComposeSlotPlacement` is `ComposePlacement`, and `ArchetypeSlotCompat` is `ArchetypeSlotEntry`.
    - Gone with the old form: `defineArchetype`, `canonicalSignature`, `zoneRung`, `ARCHETYPE_TIERS`, `TOPOLOGY_KINDS`, `FLOW_AXES`, `ZONE_ALIGNS`, `ARCHETYPE_DIVIDER_RULES`, and the types of tiers, zones, topology and rhythm.
  
  New in the data and in `@caustic-ui/catalog`:
  
  - Every catalog entry has `jobs`: what the component can do at a place of a screen, such as `pick-view` or `show-status`, with its main job first. The list is empty for a component that only gives a surface, a layout or a place. `caustic show`, the MCP tool `component_info` and the bundles carry it.
  - `UNIT_ARCHETYPES` holds the archetypes. `slotFits(library, archetype)` lists what can stand in each slot, `placesFor(library, id)` lists every slot something can stand in, and `placementProblems(path, child)` checks one placement.
  - `componentsFor`, `componentChoices` and `JOB_CHOICES` give the components for a job, the order in which to try them and when each is right. `layoutComponent` names the component that builds a group.
- 25d8876: The name, the figure, the facts and the action of `choice-offer` are now its direct children. `Switcher alignParts` lines up direct children, so a price with one more line under it moves the list in every option, not in its own alone. The space between the parts is the same as before.
  
  `plan`, `show` and `compose` now print the space on both sides of a hairline: `pt-divider` below it, and a note when the gap above it is narrower than the divider space.
  
  The mark of an option, such as "Recommended", stands on the line of its name, so the sentence below it is as wide as in the other options. An option no longer has a text measure as its largest width: two options, or a column in a narrow window, fill their space.
- b1711f1: A page built from `plan` has the same space at its sides as every other page, also in a narrow window.
  
  - The header, the body and the footer of `stacked-section-page` are each a `PageContainer` with `width="full"`. Before, `plan` gave the body and the footer `p-page`, which is 64px on each side in spacious density: at 390px only 262px were left for the content, now 342px. The three also start on one line in every window; the header used to start further out.
  - `sticky-rail-workspace` on its own stands in a `PageContainer`. It had no space at its sides, so in a narrow window its text touched the edges.
  - The stage of `contextual-product-shell` has no inset and no scroll of its own when it holds `master-detail-split`, whose panes have both.
  - Sections with backgrounds in turn have the section space above and below only.
  
  `@caustic-ui/catalog` exports `layoutComponentHow`, `standsInPageContainer` and `givesUpScroll`.
- fd14815: **`caustic plan` answers more of what a request says.**
  
  - A slot that takes several kinds of content shows first what the request speaks of: a command, changed code, the files to delete or an amount. Without such a word the order of the slot stays.
  - Under a pick, `plan` names another archetype of the same family that matches almost as well, with what it is best for. A pack may have one for the special case, such as a step that cannot be undone. `plan --json` has them in `others`.
  - The parts a request lists for a page each get their section: "a landing page with a hero, features and pricing" lays out the features and the plans too, in that order. Plans open a pricing page.
  - A listed part without a section, such as testimonials or an FAQ, is named in a note with what to do. So is a section beyond the four archetypes one answer lays out.
  - A number in the request counts: "four plans" lays out four. For more or fewer than a slot holds, the line of the slot says what its archetype does then, and `plan --json` has it in `asked`. What the page width may change to stands beside the width.
  - A chart inside a section that already switches the period no longer gets a switch of its own: the slot says which one around it does this. `plan --json` and `compose --json` have it in `doneBy`.
  
  `@caustic-ui/catalog` exports `fillsForRequest`.
  
  What follows a colon or stands in brackets describes the thing before it: "the price: Free ($0), Team ($24)" asks for a pricing section, not for sections called Free and Team.
- 6533e4f: **`caustic plan` lets the agent choose by meaning when words are not enough.**
  
  `plan` matches the words of a request, which misses long sentences and requests from other trades. When its words pick nothing, it now prints what every archetype is best for, in about 4,000 characters; a library too large for that shows how many each family has, and `archetypes --unit <u> --family <f>` opens one. Choose from it and run `plan "<requirement>" --use <id,...>` for the layout and a pick for every slot. A choice that does not fit together gives the diagnostics of `compose` and exits with 1.
  
  - Every pick says what it is best for, and how to choose another.
  - A second section is added only when it names a part of the request the first one leaves open, so a request about deleting files no longer gets a sign-in form.
  - `caustic archetypes` without filters, or with only `--unit` and `--family`, prints that list. `--json` is as before.
  - MCP: `plan` takes `use`, and `list_archetypes` takes `brief: true`.
  - `plan --json`: `choose`, `choices`, `parts` and `diagnostics` are new, archetypes have `bestFor`, and `near` is only there when the list is folded.
  - `show <archetype> --json` and `component_info` leave out `sampleQueries`; `catalog.json` still has them.
- f2626ce: For two to four options that people compare part by part, such as plans, `plan`, `show`, `compose` and the MCP tools now name `Switcher` with `alignParts` and `threshold="lg"` in place of `AutoGrid`. Prices, lists and actions then start on one line, four options stand in one row, and a narrow container has one column. Galleries, rows of figures and grids with something else in them keep `AutoGrid` or `BentoGrid`. `@caustic-ui/catalog` exports `layoutComponents` and `LAYOUT_COMPONENT_HOW`.
  
  Three slots have a different first pick:
  
  - The small tiles of `concentric-bento-tray` take a feature tile first, then a figure.
  - The evidence of `approval-request` takes facts first, then a list of the things it touches, a command and a diff. The list is new.
  - `site-mark` of `stacked-section-page` takes the mark first, not a list of links.
- 55c07e5: `plan` and `compose` print what may vary in every archetype they lay out, and when. Before, only `show` did, so a choice of shape never reached someone who built from the plan.
  
  A pricing section has a second shape to choose: one recessed tray around all plans with only the recommended one raised, for a page that pushes one plan. A surface for each plan stays the usual shape. On the tray the other actions are `outline`, because a `soft` fill does not show there.
  
  The title of a section is larger on a public page. Inside `stacked-section-page`, `plan` gives the titles over a whole section `text-display` and `gap-display-desc-sm`, and does not name `SectionHeader`, which stops at `text-title-lg`. Inside a product nothing changes. `@caustic-ui/catalog` exports `isPublicPage` and `publicPageHeading`.
  
  `caustic check` accepts padding on `<Card variant="ghost">`, which has none of its own, so a plan without a surface can keep the inset of the raised one beside it.
- 423ce9e: `Switcher` takes `alignParts`: the parts of the items line up across the row. Give three `Card`s the same parts, and the prices, lists and footers start on one line, whatever the descriptions above them wrap to. It replaces a subgrid or a `min-h` written by hand.
  
  The items are the direct children of the `Switcher` (use `asChild` on a `Card` for an `li` or an `article`) and have the same 2 to 6 parts in the same order. With more parts the items keep their own layout. Columns share the width, and `align` and `equalWidth` do not apply. The default is off, and nothing changes without it.

### Patch Changes

- cf77523: `Dialog` and `Sheet` give the focus back when they close, also without a `trigger`. A dialog opened with `open` alone left the focus on the page body, so a keyboard user started again from the top.
  
  Focus returns to the element that had it when the dialog opened. If that element is gone (a deleted row, a menu item), focus goes to the control that opened its menu or popover, else to the first control of the nearest element around it that is left.
  
  **What to change in your code.** Nothing. `onCloseAutoFocus` with `preventDefault()` still decides, and focus that already moved out of the dialog stays there. You can remove code that stored the opener and focused it on close.
- 3ffec88: A `Tooltip` no longer opens for focus that moved on its own. When a `Dialog`, `Sheet` or `Popover` opened and its first control was a help mark, the bubble came up at once and covered the title. The same happened on the trigger when a `Dialog`, `Popover` or `Menu` closed. Tab to the control or point at it, and the tooltip opens as before.
  
  `data-autofocus` now sets the first focus of every `Dialog` and `Sheet`, not only of an alert dialog. Put it on a control, or on a box around it. The text of an input is selected.
  
  **What to change in your code.** Nothing. In a form, put `data-autofocus` on the first field: without it focus starts on the first control, which is often a help mark or the close button.
- 90f5a23: The focus band of a `solid` `Button` or `IconButton`, and of the remove button on a `Composer` image, stands wholly outside the edge. Half of it used to lie on the dark fill, where it did not show. It is still one 2px line without a gap, and every other control keeps the band on its edge. So does the accept button of `CodeDiff`, whose header has no room outside it.
- 8f9c6a4: New icon `FolderGit`: a folder with a branch in it, for a Git worktree or a checked-out repository. `GitBranch` stays the mark of a branch that has no folder of its own. It has the body of the other folder icons and a solid form, and `caustic icons worktree` finds it.
- 3b23ae0: High contrast has one set of rules for every part. In forced colours (Windows high contrast) the colour tokens become system colours: paper is `Canvas`, text and every edge `CanvasText`, what is not available `GrayText`, and what is chosen or focused `Highlight`. Edges and rings drawn as a shadow are kept. This brings back what was lost there: the current `NavList` row, the chosen `ListRowButton`, the highlighted `Menu` item, a pressed `IconButton`, the `Switch`, the bar of `Progress`, radio circles, the edge of `Button`, `Input`, `Select` and number fields, and the edge of cards, lists and tables.
  
  With `prefers-contrast: more` (or `data-contrast="more"`), a control, a chosen item or a highlighted item that showed only by a pale fill draws a line inside its edge, and the edge of an invalid field is as dark as its text. Nothing changes outside these two modes.
  
  New utilities for your own elements: `contrast-edge` (a fill without an edge), `contrast-selected` (a choice drawn without `bg-fill-selected`), `contrast-cursor` (the item under the arrow keys) and `contrast-keep` (a colour that is the content).
  
  **What to change in your code.** Nothing. An element of yours that draws focus with `box-shadow: var(--cs-focus)` now takes the matching outline in forced colours, so a rule you added for that can go. So can a rule that repairs one of the parts above.
- 162dca9: `ListDescription` takes `copyLabel`, so a page in another language names all its copy buttons once: `copyLabel={(term) => ...}`. A `ListDescriptionRow` can still set its own. Unset, the name stays "Copy <term>".
  
  With `valueWrap`, the term shares the baseline of the first line of its value. Beside a `code` value it stood 2px above. The copy button is centred on that first line and no longer makes the row taller.
- c2384f2: A floating `Menu` that is longer than the window stays 8px inside it and scrolls (#147). It used to run past the edge, most often when it opened upward near the bottom, and the items outside could not be reached.
  
  The other floating panels follow the same rule. `Popover`, `Combobox`, `DatePicker` and `ColorPickerPopover` keep 8px to the edge of the window. `DatePicker` and `ColorPickerPopover` scroll when the window is shorter than they are. The popup `Combobox` scrolls only its list, so the search and the footer stay in view.
  
  The arrow keys, Home and End now keep the active option of `Combobox` and `SuggestionList` in view in a list that scrolls.
- 112109a: `Alert` and the header of `SettingsList` keep their text readable in a narrow place, as `SectionHeader` does.
  
  - `Alert`: actions that leave the message less than 160px go under it, on its start line, and wrap if they need to. They used to squeeze the message to one word per line and then cover it. The dismiss button stays on the first line.
  - `SettingsList`: an `end` that does not fit beside the title goes under the description. It used to overlap the title. It now comes after the description in the DOM at every width.
  
  With room for both, they look the same as before.
  
  **What to change in your code.** Nothing, unless you select the inner parts or call `alertVariants`. In `Alert`, `alert-body` and `alert-action` are now inside `alert-row`. In `SettingsList`, `settings-list-end` is now a child of `settings-list-header`. The `both` axis of `alertVariants` is now `dismissible`.
- 244a948: `NavListItem` has `rowActions`: a place at the end of the row for an `IconButton` xs, or a `Menu` with one as its trigger. The actions sit beside the link, not in it. They take the place of `meta` and `count` while the row is hovered, has keyboard focus or has its menu open, and on touch they always show after them. The row keeps its height, its spacing and the width of its label, and the glyph ends where the tail text ends.
  
  A long `NavListItem` name now truncates. It used to widen the list past its container.
  
  **What to change in your code.** Nothing. If you laid a button over a row from a second list item, or pulled rows together with negative margins, pass the button as `rowActions` and remove both.
- 00c3e78: `SectionHeader` keeps its text together in a narrow place. An action that did not fit beside the title used to land between the title and the description. It now goes under the description, 12px below it, and the root has `data-stacked`. A header with room for both looks the same as before.
  
  The action now comes after the description in the DOM at every width, so Tab and screen readers meet the title, the description and then the action.
  
  **What to change in your code.** Nothing, unless you select the inner parts. `section-header-row` is now the box around the text and the action, and `section-header-text` is inside it with the eyebrow, title and description.
- c648789: A `soft` `Button` or `IconButton` in the message or the `action` of a soft `Alert` shows its fill. It had the same wash as the alert and read as plain text. It now rests one step off that wash, as the buttons from `actions` do.

## 2.0.0-alpha.3

### Minor Changes

- b00bf26: **`inset` on `Button` and `IconButton`.** A ghost button has no face at rest, so its label used to look pushed in by its own side padding. `inset="start"`, `"end"` or `"both"` puts the label or the glyph on that edge of the parent, and the hover plate reaches outward instead. The distance is the side padding of the button at its size. The default is `none`, so nothing moves on its own. Solid, soft and outline buttons and toggles ignore it, because their face is visible. Replace a negative margin on a ghost button with `inset`. A parent that clips or scrolls needs side padding at least as wide as that distance plus the focus ring.
  
  **Scroll regions take keyboard focus only when they need it (#149).** `ScrollArea` (and `SidePanel`, which uses it), `CodeBlock`, `CopyLine`, `CodeDiff`, `ToolCallOutput` and `ScrollRail` are a tab stop only while their content overflows and holds nothing operable. With a button, a field or a link inside, Tab goes straight to it, and the arrow keys, Page Up and Page Down still scroll the region from there. This follows content that changes at run time and needs no prop. `CopyLine`, `CodeBlock` and `ToolCallOutput` used to be tab stops even when everything fitted. The focus ring of a scroll region is now a 2px ring inside its own edge; it used to be cut off by the parent.
  
  **Drag handles are legible at rest (#148).** The grip of a reorderable `List` is `text-tertiary` instead of a hairline colour: at least 4.5:1 on every surface in light and dark. It darkens on row hover and again under the pointer; a disabled one uses the disabled colour. `handleSize="lg"` on `List` (or `size` on `ListRowHandle`) draws a 20px grip instead of 16. The separators of a numbered list now start at the title in compact density too (they were 4px off). Remove `[data-slot="list-handle"]` overrides.
  
  **Grammar.** Two new domains, `alignment` and `focus` (`npx @caustic-ui/cli grammar alignment`). AL1: a region has one start edge, and a control without a face lines up by its label or glyph. AL2: content under a title with a leading icon starts on the text column of the title. AL3: stacked regions share a width and a centre line, rows of one list share a height and side padding, and a handle sits on the line it moves. IL1: focus goes only to what can be operated. New anti-patterns: Ghost Offset, Axis Drift and Region Focus. The negative-margin exemption of SL1 now covers only a bleed by the padding of the element itself.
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
- 0d999d8: **A lane of `BranchGraph` keeps its colour.** An automatic lane colour used to follow the place of the lane in the list, so removing or filtering one lane recoloured the ones after it, and the tenth lane repeated the first colour. The graph now gives each lane id the first free hue and keeps it while the graph is mounted, also when the lane leaves and comes back. When more than nine lanes are on screen, the rest are neutral: their name and position tell them apart. Nothing changes on first render with nine lanes or fewer. To keep a colour across screens and reloads, store a hue with the branch and pass it as `color`.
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
- 19ce037: Details from a visual review.
  
  - **`List`** rows at md with a description are 60 high (were 66). Rows without one stay 52.
  - **`NavList`** draws no line beside a nested list; the indent shows the level.
  - **`BentoGrid`** in tray mode and **`WellCard`** have a lighter outline in light. Dark is unchanged. The colour is the new token `--cs-color-tray-edge` (`border-tray-edge`).
  - **The `gap` prop** of `AutoGrid`, `BentoGrid`, `MasonryGrid`, `ScrollRail` and `Switcher` follows density. lg is the space between cards (12, 16, 32 in compact, default and spacious) and xl stays wider than it (16, 24, 48). The default density looks the same.
  - **Two new space roles for display titles.** `gap-display-desc` (16) goes around `text-display-lg` and `gap-display-desc-sm` (8) around `text-display`: the space from an eyebrow to the title and from the title to its description. Other titles keep `gap-title-desc` (4).
- cc81955: **Breaking: `ContextAnalytics` is removed**, with `ContextAnalyticsRound`, `ContextAnalyticsSegment`, their types and their variants. Its scale and layout were fixed: at low use the twelve columns and the composition bar shrank to slivers, and the legend wrapped unevenly in a narrow panel. How to scale and lay out such a chart depends on the app, so the app builds it.
  
  What to build instead:
  
  - **How full the window is:** `<Progress kind="meter" value={used} max={limit} high={threshold} label="Context window" valueText="42k of 200k tokens" />`. It turns to the warning tone at `high` and to danger at `max`.
  - **What fills it:** a list with one row per part: the name, the number and a `Progress` with `tone="category"` and a `category` per part. Set `max` to the used tokens, not to the window, so small shares stay readable. For one stacked bar, use a flex row of spans with `bg-category-blue`, `bg-category-teal`, `bg-category-green` and `bg-category-yellow`.
  - **Use per round:** a row of buttons whose bars scale to the largest round, not to the window. Put the exact number in a `Tooltip` on each button and in its `aria-label`.
  
  Keep the names and numbers in text. The category colours are data colours, and some are under 3:1 on a white surface, so colour alone must not carry the meaning.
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

### Patch Changes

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

## 2.0.0-alpha.2

### Minor Changes

- 96246107: Emit `icons.json` bundle (`iconsPath`, `loadIcons`), add AST-based component API extraction, compact `grammar.md` emission, advisory grammar check rules, `proof`/`conversion`/`entry`/`state` archetype families, and core archetypes `credential-entry-surface` & `threaded-prompt-stream` (14 archetypes total).
- 68d247f2: Add catalog specs and metadata for `Tree`, `Terminal`, `BranchGraph`, `FloatingPanel`, and Wave 1–2 component updates (119 components total).

## 2.0.0-alpha.1

### Patch Changes

- 885d569: The size texts of `accordion`, `agent-request`, `alias-chain`, `caption`, `section-header`, `textarea`, `tooltip`, `well-card` and `list-description` state the sizes the components build (for example Accordion rows md 48 and lg 56, Caption md 14 / 20, Tooltip padding 4 and 8 at xs). A test now checks every size text in the catalog for numbers its component cannot produce.
- 34233af: The `table`, `card`, `message` and `popover` size texts state the sizes the variants build (for example Table rows sm 36, md 44, lg 48, xl 56). A drift test now checks the size text of nine components (empty-state, table, card, message, popover, badge, chip, switch, tabs) against their variants.
- 2027b50: The `empty-state` catalog text states the sizes and the icon tile the build uses (xs: padding 16, gaps 12 / 4, a 32 tile), and a new test checks the size text against `empty-state.variants.ts`.
- f9fa2e7: Clarify where the inline `SettingsRow` field step-down lives (one `:where(...)` rule in `caustic.css`) and add a browser test that a field in an inline row is 32px and in a stacked row 36px.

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

No changes in this release.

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
