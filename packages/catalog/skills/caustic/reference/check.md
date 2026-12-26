# `caustic check`: rules and fixes

Load this in step 5 (Check), or when a finding links here. Each rule has a section below with what it catches, why,
and how to fix it. `npx @caustic-ui/cli check --list-rules` prints the live list. The rules of `npx @caustic-ui/cli audit`,
which measures the running app, are [at the end](#audit).

## Running it

```sh
npx @caustic-ui/cli check src/screens/editor.tsx src/components/*.tsx
npx @caustic-ui/cli check src --json              # machine-readable findings on stdout
npx @caustic-ui/cli check src --rules token-literal,prop-unknown
npx @caustic-ui/cli check src --github            # ::error annotations for CI
```

Human output goes to stderr: a header per file, then one line per finding and its fix, then a summary:

```
src/screens/editor.tsx
  line 42: [token-literal] className="bg-[#0a84ff]"
    → Use a token utility (bg-surface, text-small font-medium, rounded-md, shadow-md …) or var(--cs-*) inside the brackets
  line 57: [prop-invalid-value] <Button size="huge">
    → Values: "xs", "sm", "md", "lg"
2 errors, 0 warnings
```

`--json` prints `{ findings: [{ rule, severity, file, line, column, snippet, message, fix, docs }], summary }`. The
`docs` field links to the section of this file for that rule.

**Severity.** `error` fails the run. `warning` is reported and never fails. `advisory` is hidden unless you pass
`--advisory`.

**Exit codes.**

| Code | Meaning | What to do |
|---|---|---|
| 0 | No errors | Done (read any warnings) |
| 1 | Errors found | Fix the code and run again |
| 2 | The input or the catalog could not be read | An environment problem: report it; do not change the code to make it pass |

**Suppression.** Use it when a finding is wrong for this line, not to make the run pass. A reason is required:

```tsx
// caustic-disable-next-line token-literal: the brand mark colour is customer data
<span style={{ background: '#e4002b' }} />
```

Project-wide, `.caustic/config.json` takes `{ "ignoreRules": ["rule-id"], "ignoreFiles": ["glob"] }`. Prefer the
line comment; it keeps the reason next to the code.

---

<a id="token-unknown-class"></a>
## token-unknown-class
<!-- rule:token-unknown-class -->

Severity: `error`.

**Catches** a `className` utility that the Caustic theme does not produce: `bg-red-500`, `text-gray-600`, `text-sm`, `shadow-2xl`, `shadow-card`, `md:p-card` (Tailwind default `sm:`/`md:`/`lg:`/`xl:`/`2xl:` breakpoints are removed; Caustic exposes semantic `compact:`/`medium:`/`wide:` breakpoints and `@container` queries). So does a two-axis space role on a padding it has no utility for: `pl-cell` is `ps-cell`, `pr-bar` is `pe-bar`.

**Why.** The Caustic theme replaces Tailwind's palette and scales. An unknown utility either compiles to nothing or bypasses the tokens, so the screen drifts from the system and breaks in the other theme.

**Fix.** Use the token utility for the same job: `bg-danger-solid`, a space role such as `p-card` or `gap-header-body`, `text-text-secondary`, `text-small`, `shadow-md`. `npx @caustic-ui/cli tokens <group>` lists what exists. If no token fits, use the nearest one rather than a literal.

<a id="token-literal"></a>
## token-literal
<!-- rule:token-literal -->

Severity: `error` for colours and for lengths where a token exists; `warning` for other lengths.

**Catches** a literal colour or px/rem length in an arbitrary value or in `style`: `bg-[#0a84ff]`, `w-[312px]`, `style={{ color: 'rgb(0 0 0)' }}`. Hairlines (`0.5px`, `1px`, `1.5px`, `2px`), `var(--cs-*)` and CSS custom properties are allowed. The colours of a mask (`mask-image`, `mask`) are opacity and pass. A numeric `duration-200` or `delay-150` is a warning: use `duration-quick`, `swift`, `base`, `gentle`, `slow` or a spring pair (`ease-spring duration-spring`). A literal stacking order is an error: `z-[999]`, `style={{ zIndex: 50 }}`; `0`, `1` and `-1` pass, and so do the layer tokens (`z-(--cs-z-popover)`, `zIndex: 'var(--cs-z-dialog)'`).

| Literal | Severity | Examples |
|---|---|---|
| Colour (hex, `rgb()`, `hsl()`, `oklch()`, named colours) | `error` | `bg-[#0a84ff]`, `style={{ color: 'red' }}` |
| Length on type, radius or shadow | `error` | `text-[16px]`, `leading-[20px]`, `rounded-[28px]`, `shadow-[0_4px_12px_…]`, `style={{ fontSize: 13 }}` |
| Other length (layout widths, heights, grid tracks, offsets) | `warning` | `max-w-[42rem]`, `grid-cols-[1fr_340px]`, `top-[42px]` |
| Stacking order other than 0, 1 or -1 | `error` | `z-[999]`, `style={{ zIndex: 50 }}` |

Layout lengths are warnings because a screen's own widths and tracks are legitimate; still prefer a size token (`w-(--cs-size-…)`, `max-w-…`) when one fits.

**Why.** Literals do not follow the theme or density, and they skip the contrast guarantees the tokens carry.

**Fix.** Replace the literal with a utility, or reference a token in the arbitrary value: `w-(--cs-size-color-picker-w)`, `shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]`. For a stacking order, use the layer token: `z-(--cs-z-sticky)`, `z-(--cs-z-popover)`, `z-(--cs-z-dialog)`, `z-(--cs-z-toast)`. For runtime data (a colour the user picked), set a custom property in `style` and read it with a utility: `style={{ '--swatch': color }}` and `bg-(--swatch)`.

<a id="token-dark-variant"></a>
## token-dark-variant
<!-- rule:token-dark-variant -->

Severity: `error`.

**Catches** any `dark:` variant.

**Why.** Every Caustic colour token has a light and a dark value. A `dark:` override fights the tokens and usually breaks contrast in one theme.

**Fix.** Delete the `dark:` class and use the semantic token that already adapts (`bg-surface`, `text-text-secondary`). To force a theme, set `data-theme` on `<html>`.

<a id="component-unknown"></a>
## component-unknown
<!-- rule:component-unknown -->

Severity: `error`.

**Catches** an import from `@caustic-ui/react` that the package does not export: a misspelled name, a part that does not exist (`CardSubtitle`), a component from another library.

**Why.** It fails at build time, or it hides a guess about the API.

**Fix.** Find the real name: `npx @caustic-ui/cli find "<need>"` or `npx @caustic-ui/cli show <id> --depth api` (its `exports` list has every part). If nothing exists, build it from tokens rather than inventing an export.

<a id="prop-unknown"></a>
## prop-unknown
<!-- rule:prop-unknown -->

Severity: `error`.

**Catches** a prop the component or part does not accept, for example `<Button kind="primary">` or a part prop set on the root.

**Why.** Unknown props are dropped or end up on the DOM; the intended effect does not happen.

**Fix.** Check `npx @caustic-ui/cli show <id> --depth api`. Emphasis usually maps to the style props `variant`, `size`, `radius`, and where the component has them `tone`, `shadow`. Part props belong on the part (`<CardTitle as="h3">`).

<a id="prop-invalid-value"></a>
## prop-invalid-value
<!-- rule:prop-invalid-value -->

Severity: `error`.

**Catches** a literal value outside the prop's allowed set: `size="huge"`, `tone="primary"`, `variant="filled"`.

**Why.** The component has no style for it and falls back silently.

**Fix.** Use one of the values the finding lists. Common mappings: primary → the default Button (ink, solid); secondary → `variant="soft"`; quiet → `variant="ghost"`; destructive → `tone="danger"`.

<a id="prop-deprecated"></a>
## prop-deprecated
<!-- rule:prop-deprecated -->

Severity: `advisory` (shown with `--advisory`).

**Catches** a prop or prop value explicitly marked `@deprecated` in the catalog (`deprecated: true`, `deprecatedValues`, or a `@deprecated` JSDoc tag). Unlisted values such as `<Button tone="secondary">` emit `prop-invalid-value` instead.

**Why.** It still works, but it is kept only for compatibility with older code; the current name expresses the same intent in the current vocabulary and will outlive it.

**Fix.** Replace the deprecated prop or value with the current replacement named in the finding. `npx @caustic-ui/cli show <id> --depth api` lists the current props and values.

<a id="prop-missing-label"></a>
## prop-missing-label
<!-- rule:prop-missing-label -->

Severity: `warning`.

**Catches** a component that needs an accessible name and has none: an icon-only button, a slider, a list or tree without `aria-label`, `aria-labelledby`, `label`, `title` or visible text. A raw `<button>` whose only content is an icon (an `svg` or a component imported from an icon package) counts too.

**Why.** Screen readers announce it as an unnamed control; keyboard users cannot tell controls apart.

**Fix.** Add the name the component asks for (`npx @caustic-ui/cli show <id> --depth api` → `a11y`): `<IconButton label="Undo">`, `aria-label` on a raw button, `<Slider aria-label="Opacity">`, or `aria-labelledby` pointing at a visible heading.

<a id="compose-outside-parent"></a>
## compose-outside-parent
<!-- rule:compose-outside-parent -->

Severity: `error`.

**Catches** a compound part rendered outside its parent: `TabsTrigger` without `TabsList`, `DialogFooter` outside `Dialog`, `MenuItem` outside `Menu`. It reports only when the file shows the whole tree above the part. An exported component that returns the part, or another component around it, may have the parent elsewhere and passes.

**Why.** Parts read their parent's context; outside it they lose state, keyboard handling or layout.

**Fix.** Move the part inside its parent (the finding names it; `npx @caustic-ui/cli show <id> --depth api` lists every part's `parent`). If you only wanted the look, use a component meant to stand alone, such as `SectionHeader` instead of a `CardHeader` without a `Card`.

<a id="compose-reinvented"></a>
## compose-reinvented
<!-- rule:compose-reinvented -->

Severity: `warning`.

**Catches** raw HTML that a Caustic component already covers: `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `role="tab"` and similar, in a file that already uses Caustic. The finding names the component to use.

**Why.** The hand-built version misses the tokens, states, focus treatment and keyboard behaviour the component has, and drifts from the rest of the screen.

**Fix.** Use the named component: `Button` or `IconButton`, `Input`, `Checkbox`, `Switch`, `Select`, `Textarea`, `Dialog`, `Tabs`. When the raw element is right (a native file input wrapped by your own logic, a form `<button>` in a non-Caustic area), suppress the line with a reason.

<a id="compose-multi-primary"></a>
## compose-multi-primary
<!-- rule:compose-multi-primary -->

Severity: `warning`.

**Catches** two or more non-danger `solid` `<Button>` elements inside the same band scope (`<section>`, `<header>`, `<footer>`, `<SectionHeader>`, `<CardHeader>`, `<CardFooter>`, or `<DialogFooter>`). `<Button>` defaults to `variant="solid"` and `tone="neutral"`, so an unqualified `<Button>` counts as primary. Destructive `tone="danger"` buttons, `variant="soft"` / `variant="outline"` / `variant="ghost"` buttons, nested scopes, and mutually exclusive branches (`cond ? <Button>Save</Button> : <Button>Edit</Button>`, or sibling conditions that cannot hold together such as `step === "a" && …` beside `step !== "a" && …` or `(step === "b" || step === "c") && …`) pass; a set of siblings counts by the most buttons that can render at the same time.

**Why.** Every viewport band needs one clear primary action. Multiple solid ink buttons compete for attention and flatten the hierarchy of the screen.

**Fix.** Keep at most one non-danger `solid` `<Button>` per band and step secondary actions down to `variant="soft"` and quiet ones to `variant="ghost"`. A floating layer (dialog, sheet, popover, side panel) is a band of its own and may have one more.

<a id="multi-primary-competition"></a>
## multi-primary-competition
<!-- rule:multi-primary-competition -->

Severity: `advisory` (shown with `--advisory`).

**Catches** two or more simultaneously rendered `<Button variant="solid">` (or default `<Button>`) / `<IconButton variant="solid">` elements within the same React component function or render scope. Buttons nested inside overlay/modal components (`Dialog`, `AlertDialog`, `Drawer`, `Sheet`, `Popover`, `DropdownMenu`, `CommandDialog`, `Modal`) and mutually exclusive conditional branches (ternary `? :`, `if (...) return ...; return ...;`, sibling conditions that cannot hold together such as `ready && …` beside `!ready && …`) pass. A list with one such button in every item counts as two; a list whose items pick between looks counts as one.

**Why.** CG Emphasis Budget reserves solid emphasis for a single primary CTA per resting render scope so primary actions do not compete with secondary or destructive triggers.

**Fix.** Keep at most one simultaneous solid primary CTA per component render scope and step secondary or destructive triggers down to `variant="soft"` or `variant="ghost"`.

<a id="compose-decorative-button-tone"></a>
## compose-decorative-button-tone
<!-- rule:compose-decorative-button-tone -->

Severity: `warning`.

**Catches** `<Button tone="info">`, `<Button tone="success">`, `<Button tone="warning">`, or `<IconButton>` with the same decorative status tones.

**Why.** Caustic follows an ink-first hierarchy: interactive buttons stay neutral ink (`surface-inverse`) or `tone="danger"` for destructive actions; status colors belong on `Badge` or `Alert`, not general CTA buttons.

**Fix.** Remove the status `tone` (or set `tone="neutral"`) and use `variant="solid"`, `"soft"`, or `"ghost"`.

<a id="layout-sibling-margin"></a>
## layout-sibling-margin
<!-- rule:layout-sibling-margin -->

Severity: `warning`.

**Catches** positive sibling margin utilities (`mt-*`, `mb-*`, `ml-*`, `mr-*`, `ms-*`, `me-*`, `m-*`, `mx-*`, `my-*`, `space-x-*`, `space-y-*`) on JSX elements in files that use Caustic. Zero resets (`m-0`, `mx-0`, `my-0`), auto alignment (`mt-auto`, `ms-auto`, `mx-auto`), negative optical or divider bleeds (`-mx-*`, `-mb-*`, `-mt-*`, `-mr-*`, `-ms-*`), and symmetric divider bands (`border-t` paired with matching `pt-X` and `mt-X` on the same element) pass. A margin put on a component part (`[&>[data-slot=menu-icon]]:mt-2`) is `css-component-override`.

**Why.** Sibling spacing belongs to the parent container's flex or grid `gap-*` so every child stays reusable across layouts and hierarchy steps stay consistent.

**Fix.** Remove the margin or `space-*` class and set `gap-*` on the enclosing flex or grid container named by its space role (for example `flex flex-col gap-blocks` or `grid gap-cards`).

<a id="layout-card-in-card"></a>
## layout-card-in-card
<!-- rule:layout-card-in-card -->

Severity: `error`.

**Catches** a `<Card>` or `<WellCard>` nested anywhere inside another `<Card>` or `<WellCard>` ancestor in JSX. An inner `Card` without a `variant`, or with `variant="ghost"`, has no box and passes.

**Why.** Stacking framed surfaces inside framed surfaces creates visual clutter ("card soup"), shrinks usable content width, and breaks the boundary escalation order (Space, then Surface, then 1px Hairline).

**Fix.** Leave `variant` unset on the inner `Card` with `gap-sections` above it, or separate groups inside a card with a space role (`gap-blocks`, or `gap-header-body` and `gap-body-footer` around the body) or a symmetric 1px hairline divider (`gap-divider border-t border-border-subtle pt-divider`), or place sibling cards side by side inside a recessed tray (`bg-bg-sunken border border-border-subtle p-tray gap-bento-tiles`) instead of nesting one card inside another.

<a id="enclosure-depth"></a>
## enclosure-depth
<!-- rule:enclosure-depth -->

Severity: `error`.

**Catches** a surface inside two others, counted along the JSX tree: containers with a fill or an edge (`Card`, `SettingsList`, `List`, `Table`, `CodeDiff` … unless `ghost`), the trays (`BentoGrid`, and `WellCard` with its panel, which count as two), and plain elements with a rounded surface fill or a line on four sides. A dialog, sheet, popover or side panel starts the count again as the first enclosure. A container without a `variant` inside another surface is ghost and does not count. Fields, notices, buttons, icon tiles, a variant the code decides at runtime and a wrapper from another file pass.

**Why.** Each enclosure adds an inset and an edge. From the third one the content is narrow, the corners no longer nest, and nothing says which box is the group that matters.

**Fix.** Remove one enclosure: leave `variant` unset (or set `variant="ghost"`) on the inner container, or replace the box with a heading and a space role (`gap-blocks`, `gap-sections`).

<a id="nested-outline"></a>
## nested-outline
<!-- rule:nested-outline -->

Severity: `warning`.

**Catches** an element that draws a line (`variant="outline"`, `WellCard`, a `BentoGrid` tray, or a plain element with a four-side `border`, `inset-ring` or `shadow-edge`) whose nearest enclosing surface draws a line too. A filled surface in between ends the chain, and so does a floating layer. A variant or class list the code decides at runtime passes unless every branch draws the line.

**Why.** Two parallel lines around the same content read as a wireframe and cancel each other; one line, or a fill inside a line, already shows the group.

**Fix.** Keep the line on one of the two: leave the inner `variant` unset, use `variant="soft"` or `variant="ghost"`, or drop the `border` and separate the group with space.

<a id="variant-role-mismatch"></a>
## variant-role-mismatch
<!-- rule:variant-role-mismatch -->

Severity: `warning` for a rung the role table does not give; `advisory` for `outline`, which fits only on a surface of the same lightness (shown with `--advisory`).

**Catches** a literal `variant` outside the role table (`npx @caustic-ui/cli grammar emphasis`): a container that keeps its fill inside another surface (`<Card variant="surface">` in a `Dialog` or a `SettingsList`), and `variant="outline"` on any component with a role, as an advisory to confirm. Both sides of a conditional value are read. A variable, a prop and a spread pass, and so do components whose variant is not an emphasis (`Tabs`, `Toast`, `Badge`).

**Why.** The role decides the rung, the same in light and dark. A fill on a fill of the same lightness is invisible in light and a stray box in dark, and an outline used for emphasis competes with the fills that carry it.

**Fix.** Leave `variant` unset, because the default is the rung of the role, or pick the rung of the role the finding names: a second button is `soft` or `ghost`, not `solid`. Keep `outline` only when the element sits on a surface of the same lightness and a fill would not show; then suppress the line with that reason.

<a id="variant-drift"></a>
## variant-drift
<!-- rule:variant-drift -->

Severity: `warning`.

**Catches** three different variants of one component with a role in the same band (`<section>`, `<header>`, `<footer>`, `<form>`, a header or footer part, `Card`, or a floating layer), counting an unset variant as its default. Only elements that can render at the same time count: the sides of a ternary and conditions that exclude each other (`ready && …` beside `!ready && …`) do not add up. The `footer` slot of a layer counts on its own. Buttons count per row: a box with its own fill or line, or one child of a column, is apart from the rows around it. Fields, notices and containers have the same role in every row and count over the whole band. Nested bands count on their own, and a variant from a variable, a prop or a spread is left out.

**Why.** Inside one band the same role takes the same rung. With three looks of one component no look carries a meaning, and the next screen picks a fourth.

**Fix.** Decide the role of each element and use its rung: one `solid` action, the others `soft` or `ghost`, and every field and notice on its default.

<a id="layout-section-gap"></a>
## layout-section-gap
<!-- rule:layout-section-gap -->

Severity: `warning`.

**Catches** a plain JSX element (`div`, `section`, ...) with a static class list whose direct children include two or more `SettingsList`, `Card` or `WellCard`, and whose classes have none of `gap-*`, `gap-x-*`, `gap-y-*`, `space-y-*`. A dynamic `className` (a variable, `cn()`, a template with holes) or a props spread is skipped, because the gap may come from elsewhere. A section with its own outer `mt-*` is reported by `layout-sibling-margin`.

**Why.** Sections do not carry their own outer margin; the page sets the spacing between them with the parent `gap`. Without it the sections touch with no space between them and nothing else reports it.

**Fix.** Put a space role gap on the container: `gap-header-body` and `gap-body-footer` between the parts of one surface, `gap-sections` between sections in one column (for example `grid gap-sections` or `flex flex-col gap-blocks`).

<a id="layout-card-soup"></a>
## layout-card-soup
<!-- rule:layout-card-soup -->

Severity: `warning`.

**Catches** screens or components with four or more `<Card>` / `<WellCard>` wrappers lacking `Table`/`List`/`SettingsList` variety, or three or more numbered card section headings.

**Why.** Defaulting every block to a framed card creates Card Soup and breaks Caustic's M1 Unframed hierarchy.

**Fix.** Use M1 Unframed (`bg-bg` + `<SectionHeader>` + `gap-sections`/`gap-page-sections`) or `<Table>`/`<List>`/`<SettingsList>` where appropriate.

<a id="layout-polar-ladder"></a>
## layout-polar-ladder
<!-- rule:layout-polar-ladder -->

Severity: `warning`.

**Catches** off-Polar intermediate spacing steps (`6`, `10`, `14`) on `gap-*`, any padding (`p-*`, `px-*`, `py-*`, `pt-*`, `pb-*`, `ps-*`, `pe-*`, `pl-*`, `pr-*`) or any margin (`m-*`, `mx-*`, `my-*`, `mt-*`, `mb-*`, `ms-*`, `me-*`, `ml-*`, `mr-*`).

**Why.** Layout spacing is named by role (`gap-blocks`, `p-card`), and the theme and density size each role, so hierarchy jumps stay consistent. An in-between raw step sits off the canonical Polar ladder and does not follow density.

**Fix.** Use the space role for the relationship: `gap-icon-text`, `gap-chips` or `gap-buttons` on one line, `gap-fields` in a form, `gap-blocks`, `gap-header-body` or `gap-body-footer` inside a surface, `gap-cards`, `gap-columns`, `gap-sections` or `gap-page-sections` across a page, and `p-option`, `p-card` or `p-panel` for insets (`npx @caustic-ui/cli grammar` lists every role). Where a primitive keeps an audited raw step, round the midpoint up to the next canonical step, or down when the box has a fixed height or must not grow.

<a id="space-role-misuse"></a>
## space-role-misuse
<!-- rule:space-role-misuse -->

Severity: `warning`.

**Catches** an inset role on `gap-*`, `gap-x-*` or `gap-y-*` (`gap-dialog`, `gap-card`), or a gap role on `p-*`, `px-*` or `py-*` (`p-cards`, `px-fields`), in files that use Caustic. The kind of each role comes from the generated role table, so a role made for both kinds passes in either. One-side paddings (`pt-*`, `pb-*` …) pass, because beside a rule they carry the space between two groups (`border-t pt-blocks`).

**Why.** A role names one relationship: an inset role is the padding of one kind of box, a gap role is the space between one kind of sibling. Used in the other place it reads as a claim the layout does not make, and it changes size whenever the theme or density retunes that other relationship.

**Fix.** Keep the role where it belongs (`p-dialog`, `gap-cards`) and pick the role that names this relationship: a gap role between siblings (`gap-fields`, `gap-blocks`, `gap-cards`), an inset role for the padding of a box (`p-card`, `p-dialog`, `p-popover`). `npx @caustic-ui/cli grammar` lists every role and its kind.

<a id="space-raw-step"></a>
## space-raw-step
<!-- rule:space-raw-step -->

Severity: `advisory` (shown with `--advisory`).

**Catches** a raw numeric step on `gap-*`, `gap-x-*`, `gap-y-*` or any padding (`p-*`, `px-*`, `py-*`, `pt-*` …) in files that use Caustic. Zero, the hairline steps up to two pixels (`gap-px`) and the off-ladder steps that `layout-polar-ladder` reports pass. Margins pass here; `layout-sibling-margin` covers them.

**Why.** A raw step is named by its size, so it stays the same in every theme and density and says nothing about what the space is for. A role names the relationship (`gap-fields` between fields, `p-dialog` inside a dialog), and the theme sizes it.

**Fix.** Name the relationship the space shows and use its role. The message lists the roles of the fitting kind whose default size is the same as the step, as candidates only: take one only if it names this relationship, never because the size matches. A two-axis role (`cell`, `bar`, `bubble`) is a candidate by its block size on `py-*`, `pt-*` and `pb-*`, and by its inline size on `px-*`, `ps-*` and `pe-*`. `anchor-popup` is never a candidate: it is the offset of a floating box, not a gap between siblings. If no role names it, keep the raw step. `npx @caustic-ui/cli grammar` lists every role.

<a id="space-surface-inset"></a>
## space-surface-inset
<!-- rule:space-surface-inset -->

Severity: `warning`.

**Catches** `surface-inset-<px>` on an element whose uniform `p-*` has another size in compact, default or spacious density: a role of another size (`surface-inset-24 p-card-sm`), or a raw step of the same number, which stays behind when compact density narrows the stated inset. A surface with zero, hairline or no padding passes, because its parts pad themselves.

**Why.** `gap-header-body`, `gap-blocks` and `gap-body-footer` are a share of the stated inset. When the padding is something else, the space inside the surface is in proportion to an inset it does not have.

**Fix.** Pad the surface with `p-surface`, which is always the stated inset, or with the inset role of the same size in every density (`surface-inset-24 p-card`, `surface-inset-16 p-popover`). Pad the header, body and footer bands of a surface with `px-surface` and `py-surface`.

<a id="layout-proximity"></a>
## layout-proximity
<!-- rule:layout-proximity -->

Severity: `warning`.

**Catches** a container whose internal `gap-*` is larger than its uniform `p-*` padding.

**Why.** When internal gap exceeds outer padding, items appear visually closer to outside siblings than to each other (Proximity Inversion).

**Fix.** Keep internal `gap-*` smaller than or equal to the container's `p-*` padding.

<a id="layout-hairline-padding"></a>
## layout-hairline-padding
<!-- rule:layout-hairline-padding -->

Severity: `advisory`.

**Catches** a bare `border-t` divider without `pt-*`, `py-*`, or `p-*` top padding. A table row (its cells hold the padding), a row of a fixed height that centres its content, the outline of a box (`border-s border-t`), a pane that fills the space left (`flex-1 min-h-0`) and a class list with a part from another file pass.

**Why.** Content pressed directly against a top hairline loses breathing room.

**Fix.** Pair `border-t` with matching `pt-*`, `py-*`, or `p-*` padding.

<a id="typo-semibold-banned"></a>
## typo-semibold-banned
<!-- rule:typo-semibold-banned -->

Severity: `warning`.

**Catches** `font-semibold`, `font-bold`, `font-extrabold`, or `font-black` in class strings, and `font-emphasis` on a heading role (`text-title*`, `text-display*`) or on a heading, label, table header or button element. `font-emphasis` on words inside body text passes.

**Why.** Caustic establishes typographic hierarchy through type scale, measure, and five-tier ink contrast using regular (`400`, `font-normal`) and medium (`500`, `font-medium`) weights. Heavy weights crowd headings and controls. Inside a paragraph a step from 400 to 500 is hard to see, above all in Hangul, so emphasised words there have their own weight, `--cs-weight-emphasis`.

**Fix.** Replace heavy font weights (`font-semibold`, `font-bold`, `font-extrabold`, `font-black`) with `font-medium` (500) for control labels, table headers, and small subheadings, or `font-normal` (400) for display titles, section headings, body copy, and stats. For emphasised words inside body text use `<strong className="font-emphasis text-text">`. If a heading really cannot show the difference with 400 and 500, keep `font-emphasis` and record why with `caustic-disable-next-line typo-semibold-banned: <reason>`.

<a id="typo-raw-measure"></a>
## typo-raw-measure
<!-- rule:typo-raw-measure -->

Severity: `warning`.

**Catches** raw character-width arbitrary measures such as `max-w-[45ch]`, `max-w-[60ch]`, or `max-w-[65ch]`.

**Why.** Ad-hoc `ch` widths drift across screens and break shared reading line lengths.

**Fix.** Use one of the semantic measure tokens: `max-w-measure-narrow` (45ch), `max-w-measure-body` (60ch), or `max-w-measure-prose` (68ch).

<a id="typo-heading-balance"></a>
## typo-heading-balance
<!-- rule:typo-heading-balance -->

Severity: `advisory`.

**Catches** `text-title*` or `text-display*` headings that omit `text-balance`, `truncate`, or `whitespace-nowrap`. A figure, a code or a monogram in that size passes: inline text (`<span>`, `<code>`) outside a heading, and a square of a fixed size.

**Why.** Multi-line display headings wrap unevenly without `text-balance`.

**Fix.** Add `text-balance` (or `truncate` / `whitespace-nowrap` for single-line headings).

<a id="typo-kicker-tracking"></a>
## typo-kicker-tracking
<!-- rule:typo-kicker-tracking -->

Severity: `warning`.

**Catches** `uppercase` text without `tracking-kicker` or `cs-caption`.

**Why.** Uppercase labels need `tracking-kicker` (0.05em Latin, 0em Korean) for legibility.

**Fix.** Pair `uppercase` with `tracking-kicker` or `cs-caption`.

<a id="typo-stat-tabular"></a>
## typo-stat-tabular
<!-- rule:typo-stat-tabular -->

Severity: `warning`.

**Catches** `text-stat` metrics missing `tabular-nums`.

**Why.** Proportional numerals cause alignment jitter across metric cards and tables.

**Fix.** Pair `text-stat` with `tabular-nums`.

<a id="typo-placeholder-token"></a>
## typo-placeholder-token
<!-- rule:typo-placeholder-token -->

Severity: `warning`.

**Catches** `placeholder:text-*` colour classes other than `placeholder:text-text-placeholder` or `placeholder:text-text-disabled` (for example `placeholder:text-text-tertiary` or `placeholder:text-text-secondary`).

**Why.** Input and picker placeholders share a dedicated ink tier (`text-placeholder`, or `text-disabled` when disabled) so hint contrast stays consistent across light and dark themes.

**Fix.** Use `placeholder:text-text-placeholder` (or `placeholder:text-text-disabled` when disabled).

<a id="geometry-depth-double"></a>
## geometry-depth-double
<!-- rule:geometry-depth-double -->

Severity: `error`.

**Catches** a resting hairline edge (`shadow-edge`, `shadow-edge-strong`, or `inset-ring-*`) coexisting with a floating elevation shadow (`shadow-sm`, `shadow-md`, or `shadow-lg`) in the same unprefixed state on a JSX element. State-prefixed combinations (such as `shadow-edge hover:shadow-md`) and mutually exclusive conditional branches pass.

**Why.** Every surface carries at most one depth cue per state: a hairline edge for resting surfaces, or one elevation shadow for floating layers. Combining both produces muddy double outlines.

**Fix.** Keep `shadow-edge` (or `shadow-edge-strong`) for resting surfaces, or use a single floating shadow (`shadow-sm`, `shadow-md`, or `shadow-lg`) for elevated overlays, never both in the same state.

<a id="geometry-boundary-double"></a>
## geometry-boundary-double
<!-- rule:geometry-boundary-double -->

Severity: `advisory` (shown with `--advisory`).

**Catches** an element `className` that combines a matte surface or semantic wash background (`bg-surface`, `bg-surface-muted`, `bg-surface-raised`, `bg-sunken`, `bg-bg-sunken`, `bg-danger-wash`, `bg-warning-wash`, `bg-success-wash`, `bg-info-wash`, or `bg-*-wash`) with a full 4-side `border` width utility (`border`, `border-1`, `border-2`, `border-[…]`) in the same unprefixed state. Single-edge hairlines (`border-t`, `border-b`, `border-l`, `border-r`, `border-s`, `border-e`, `border-x`, `border-y`) and resets (`border-0`, `border-none`) pass.

**Why.** BL1 (Boundary Escalation) and GL3 (Single Depth Cue) separate content using the weakest sufficient boundary signal: resting containers should use either a matte surface fill or a hairline divider, not both simultaneously.

**Fix.** Remove the 4-side `border` utility so the matte surface or wash fill carries the boundary alone, or remove the surface fill and use a single-edge hairline divider such as `border-t`.

<a id="geometry-container-full-radius"></a>
## geometry-container-full-radius
<!-- rule:geometry-container-full-radius -->

Severity: `warning`.

**Catches** multi-child containers (`ul`, `ol`, `nav`, `section`, `article`, `aside`, `main`, `form`, `table`, `Card`, `WellCard`) using `rounded-full`.

**Why.** `rounded-full` is reserved for single-piece pills, badges, buttons, dots, and tracks.

**Fix.** Use a squircle radius token (`rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`).

<a id="geometry-slot-override"></a>
## geometry-slot-override
<!-- rule:geometry-slot-override -->

Severity: `warning`.

**Catches** `box-content` or unconditional `[&_[data-slot=...]]` text color overrides.

**Why.** Caustic components rely on `border-box` and child-owned five-tier ink hierarchy.

**Fix.** Keep `border-box` sizing and let child slots own their own ink color tokens.

<a id="class-variant-override"></a>
## class-variant-override
<!-- rule:class-variant-override -->

Severity: `warning`.

**Catches** a `className` on a Caustic component or part whose catalog entry has a `variant` prop, when it sets what the variant owns: `bg-*`, `shadow-*`, `ring-*`, `inset-ring-*`, border width or colour (`border`, `border-2`, `border-border-subtle`), `rounded-*`, or padding (`p-*`, `px-*`, `py-*`, `pt-*`, `ps-*` and the other sides). State variants count (`hover:bg-*`). Layout classes (`w-*`, `min-w-*`, `max-w-*`, `flex-*`, `self-*`, `col-*`, `row-*`, `order-*`), focus utilities (`focus-visible:ring-*`), classes on parts without a `variant` prop, components without `className`, and padding on `<Textarea variant="bare">` or `<Card variant="ghost">`, which have none of their own, pass.

**Why.** The variant prop sets the fill, edge, radius and inner space together so the component keeps its contrast, its hit area and its place on the emphasis ladder. A class on top wins over one of those values, the others stay, and the component no longer matches any variant in either theme.

**Fix.** Pick the variant, tone, size or radius prop that gives the look (`npx @caustic-ui/cli show <id> --depth api`). Keep `className` for placement in the parent (`w-full`, `self-start`, `col-span-2`). If no variant fits, compose a plain element from tokens instead of reshaping the component.

<a id="color-disabled-opacity"></a>
## color-disabled-opacity
<!-- rule:color-disabled-opacity -->

Severity: `warning`.

**Catches** `disabled:opacity-*` (below 100).

**Why.** Disabled states use dedicated semantic color tokens rather than fading via opacity.

**Fix.** Use `disabled:bg-surface-muted` and `disabled:text-text-disabled`.

<a id="navlist-mixed-leading"></a>
## navlist-mixed-leading
<!-- rule:navlist-mixed-leading -->

Severity: `warning`.

**Catches** a `NavListGroup` or `NavList` where some `NavListItem` siblings pass `status`, `icon`, or `leading` and others omit all three.

**Why.** Missing leading slots shift label X positions out of vertical alignment.

**Fix.** Pass consistent leading marks across siblings in the group or omit them on all items.

<a id="media-unconstrained-img"></a>
## media-unconstrained-img
<!-- rule:media-unconstrained-img -->

Severity: `warning`.

**Catches** raw `<img>` elements outside `<AspectFrame>` without `aspect-*`, `h-*`, `max-h-*`, or `size-*` constraints.

**Why.** Unconstrained portrait or tall images blow out card grids and create large empty whitespace gaps.

**Fix.** Wrap preview images in `<AspectFrame ratio="16/9">` (or `4/3`) or apply explicit height/aspect tokens.

<a id="inline-svg"></a>
## inline-svg
<!-- rule:inline-svg -->

Severity: `warning`.

**Catches** an `<svg>` element written in JSX in a file that imports Caustic components. Nested `<svg>` elements count once, at the outer one. Files that do not use Caustic pass, and so does a chart: an `<svg>` larger than an icon whose shapes are calculated from data (`x={x(row.day)}` or `height={row.value * 2}` for each row, `d={line(rows)}`, a dash length from a value). Paths taken from a list or a table are an icon. When the shapes are drawn in another file or by a library, `role="graphics-document"` or a non-empty `aria-roledescription`, together with an accessible name, marks the chart.

**Why.** A hand-drawn icon does not follow the icon grid, stroke weight, optical size and colour tokens of the Caustic icon set, so it looks off next to the icons around it and does not change with the size of the control it sits in.

**Fix.** Use a glyph from `@caustic-ui/react/icons` (`npx @caustic-ui/cli icons "<need>"`). For a chart the check does not recognise, add `role="graphics-document"` and an `aria-label`. For an illustration that no icon covers, keep the `<svg>`, mark it `aria-hidden` when it is decorative, and put `// caustic-disable-next-line inline-svg: <reason>` on the line above it.

<a id="icon-role-mismatch"></a>
## icon-role-mismatch
<!-- rule:icon-role-mismatch -->

Severity: `warning`.

**Catches** an icon with a stated size (`size-icon-*`, `size-16`, `size={14}`, or `[&_svg]:size-*` on the element around it) in the same row as text whose role is stated in the file (`text-body` on the text, the row or an element around it), when the size is not the one that role takes. It is silent when either one cannot be read for certain: a conditional or built class list, a size or role per state or breakpoint, text inside a component, or an icon in a component slot. An icon in a box with a background, in a square slot beside a title and its description, above its text, or without a label passes.

**Why.** An icon that is too small beside its label reads as a speck, and one that is too large pulls the row apart. The pair comes from the size of the text, so a theme that changes the type scale moves both only when the icon is named by the role.

**Fix.** Name the icon by the role of the text beside it: `size-icon-body` with `text-body`, `size-icon-small` with `text-small`. In a button without a label use `size-icon-only-<role>`, or `IconButton`, which does it for you.

<a id="css-custom-layout"></a>
## css-custom-layout
<!-- rule:css-custom-layout -->

Severity: `warning`.

**Catches** consumer `.css` files defining fixed multi-column `grid-template-columns` or `@media` viewport breakpoints.

**Why.** Hand-written CSS grids bypass Caustic's responsive layout primitives and cause narrow-viewport card overflow.

**Fix.** Replace custom CSS grids and `@media` rules with `<AutoGrid>`, `<BentoGrid>`, `<SplitLayout>`, `<Switcher>`, or `@container` queries.

<a id="css-component-override"></a>
## css-component-override
<!-- rule:css-component-override -->

Severity: `warning`.

**Catches** a rule in an app `.css` file whose selector styles a Caustic element, through a `data-slot` that is a Caustic component id or starts with one (`[data-slot="button"]`, `.toolbar [data-slot=nav-list-item]:hover`, `[data-slot=card] > *`) or through a `.cs-` class (`.cs-caption`), when the rule sets a property or uses `!important`. The ending of a slot (`[data-slot$="-row"]`) counts, because it matches that part of every component. So does a class variant that selects a part (`[&_[data-slot=table-cell]]:text-body`, `*:data-[slot=card-header]:items-start`), once per part of a class string. Rules on the app's own classes and slots pass, and so do `:not([data-slot])` and `:has(...)` filters, a selector whose element is the app's own (`[data-slot=nav-list-item]:hover .row-menu`), and rules that only set custom properties (`--cs-*` theme values) or the drag region of a desktop window (`-webkit-app-region`), inside `@layer` or not.

**Why.** Slot names and `.cs-` classes are internal structure, not API. A selector that reaches them breaks when a component changes its markup, beats the variant styles on specificity, and stops following the theme; `!important` also blocks the state styles (hover, focus, disabled) from applying.

**Fix.** Use a component prop (`variant`, `tone`, `size`, `radius`) or a part with its own `className`. To retheme, set the `--cs-*` custom properties in a theme rule (`:root`, `[data-theme]`, or the same selector with only `--cs-*` declarations). Style your own wrapper class for placement.

<a id="cli-version-mismatch"></a>
## cli-version-mismatch
<!-- rule:cli-version-mismatch -->

Severity: `warning`.

**Catches** a major/minor or prerelease version mismatch between `@caustic-ui/cli` and installed `@caustic-ui/react`, `@caustic-ui/tokens`, or `@caustic-ui/icons`.

**Why.** Checking v2.0 code against a mismatched CLI catalog hides API errors and misses new rules.

**Fix.** Align `@caustic-ui/cli` with the installed `@caustic-ui/react`, `@caustic-ui/tokens`, and `@caustic-ui/icons` version.

<a id="motion-literal"></a>
## motion-literal
<!-- rule:motion-literal -->

Severity: `warning`.

**Catches** a hard-coded duration, delay or cubic-bezier curve where a motion token exists: `duration-[300ms]`, `delay-[0.2s]`, `ease-[cubic-bezier(0.4,0,0.2,1)]`, `animate-[spin_1s_linear_infinite]`, `[transition:opacity_200ms]`, and an inline style such as `style={{ transition: 'opacity 200ms ease-out', animationDuration: 400 }}`. References (`duration-[var(--cs-duration-base)]`), zero values and token utilities pass. A plain numeric `duration-200` is reported by `token-literal`.

**Why.** Literal timings do not move with the motion scale, so the screen feels different from the components around it. Reduced motion already stops every animation and transition globally, so it does not need its own check.

**Fix.** Use `duration-quick`, `swift`, `base`, `gentle` or `slow`, and `ease-standard`, `ease-out`, `ease-in-out` or `ease-drawer`; a spring is the pair `ease-spring duration-spring`. In `style`, use `var(--cs-duration-base)` and `var(--cs-ease-standard)`.

<a id="motion-overshoot"></a>
## motion-overshoot
<!-- rule:motion-overshoot -->

Severity: `warning`.

**Catches** an easing that passes its target and settles back: a `cubic-bezier()` whose y values go above 1 or below 0, or a `linear()` with a stop above 1, in an arbitrary class (`ease-[cubic-bezier(0.34,1.56,0.64,1)]`) or an inline style (`transitionTimingFunction`).

**Why.** Nothing in the system passes its target. The one allowed overshoot is a directly manipulated input (a slider thumb), and it goes through the `ease-spring-soft` token so it stays the same everywhere.

**Fix.** Use `ease-spring-soft` on a directly manipulated input. Everywhere else use `ease-standard`, `ease-out` or `ease-in-out`, or the pair `ease-spring duration-spring` for a spring.

<a id="a11y-click-on-static"></a>
## a11y-click-on-static
<!-- rule:a11y-click-on-static -->

Severity: `warning`.

**Catches** an `onClick` on a plain element (`div`, `span`, `li`, `p`, `section`, headings, table cells) that lacks a `role` or a `tabIndex`. Elements with `role="presentation"` or `role="none"`, `aria-hidden`, a spread of props, an `onKeyDown` or `onKeyUp` handler on the same element, or a handler that only calls `stopPropagation()` or `preventDefault()` pass.

**Why.** Keyboard and screen reader users cannot reach or activate a click target that is not focusable and has no role.

**Fix.** Use a `Button` (or a link). If the element must stay plain, add `role="button"`, `tabIndex={0}` and an `onKeyDown` handler for Enter and Space.

<a id="a11y-tabindex-positive"></a>
## a11y-tabindex-positive
<!-- rule:a11y-tabindex-positive -->

Severity: `warning`.

**Catches** a `tabIndex` above 0 (`tabIndex={3}`, `tabIndex="1"`) on any element or component.

**Why.** A positive tabIndex pulls the element ahead of everything else in the page, so the focus order no longer follows the reading order.

**Fix.** Use `tabIndex={0}` to make an element focusable in document order, `tabIndex={-1}` for focus set from code, and reorder the markup to change the order.

<a id="a11y-img-alt"></a>
## a11y-img-alt
<!-- rule:a11y-img-alt -->

Severity: `error`.

**Catches** an `<img>` with no `alt` attribute. A spread of props and `role="presentation"` pass.

**Why.** Without `alt` a screen reader reads the file name. The attribute is always required; an empty one is the way to mark a decorative image.

**Fix.** Add `alt="…"` that says what the image shows, or `alt=""` when it is decorative.

<a id="a11y-aria-hidden-focusable"></a>
## a11y-aria-hidden-focusable
<!-- rule:a11y-aria-hidden-focusable -->

Severity: `error`.

**Catches** `aria-hidden` (bare, `"true"` or `{true}`) on an element that can take focus: a `button`, `a[href]`, `input` (except `type="hidden"`), `select`, `textarea`, an element with `tabIndex` 0 or more, or a Caustic component that renders one of these. `tabIndex={-1}` and `disabled` pass.

**Why.** Keyboard focus lands on an element that assistive technology skips, so the user is in a place no one announces.

**Fix.** Remove aria-hidden, or take the element out of the tab order as well (`tabIndex={-1}` and `disabled`, or render it only while it is visible).

<a id="ghost-negative-margin"></a>
## ghost-negative-margin
<!-- rule:ghost-negative-margin -->

Severity: `warning`.

**Catches** a negative inline margin on a ghost control: `-ms-*`, `-me-*`, `-ml-*`, `-mr-*`, `-mx-*`, `-m-*`, an arbitrary negative value (`ms-[calc(var(--pad)*-1)]`), or a negative `margin`, `marginLeft`, `marginInlineStart` (and the other inline sides) in `style`. Ghost means `<Button variant="ghost">`, and `<IconButton>` with `variant="ghost"` or no variant. Vertical margins, zero, solid, soft and outline controls, a variant that is not a literal, toggles (`pressed`, `defaultPressed`), and a margin equal to the padding on the same element (`-mx-card px-card`) pass.

**Why.** A ghost control has no face at rest, so its label looks pushed in by its own side padding. A hand-picked margin hides that at one size only: the padding changes with the size of the control and the box of an icon button with the density, so the label leaves the edge again.

**Fix.** Remove the margin and set `inset="start"`, `inset="end"` or `inset="both"`. The label or glyph then sits on the edge of the parent and the hover plate reaches outward by exactly the padding of the control.

<a id="fold-threshold"></a>
## fold-threshold
<!-- rule:fold-threshold -->

Severity: `advisory` (shown with `--advisory`).

**Catches** a `<Disclosure>` whose content is written out in the file and is short: at most five rows, list items or fields, or a text of up to two lines at the body measure (120 characters). An `<Accordion>` counts as a whole: at most five sections, every one of them short. Content from data (`.map()`, a variable), a component from another file, media, code and tables pass, because their length is not in the code. `ToolCall`, `Thinking`, `ActivityTree` and nested navigation pass, because they fold a record or a level and not a paragraph.

**Why.** A fold is worth its press only when the hidden content would take time to pass. Around a few lines it leaves a row with a chevron that says less than the content did.

**Fix.** Show the content under a plain heading (`SectionHeader`, or a label above the rows). Keep the fold for content that is long, and suppress the line with a reason when short content must stay hidden.

<a id="signal-budget"></a>
## signal-budget
<!-- rule:signal-budget -->

Severity: `advisory` (shown with `--advisory`).

**Catches** three or more `<Badge>` elements, `<Chip>` elements without an action, or small filled dots that are direct children of the same element and can render at the same time. Chips that filter, toggle or can be removed pass, and so do the sides of a condition that exclude each other, a grid of badges, signals drawn from a list, and `<OverflowCluster>`.

**Why.** A signal works because it stands alone. With three in a row the reader has to read each of them, which takes longer than a sentence.

**Fix.** Keep the signal that changes what the reader does next. Put the rest into `<OverflowCluster items={[…]}>`, which shows what fits and folds the others, or write them as plain text.

<a id="type-role-count"></a>
## type-role-count
<!-- rule:type-role-count -->

Severity: `warning`.

**Catches** a region (`<section>`, `<article>`, `<aside>`, `<header>`, `<footer>`, `<form>`, `<nav>`, a `Card`, a dialog or another floating layer) whose elements state five or more different text roles (`text-title`, `text-body`, `text-small` …) that can show at the same time. A nested region counts on its own. Code roles, a role for one state or width (`compact:text-title`), a class list the code builds at runtime, roles inside components, and the sides of a condition that exclude each other do not count.

**Why.** Each size claims a level. A title pairing and a content pairing together need four at most; with a fifth the reader can no longer tell which level a line belongs to.

**Fix.** Give the title one pairing and the content one pairing (`npx @caustic-ui/cli grammar typography`), and set the remaining text in one of those roles with a quieter ink (`text-text-secondary`, `text-text-tertiary`). If the region really holds two topics, split it into two sections.

<a id="raised-active-row"></a>
## raised-active-row
<!-- rule:raised-active-row -->

Severity: `warning`.

**Catches** a row inside `<nav>`, `<aside>`, a list, a tree, a menu or a `NavList` that takes `bg-surface` or `bg-surface-raised` when it is selected: through a state variant (`aria-[current=page]:bg-surface`, `data-selected:bg-surface`), a fixed `aria-current`, `aria-selected`, `data-active` or `data-selected`, or a class that depends on the same condition as that attribute. Tabs, radios and toolbars pass, because a raised thumb on a sunken track is their design.

**Why.** A raised surface says "a sheet lies here". In a list of rows it lifts one row out of the list, turns white in light and grey in dark, and competes with the content beside it.

**Fix.** Use `bg-fill-selected`, the state layer for selected rows in both themes, or `NavList` with `<NavListItem current>`.

<a id="hairline-asymmetry"></a>
## hairline-asymmetry
<!-- rule:hairline-asymmetry -->

Severity: `warning`.

**Catches** an element with `border-t` and `pt-*` or `py-*` inside a flex column or a one-column grid whose `gap-*` has another size. Both sizes are read in the default density. The first child, an element with its own block margin, and a ratio role (`gap-header-body`, `gap-blocks`, `gap-body-footer`) in a surface whose inset the file does not state pass.

**Why.** A line has no inside, so it belongs to both groups. With more space on one side it sticks to the other group and reads as its border.

**Fix.** Use the divider role on both sides: `gap-divider` on the parent and `border-t border-border-subtle pt-divider` on the element.

<a id="layout-tier-jump"></a>
## layout-tier-jump
<!-- rule:layout-tier-jump -->

Severity: `warning`.

**Catches** a flex column or one-column grid with a raw `gap-<n>` whose direct child is another one with a raw `gap-<n>` more than half as large. Space roles pass, because the theme keeps them in order. The same gap on both passes, because such a wrapper adds no level. Rows, grids with columns at any width, groups with fewer than two children, and a group with a fill, a border or padding of its own pass.

**Why.** Space alone shows which lines belong together. When the outer step is close to the inner one, the group dissolves into the stack around it.

**Fix.** Name both gaps by relationship (`gap-sections` around `gap-blocks`, `gap-blocks` around `gap-title-desc`), or make the outer step at least twice the inner one.

<a id="control-size-mixed"></a>
## control-size-mixed
<!-- rule:control-size-mixed -->

Severity: `warning`.

**Catches** a `Button` or `IconButton` and a field (`Input`, `Select`, `Combobox`, `NumberField`, `NumberStepper`, `DatePicker`, `PickerTrigger`, `SegmentedControl`) that are direct children of the same flex row and have different sizes. An unset `size` counts as the default of the component. A size the code decides, a spread, a toggle and controls that never render together pass.

**Why.** Controls of one size share their height, text role and icon size. Two sizes on one line give two heights, so the row has no common edge.

**Fix.** Set the same `size` on both, or on neither.

<a id="typo-multiline-centered"></a>
## typo-multiline-centered
<!-- rule:typo-multiline-centered -->

Severity: `advisory` (shown with `--advisory`).

**Catches** a flex row with `items-center` that holds an icon and a text whose own classes say it may take several lines (`text-pretty`, `line-clamp-2` and more, `max-w-measure-*`). Text with `truncate`, `whitespace-nowrap` or `line-clamp-1`, an icon on a tile, and a text without such a class pass, because the code does not say how long it gets.

**Why.** When the text wraps, the icon moves down between the lines and no longer marks the start of the text.

**Fix.** Use `items-start` and put the icon in a box one line high (`inline-flex h-lh items-center`), so it stays on the first line. For a text of one line use `truncate`.

<a id="typo-mono-prose"></a>
## typo-mono-prose
<!-- rule:typo-mono-prose -->

Severity: `advisory` (shown with `--advisory`).

**Catches** `font-mono` on an element whose whole text is written out as words in sentence case ("Total revenue"), and on `text-stat`. `<code>`, `<pre>`, `<kbd>`, `<samp>`, commands, paths, identifiers, single words and text from data pass.

**Why.** The code font tells the reader "this is literal": a command to copy, a path, a token. On a label or a number it makes that promise and breaks it.

**Fix.** Remove `font-mono`. For numbers that line up in columns use `tabular-nums`.

<a id="geometry-nested-radius"></a>
## geometry-nested-radius
<!-- rule:geometry-nested-radius -->

Severity: `warning`.

**Catches** a plain element with a fill or a border and `rounded-<size>` directly inside a plain element with padding and the same or a smaller `rounded-<size>`. Controls, icon tiles, `rounded-full`, a parent without padding and components pass.

**Why.** Two corners look nested only when they share a centre. With the same radius the space between them is wider at the corner than at the sides.

**Fix.** Step the inner radius down once for each padded layer: `rounded-lg` holds `rounded-md`, and `rounded-md` holds `rounded-sm`.

<a id="layout-nested-scroll"></a>
## layout-nested-scroll
<!-- rule:layout-nested-scroll -->

Severity: `warning`.

**Catches** an element with `overflow-auto` or `overflow-y-auto`, or a `ScrollArea`, that fills (`h-full`, `flex-1`, `size-full`, `max-h-full`) an element that scrolls vertically too. A region with a height of its own (`max-h-64`), horizontal scrolling, floating and absolutely placed layers, and regions with a component between them pass.

**Why.** Two scroll owners for one region give two bars side by side, and the wheel moves the outer one when the inner one ends.

**Fix.** Keep one scroll owner per region: put `min-h-0 flex-1 overflow-y-auto` on the content and remove the overflow class around it, or use `AppShell` with `contained`.

---

<a id="audit"></a>
# `caustic audit`: the running app

`check` reads code. `audit` opens the running app in a browser and measures what only the rendered page shows. Run it
after `check` is clean, on the address of the dev server (for an Electron app, the dev server of its renderer).

```sh
npx @caustic-ui/cli audit http://localhost:5173
npx @caustic-ui/cli audit http://localhost:5173 --route /inbox --route /settings --theme dark
npx @caustic-ui/cli audit http://localhost:5173 --viewport 1440x900 --viewport 390x844
npx @caustic-ui/cli audit http://localhost:5173 --rules audit-axis-drift,audit-region-focus --json
npx @caustic-ui/cli audit --cdp http://127.0.0.1:9222           # the page a running browser has open
```

**It only reads.** It opens the pages you name, measures them and presses Tab to follow the focus. It never clicks,
types, submits or deletes, and it does not open menus or dialogs, so it sees each page as it first loads (for any other state, see `--cdp`). The page still
runs its own code and requests, as it does in any browser.

**Setup.** It needs Playwright, which is not installed with the CLI: `npm i -D playwright && npx playwright install chromium`.

**Options.** `--route` (repeatable) names paths to measure instead of the address itself. `--theme light|dark|both` sets
the theme, both by default. `--viewport <width>x<height>` (repeatable) sets the window size, 1440x900 by default.
`--rules` limits the rules. `--advisory` shows advisory findings. Severities and exit codes are those of `check`; 2 also
means that Playwright is missing, the page did not open, or no rule could run.

**A page that is already open.** Use `--cdp <address>` for a screen behind a sign-in or a few clicks. Start the
browser or Electron app with `--remote-debugging-port=9222` (Chrome also needs `--user-data-dir=<folder>`, a profile of its
own), sign in, go to the screen, then run the audit. It measures the only open tab, or
the one whose address you give (`audit <url> --cdp <address>`), in the theme and at the size it has. It does not load,
reload or close the tab, and puts back the size (`--viewport`), focus and scroll position it changed. `--route` and
`--theme` cannot be combined with it. It needs Playwright 1.60 or newer, but no browser download.

**Findings.** Each one names the element, a selector for the dev tools, the measured values and the fix. `--json` prints
`{ findings: [{ rule, severity, url, viewport, themes, selector, element, measured, message, fix, docs }], summary, rules }`.
`rules` lists every rule for each page and size with `status` `ran` or `skipped`, and the `reason` when it was skipped. The
text output has a `not run:` line for each skipped rule, except those `--rules` left out. The same fault at two sizes is
two findings.
A rule that cannot tell a fault from an intended difference says nothing, so a clean run is not a full review.

<a id="audit-axis-drift"></a>
## audit-axis-drift
<!-- audit-rule:audit-axis-drift -->

Severity: `warning`.

**Measures** stacked siblings of the same kind (same element, role, `data-slot` and mostly the same classes). At least three rows, and three quarters of the list, agree on the start of their content or on their height, and a row differs by more than a pixel. Heights are compared only between rows with the same parts and one line of text.

**Stays silent on** trees and rows with a level or an inline indent, an offset as large as an indent, centred or end-aligned rows, tables, grids, virtualised lists, open rows, rows that wrap or hold media, and lists where no clear majority agrees.

**Why.** The eye follows the shared start edge and the even rhythm of a list. One row with its own padding reads as a different level or as a mistake.

**Fix.** Give every row of the list the same inline and block padding, group headers included. Set the padding once, on the shared row class or component.

<a id="audit-handle-offset"></a>
## audit-handle-offset
<!-- audit-rule:audit-handle-offset -->

Severity: `warning`.

**Measures** the centre of each resize handle (a focusable `role="separator"`, or a long thin element with a resize cursor) against the line drawn inside its box, or else the edge its two panes share. More than a pixel apart is a finding.

**Stays silent on** column handles inside tables, drag-to-change number labels, and handles with no visible line or shared edge to measure against.

**Why.** People aim at the line. A handle beside it reacts next to the place they point at.

**Fix.** Centre the hit area on the line: position the handle on the edge and move it back by half of its own thickness, or use `ResizableSplit`, which does this.

<a id="audit-region-focus"></a>
## audit-region-focus
<!-- audit-rule:audit-region-focus -->

Severity: `error`.

**Measures** the element that shows a focus ring at each press of Tab. A finding is a ring on a container that holds controls of its own and covers more than a twentieth of the screen, or a ring that covers more than a quarter of the screen and does not belong to a control. On a page you have open (`--cdp`) it runs only when `--rules` names it, because Tab moves the focus there.

**Stays silent on** rings on real controls of any size (buttons, links, fields, editors, sliders, composite widgets), focusable rows and small cards, which may act on Enter themselves, and scroll areas with nothing to operate inside, which need focus to scroll by keyboard.

**Why.** Keyboard focus says "this is what your next key acts on". A ring around a whole region points at nothing that can be operated.

**Fix.** Remove `tabIndex={0}` from the container so focus goes to the controls inside. When a field sits in a larger box, draw the ring on the field box only.

<a id="audit-nested-outline"></a>
## audit-nested-outline
<!-- audit-rule:audit-nested-outline -->

Severity: `warning`.

**Measures** a visible line on all four sides (border or ring shadow) of a container and of the nearest box around it.

**Stays silent on** the frame of the app (`AppShell` and its regions), controls, fields, badges, media and table cells, floating layers, dashed guides and drop areas, a line that cannot be told from its background, and boxes with a filled surface between them.

**Why.** Two outlines, one inside the other, draw the same boundary twice. The second one adds noise and no grouping.

**Fix.** Keep one line per chain of boxes: keep the outer edge and separate the inner box with space or a fill (`bg-bg-sunken`, `bg-surface-muted`), or drop the outer edge.

<a id="audit-hidden-nav"></a>
## audit-hidden-nav
<!-- audit-rule:audit-hidden-nav -->

Severity: `warning`.

**Measures** a visible menu or navigation button while no navigation is visible, or a search that exists only in the closed menu that button opens. It runs only at a desktop width (1024 or wider), so not at `--viewport 390x844`.

**Stays silent on** pages with any visible navigation, sidebar, icon rail or tab row, pages without a menu button, and menus for one item or for the account. The button is never pressed, so a menu that is not in the page yet is judged by its button alone.

**Why.** A desktop screen has room for the main destinations. Behind a button they take an extra step and nobody sees where they can go.

**Fix.** Show the navigation at desktop widths (`AppShell` with `NavList`, or links in the header) and collapse it only on narrow screens. Keep search visible, at least as a button of its own.

<a id="audit-chroma-area"></a>
## audit-chroma-area
<!-- audit-rule:audit-chroma-area -->

Severity: `advisory`.

**Measures** the share of the first screen whose painted background has a high chroma, on a grid of sample points. It does not run on an open page (`--cdp`) that is scrolled.

**Stays silent on** images, video, canvas, icons, gradients and pale tints.

**Why.** Caustic is ink first: strong colour marks a state or a category. Over a large area it stops marking anything.

**Fix.** Use a neutral surface for the area and keep the colour for the small element that carries the meaning (a badge, a dot, a line of text).
