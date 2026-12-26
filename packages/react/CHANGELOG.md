# @caustic-ui/react

## 2.0.0-alpha.5

### Minor Changes

- bc6c222: More of the text that Caustic writes itself can be set through a prop, so a page in another language has no English left for a screen reader. Unset, each text stays as it was.
  
  - **`ReadingOrder`**: `instructions` (the hidden hint) and `announce` (the live messages), with the names and the event shape of a reorderable `List`.
  - **`TagInput`**: `removeLabel`, `addedLabel` and `removedLabel`.
  - **`ChannelSlider`**: `labels` with `lightness`, `chroma`, `hue`, `saturation` and `hex`.
  - **`ActivityTree`**: `callLabel` and `failedCallLabel`, the hidden words before a tool call.
  - **`AppShellSidebar`**: `closeLabel`, the close button of the mobile navigation sheet.
  - **`ColorTile`**: `passLabel` and `failLabel`, the hidden result of an audit.
  - **`TokenDiff`**: `changeLabel`, the accessible name of a row.
  - **`ResizableSplit`**: `collapsedLabel`, the value text of the handle of a collapsed panel.
  - **`AutoLayout`**: `labels.paddingTopShort`, `paddingRightShort`, `paddingBottomShort` and `paddingLeftShort`, the letters T, R, B and L.
  - **`PropertyStack`**: `labels.color`, the swatch button of a paint row. The styles button, the replace-all button, the opacity field and the close button of a detail now have an English name when their label is not set; they had none.
  
  **What to change in your code.** Nothing. To translate a text, pass its prop:
  
  ```tsx
  <TagInput
    removeLabel="Entfernen:"
    addedLabel={(tags) => `Hinzugefügt: ${tags.join(', ')}`}
    removedLabel={(tag) => `Entfernt: ${tag}`}
  />
  ```
- ea64c06: **Breaking: the footer presets of `Calendar` have no built-in text.** "Today", "Next 7 days" and "This month" appear only when your code gives their text, each on its own. Without one there is no footer.
  
  **What to change in your code.** To bring the three presets back, give their texts:
  
  ```tsx
  <Calendar labels={{ today: 'Today', next7Days: 'Next 7 days', thisMonth: 'This month' }} />
  ```
  
  `shortcuts` works as before: an array of your own shortcuts replaces the presets, and `false` hides the footer.
  
  New props for a page in another language:
  
  - **`locale`** (default `"en-US"`) sets the language of the month title, the month list, the weekdays, the day names and the digits. The title keeps the order of the language, for example the year first in Korean. The grid stays Gregorian and the week still starts on Sunday.
  - **`labels`** (type `CalendarLabels`) also takes the accessible names `previousMonth`, `nextMonth`, `chooseMonthYear`, `month` and `year`. A key that is left out keeps its English default.
  
  In a right-to-left page a selected range is rounded at its ends; it was rounded on the wrong sides.
- 991fc33: `ChangeDetail` has no English on screen. The tag of a row shows a pencil, a plus or a minus instead of "MOD", "ADD" or "DEL". The new `labels` prop sets the tag texts (`mod`, `add`, `del`) and the accessible name of a row (`change`), which is still the English "Modified …, from … to …" when unset.
  
  **What to change in your code.** To keep the words:
  
  ```tsx
  <ChangeDetail labels={{ mod: 'MOD', add: 'ADD', del: 'DEL' }}>
  ```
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
- 76eccab: `CodeDiff` `layout="split"` shows the old text on the left and the new text on the right (#156). The default stays `unified`.
  
  ```tsx
  <CodeDiff
    aria-label="Changes to parser.ts"
    filename="parser.ts"
    layout="split"
    labels={{ before: 'Version 3', after: 'Version 4' }}
  >
    <CodeDiffLine oldNumber={12} number={12}>…</CodeDiffLine>
    <CodeDiffLine kind="remove" number={13}>…</CodeDiffLine>
    <CodeDiffLine kind="add" number={13}>…</CodeDiffLine>
  </CodeDiff>
  ```
  
  - Removed lines and the added lines after them pair by position, and the shorter side stays empty. A comment sits under its own side.
  - `oldNumber` on `CodeDiffLine` is the old number of an unchanged line. Without it the left number of that line stays blank.
  - `labels.before` and `labels.after` name the columns. Without them no heading row shows, and screen readers get "Before" and "After".
  - Under 720px of its own width, and in the server render, the diff draws one column. The layout does not change while focus is inside the lines.
  - `wrap` is on by default while two columns show. `wrap={false}` scrolls both columns together.
  - A line inside your own component cannot be paired: it spans both columns.
  - The hunk header draws an edge in forced colours and in increased contrast, in both layouts.
  
  **What to change in your code.** Nothing.
- ea64c06: **Breaking: the calendar panel of `DatePicker` shows no footer presets until your code gives their text**, like `Calendar`.
  
  **What to change in your code.** To bring "Today", "Next 7 days" and "This month" back:
  
  ```tsx
  <DatePicker labels={{ today: 'Today', next7Days: 'Next 7 days', thisMonth: 'This month' }} />
  ```
  
  New props for a page in another language: `locale` (default `"en-US"`) formats the date in the trigger and goes to the calendar, `labels` goes to the calendar, and `panelLabel` names the panel (default "Choose dates", or "Choose a date" in single mode). A range within one year writes the year once, on the side where the language puts it.
  
  `placeholder` and `formatRangeLength` have no default text. Give them in the language of the page:
  
  ```tsx
  <DatePicker
    locale="de-DE"
    placeholder="Datum wählen"
    panelLabel="Zeitraum wählen"
    formatRangeLength={(days) => (days === 1 ? '1 Tag' : `${days} Tage`)}
  />
  ```
- 0300955: `FontOptions` names the slider and the field of an axis with the `label` of that axis as it is. It added the English word "axis" ("Weight axis"). Nothing changes on screen.
  
  **What to change in your code.** To keep the word, or if a test finds the slider by its name, put it in the label:
  
  ```tsx
  <FontOptions axes={[{ tag: 'wght', label: 'Weight axis', min: 200, max: 800 }]} />
  ```
- 0300955: `GradientEditorStrip` has no built-in name. `GradientEditor` names its strip with `labels.stops`; it was always "Gradient stops" in English. A strip used on its own has a name when you pass `aria-label`. Nothing changes on screen.
  
  **What to change in your code.** To keep the name on a strip of your own:
  
  ```tsx
  <GradientEditor.Strip aria-label="Gradient stops" stopLabel={stopLabel} stops={stops} />
  ```
- 0300955: `GridTracks` is named by its `heading`, also inside `AutoLayout`. It was always "Grid tracks" in English unless you passed `aria-label`, which still wins. Without a heading and without `aria-label` the group has no name. Nothing changes on screen.
  
  **What to change in your code.** To keep the name where there is no heading, pass it next to the labels you already give:
  
  ```tsx
  <GridTracks aria-label="Grid tracks" {...labels} />
  ```
- 0300955: `List` takes `rowActionsLabel`, the name of the group of hover actions in a row. The group was always named "Row actions" in English. Unset, the buttons are no group; each button keeps the name of its action. Nothing changes on screen.
  
  **What to change in your code.** To keep the group:
  
  ```tsx
  <List rowActions="hover" rowActionsLabel="Row actions">
  ```
- bcc62b3: `NavListItem` and `NavListSubItem` have `itemProps`: attributes and a `ref` for the outer `li`. Every other prop still goes to the link or button inside it, so a list that mounts only the rows in view had no place for `aria-posinset`, `aria-setsize` or the ref that measures a row.
  
  ```tsx
  <NavListItem itemProps={{ 'aria-posinset': 41, 'aria-setsize': 500, ref: measureRow }}>
    Run 41
  </NavListItem>
  ```
  
  `className` and `style` merge with those of the row, and `data-*` keys are accepted. The type is exported as `NavListItemElementProps`. In a windowed list, set `aria-posinset` and `aria-setsize` on every mounted row. The space for a leading icon is computed from the mounted rows only, so labels can shift while scrolling if only some rows have an icon.
  
  **What to change in your code.** Nothing.
- 7809aad: The space roles with two sizes, `cell`, `bar` and `bubble`, now pad one side too: `pt-cell`, `pb-cell`, `ps-cell` and `pe-cell` (#168). Before, only `p-`, `px-` and `py-` existed, so `pb-cell` produced no CSS and nothing said so.
  
  `pt-` and `pb-` take the block size of the role, `ps-` and `pe-` its inline size, and all four follow density. One side wins over `p-`, `px-` and `py-` on the same element:
  
  ```tsx
  <div className="p-card-sm pb-cell">…</div>
  ```
  
  `cn()` merges them like any padding: `cn('pb-cell', 'p-24')` is `p-24`, and `cn('p-24', 'pb-cell')` keeps both.
  
  There is no `pl-` or `pr-` for these three roles. `ps-` and `pe-` are the same sides and also turn with the text direction.
  
  **`caustic check`.** `space-raw-step` offers the one-sided forms where their size fits (`pb-8` can be `pb-cell`). `token-unknown-class` reports a padding of these roles that has no CSS, such as `pl-cell`, and names the one to use (`ps-cell`). Your own classes, such as `top-bar`, are still left alone.
  
  **What to change in your code.** Nothing. If `caustic check` now reports `pl-cell` or `pr-cell`, that class never had an effect: write `ps-cell` or `pe-cell`.
- c628c1e: **Breaking: `Pagination` writes no English words.** The previous and next buttons are chevrons only by default, as with `stepLabel="icon"`, which is now the default. Their height, minimum width and accessible names stay.
  
  New props: `previousLabel` and `nextLabel` name the two buttons (default "Previous page" and "Next page"), and `pageLabel` names a page number (default "Page n"). With `stepLabel="text"` the two labels are also written beside the chevrons. A button without its label stays a chevron.
  
  **What to change in your code.** To bring the words back, give them:
  
  ```tsx
  <Pagination pageCount={12} stepLabel="text" previousLabel="Prev" nextLabel="Next" />
  ```
  
  The written word is then also the accessible name of the button, so "Prev" replaces "Previous page" for a screen reader. In a page in another language, set all three labels:
  
  ```tsx
  <Pagination
    pageCount={12}
    aria-label="Seiten"
    previousLabel="Vorherige Seite"
    nextLabel="Nächste Seite"
    pageLabel={(page) => `Seite ${page}`}
  />
  ```
  
  In a right-to-left page the chevrons of `Pagination`, of the `Table` pager and of the `Calendar` header now point outward.
- 175e5c7: `PolicyFindingsSummary` has no English on screen. A chip shows the mark of its severity (a cross, a warning triangle, a check) and the number, instead of "1 error", "2 warnings" and "38 pass". `countLabel` sets the text of a chip. The summary is no longer a group named "Summary"; it is a group when you pass `aria-label`.
  
  `labels` on `PolicyFindingsSummary` and `PolicyFindingsList` sets the hidden words "Error", "Warning" and "Pass", which a screen reader reads.
  
  **What to change in your code.** To keep the words:
  
  ```tsx
  <PolicyFindingsSummary
    aria-label="Summary"
    counts={counts}
    countLabel={(severity, count) =>
      severity === 'pass' || count === 1 ? `${count} ${severity}` : `${count} ${severity}s`
    }
  />
  ```
- 57171bd: **Breaking: components write no English text of their own, except on buttons.** Where a text carried meaning, an icon or a number stays. Screen readers still get an English name.
  
  | Component | Before | Now, until you give the text |
  |---|---|---|
  | `Tree` `loadingLabel` | Loading | the busy mark |
  | `Tree` `emptyLabel` | Empty | no line |
  | `Thinking` `label` | Thinking | the moving orb, or the chevron |
  | `BranchGraphFold` `label` | 31 commits folded | a fold icon and 31 |
  | `BranchGraphLane` `forkLabel`, `mergeLabel` | Forked from main 3c9e1f2 | an icon and main 3c9e1f2 |
  | `Table` `summary` | 3 of 12 selected | 3 / 12 |
  | `AgentRequest` `lead` | Proposal: | the title |
  | `FileUpload` `label` | Drop files or browse | browse |
  | `DatePicker` `placeholder` | Select a date | the calendar icon |
  | `DatePicker` `formatRangeLength` | 7 days | nothing |
  | `OverflowCluster` `popoverLabel` | More items | no heading |
  | `AppShell` `mobileNavTitle` | Navigation | no title |
  
  Texts on buttons stay, such as "Accept", "Allow once" and "browse": without them nothing says what a press does.
  
  New props set the hidden texts: `statusLabel` on `Thinking`, `labels` on `BranchGraph` (`folded`, `forkedFrom`, `mergedInto`) and `selectedLabel` on `Table`. An empty `DatePicker` without a placeholder takes its hidden name from `panelLabel`, so that name is now "Choose dates" or "Choose a date".
  
  **What to change in your code.** To bring a text back, give it:
  
  ```tsx
  <Tree loadingLabel="Loading" emptyLabel="Empty" />
  <Thinking label="Thinking" />
  <BranchGraphFold count={31} label="31 commits folded" />
  <BranchGraphLane
    id="menu"
    name="feat/menu"
    forkFrom="3c9e1f2"
    forkLabel="Forked from main 3c9e1f2"
    mergedInto="9f2a1c0"
    mergeLabel="Merged into main 9f2a1c0"
  />
  <Table selectable selectedKeys={keys} summary={`${keys.length} of ${rows.length} selected`} />
  <AgentRequest lead="Proposal" title="Add saved cards" />
  <FileUpload label="Drop files or" />
  <DatePicker
    placeholder="Select a date"
    formatRangeLength={(days) => (days === 1 ? '1 day' : `${days} days`)}
  />
  <OverflowCluster items={tags} popoverLabel="More items" />
  <AppShell mobileNavTitle="Navigation" />
  ```
- c6afaf4: **Breaking: `InfoTip` is removed**, with `InfoTipProps`, `InfoTipTriggerProps` and `InfoTipButtonSize`. It was an `IconButton` and a `Popover` put together, so the app writes the two itself and has all their props.
  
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
- e07cd28: Every accessible name of `Table` and `FileUpload` can be set, so a page in another language has no English left in them.
  
  - **`Table`**: `selectAllLabel` ("Select all"), `selectRowLabel` (a function of the row name, "Select Mina"), and `previousLabel` and `nextLabel` for the pager ("Previous page", "Next page").
  - **`FileUpload`**: `uploadingLabel` (a function of the file name, "Uploading photo.png"), `cancelLabel` ("Cancel upload") and `removeLabel` ("Remove"), which is also the text of the button on a failed row.
  
  **What to change in your code.** Nothing. The values in brackets are the defaults, as before.
- 02ccbfe: `Table` takes `rowActionsLabel`, the visually hidden header of the `rowActions` column, so a page in another language can name it. The header was always the English "Actions".
  
  **What to change in your code.** Nothing. Unset, the header stays "Actions".

### Patch Changes

- aadbe94: The text of an outline category `Chip` that is on can be read in the dark theme. The chip takes the pale face of its hue when it is on, but it kept the light text made for the dark page, so the text had the colour of the face. It now takes the ink made for that face, and so does its count, in both themes.
  
  **What to change in your code.** Nothing.
- c2a286a: Closing a `Dialog` or `Sheet` no longer changes the selected tab. When the confirm button closed the dialog and selected another tab in one update, the opener was gone, focus went to the first tab, and that tab was selected again. `onValueChange` fired although nobody touched the tabs.
  
  Focus now skips controls that Tab cannot reach (`tabindex="-1"`), and a group such as a tab list hands it to its selected item. A tab that opened the dialog itself, for example with a shortcut, does not take the focus back when another tab is selected by then. The same holds for `data-autofocus` on a box around such a group: the first focus lands on the selected item and not on the first one.
  
  **What to change in your code.** Nothing. You can remove an `activationMode="manual"` that was there only to avoid the jump.
- 87e199a: Tab goes straight to the first control in a scroll region or tab panel that was hidden or not yet in the page. Such a container could stay a tab stop of its own, with a focus ring around all of it, in two cases:
  
  - A `ScrollArea` in a view that stays mounted while it is hidden (`inert`, `visibility: hidden`), when it mounted or its content changed in that time. `ScrollRail`, `CopyLine`, `CodeBlock`, `CodeDiff` and `ToolCallOutput` had the same fault.
  - A `TabsContent` with `asChild`, whose element enters the page only when its tab is selected.
  
  A hidden region now keeps its last state and is measured again when it shows. A region or panel of text alone is still a tab stop.
  
  **What to change in your code.** Nothing.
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
- Updated dependencies [d727097]
- Updated dependencies [7809aad]
- Updated dependencies [fa6855c]
- Updated dependencies [51b50e4]
  - @caustic-ui/tokens@2.0.0-alpha.5
  - @caustic-ui/icons@2.0.0-alpha.5

## 2.0.0-alpha.4

### Minor Changes

- 8f9c6a4: New icon `FolderGit`: a folder with a branch in it, for a Git worktree or a checked-out repository. `GitBranch` stays the mark of a branch that has no folder of its own. It has the body of the other folder icons and a solid form, and `caustic icons worktree` finds it.
- 3b23ae0: High contrast has one set of rules for every part. In forced colours (Windows high contrast) the colour tokens become system colours: paper is `Canvas`, text and every edge `CanvasText`, what is not available `GrayText`, and what is chosen or focused `Highlight`. Edges and rings drawn as a shadow are kept. This brings back what was lost there: the current `NavList` row, the chosen `ListRowButton`, the highlighted `Menu` item, a pressed `IconButton`, the `Switch`, the bar of `Progress`, radio circles, the edge of `Button`, `Input`, `Select` and number fields, and the edge of cards, lists and tables.
  
  With `prefers-contrast: more` (or `data-contrast="more"`), a control, a chosen item or a highlighted item that showed only by a pale fill draws a line inside its edge, and the edge of an invalid field is as dark as its text. Nothing changes outside these two modes.
  
  New utilities for your own elements: `contrast-edge` (a fill without an edge), `contrast-selected` (a choice drawn without `bg-fill-selected`), `contrast-cursor` (the item under the arrow keys) and `contrast-keep` (a colour that is the content).
  
  **What to change in your code.** Nothing. An element of yours that draws focus with `box-shadow: var(--cs-focus)` now takes the matching outline in forced colours, so a rule you added for that can go. So can a rule that repairs one of the parts above.
- 162dca9: `ListDescription` takes `copyLabel`, so a page in another language names all its copy buttons once: `copyLabel={(term) => ...}`. A `ListDescriptionRow` can still set its own. Unset, the name stays "Copy <term>".
  
  With `valueWrap`, the term shares the baseline of the first line of its value. Beside a `code` value it stood 2px above. The copy button is centred on that first line and no longer makes the row taller.
- 244a948: `NavListItem` has `rowActions`: a place at the end of the row for an `IconButton` xs, or a `Menu` with one as its trigger. The actions sit beside the link, not in it. They take the place of `meta` and `count` while the row is hovered, has keyboard focus or has its menu open, and on touch they always show after them. The row keeps its height, its spacing and the width of its label, and the glyph ends where the tail text ends.
  
  A long `NavListItem` name now truncates. It used to widen the list past its container.
  
  **What to change in your code.** Nothing. If you laid a button over a row from a second list item, or pulled rows together with negative margins, pass the button as `rowActions` and remove both.
- 6d90985: Rows inside another surface start on the line of its title. `ListDescription`, `List`, `SettingsList` and `Table` already lose their fill inside a `Card`, `WellCardPanel`, `Dialog`, `Sheet`, `Popover`, `FloatingPanel` or a separated `Accordion` item, but they kept the side padding of the rows, so the text stood up to 16px inside the title. Now the text and the hairlines line up with the title, and the hover and selection fill reaches 8px past them. The same holds when you set `variant="ghost"` yourself in one of these surfaces.
  
  - `flush` on `ListDescription` is unchanged: the same start line, and a fill as wide as the text.
  - In a flush `Card` or `WellCardPanel` and in a `SidePanel`, which have no inset of their own, the rows keep their padding.
  - `CodeDiff` is unchanged: its header band and changed lines are a visible face, and that face stays on the line.
  
  **What to change in your code.** Remove a negative margin or a `px-0` you added to line these rows up. If you removed the padding of a surface with a class (`<Card className="p-0">`), use `flush` instead, or the text touches the edge.
- 423ce9e: `Switcher` takes `alignParts`: the parts of the items line up across the row. Give three `Card`s the same parts, and the prices, lists and footers start on one line, whatever the descriptions above them wrap to. It replaces a subgrid or a `min-h` written by hand.
  
  The items are the direct children of the `Switcher` (use `asChild` on a `Card` for an `li` or an `article`) and have the same 2 to 6 parts in the same order. With more parts the items keep their own layout. Columns share the width, and `align` and `equalWidth` do not apply. The default is off, and nothing changes without it.

### Patch Changes

- cf77523: `Dialog` and `Sheet` give the focus back when they close, also without a `trigger`. A dialog opened with `open` alone left the focus on the page body, so a keyboard user started again from the top.
  
  Focus returns to the element that had it when the dialog opened. If that element is gone (a deleted row, a menu item), focus goes to the control that opened its menu or popover, else to the first control of the nearest element around it that is left.
  
  **What to change in your code.** Nothing. `onCloseAutoFocus` with `preventDefault()` still decides, and focus that already moved out of the dialog stays there. You can remove code that stored the opener and focused it on close.
- 3ffec88: A `Tooltip` no longer opens for focus that moved on its own. When a `Dialog`, `Sheet` or `Popover` opened and its first control was a help mark, the bubble came up at once and covered the title. The same happened on the trigger when a `Dialog`, `Popover` or `Menu` closed. Tab to the control or point at it, and the tooltip opens as before.
  
  `data-autofocus` now sets the first focus of every `Dialog` and `Sheet`, not only of an alert dialog. Put it on a control, or on a box around it. The text of an input is selected.
  
  **What to change in your code.** Nothing. In a form, put `data-autofocus` on the first field: without it focus starts on the first control, which is often a help mark or the close button.
- 2cb18ed: The focus band is no longer cut at the edge of a box that clips or scrolls. It was 1px short on these: a `NavList` item or a `ListRowButton` as wide as its scroll box, an `inset="end"` button at the end of a `SettingsList` row, the copy button of a `flush` `ListDescription`, and a help mark in the first or last line of a `Dialog`, `Sheet` or `Popover` body.
  
  `NavList` items and `ListRowButton` now draw the band inside their own edge everywhere. `Button`, `IconButton` and `InfoTip` do so inside `SettingsList`, `ListDescription`, `ScrollArea` and the bodies of `Dialog`, `Sheet` and `Popover`. A solid button keeps the band outside its fill.
  
  **What to change in your code.** Nothing. You can remove classes that moved the band inside by hand.
- 90f5a23: The focus band of a `solid` `Button` or `IconButton`, and of the remove button on a `Composer` image, stands wholly outside the edge. Half of it used to lie on the dark fill, where it did not show. It is still one 2px line without a gap, and every other control keeps the band on its edge. So does the accept button of `CodeDiff`, whose header has no room outside it.
- 6d90985: `shadow-focus` is one line on an element with a border. It was a box shadow, and a shadow cannot paint on a border, so the border split the band into two lines (a focused `WellCard`, for example). The utility is now the same 2px outline as `focus-ring`: it covers a border and an inset edge alike, keeps the shadow the element already has, and shows in forced colours. It also wins over `outline-none` on the same element. An element with a border class and no focus class of its own no longer shows a 3px band.
  
  **What to change in your code.** Nothing if you use `shadow-focus` or `focus-ring`. `var(--shadow-focus)` is gone: use the utility. `var(--cs-focus)` is still a box shadow, so use it only on an element without a border.
- ab453db: A disabled `InfoTip` with `buttonSize="inline"` takes the disabled text colour. Its class did not exist in the theme, so it looked the same as an enabled one.
- ae5826b: A single-choice `List` can always be reached with Tab. When the chosen row is filtered out, on another page or disabled, the first enabled row is the tab stop. Before, no row was. Custom rows that use `itemProps` of `useListSelection` still say themselves which row is `first`.
- c2384f2: A floating `Menu` that is longer than the window stays 8px inside it and scrolls (#147). It used to run past the edge, most often when it opened upward near the bottom, and the items outside could not be reached.
  
  The other floating panels follow the same rule. `Popover`, `Combobox`, `DatePicker` and `ColorPickerPopover` keep 8px to the edge of the window. `DatePicker` and `ColorPickerPopover` scroll when the window is shorter than they are. The popup `Combobox` scrolls only its list, so the search and the footer stay in view.
  
  The arrow keys, Home and End now keep the active option of `Combobox` and `SuggestionList` in view in a list that scrolls.
- 112109a: `Alert` and the header of `SettingsList` keep their text readable in a narrow place, as `SectionHeader` does.
  
  - `Alert`: actions that leave the message less than 160px go under it, on its start line, and wrap if they need to. They used to squeeze the message to one word per line and then cover it. The dismiss button stays on the first line.
  - `SettingsList`: an `end` that does not fit beside the title goes under the description. It used to overlap the title. It now comes after the description in the DOM at every width.
  
  With room for both, they look the same as before.
  
  **What to change in your code.** Nothing, unless you select the inner parts or call `alertVariants`. In `Alert`, `alert-body` and `alert-action` are now inside `alert-row`. In `SettingsList`, `settings-list-end` is now a child of `settings-list-header`. The `both` axis of `alertVariants` is now `dismissible`.
- 622f6e5: Text that should stay on one line does. The title and meta of `ListRowButton` wrapped instead of truncating, because a balance or pretty wrap on the same element takes back the `nowrap`. The same fault is fixed in `ListDescription` values, `Stepper` labels, `List` headings, titles and descriptions, `Timeline` titles, `AppTile`, `SidePanel` and `CodeDiff` titles, `SystemRow` and the `AgentRequest` subtitle.
  
  **What to change in your code.** Nothing. If you wrapped such a text in your own `truncate` element, you can remove it. Where you want several lines in a `ListDescription`, set `valueWrap`.
- 00c3e78: `SectionHeader` keeps its text together in a narrow place. An action that did not fit beside the title used to land between the title and the description. It now goes under the description, 12px below it, and the root has `data-stacked`. A header with room for both looks the same as before.
  
  The action now comes after the description in the DOM at every width, so Tab and screen readers meet the title, the description and then the action.
  
  **What to change in your code.** Nothing, unless you select the inner parts. `section-header-row` is now the box around the text and the action, and `section-header-text` is inside it with the eyebrow, title and description.
- c648789: A `soft` `Button` or `IconButton` in the message or the `action` of a soft `Alert` shows its fill. It had the same wash as the alert and read as plain text. It now rests one step off that wash, as the buttons from `actions` do.
- Updated dependencies [6d90985]
- Updated dependencies [8f9c6a4]
- Updated dependencies [3b23ae0]
  - @caustic-ui/tokens@2.0.0-alpha.4
  - @caustic-ui/icons@2.0.0-alpha.4

## 2.0.0-alpha.3

### Minor Changes

- b00bf26: **`inset` on `Button` and `IconButton`.** A ghost button has no face at rest, so its label used to look pushed in by its own side padding. `inset="start"`, `"end"` or `"both"` puts the label or the glyph on that edge of the parent, and the hover plate reaches outward instead. The distance is the side padding of the button at its size. The default is `none`, so nothing moves on its own. Solid, soft and outline buttons and toggles ignore it, because their face is visible. Replace a negative margin on a ghost button with `inset`. A parent that clips or scrolls needs side padding at least as wide as that distance plus the focus ring.
  
  **Scroll regions take keyboard focus only when they need it (#149).** `ScrollArea` (and `SidePanel`, which uses it), `CodeBlock`, `CopyLine`, `CodeDiff`, `ToolCallOutput` and `ScrollRail` are a tab stop only while their content overflows and holds nothing operable. With a button, a field or a link inside, Tab goes straight to it, and the arrow keys, Page Up and Page Down still scroll the region from there. This follows content that changes at run time and needs no prop. `CopyLine`, `CodeBlock` and `ToolCallOutput` used to be tab stops even when everything fitted. The focus ring of a scroll region is now a 2px ring inside its own edge; it used to be cut off by the parent.
  
  **Drag handles are legible at rest (#148).** The grip of a reorderable `List` is `text-tertiary` instead of a hairline colour: at least 4.5:1 on every surface in light and dark. It darkens on row hover and again under the pointer; a disabled one uses the disabled colour. `handleSize="lg"` on `List` (or `size` on `ListRowHandle`) draws a 20px grip instead of 16. The separators of a numbered list now start at the title in compact density too (they were 4px off). Remove `[data-slot="list-handle"]` overrides.
  
  **Grammar.** Two new domains, `alignment` and `focus` (`npx @caustic-ui/cli grammar alignment`). AL1: a region has one start edge, and a control without a face lines up by its label or glyph. AL2: content under a title with a leading icon starts on the text column of the title. AL3: stacked regions share a width and a centre line, rows of one list share a height and side padding, and a handle sits on the line it moves. IL1: focus goes only to what can be operated. New anti-patterns: Ghost Offset, Axis Drift and Region Focus. The negative-margin exemption of SL1 now covers only a bleed by the padding of the element itself.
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
- 48da3ee: **Three space roles, and a bar has a height.** `gap-label-value` (8 compact, 12 default and spacious) is the space between a name and its value on one line. `gap-text-rows` (4, 8, 8) is the space between lines of text that have no inset of their own, such as bulleted items; list rows with an inset keep `gap-rows`. `gap-footer-items` (8, 12, 12) is the space between the items of one footer row, the counterpart of `gap-header-items`.
  
  `bar` now has two axes like `cell`: `p-bar` is 12 above and below and 16 at the sides, `py-bar` and `px-bar` take one axis. `px-bar` keeps its size. The variable `--cs-space-bar` is now `--cs-space-bar-x` and `--cs-space-bar-y`, and there is no `--spacing-bar`, so utilities other than padding no longer take `bar`. A bar whose height is a shell size keeps `px-bar` alone.

### Patch Changes

- 955b058: Space role tokens. Layout spacing is named by what it separates, not by its size: `gap-title-desc`, `gap-icon-text`, `gap-blocks`, `gap-header-body`, `gap-sections`, `p-card`, `px-option` and the other roles that `npx @caustic-ui/cli grammar spatial` lists. Each role is a `--cs-space-<role>` variable and a Tailwind spacing name, and `data-density` on the root element sets its size (see the entry about density).
  
  A singular name is the inside of a thing (`p-card`), a plural is the space between equals (`gap-cards`), `A-B` is the space between two different parts in reading order (`gap-icon-text`) and `<part>-items` the space between the items of one part (`gap-header-items`). `cell` and `bubble` have two axes: `p-cell`, `px-cell` and `py-cell` are utilities over `--cs-space-cell-x` and `--cs-space-cell-y`, with no `--spacing-cell`. `buttons` and `buttons-sm` read the `icon-text` and `icon-text-sm` variables. `header-body`, `blocks` and `body-footer` are a share of the surface inset (5/6, 0.7, 1/2); the default is the share of a 24px inset (20, 16, 12). `divider` spaces both sides of a horizontal rule (`gap-divider border-t pt-divider`).
  
  Breaking for code that used the earlier role names: rename `lockup` to `title-desc`, `label` to `label-field`, `help` to `field-help`, `glyph` to `icon-text`, `inline` to `chips`, `actions` to `buttons`, `tools` to `icon-buttons`, `nav` to `options`, `group` to `row-groups`, `head` to `header-items`, `part` to `header-body` or `body-footer`, `tile` to `bento-tiles`, `lead` to `heading-content`, `stack` to `sections`, `band` to `page-sections`, `turn` to `turns`, `beat` to `turn-items`, `trace` to `tool-rows`, `item` to `option`, `notice` to `alert`, `tip` to `tooltip`, `bezel` to `tray`, and `py-cell-y` / `py-bubble-y` to `py-cell` / `py-bubble`. Some renamed roles have a new default size: `tooltip` is 12 (was 8), `options` 4 (was 2), `sections` 28 (was 32), `header-body` 20 and `body-footer` 12 (`part` was 24), and `bubble` is 16 by 12 (was 12 by 8).
  
  The rename alone does not change what components render. The gaps that do change in this release are listed in the entry about component spacing.
  
  The corners of the inner panel of a `WellCard` keep following its shell at sm and md. The rename had left one variable behind, which made them square; the gateway now refuses a component that reads a custom property nothing declares.
- e06929e: **A tab panel is a tab stop only while it holds no control.** `TabsContent` always took focus, so Tab stopped on the whole panel and drew a ring around it before it reached the first control inside. Now Tab goes from the tabs straight to that control. A panel of text alone still takes focus, so a keyboard can reach and scroll it. Pass `tabIndex` to decide it yourself.
- 0cd3708: Toned and category controls keep their hue on hover and press (#152). Hover and press now move the face toward its own ink with the new `<tone>-solid-hover`, `<tone>-solid-pressed`, `<tone>-wash-hover`, `<tone>-wash-pressed` and `category-<hue>-face-hover` / `-pressed` tokens, instead of laying a gray fill over it. The mixed `InspectorBindings` selector follows the same rule.
  
  `IconButton` toned variants now use the same tone faces as `Button`. This is a visible change: a danger solid icon button is a deeper red with a white icon, and soft tones in dark get a dark face.
  
  The danger solid hover and press steps are smaller, so its white label keeps 4.5:1 contrast. The warning wash pressed step is a little smaller too, so warning text on it keeps 4.5:1 in light.
- Updated dependencies [bcc72c0]
- Updated dependencies [93ad3b5]
- Updated dependencies [41b910a]
- Updated dependencies [421ab9c]
- Updated dependencies [b50fa94]
- Updated dependencies [27f8ebc]
- Updated dependencies [19ce037]
- Updated dependencies [c087268]
- Updated dependencies [076fbe5]
- Updated dependencies [48da3ee]
- Updated dependencies [955b058]
- Updated dependencies [0cd3708]
  - @caustic-ui/tokens@2.0.0-alpha.3
  - @caustic-ui/icons@2.0.0-alpha.3

## 2.0.0-alpha.2

### Minor Changes

- 52b330e6: New `Tree` and `TreeItem`: a hierarchy of rows that open and close (such as files and folders) with controlled/uncontrolled selection (`value`, `expanded`), `sm`/`md` density, indent guides, leading `icon`/`openIcon`, `end` slot, `branch`/`loading`/`muted`/`disabled` rows, and full ARIA tree keyboard navigation + typeahead.
- 253abd2e: New `PortalContainerContext` and `usePortalContainer` so floating layers (`Menu`, `Select`, `Popover`, `Tooltip`, `Dialog`, `Sheet`, `CommandPalette`, `DatePicker`, `Combobox`, `SuggestionList`, `ColorPicker`) mount inside a scoped subtree when provided.
- 253abd2e: Export `ColorTrackSlider`, `ColorTrackSliderProps`, and `ColorTrackSliderFieldOptions` publicly from `@caustic-ui/react`.
- c0f74871: Add localizable `labels` (`accept`, `reject`, `added`, `removed`) on `CodeDiff`, `signLabel` on `CodeDiffLine`, and `extraActions` / `acceptLabel` / `rejectLabel` on `CodeDiffHunk` (#138, #139).
- c0f74871: Fix `ResizableSplit` primary pane remounting and 8px drag/paint track drift, add single-pane full-width grid handling, pixel bounds (`minPrimaryPx`, `maxPrimaryPx`, `minSecondaryPx`, `maxSecondaryPx`, `sizePx`, `defaultSizePx`, `onSizePxChange`), and `sizedPane="secondary"` / `collapsed` support (#136).
- 75c337e9: Add `disabled`, `titles`, and `countLabel` to `PageIndicator` (#128), `triggerProps` and `buttonSize="inline"` to `InfoTip` (#129), and `groups`, `notice`, `footer`, and `Home`/`End` navigation to `SuggestionList` (#130).
- 68d247f2: Add `Terminal` (`TerminalHeader`, `TerminalViewport`, `TerminalStatus`), `readTerminalTheme`, and `useTerminalTheme` (#142).
- 64683600: Add `BranchGraph` (`BranchGraphTrunk`, `BranchGraphLane`, `BranchGraphCommit`, `BranchGraphFold`) with `grouped` and `interleaved` layouts, SVG fork/merge curves, token-driven lane colors, and roving-tabindex keyboard navigation (#143).
- d0ec772b: Add explicit container-scoped modal support (`container` prop) on `Dialog` and `Sheet`, inerting only sibling children inside the container while keeping the rest of the page interactive, and align side `Sheet` width (including `inline`) with `size` (#107).
- d0ec772b: Add `FloatingPanel` non-modal overlay composite (`aria-modal="false"`, no backdrop or focus trap) with docking, draggable header positioning, collapse toggle, configurable `onEscape`, `container` scoping, and focus return (#102).

### Patch Changes

- a4c42943: Resolve overlay containment, `AppShell`/`Popover`/`ScrollRail` sizing, and Wave 2 `BranchGraph` accessibility defects.
- Updated dependencies
  - @caustic-ui/tokens@2.0.0-alpha.2
  - @caustic-ui/icons@2.0.0-alpha.2

## 2.0.0-alpha.1

### Minor Changes

- 14f1300: `AgentRequest` gains `busy` and `busyLabel`, `footerStart`, `icon`, a `badge` that accepts any node, and `AgentRequestAction` gains `disabled`.
- 75f75c0: `AppShell` breakpoints (900px sidebar, 1280px aside) are now container queries on the shell's own width instead of viewport media queries, so an embedded shell or a scaled root (CSS zoom) lays out against the width it actually has. `AppShell` renders one extra wrapper (`data-slot="app-shell-frame"`) that is the query container; give the shell a definite width, since a shrink-wrapped parent collapses an inline-size container. `AppShellSidebarTrigger` decides between the docked sidebar and the Sheet from that same width.
- b5c9252: `Card` `asChild`: the child element is the card (an `li` in a `ul`, an `article`), so a card in a list needs no wrapper. There is no independent `gap` axis: `size` sets the inset and the gap together; for a different inner rhythm put the groups in a `grid gap-*` of their own.
- 38fcc36: `CodeBlock` accepts `children` (pre-highlighted or streamed content, with `text` still the clipboard source), an optional `language` header row that holds the copy button, and `streaming` (`aria-busy`).
- 3f304fb: `CodeDiff` `wrap`: long lines wrap anywhere instead of scrolling the diff sideways, and the line number, sign and comment button stay on the first line of a wrapped line.
- 0708596: `Combobox` (popup mode) gains `popupWidth="trigger" | "content"`; `content` grows the panel to the widest option.
- d2444d7: `Composer` gains `onInputKeyDown` and `onInputPaste` (called before the built-in handling, `preventDefault` takes the key) and `allowEmptySend` for attachment-only messages.
- 892f215: `Dialog role="alertdialog"` now ignores outside presses (Escape still closes) and starts focus on the first footer button or the element marked `data-autofocus`.
- 627f34a: New `InfoTip`: an info icon button that opens a short help panel on press, built from `IconButton` and `Popover` (so it never opens on hover, closes on Escape and outside press, and returns focus to the button). `label` names the button and the panel. The `SettingsRow` `info` and `SectionHeader` slot docs already pointed at it.
- 8b3e8da: `ListDescription` `valueWrap` (and `ListDescriptionRow valueWrap`): values wrap over several lines instead of truncating to one, and each term aligns to the first line of its value. The value cell is now a `div`, so a `ul` fits inside it. `termWidth="xs"` is a 64px term column.
- 23626ac: `ListRowButton` `lead`: lead content wider than an icon (a `Badge`, a kind chip) with auto width, before the title and after any `icon`, so the reading order is kept. Unlike the decorative `icon`, it is read by assistive tech.
- 3b311d6: `MenuItem` with `role="menuitemradio"` or `role="menuitemcheckbox"` now draws its own selection mark: a trailing check when `selected`, and an empty box of the same size when not, so the end content lines up across the items. Items that already draw their own check in `end` or `icon` should drop it.
- e066f6c: `MenuItem` gains `description`: a one-line caption after the label on the same baseline, as in `Combobox` options.
- 383f71a: `Message` gains `variant="ghost"`: no face, no edge and no inset, so an agent reply reads as prose on the page.
- cb624b3: New `PageIndicator`: a compact pager for a card that pages through a few items. One pressable bar per page (the current bar wide, a done bar filled, an open bar hollow), optional previous and next buttons and an "n / total" count, with arrow-key, Home and End navigation. It is not progress: pages can be done in any order.
- 1ccac7d: `Progress` `tone="category"` with `category` (1 to 9 or a kind, the same keys as `Badge`): the fill takes the category hue for a bar or a ring that is coloured by what it measures, and the track stays neutral. A status tone is still the way to say "close to the limit". The `block` kind fills with the ink.
- 604bc60: `Separator` gains `labelStyle="text"`: a sentence-case label for event lines in a transcript (the default stays the uppercase kicker).
- 0adb75f: `SettingsList` gains `variant="bare"` (header only, children untouched). `SettingsRow` gains `leadReveal="hover"` and its `children` are now optional for read-only rows.
- 431b6e4: `SidePanel` gains `frame` (sunken frame fill, flush, no stage-side hairline, for use beside the stage of `AppShell variant="inset"`), and `dividers` now accepts `"header"` and `"footer"` as well as a boolean.
- af7be72: New `SuggestionList` and `suggestionInputProps`: a listbox of suggestions (slash commands, mentions) that opens above or below an existing `Textarea`, `Input` or `Composer` while the user types in it. DOM focus stays in the field, Up, Down, Enter, Tab and Escape on the field drive the list, and the caller controls `open`, `activeIndex`, `onSelect` and `onOpenChange`, so trigger rules stay in the app. Options are the `Combobox` option rows (`leading`, `description`, `meta`, `badge`).
- 7dea6e2: `Table` gains `fit="content"`, which drops the 560px minimum width so a small table fits a narrow container.
- 7f95c5e: New `TextLink`: an inline text link for an action inside a sentence. It is a `<button>` by default and styles the child with `asChild` (an anchor or a router link). It has no control box, so it keeps the line height and baseline of the text around it; it keeps a hairline underline at rest and `quiet` keeps the sentence colour. `caustic check` now suggests `TextLink` for a raw `<button>` as well.
- ecca8f1: `Textarea` gains `variant="bare"` (no face, edge, focus halo or padding) for use inside another focusable box. The focus rule for text fields and the `Composer` shell is documented.
- 8db4c84: `ToolCall` gains the `badge`, `tags` and `below` slots, `compact` and `quiet` rows, and `verbKind="name"` for a raw tool name.

### Patch Changes

- 9e5b139: `Dialog role="alertdialog"` skips disabled candidates when it places first focus, so a disabled first footer button no longer leaves focus outside the dialog.
- ce964d7: Category `Badge` and `Chip` with `variant="outline"` or `"ghost"` read in dark: they use the new per-theme `category-<hue>-text` token instead of `category-<hue>-ink`, which has one dark value in both themes and is meant for a pale face. Adds the `category-<hue>-text` tokens (with contrast rules on `surface` and `surface-raised`) and `categoryTextClass`.
- 1a688a1: `EmptyState` `media` no longer sizes every descendant `svg` as an icon. A Caustic icon (`svg[data-icon]`) still takes the size's icon step; any other inline svg is an illustration and keeps its own size.
- 40d22bd: `ListDescriptionRow` takes a `copyLabel` prop (a string, or a function of the term) for the copy button's accessible name, so it can be translated. The default stays "Copy <term>".
- 2ebcc61: `Message` keeps wide children (long URLs, `pre` blocks) inside its column (`min-w-0` and a `minmax(0, 1fr)` track on the root and the body). The `Chip` label shrinks and truncates with an ellipsis. `SettingsRow` no longer renders an empty notes block, or its 8px gap, when `notes` renders nothing.
- d34cbdb: `NavListGroup` takes a `count` prop that renders inside the heading row, at its end and before the heading action, so it needs no `ms-auto` from the consumer.
- 2ec9c98: `SuggestionList` renders the option `badge` at the end of the row (`data-slot="suggestion-list-badge"`), as the `Combobox` option row does. It was documented but dropped.
- c3fa3fb: `SuggestionList` no longer chooses an option on the Enter that commits an IME composition (`keyCode` 229), on `Shift+Enter`, `Cmd/Ctrl+Enter` or `Shift+Tab`: those keys reach the field untouched. `onSelect` receives a second argument, the trigger (`"enter"`, `"tab"` or `"press"`).
- 9b37652: `Table` with `variant="ghost"` no longer paints its header `bg-bg` when the table grows with its rows, so it shows no band inside a `Popover`, `Card` or other surface. The header takes the opaque fill only when `maxHeight` is set and rows scroll under it (the scroll area then carries `data-sticky-header`).
- e0032b1: `Textarea` with `variant="bare"` draws nothing of its own in any state: the disabled fill and edge, the invalid edge and the forced-colors border and focus outline now apply to `outline`, `soft` and `ghost` only. The surrounding box owns those states.
- 3470dbe: `SegmentedControl`, `Tabs` and `ToggleGroup` no longer re-render forever in a DOM without layout (jsdom, linkedom): a measured box with a non-finite value now counts as no indicator.
- Updated dependencies [ce964d7]
- Updated dependencies [5e2170e]
- Updated dependencies [b92969d]
- Updated dependencies [daafb09]
  - @caustic-ui/tokens@2.0.0-alpha.1
  - @caustic-ui/icons@2.0.0-alpha.1

## 2.0.0-alpha.0

### Major Changes

- Pre-release Caustic 2.0.0-alpha.0 (next): 3-axis Archetype Knowledge Graph (`tier`, `family`, `topology.kind`, `flowAxis`, directional slot mixes), 3-Hop CLI & MCP discovery (`discover` / `discover_components`, `archetypes` / `list_archetypes`, `compose` / `compose_archetypes`), React 19 RSC `'use client'` boundaries & ref/style composition hardening, strict AST/CSS `caustic check` parity, and lockstep documentation/showcase fixes.

### Patch Changes

- Updated dependencies
  - @caustic-ui/tokens@2.0.0-alpha.0
  - @caustic-ui/icons@2.0.0-alpha.0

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
  - @caustic-ui/tokens@1.2.0
  - @caustic-ui/icons@1.2.0

## 1.1.0

### Minor Changes

- 3b1a307: Remove the looping agent utilities that no component uses: the `.cs-agent` ring and the `.cs-orb` orb (with `.cs-sm`, `.cs-lg`, `.cs-dot`) from the base CSS, and the `agent-rim` and `animate-agent` Tailwind utilities. Repeating motion is kept for indicators of running work, so the `orb` utility stays for running items.
  
  The agent pin of `CanvasComment` keeps its spectrum orb but no longer spins: the pin names the author, it is not running work.

### Patch Changes

- Updated dependencies [3b1a307]
  - @caustic-ui/tokens@1.1.0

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
  - @caustic-ui/tokens@1.0.0

## 0.1.0

First packaged release: ESM build with type declarations, the Caustic registry (`caustic add`), and shared versioning through changesets.
