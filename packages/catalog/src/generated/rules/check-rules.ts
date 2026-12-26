// Generated from @caustic-ui/ir — do not edit by hand.
// Single source of truth for the `npx @caustic-ui/cli check` rule set:
// ids, severities, one-line summaries, and full documentation rendered into skills/caustic/reference/check.md.

export type CheckSeverity = 'error' | 'warning' | 'advisory';

export type CheckRuleId =
  | 'token-unknown-class'
  | 'token-literal'
  | 'token-dark-variant'
  | 'component-unknown'
  | 'prop-unknown'
  | 'prop-invalid-value'
  | 'prop-deprecated'
  | 'prop-missing-label'
  | 'compose-outside-parent'
  | 'compose-reinvented'
  | 'compose-multi-primary'
  | 'multi-primary-competition'
  | 'layout-sibling-margin'
  | 'layout-card-in-card'
  | 'enclosure-depth'
  | 'nested-outline'
  | 'variant-role-mismatch'
  | 'variant-drift'
  | 'layout-section-gap'
  | 'layout-card-soup'
  | 'layout-polar-ladder'
  | 'layout-proximity'
  | 'space-surface-inset'
  | 'layout-hairline-padding'
  | 'space-role-misuse'
  | 'space-raw-step'
  | 'typo-semibold-banned'
  | 'typo-raw-measure'
  | 'typo-heading-balance'
  | 'typo-kicker-tracking'
  | 'typo-stat-tabular'
  | 'typo-placeholder-token'
  | 'geometry-depth-double'
  | 'geometry-boundary-double'
  | 'geometry-container-full-radius'
  | 'geometry-slot-override'
  | 'class-variant-override'
  | 'color-disabled-opacity'
  | 'compose-decorative-button-tone'
  | 'navlist-mixed-leading'
  | 'media-unconstrained-img'
  | 'inline-svg'
  | 'icon-role-mismatch'
  | 'css-custom-layout'
  | 'css-component-override'
  | 'cli-version-mismatch'
  | 'motion-literal'
  | 'motion-overshoot'
  | 'a11y-click-on-static'
  | 'a11y-tabindex-positive'
  | 'a11y-img-alt'
  | 'a11y-aria-hidden-focusable'
  | 'ghost-negative-margin'
  | 'fold-threshold'
  | 'signal-budget'
  | 'type-role-count'
  | 'raised-active-row'
  | 'hairline-asymmetry'
  | 'layout-tier-jump'
  | 'control-size-mixed'
  | 'typo-multiline-centered'
  | 'typo-mono-prose'
  | 'geometry-nested-radius'
  | 'layout-nested-scroll';

export const CHECK_RULE_SCOPES = [
  'design-system',
  'component-api',
  'component-adoption',
  'a11y',
  'ops',
] as const;

export type CheckRuleScope = (typeof CHECK_RULE_SCOPES)[number];

export type CheckRule = {
  id: CheckRuleId;
  severity: CheckSeverity;
  scope: CheckRuleScope;
  description: string;
  severityNote?: string;
  catches: string;
  extra?: string;
  why: string;
  fix: string;
};

export const CHECK_RULES: CheckRule[] = [
  {
    id: 'token-unknown-class',
    severity: 'error',
    scope: 'design-system',
    description: 'A className utility that the Caustic theme does not produce.',
    catches:
      'a `className` utility that the Caustic theme does not produce: `bg-red-500`, `text-gray-600`, `text-sm`, `shadow-2xl`, `shadow-card`, `md:p-card` (Tailwind default `sm:`/`md:`/`lg:`/`xl:`/`2xl:` breakpoints are removed; Caustic exposes semantic `compact:`/`medium:`/`wide:` breakpoints and `@container` queries). So does a two-axis space role on a padding it has no utility for: `pl-cell` is `ps-cell`, `pr-bar` is `pe-bar`.',
    why: "The Caustic theme replaces Tailwind's palette and scales. An unknown utility either compiles to nothing or bypasses the tokens, so the screen drifts from the system and breaks in the other theme.",
    fix: 'Use the token utility for the same job: `bg-danger-solid`, a space role such as `p-card` or `gap-header-body`, `text-text-secondary`, `text-small`, `shadow-md`. `npx @caustic-ui/cli tokens <group>` lists what exists. If no token fits, use the nearest one rather than a literal.',
  },
  {
    id: 'token-literal',
    severity: 'error',
    scope: 'design-system',
    description:
      'A literal colour (error) or px/rem length in an arbitrary value or a style object; lengths are warnings except on type, radius and shadow (hairlines and custom properties allowed).',
    severityNote:
      '`error` for colours and for lengths where a token exists; `warning` for other lengths.',
    catches:
      "a literal colour or px/rem length in an arbitrary value or in `style`: `bg-[#0a84ff]`, `w-[312px]`, `style={{ color: 'rgb(0 0 0)' }}`. Hairlines (`0.5px`, `1px`, `1.5px`, `2px`), `var(--cs-*)` and CSS custom properties are allowed. The colours of a mask (`mask-image`, `mask`) are opacity and pass. A numeric `duration-200` or `delay-150` is a warning: use `duration-quick`, `swift`, `base`, `gentle`, `slow` or a spring pair (`ease-spring duration-spring`). A literal stacking order is an error: `z-[999]`, `style={{ zIndex: 50 }}`; `0`, `1` and `-1` pass, and so do the layer tokens (`z-(--cs-z-popover)`, `zIndex: 'var(--cs-z-dialog)'`).",
    extra: [
      '| Literal | Severity | Examples |',
      '|---|---|---|',
      "| Colour (hex, `rgb()`, `hsl()`, `oklch()`, named colours) | `error` | `bg-[#0a84ff]`, `style={{ color: 'red' }}` |",
      '| Length on type, radius or shadow | `error` | `text-[16px]`, `leading-[20px]`, `rounded-[28px]`, `shadow-[0_4px_12px_…]`, `style={{ fontSize: 13 }}` |',
      '| Other length (layout widths, heights, grid tracks, offsets) | `warning` | `max-w-[42rem]`, `grid-cols-[1fr_340px]`, `top-[42px]` |',
      '| Stacking order other than 0, 1 or -1 | `error` | `z-[999]`, `style={{ zIndex: 50 }}` |',
      '',
      "Layout lengths are warnings because a screen's own widths and tracks are legitimate; still prefer a size token (`w-(--cs-size-…)`, `max-w-…`) when one fits.",
    ].join('\n'),
    why: 'Literals do not follow the theme or density, and they skip the contrast guarantees the tokens carry.',
    fix: "Replace the literal with a utility, or reference a token in the arbitrary value: `w-(--cs-size-color-picker-w)`, `shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]`. For a stacking order, use the layer token: `z-(--cs-z-sticky)`, `z-(--cs-z-popover)`, `z-(--cs-z-dialog)`, `z-(--cs-z-toast)`. For runtime data (a colour the user picked), set a custom property in `style` and read it with a utility: `style={{ '--swatch': color }}` and `bg-(--swatch)`.",
  },
  {
    id: 'token-dark-variant',
    severity: 'error',
    scope: 'design-system',
    description: 'The dark: variant; theming is automatic through the semantic tokens.',
    catches: 'any `dark:` variant.',
    why: 'Every Caustic colour token has a light and a dark value. A `dark:` override fights the tokens and usually breaks contrast in one theme.',
    fix: 'Delete the `dark:` class and use the semantic token that already adapts (`bg-surface`, `text-text-secondary`). To force a theme, set `data-theme` on `<html>`.',
  },
  {
    id: 'component-unknown',
    severity: 'error',
    scope: 'component-api',
    description: 'A named import from @caustic-ui/react that the catalog does not export.',
    catches:
      'an import from `@caustic-ui/react` that the package does not export: a misspelled name, a part that does not exist (`CardSubtitle`), a component from another library.',
    why: 'It fails at build time, or it hides a guess about the API.',
    fix: 'Find the real name: `npx @caustic-ui/cli find "<need>"` or `npx @caustic-ui/cli show <id> --depth api` (its `exports` list has every part). If nothing exists, build it from tokens rather than inventing an export.',
  },
  {
    id: 'prop-unknown',
    severity: 'error',
    scope: 'component-api',
    description: 'A prop the Caustic component does not accept.',
    catches:
      'a prop the component or part does not accept, for example `<Button kind="primary">` or a part prop set on the root.',
    why: 'Unknown props are dropped or end up on the DOM; the intended effect does not happen.',
    fix: 'Check `npx @caustic-ui/cli show <id> --depth api`. Emphasis usually maps to the style props `variant`, `size`, `radius`, and where the component has them `tone`, `shadow`. Part props belong on the part (`<CardTitle as="h3">`).',
  },
  {
    id: 'prop-invalid-value',
    severity: 'error',
    scope: 'component-api',
    description: "A string literal outside the prop's values (variant, size, tone …).",
    catches:
      'a literal value outside the prop\'s allowed set: `size="huge"`, `tone="primary"`, `variant="filled"`.',
    why: 'The component has no style for it and falls back silently.',
    fix: 'Use one of the values the finding lists. Common mappings: primary → the default Button (ink, solid); secondary → `variant="soft"`; quiet → `variant="ghost"`; destructive → `tone="danger"`.',
  },
  {
    id: 'prop-deprecated',
    severity: 'advisory',
    scope: 'component-api',
    description:
      'A prop or value explicitly marked @deprecated in the catalog; it still works, the current name is preferred.',
    severityNote: '`advisory` (shown with `--advisory`).',
    catches:
      'a prop or prop value explicitly marked `@deprecated` in the catalog (`deprecated: true`, `deprecatedValues`, or a `@deprecated` JSDoc tag). Unlisted values such as `<Button tone="secondary">` emit `prop-invalid-value` instead.',
    why: 'It still works, but it is kept only for compatibility with older code; the current name expresses the same intent in the current vocabulary and will outlive it.',
    fix: 'Replace the deprecated prop or value with the current replacement named in the finding. `npx @caustic-ui/cli show <id> --depth api` lists the current props and values.',
  },
  {
    id: 'prop-missing-label',
    severity: 'warning',
    scope: 'a11y',
    description:
      'A component that needs an accessible name has no aria-label, aria-labelledby, label, title or text.',
    catches:
      'a component that needs an accessible name and has none: an icon-only button, a slider, a list or tree without `aria-label`, `aria-labelledby`, `label`, `title` or visible text. A raw `<button>` whose only content is an icon (an `svg` or a component imported from an icon package) counts too.',
    why: 'Screen readers announce it as an unnamed control; keyboard users cannot tell controls apart.',
    fix: 'Add the name the component asks for (`npx @caustic-ui/cli show <id> --depth api` → `a11y`): `<IconButton label="Undo">`, `aria-label` on a raw button, `<Slider aria-label="Opacity">`, or `aria-labelledby` pointing at a visible heading.',
  },
  {
    id: 'compose-outside-parent',
    severity: 'error',
    scope: 'component-api',
    description: 'A compound part rendered outside its parent component.',
    catches:
      'a compound part rendered outside its parent: `TabsTrigger` without `TabsList`, `DialogFooter` outside `Dialog`, `MenuItem` outside `Menu`. It reports only when the file shows the whole tree above the part. An exported component that returns the part, or another component around it, may have the parent elsewhere and passes.',
    why: "Parts read their parent's context; outside it they lose state, keyboard handling or layout.",
    fix: "Move the part inside its parent (the finding names it; `npx @caustic-ui/cli show <id> --depth api` lists every part's `parent`). If you only wanted the look, use a component meant to stand alone, such as `SectionHeader` instead of a `CardHeader` without a `Card`.",
  },
  {
    id: 'compose-reinvented',
    severity: 'warning',
    scope: 'component-adoption',
    description: 'Raw HTML that a Caustic component covers, in a file that already uses Caustic.',
    catches:
      'raw HTML that a Caustic component already covers: `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `role="tab"` and similar, in a file that already uses Caustic. The finding names the component to use.',
    why: 'The hand-built version misses the tokens, states, focus treatment and keyboard behaviour the component has, and drifts from the rest of the screen.',
    fix: 'Use the named component: `Button` or `IconButton`, `Input`, `Checkbox`, `Switch`, `Select`, `Textarea`, `Dialog`, `Tabs`. When the raw element is right (a native file input wrapped by your own logic, a form `<button>` in a non-Caustic area), suppress the line with a reason.',
  },
  {
    id: 'compose-multi-primary',
    severity: 'warning',
    scope: 'design-system',
    description:
      'Two or more non-danger solid <Button> elements inside the same <section>, <header>, <footer>, <SectionHeader>, <CardHeader>, <CardFooter>, or <DialogFooter> scope.',
    catches:
      'two or more non-danger `solid` `<Button>` elements inside the same band scope (`<section>`, `<header>`, `<footer>`, `<SectionHeader>`, `<CardHeader>`, `<CardFooter>`, or `<DialogFooter>`). `<Button>` defaults to `variant="solid"` and `tone="neutral"`, so an unqualified `<Button>` counts as primary. Destructive `tone="danger"` buttons, `variant="soft"` / `variant="outline"` / `variant="ghost"` buttons, nested scopes, and mutually exclusive branches (`cond ? <Button>Save</Button> : <Button>Edit</Button>`, or sibling conditions that cannot hold together such as `step === "a" && …` beside `step !== "a" && …` or `(step === "b" || step === "c") && …`) pass; a set of siblings counts by the most buttons that can render at the same time.',
    why: 'Every viewport band needs one clear primary action. Multiple solid ink buttons compete for attention and flatten the hierarchy of the screen.',
    fix: 'Keep at most one non-danger `solid` `<Button>` per band and step secondary actions down to `variant="soft"` and quiet ones to `variant="ghost"`. A floating layer (dialog, sheet, popover, side panel) is a band of its own and may have one more.',
  },
  {
    id: 'multi-primary-competition',
    severity: 'advisory',
    scope: 'design-system',
    description:
      'CG Emphasis Budget: two or more simultaneous solid <Button> or <IconButton> CTAs in the same React component render scope.',
    severityNote: '`advisory` (shown with `--advisory`).',
    catches:
      'two or more simultaneously rendered `<Button variant="solid">` (or default `<Button>`) / `<IconButton variant="solid">` elements within the same React component function or render scope. Buttons nested inside overlay/modal components (`Dialog`, `AlertDialog`, `Drawer`, `Sheet`, `Popover`, `DropdownMenu`, `CommandDialog`, `Modal`) and mutually exclusive conditional branches (ternary `? :`, `if (...) return ...; return ...;`, sibling conditions that cannot hold together such as `ready && …` beside `!ready && …`) pass. A list with one such button in every item counts as two; a list whose items pick between looks counts as one.',
    why: 'CG Emphasis Budget reserves solid emphasis for a single primary CTA per resting render scope so primary actions do not compete with secondary or destructive triggers.',
    fix: 'Keep at most one simultaneous solid primary CTA per component render scope and step secondary or destructive triggers down to `variant="soft"` or `variant="ghost"`.',
  },
  {
    id: 'compose-decorative-button-tone',
    severity: 'warning',
    scope: 'design-system',
    description:
      '<Button> or <IconButton> using status tone="info|success|warning" for a general CTA instead of neutral ink.',
    catches:
      '`<Button tone="info">`, `<Button tone="success">`, `<Button tone="warning">`, or `<IconButton>` with the same decorative status tones.',
    why: 'Caustic follows an ink-first hierarchy: interactive buttons stay neutral ink (`surface-inverse`) or `tone="danger"` for destructive actions; status colors belong on `Badge` or `Alert`, not general CTA buttons.',
    fix: 'Remove the status `tone` (or set `tone="neutral"`) and use `variant="solid"`, `"soft"`, or `"ghost"`.',
  },
  {
    id: 'layout-sibling-margin',
    severity: 'warning',
    scope: 'design-system',
    description:
      'A positive sibling margin (mt-*, mb-*, ml-*, mr-*, ms-*, me-*, space-x-*, space-y-*) on a JSX element; space siblings with parent flex/grid gap-* instead.',
    catches:
      'positive sibling margin utilities (`mt-*`, `mb-*`, `ml-*`, `mr-*`, `ms-*`, `me-*`, `m-*`, `mx-*`, `my-*`, `space-x-*`, `space-y-*`) on JSX elements in files that use Caustic. Zero resets (`m-0`, `mx-0`, `my-0`), auto alignment (`mt-auto`, `ms-auto`, `mx-auto`), negative optical or divider bleeds (`-mx-*`, `-mb-*`, `-mt-*`, `-mr-*`, `-ms-*`), and symmetric divider bands (`border-t` paired with matching `pt-X` and `mt-X` on the same element) pass. A margin put on a component part (`[&>[data-slot=menu-icon]]:mt-2`) is `css-component-override`.',
    why: "Sibling spacing belongs to the parent container's flex or grid `gap-*` so every child stays reusable across layouts and hierarchy steps stay consistent.",
    fix: 'Remove the margin or `space-*` class and set `gap-*` on the enclosing flex or grid container named by its space role (for example `flex flex-col gap-blocks` or `grid gap-cards`).',
  },
  {
    id: 'layout-card-in-card',
    severity: 'error',
    scope: 'design-system',
    description:
      '<Card> or <WellCard> with a face of its own nested inside another <Card> or <WellCard>.',
    catches:
      'a `<Card>` or `<WellCard>` nested anywhere inside another `<Card>` or `<WellCard>` ancestor in JSX. An inner `Card` without a `variant`, or with `variant="ghost"`, has no box and passes.',
    why: 'Stacking framed surfaces inside framed surfaces creates visual clutter ("card soup"), shrinks usable content width, and breaks the boundary escalation order (Space, then Surface, then 1px Hairline).',
    fix: 'Leave `variant` unset on the inner `Card` with `gap-sections` above it, or separate groups inside a card with a space role (`gap-blocks`, or `gap-header-body` and `gap-body-footer` around the body) or a symmetric 1px hairline divider (`gap-divider border-t border-border-subtle pt-divider`), or place sibling cards side by side inside a recessed tray (`bg-bg-sunken border border-border-subtle p-tray gap-bento-tiles`) instead of nesting one card inside another.',
  },
  {
    id: 'enclosure-depth',
    severity: 'error',
    scope: 'design-system',
    description:
      'A third enclosure around the same content: a surface, tray or box inside two others.',
    catches:
      'a surface inside two others, counted along the JSX tree: containers with a fill or an edge (`Card`, `SettingsList`, `List`, `Table`, `CodeDiff` … unless `ghost`), the trays (`BentoGrid`, and `WellCard` with its panel, which count as two), and plain elements with a rounded surface fill or a line on four sides. A dialog, sheet, popover or side panel starts the count again as the first enclosure. A container without a `variant` inside another surface is ghost and does not count. Fields, notices, buttons, icon tiles, a variant the code decides at runtime and a wrapper from another file pass.',
    why: 'Each enclosure adds an inset and an edge. From the third one the content is narrow, the corners no longer nest, and nothing says which box is the group that matters.',
    fix: 'Remove one enclosure: leave `variant` unset (or set `variant="ghost"`) on the inner container, or replace the box with a heading and a space role (`gap-blocks`, `gap-sections`).',
  },
  {
    id: 'nested-outline',
    severity: 'warning',
    scope: 'design-system',
    description: 'Two containers one level apart that both draw a line.',
    catches:
      'an element that draws a line (`variant="outline"`, `WellCard`, a `BentoGrid` tray, or a plain element with a four-side `border`, `inset-ring` or `shadow-edge`) whose nearest enclosing surface draws a line too. A filled surface in between ends the chain, and so does a floating layer. A variant or class list the code decides at runtime passes unless every branch draws the line.',
    why: 'Two parallel lines around the same content read as a wireframe and cancel each other; one line, or a fill inside a line, already shows the group.',
    fix: 'Keep the line on one of the two: leave the inner `variant` unset, use `variant="soft"` or `variant="ghost"`, or drop the `border` and separate the group with space.',
  },
  {
    id: 'variant-role-mismatch',
    severity: 'warning',
    scope: 'design-system',
    description: 'A variant that is not the rung of a role the component plays.',
    severityNote:
      '`warning` for a rung the role table does not give; `advisory` for `outline`, which fits only on a surface of the same lightness (shown with `--advisory`).',
    catches:
      'a literal `variant` outside the role table (`npx @caustic-ui/cli grammar emphasis`): a container that keeps its fill inside another surface (`<Card variant="surface">` in a `Dialog` or a `SettingsList`), and `variant="outline"` on any component with a role, as an advisory to confirm. Both sides of a conditional value are read. A variable, a prop and a spread pass, and so do components whose variant is not an emphasis (`Tabs`, `Toast`, `Badge`).',
    why: 'The role decides the rung, the same in light and dark. A fill on a fill of the same lightness is invisible in light and a stray box in dark, and an outline used for emphasis competes with the fills that carry it.',
    fix: 'Leave `variant` unset, because the default is the rung of the role, or pick the rung of the role the finding names: a second button is `soft` or `ghost`, not `solid`. Keep `outline` only when the element sits on a surface of the same lightness and a fill would not show; then suppress the line with that reason.',
  },
  {
    id: 'variant-drift',
    severity: 'warning',
    scope: 'design-system',
    description: 'Three or more variants of one component inside the same band.',
    catches:
      'three different variants of one component with a role in the same band (`<section>`, `<header>`, `<footer>`, `<form>`, a header or footer part, `Card`, or a floating layer), counting an unset variant as its default. Only elements that can render at the same time count: the sides of a ternary and conditions that exclude each other (`ready && …` beside `!ready && …`) do not add up. The `footer` slot of a layer counts on its own. Buttons count per row: a box with its own fill or line, or one child of a column, is apart from the rows around it. Fields, notices and containers have the same role in every row and count over the whole band. Nested bands count on their own, and a variant from a variable, a prop or a spread is left out.',
    why: 'Inside one band the same role takes the same rung. With three looks of one component no look carries a meaning, and the next screen picks a fourth.',
    fix: 'Decide the role of each element and use its rung: one `solid` action, the others `soft` or `ghost`, and every field and notice on its default.',
  },
  {
    id: 'layout-section-gap',
    severity: 'warning',
    scope: 'design-system',
    description:
      'Two or more section parts (SettingsList, Card, WellCard) are direct children of a container with no gap-* or space-y-*.',
    catches:
      'a plain JSX element (`div`, `section`, ...) with a static class list whose direct children include two or more `SettingsList`, `Card` or `WellCard`, and whose classes have none of `gap-*`, `gap-x-*`, `gap-y-*`, `space-y-*`. A dynamic `className` (a variable, `cn()`, a template with holes) or a props spread is skipped, because the gap may come from elsewhere. A section with its own outer `mt-*` is reported by `layout-sibling-margin`.',
    why: 'Sections do not carry their own outer margin; the page sets the spacing between them with the parent `gap`. Without it the sections touch with no space between them and nothing else reports it.',
    fix: 'Put a space role gap on the container: `gap-header-body` and `gap-body-footer` between the parts of one surface, `gap-sections` between sections in one column (for example `grid gap-sections` or `flex flex-col gap-blocks`).',
  },
  {
    id: 'layout-card-soup',
    severity: 'warning',
    scope: 'design-system',
    description:
      'Excessive <Card> wrapping or numbered card sections where M1 unframed SectionHeader, Table, or List fits.',
    catches:
      'screens or components with four or more `<Card>` / `<WellCard>` wrappers lacking `Table`/`List`/`SettingsList` variety, or three or more numbered card section headings.',
    why: "Defaulting every block to a framed card creates Card Soup and breaks Caustic's M1 Unframed hierarchy.",
    fix: 'Use M1 Unframed (`bg-bg` + `<SectionHeader>` + `gap-sections`/`gap-page-sections`) or `<Table>`/`<List>`/`<SettingsList>` where appropriate.',
  },
  {
    id: 'layout-polar-ladder',
    severity: 'warning',
    scope: 'design-system',
    description:
      'An off-ladder intermediate spacing step (6, 10, 14, as in gap-6) on gap, padding (all sides) or margin (all sides); name layout spacing by its space role (gap-blocks, p-card) instead.',
    catches:
      'off-Polar intermediate spacing steps (`6`, `10`, `14`) on `gap-*`, any padding (`p-*`, `px-*`, `py-*`, `pt-*`, `pb-*`, `ps-*`, `pe-*`, `pl-*`, `pr-*`) or any margin (`m-*`, `mx-*`, `my-*`, `mt-*`, `mb-*`, `ms-*`, `me-*`, `ml-*`, `mr-*`).',
    why: 'Layout spacing is named by role (`gap-blocks`, `p-card`), and the theme and density size each role, so hierarchy jumps stay consistent. An in-between raw step sits off the canonical Polar ladder and does not follow density.',
    fix: 'Use the space role for the relationship: `gap-icon-text`, `gap-chips` or `gap-buttons` on one line, `gap-fields` in a form, `gap-blocks`, `gap-header-body` or `gap-body-footer` inside a surface, `gap-cards`, `gap-columns`, `gap-sections` or `gap-page-sections` across a page, and `p-option`, `p-card` or `p-panel` for insets (`npx @caustic-ui/cli grammar` lists every role). Where a primitive keeps an audited raw step, round the midpoint up to the next canonical step, or down when the box has a fixed height or must not grow.',
  },
  {
    id: 'space-role-misuse',
    severity: 'warning',
    scope: 'design-system',
    description:
      'A space role of the wrong kind: an inset role in a gap (gap-dialog) or a gap role in a padding (p-cards).',
    catches:
      'an inset role on `gap-*`, `gap-x-*` or `gap-y-*` (`gap-dialog`, `gap-card`), or a gap role on `p-*`, `px-*` or `py-*` (`p-cards`, `px-fields`), in files that use Caustic. The kind of each role comes from the generated role table, so a role made for both kinds passes in either. One-side paddings (`pt-*`, `pb-*` …) pass, because beside a rule they carry the space between two groups (`border-t pt-blocks`).',
    why: 'A role names one relationship: an inset role is the padding of one kind of box, a gap role is the space between one kind of sibling. Used in the other place it reads as a claim the layout does not make, and it changes size whenever the theme or density retunes that other relationship.',
    fix: 'Keep the role where it belongs (`p-dialog`, `gap-cards`) and pick the role that names this relationship: a gap role between siblings (`gap-fields`, `gap-blocks`, `gap-cards`), an inset role for the padding of a box (`p-card`, `p-dialog`, `p-popover`). `npx @caustic-ui/cli grammar` lists every role and its kind.',
  },
  {
    id: 'space-raw-step',
    severity: 'advisory',
    scope: 'design-system',
    description:
      'A raw ladder step on a gap or padding in app code where a space role would name the relationship.',
    severityNote: '`advisory` (shown with `--advisory`).',
    catches:
      'a raw numeric step on `gap-*`, `gap-x-*`, `gap-y-*` or any padding (`p-*`, `px-*`, `py-*`, `pt-*` …) in files that use Caustic. Zero, the hairline steps up to two pixels (`gap-px`) and the off-ladder steps that `layout-polar-ladder` reports pass. Margins pass here; `layout-sibling-margin` covers them.',
    why: 'A raw step is named by its size, so it stays the same in every theme and density and says nothing about what the space is for. A role names the relationship (`gap-fields` between fields, `p-dialog` inside a dialog), and the theme sizes it.',
    fix: 'Name the relationship the space shows and use its role. The message lists the roles of the fitting kind whose default size is the same as the step, as candidates only: take one only if it names this relationship, never because the size matches. A two-axis role (`cell`, `bar`, `bubble`) is a candidate by its block size on `py-*`, `pt-*` and `pb-*`, and by its inline size on `px-*`, `ps-*` and `pe-*`. `anchor-popup` is never a candidate: it is the offset of a floating box, not a gap between siblings. If no role names it, keep the raw step. `npx @caustic-ui/cli grammar` lists every role.',
  },
  {
    id: 'space-surface-inset',
    severity: 'warning',
    scope: 'design-system',
    description:
      'A surface whose padding is not the inset it states: surface-inset-<px> beside a p-* of another size in some density.',
    catches:
      '`surface-inset-<px>` on an element whose uniform `p-*` has another size in compact, default or spacious density: a role of another size (`surface-inset-24 p-card-sm`), or a raw step of the same number, which stays behind when compact density narrows the stated inset. A surface with zero, hairline or no padding passes, because its parts pad themselves.',
    why: '`gap-header-body`, `gap-blocks` and `gap-body-footer` are a share of the stated inset. When the padding is something else, the space inside the surface is in proportion to an inset it does not have.',
    fix: 'Pad the surface with `p-surface`, which is always the stated inset, or with the inset role of the same size in every density (`surface-inset-24 p-card`, `surface-inset-16 p-popover`). Pad the header, body and footer bands of a surface with `px-surface` and `py-surface`.',
  },
  {
    id: 'layout-proximity',
    severity: 'warning',
    scope: 'design-system',
    description:
      'Container inner gap exceeds its uniform padding (gap > p), inverting Gestalt proximity.',
    catches: 'a container whose internal `gap-*` is larger than its uniform `p-*` padding.',
    why: 'When internal gap exceeds outer padding, items appear visually closer to outside siblings than to each other (Proximity Inversion).',
    fix: "Keep internal `gap-*` smaller than or equal to the container's `p-*` padding.",
  },
  {
    id: 'layout-hairline-padding',
    severity: 'advisory',
    scope: 'design-system',
    description: 'border-t hairline divider without pt-*, py-*, or p-* top padding.',
    catches:
      'a bare `border-t` divider without `pt-*`, `py-*`, or `p-*` top padding. A table row (its cells hold the padding), a row of a fixed height that centres its content, the outline of a box (`border-s border-t`), a pane that fills the space left (`flex-1 min-h-0`) and a class list with a part from another file pass.',
    why: 'Content pressed directly against a top hairline loses breathing room.',
    fix: 'Pair `border-t` with matching `pt-*`, `py-*`, or `p-*` padding.',
  },
  {
    id: 'typo-semibold-banned',
    severity: 'warning',
    scope: 'design-system',
    description:
      'font-semibold, font-bold, font-extrabold, or font-black in a class string, or font-emphasis on a heading, a label or a button; type uses font-normal (400) and font-medium (500), and font-emphasis only inside body text.',
    catches:
      '`font-semibold`, `font-bold`, `font-extrabold`, or `font-black` in class strings, and `font-emphasis` on a heading role (`text-title*`, `text-display*`) or on a heading, label, table header or button element. `font-emphasis` on words inside body text passes.',
    why: 'Caustic establishes typographic hierarchy through type scale, measure, and five-tier ink contrast using regular (`400`, `font-normal`) and medium (`500`, `font-medium`) weights. Heavy weights crowd headings and controls. Inside a paragraph a step from 400 to 500 is hard to see, above all in Hangul, so emphasised words there have their own weight, `--cs-weight-emphasis`.',
    fix: 'Replace heavy font weights (`font-semibold`, `font-bold`, `font-extrabold`, `font-black`) with `font-medium` (500) for control labels, table headers, and small subheadings, or `font-normal` (400) for display titles, section headings, body copy, and stats. For emphasised words inside body text use `<strong className="font-emphasis text-text">`. If a heading really cannot show the difference with 400 and 500, keep `font-emphasis` and record why with `caustic-disable-next-line typo-semibold-banned: <reason>`.',
  },
  {
    id: 'typo-raw-measure',
    severity: 'warning',
    scope: 'design-system',
    description:
      'A raw max-w-[Nch] measure; use max-w-measure-narrow, max-w-measure-body, or max-w-measure-prose.',
    catches:
      'raw character-width arbitrary measures such as `max-w-[45ch]`, `max-w-[60ch]`, or `max-w-[65ch]`.',
    why: 'Ad-hoc `ch` widths drift across screens and break shared reading line lengths.',
    fix: 'Use one of the semantic measure tokens: `max-w-measure-narrow` (45ch), `max-w-measure-body` (60ch), or `max-w-measure-prose` (68ch).',
  },
  {
    id: 'typo-heading-balance',
    severity: 'advisory',
    scope: 'design-system',
    description:
      'A text-title* or text-display* heading omitting text-balance, truncate, or whitespace-nowrap.',
    catches:
      '`text-title*` or `text-display*` headings that omit `text-balance`, `truncate`, or `whitespace-nowrap`. A figure, a code or a monogram in that size passes: inline text (`<span>`, `<code>`) outside a heading, and a square of a fixed size.',
    why: 'Multi-line display headings wrap unevenly without `text-balance`.',
    fix: 'Add `text-balance` (or `truncate` / `whitespace-nowrap` for single-line headings).',
  },
  {
    id: 'typo-kicker-tracking',
    severity: 'warning',
    scope: 'design-system',
    description: 'uppercase text without tracking-kicker or cs-caption.',
    catches: '`uppercase` text without `tracking-kicker` or `cs-caption`.',
    why: 'Uppercase labels need `tracking-kicker` (0.05em Latin, 0em Korean) for legibility.',
    fix: 'Pair `uppercase` with `tracking-kicker` or `cs-caption`.',
  },
  {
    id: 'typo-stat-tabular',
    severity: 'warning',
    scope: 'design-system',
    description: 'text-stat without tabular-nums.',
    catches: '`text-stat` metrics missing `tabular-nums`.',
    why: 'Proportional numerals cause alignment jitter across metric cards and tables.',
    fix: 'Pair `text-stat` with `tabular-nums`.',
  },
  {
    id: 'typo-placeholder-token',
    severity: 'warning',
    scope: 'a11y',
    description:
      'placeholder:text-* using a non-placeholder colour token instead of placeholder:text-text-placeholder or placeholder:text-text-disabled.',
    catches:
      '`placeholder:text-*` colour classes other than `placeholder:text-text-placeholder` or `placeholder:text-text-disabled` (for example `placeholder:text-text-tertiary` or `placeholder:text-text-secondary`).',
    why: 'Input and picker placeholders share a dedicated ink tier (`text-placeholder`, or `text-disabled` when disabled) so hint contrast stays consistent across light and dark themes.',
    fix: 'Use `placeholder:text-text-placeholder` (or `placeholder:text-text-disabled` when disabled).',
  },
  {
    id: 'geometry-depth-double',
    severity: 'error',
    scope: 'design-system',
    description:
      'shadow-edge, shadow-edge-strong, or inset-ring-* coexisting with shadow-sm, shadow-md, or shadow-lg in the same unprefixed state on a JSX element.',
    catches:
      'a resting hairline edge (`shadow-edge`, `shadow-edge-strong`, or `inset-ring-*`) coexisting with a floating elevation shadow (`shadow-sm`, `shadow-md`, or `shadow-lg`) in the same unprefixed state on a JSX element. State-prefixed combinations (such as `shadow-edge hover:shadow-md`) and mutually exclusive conditional branches pass.',
    why: 'Every surface carries at most one depth cue per state: a hairline edge for resting surfaces, or one elevation shadow for floating layers. Combining both produces muddy double outlines.',
    fix: 'Keep `shadow-edge` (or `shadow-edge-strong`) for resting surfaces, or use a single floating shadow (`shadow-sm`, `shadow-md`, or `shadow-lg`) for elevated overlays, never both in the same state.',
  },
  {
    id: 'geometry-boundary-double',
    severity: 'advisory',
    scope: 'design-system',
    description:
      'BL1 / GL3 Double Boundary Cue: matte surface or semantic wash fill (bg-surface*, bg-sunken, bg-*-wash) combined with a 4-side border utility.',
    severityNote: '`advisory` (shown with `--advisory`).',
    catches:
      'an element `className` that combines a matte surface or semantic wash background (`bg-surface`, `bg-surface-muted`, `bg-surface-raised`, `bg-sunken`, `bg-bg-sunken`, `bg-danger-wash`, `bg-warning-wash`, `bg-success-wash`, `bg-info-wash`, or `bg-*-wash`) with a full 4-side `border` width utility (`border`, `border-1`, `border-2`, `border-[…]`) in the same unprefixed state. Single-edge hairlines (`border-t`, `border-b`, `border-l`, `border-r`, `border-s`, `border-e`, `border-x`, `border-y`) and resets (`border-0`, `border-none`) pass.',
    why: 'BL1 (Boundary Escalation) and GL3 (Single Depth Cue) separate content using the weakest sufficient boundary signal: resting containers should use either a matte surface fill or a hairline divider, not both simultaneously.',
    fix: 'Remove the 4-side `border` utility so the matte surface or wash fill carries the boundary alone, or remove the surface fill and use a single-edge hairline divider such as `border-t`.',
  },
  {
    id: 'geometry-container-full-radius',
    severity: 'warning',
    scope: 'design-system',
    description:
      'A multi-child container element using rounded-full (reserved for single-piece controls, pills, dots, and tracks).',
    catches:
      'multi-child containers (`ul`, `ol`, `nav`, `section`, `article`, `aside`, `main`, `form`, `table`, `Card`, `WellCard`) using `rounded-full`.',
    why: '`rounded-full` is reserved for single-piece pills, badges, buttons, dots, and tracks.',
    fix: 'Use a squircle radius token (`rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`).',
  },
  {
    id: 'geometry-slot-override',
    severity: 'warning',
    scope: 'component-adoption',
    description:
      'box-content or an unconditional [&_[data-slot=...]] ink override fighting component slot hierarchy.',
    catches: '`box-content` or unconditional `[&_[data-slot=...]]` text color overrides.',
    why: 'Caustic components rely on `border-box` and child-owned five-tier ink hierarchy.',
    fix: 'Keep `border-box` sizing and let child slots own their own ink color tokens.',
  },
  {
    id: 'class-variant-override',
    severity: 'warning',
    scope: 'component-adoption',
    description:
      'Fill, shadow, ring, border, radius or padding classes on a Caustic component that has a variant prop.',
    catches:
      'a `className` on a Caustic component or part whose catalog entry has a `variant` prop, when it sets what the variant owns: `bg-*`, `shadow-*`, `ring-*`, `inset-ring-*`, border width or colour (`border`, `border-2`, `border-border-subtle`), `rounded-*`, or padding (`p-*`, `px-*`, `py-*`, `pt-*`, `ps-*` and the other sides). State variants count (`hover:bg-*`). Layout classes (`w-*`, `min-w-*`, `max-w-*`, `flex-*`, `self-*`, `col-*`, `row-*`, `order-*`), focus utilities (`focus-visible:ring-*`), classes on parts without a `variant` prop, components without `className`, and padding on `<Textarea variant="bare">` or `<Card variant="ghost">`, which have none of their own, pass.',
    why: 'The variant prop sets the fill, edge, radius and inner space together so the component keeps its contrast, its hit area and its place on the emphasis ladder. A class on top wins over one of those values, the others stay, and the component no longer matches any variant in either theme.',
    fix: 'Pick the variant, tone, size or radius prop that gives the look (`npx @caustic-ui/cli show <id> --depth api`). Keep `className` for placement in the parent (`w-full`, `self-start`, `col-span-2`). If no variant fits, compose a plain element from tokens instead of reshaping the component.',
  },
  {
    id: 'color-disabled-opacity',
    severity: 'warning',
    scope: 'design-system',
    description:
      'disabled:opacity-* fading instead of using the disabled semantic tokens (bg-surface-muted, text-text-disabled).',
    catches: '`disabled:opacity-*` (below 100).',
    why: 'Disabled states use dedicated semantic color tokens rather than fading via opacity.',
    fix: 'Use `disabled:bg-surface-muted` and `disabled:text-text-disabled`.',
  },
  {
    id: 'navlist-mixed-leading',
    severity: 'warning',
    scope: 'component-adoption',
    description:
      'Sibling <NavListItem> entries in the same group mixing status/icon/leading marks with bare labels.',
    catches:
      'a `NavListGroup` or `NavList` where some `NavListItem` siblings pass `status`, `icon`, or `leading` and others omit all three.',
    why: 'Missing leading slots shift label X positions out of vertical alignment.',
    fix: 'Pass consistent leading marks across siblings in the group or omit them on all items.',
  },
  {
    id: 'media-unconstrained-img',
    severity: 'warning',
    scope: 'design-system',
    description:
      'Raw <img> inside a Caustic card/grid without <AspectFrame> or height/aspect constraints.',
    catches:
      'raw `<img>` elements outside `<AspectFrame>` without `aspect-*`, `h-*`, `max-h-*`, or `size-*` constraints.',
    why: 'Unconstrained portrait or tall images blow out card grids and create large empty whitespace gaps.',
    fix: 'Wrap preview images in `<AspectFrame ratio="16/9">` (or `4/3`) or apply explicit height/aspect tokens.',
  },
  {
    id: 'inline-svg',
    severity: 'warning',
    scope: 'component-adoption',
    description:
      'A hand-drawn icon: an <svg> in a file that uses @caustic-ui/react and is not a chart.',
    catches:
      'an `<svg>` element written in JSX in a file that imports Caustic components. Nested `<svg>` elements count once, at the outer one. Files that do not use Caustic pass, and so does a chart: an `<svg>` larger than an icon whose shapes are calculated from data (`x={x(row.day)}` or `height={row.value * 2}` for each row, `d={line(rows)}`, a dash length from a value). Paths taken from a list or a table are an icon. When the shapes are drawn in another file or by a library, `role="graphics-document"` or a non-empty `aria-roledescription`, together with an accessible name, marks the chart.',
    why: 'A hand-drawn icon does not follow the icon grid, stroke weight, optical size and colour tokens of the Caustic icon set, so it looks off next to the icons around it and does not change with the size of the control it sits in.',
    fix: 'Use a glyph from `@caustic-ui/react/icons` (`npx @caustic-ui/cli icons "<need>"`). For a chart the check does not recognise, add `role="graphics-document"` and an `aria-label`. For an illustration that no icon covers, keep the `<svg>`, mark it `aria-hidden` when it is decorative, and put `// caustic-disable-next-line inline-svg: <reason>` on the line above it.',
  },
  {
    id: 'icon-role-mismatch',
    severity: 'warning',
    scope: 'design-system',
    description:
      'An icon beside text whose size is not the one of that text role: size-icon-xs next to text-body.',
    catches:
      'an icon with a stated size (`size-icon-*`, `size-16`, `size={14}`, or `[&_svg]:size-*` on the element around it) in the same row as text whose role is stated in the file (`text-body` on the text, the row or an element around it), when the size is not the one that role takes. It is silent when either one cannot be read for certain: a conditional or built class list, a size or role per state or breakpoint, text inside a component, or an icon in a component slot. An icon in a box with a background, in a square slot beside a title and its description, above its text, or without a label passes.',
    why: 'An icon that is too small beside its label reads as a speck, and one that is too large pulls the row apart. The pair comes from the size of the text, so a theme that changes the type scale moves both only when the icon is named by the role.',
    fix: 'Name the icon by the role of the text beside it: `size-icon-body` with `text-body`, `size-icon-small` with `text-small`. In a button without a label use `size-icon-only-<role>`, or `IconButton`, which does it for you.',
  },
  {
    id: 'css-custom-layout',
    severity: 'warning',
    scope: 'component-adoption',
    description:
      'Custom CSS grid-template-columns or @media viewport breakpoint bypassing Caustic layout primitives.',
    catches:
      'consumer `.css` files defining fixed multi-column `grid-template-columns` or `@media` viewport breakpoints.',
    why: "Hand-written CSS grids bypass Caustic's responsive layout primitives and cause narrow-viewport card overflow.",
    fix: 'Replace custom CSS grids and `@media` rules with `<AutoGrid>`, `<BentoGrid>`, `<SplitLayout>`, `<Switcher>`, or `@container` queries.',
  },
  {
    id: 'css-component-override',
    severity: 'warning',
    scope: 'component-adoption',
    description:
      'An app CSS rule or a class variant that restyles a Caustic component through its data-slot or a .cs-* class, or a rule that uses !important there.',
    catches:
      'a rule in an app `.css` file whose selector styles a Caustic element, through a `data-slot` that is a Caustic component id or starts with one (`[data-slot="button"]`, `.toolbar [data-slot=nav-list-item]:hover`, `[data-slot=card] > *`) or through a `.cs-` class (`.cs-caption`), when the rule sets a property or uses `!important`. The ending of a slot (`[data-slot$="-row"]`) counts, because it matches that part of every component. So does a class variant that selects a part (`[&_[data-slot=table-cell]]:text-body`, `*:data-[slot=card-header]:items-start`), once per part of a class string. Rules on the app\'s own classes and slots pass, and so do `:not([data-slot])` and `:has(...)` filters, a selector whose element is the app\'s own (`[data-slot=nav-list-item]:hover .row-menu`), and rules that only set custom properties (`--cs-*` theme values) or the drag region of a desktop window (`-webkit-app-region`), inside `@layer` or not.',
    why: 'Slot names and `.cs-` classes are internal structure, not API. A selector that reaches them breaks when a component changes its markup, beats the variant styles on specificity, and stops following the theme; `!important` also blocks the state styles (hover, focus, disabled) from applying.',
    fix: 'Use a component prop (`variant`, `tone`, `size`, `radius`) or a part with its own `className`. To retheme, set the `--cs-*` custom properties in a theme rule (`:root`, `[data-theme]`, or the same selector with only `--cs-*` declarations). Style your own wrapper class for placement.',
  },
  {
    id: 'cli-version-mismatch',
    severity: 'warning',
    scope: 'ops',
    description:
      'Installed @caustic-ui/react, @caustic-ui/tokens, or @caustic-ui/icons version differs from the CLI catalog (including prerelease tags).',
    catches:
      'a major/minor or prerelease version mismatch between `@caustic-ui/cli` and installed `@caustic-ui/react`, `@caustic-ui/tokens`, or `@caustic-ui/icons`.',
    why: 'Checking v2.0 code against a mismatched CLI catalog hides API errors and misses new rules.',
    fix: 'Align `@caustic-ui/cli` with the installed `@caustic-ui/react`, `@caustic-ui/tokens`, and `@caustic-ui/icons` version.',
  },
  {
    id: 'motion-literal',
    severity: 'warning',
    scope: 'design-system',
    description:
      'A literal duration, delay or cubic-bezier easing in an arbitrary class or an inline transition/animation style, instead of the motion tokens.',
    catches:
      "a hard-coded duration, delay or cubic-bezier curve where a motion token exists: `duration-[300ms]`, `delay-[0.2s]`, `ease-[cubic-bezier(0.4,0,0.2,1)]`, `animate-[spin_1s_linear_infinite]`, `[transition:opacity_200ms]`, and an inline style such as `style={{ transition: 'opacity 200ms ease-out', animationDuration: 400 }}`. References (`duration-[var(--cs-duration-base)]`), zero values and token utilities pass. A plain numeric `duration-200` is reported by `token-literal`.",
    why: 'Literal timings do not move with the motion scale, so the screen feels different from the components around it. Reduced motion already stops every animation and transition globally, so it does not need its own check.',
    fix: 'Use `duration-quick`, `swift`, `base`, `gentle` or `slow`, and `ease-standard`, `ease-out`, `ease-in-out` or `ease-drawer`; a spring is the pair `ease-spring duration-spring`. In `style`, use `var(--cs-duration-base)` and `var(--cs-ease-standard)`.',
  },
  {
    id: 'motion-overshoot',
    severity: 'warning',
    scope: 'design-system',
    description:
      'An easing curve that overshoots its target (a cubic-bezier or linear() above 1 or below 0) outside the ease-spring-soft token.',
    catches:
      'an easing that passes its target and settles back: a `cubic-bezier()` whose y values go above 1 or below 0, or a `linear()` with a stop above 1, in an arbitrary class (`ease-[cubic-bezier(0.34,1.56,0.64,1)]`) or an inline style (`transitionTimingFunction`).',
    why: 'Nothing in the system passes its target. The one allowed overshoot is a directly manipulated input (a slider thumb), and it goes through the `ease-spring-soft` token so it stays the same everywhere.',
    fix: 'Use `ease-spring-soft` on a directly manipulated input. Everywhere else use `ease-standard`, `ease-out` or `ease-in-out`, or the pair `ease-spring duration-spring` for a spring.',
  },
  {
    id: 'a11y-click-on-static',
    severity: 'warning',
    scope: 'a11y',
    description:
      'An onClick on a non-interactive element (div, span, li …) without a role and a tabIndex, so keyboard users cannot reach it.',
    catches:
      'an `onClick` on a plain element (`div`, `span`, `li`, `p`, `section`, headings, table cells) that lacks a `role` or a `tabIndex`. Elements with `role="presentation"` or `role="none"`, `aria-hidden`, a spread of props, an `onKeyDown` or `onKeyUp` handler on the same element, or a handler that only calls `stopPropagation()` or `preventDefault()` pass.',
    why: 'Keyboard and screen reader users cannot reach or activate a click target that is not focusable and has no role.',
    fix: 'Use a `Button` (or a link). If the element must stay plain, add `role="button"`, `tabIndex={0}` and an `onKeyDown` handler for Enter and Space.',
  },
  {
    id: 'a11y-tabindex-positive',
    severity: 'warning',
    scope: 'a11y',
    description: 'A tabIndex above 0, which overrides the natural focus order.',
    catches: 'a `tabIndex` above 0 (`tabIndex={3}`, `tabIndex="1"`) on any element or component.',
    why: 'A positive tabIndex pulls the element ahead of everything else in the page, so the focus order no longer follows the reading order.',
    fix: 'Use `tabIndex={0}` to make an element focusable in document order, `tabIndex={-1}` for focus set from code, and reorder the markup to change the order.',
  },
  {
    id: 'a11y-img-alt',
    severity: 'error',
    scope: 'a11y',
    description: 'An <img> without an alt attribute (use alt="" for a decorative image).',
    catches:
      'an `<img>` with no `alt` attribute. A spread of props and `role="presentation"` pass.',
    why: 'Without `alt` a screen reader reads the file name. The attribute is always required; an empty one is the way to mark a decorative image.',
    fix: 'Add `alt="…"` that says what the image shows, or `alt=""` when it is decorative.',
  },
  {
    id: 'a11y-aria-hidden-focusable',
    severity: 'error',
    scope: 'a11y',
    description:
      'aria-hidden on an element that can take focus, which leaves keyboard users on an element screen readers skip.',
    catches:
      '`aria-hidden` (bare, `"true"` or `{true}`) on an element that can take focus: a `button`, `a[href]`, `input` (except `type="hidden"`), `select`, `textarea`, an element with `tabIndex` 0 or more, or a Caustic component that renders one of these. `tabIndex={-1}` and `disabled` pass.',
    why: 'Keyboard focus lands on an element that assistive technology skips, so the user is in a place no one announces.',
    fix: 'Remove aria-hidden, or take the element out of the tab order as well (`tabIndex={-1}` and `disabled`, or render it only while it is visible).',
  },
  {
    id: 'ghost-negative-margin',
    severity: 'warning',
    scope: 'design-system',
    description: 'A ghost <Button> or <IconButton> moved sideways with a raw negative margin.',
    catches:
      'a negative inline margin on a ghost control: `-ms-*`, `-me-*`, `-ml-*`, `-mr-*`, `-mx-*`, `-m-*`, an arbitrary negative value (`ms-[calc(var(--pad)*-1)]`), or a negative `margin`, `marginLeft`, `marginInlineStart` (and the other inline sides) in `style`. Ghost means `<Button variant="ghost">`, and `<IconButton>` with `variant="ghost"` or no variant. Vertical margins, zero, solid, soft and outline controls, a variant that is not a literal, toggles (`pressed`, `defaultPressed`), and a margin equal to the padding on the same element (`-mx-card px-card`) pass.',
    why: 'A ghost control has no face at rest, so its label looks pushed in by its own side padding. A hand-picked margin hides that at one size only: the padding changes with the size of the control and the box of an icon button with the density, so the label leaves the edge again.',
    fix: 'Remove the margin and set `inset="start"`, `inset="end"` or `inset="both"`. The label or glyph then sits on the edge of the parent and the hover plate reaches outward by exactly the padding of the control.',
  },
  {
    id: 'fold-threshold',
    severity: 'advisory',
    scope: 'design-system',
    description:
      'A <Disclosure> or <Accordion> around content short enough to stay open: five items or fewer, or a text of up to two lines.',
    severityNote: '`advisory` (shown with `--advisory`).',
    catches:
      'a `<Disclosure>` whose content is written out in the file and is short: at most five rows, list items or fields, or a text of up to two lines at the body measure (120 characters). An `<Accordion>` counts as a whole: at most five sections, every one of them short. Content from data (`.map()`, a variable), a component from another file, media, code and tables pass, because their length is not in the code. `ToolCall`, `Thinking`, `ActivityTree` and nested navigation pass, because they fold a record or a level and not a paragraph.',
    why: 'A fold is worth its press only when the hidden content would take time to pass. Around a few lines it leaves a row with a chevron that says less than the content did.',
    fix: 'Show the content under a plain heading (`SectionHeader`, or a label above the rows). Keep the fold for content that is long, and suppress the line with a reason when short content must stay hidden.',
  },
  {
    id: 'signal-budget',
    severity: 'advisory',
    scope: 'design-system',
    description:
      'Three or more decorative signals (badges, chips without an action, dots) side by side in one group, without an overflow control.',
    severityNote: '`advisory` (shown with `--advisory`).',
    catches:
      'three or more `<Badge>` elements, `<Chip>` elements without an action, or small filled dots that are direct children of the same element and can render at the same time. Chips that filter, toggle or can be removed pass, and so do the sides of a condition that exclude each other, a grid of badges, signals drawn from a list, and `<OverflowCluster>`.',
    why: 'A signal works because it stands alone. With three in a row the reader has to read each of them, which takes longer than a sentence.',
    fix: 'Keep the signal that changes what the reader does next. Put the rest into `<OverflowCluster items={[…]}>`, which shows what fits and folds the others, or write them as plain text.',
  },
  {
    id: 'type-role-count',
    severity: 'warning',
    scope: 'design-system',
    description: 'More than four text roles in one region at the same time.',
    catches:
      'a region (`<section>`, `<article>`, `<aside>`, `<header>`, `<footer>`, `<form>`, `<nav>`, a `Card`, a dialog or another floating layer) whose elements state five or more different text roles (`text-title`, `text-body`, `text-small` …) that can show at the same time. A nested region counts on its own. Code roles, a role for one state or width (`compact:text-title`), a class list the code builds at runtime, roles inside components, and the sides of a condition that exclude each other do not count.',
    why: 'Each size claims a level. A title pairing and a content pairing together need four at most; with a fifth the reader can no longer tell which level a line belongs to.',
    fix: 'Give the title one pairing and the content one pairing (`npx @caustic-ui/cli grammar typography`), and set the remaining text in one of those roles with a quieter ink (`text-text-secondary`, `text-text-tertiary`). If the region really holds two topics, split it into two sections.',
  },
  {
    id: 'raised-active-row',
    severity: 'warning',
    scope: 'design-system',
    description: 'A selected navigation or list row on bg-surface or bg-surface-raised.',
    catches:
      'a row inside `<nav>`, `<aside>`, a list, a tree, a menu or a `NavList` that takes `bg-surface` or `bg-surface-raised` when it is selected: through a state variant (`aria-[current=page]:bg-surface`, `data-selected:bg-surface`), a fixed `aria-current`, `aria-selected`, `data-active` or `data-selected`, or a class that depends on the same condition as that attribute. Tabs, radios and toolbars pass, because a raised thumb on a sunken track is their design.',
    why: 'A raised surface says "a sheet lies here". In a list of rows it lifts one row out of the list, turns white in light and grey in dark, and competes with the content beside it.',
    fix: 'Use `bg-fill-selected`, the state layer for selected rows in both themes, or `NavList` with `<NavListItem current>`.',
  },
  {
    id: 'hairline-asymmetry',
    severity: 'warning',
    scope: 'design-system',
    description:
      'A border-t divider with another space above it (the parent gap) than below it (its padding).',
    catches:
      'an element with `border-t` and `pt-*` or `py-*` inside a flex column or a one-column grid whose `gap-*` has another size. Both sizes are read in the default density. The first child, an element with its own block margin, and a ratio role (`gap-header-body`, `gap-blocks`, `gap-body-footer`) in a surface whose inset the file does not state pass.',
    why: 'A line has no inside, so it belongs to both groups. With more space on one side it sticks to the other group and reads as its border.',
    fix: 'Use the divider role on both sides: `gap-divider` on the parent and `border-t border-border-subtle pt-divider` on the element.',
  },
  {
    id: 'layout-tier-jump',
    severity: 'warning',
    scope: 'design-system',
    description: 'A raw gap less than twice the raw gap of the group directly inside it.',
    catches:
      'a flex column or one-column grid with a raw `gap-<n>` whose direct child is another one with a raw `gap-<n>` more than half as large. Space roles pass, because the theme keeps them in order. The same gap on both passes, because such a wrapper adds no level. Rows, grids with columns at any width, groups with fewer than two children, and a group with a fill, a border or padding of its own pass.',
    why: 'Space alone shows which lines belong together. When the outer step is close to the inner one, the group dissolves into the stack around it.',
    fix: 'Name both gaps by relationship (`gap-sections` around `gap-blocks`, `gap-blocks` around `gap-title-desc`), or make the outer step at least twice the inner one.',
  },
  {
    id: 'control-size-mixed',
    severity: 'warning',
    scope: 'design-system',
    description: 'A button beside a field of another size in the same row.',
    catches:
      'a `Button` or `IconButton` and a field (`Input`, `Select`, `Combobox`, `NumberField`, `NumberStepper`, `DatePicker`, `PickerTrigger`, `SegmentedControl`) that are direct children of the same flex row and have different sizes. An unset `size` counts as the default of the component. A size the code decides, a spread, a toggle and controls that never render together pass.',
    why: 'Controls of one size share their height, text role and icon size. Two sizes on one line give two heights, so the row has no common edge.',
    fix: 'Set the same `size` on both, or on neither.',
  },
  {
    id: 'typo-multiline-centered',
    severity: 'advisory',
    scope: 'design-system',
    description: 'items-center on a row with an icon and a text that may wrap.',
    severityNote: '`advisory` (shown with `--advisory`).',
    catches:
      'a flex row with `items-center` that holds an icon and a text whose own classes say it may take several lines (`text-pretty`, `line-clamp-2` and more, `max-w-measure-*`). Text with `truncate`, `whitespace-nowrap` or `line-clamp-1`, an icon on a tile, and a text without such a class pass, because the code does not say how long it gets.',
    why: 'When the text wraps, the icon moves down between the lines and no longer marks the start of the text.',
    fix: 'Use `items-start` and put the icon in a box one line high (`inline-flex h-lh items-center`), so it stays on the first line. For a text of one line use `truncate`.',
  },
  {
    id: 'typo-mono-prose',
    severity: 'advisory',
    scope: 'design-system',
    description: 'font-mono on plain words or on a stat.',
    severityNote: '`advisory` (shown with `--advisory`).',
    catches:
      '`font-mono` on an element whose whole text is written out as words in sentence case ("Total revenue"), and on `text-stat`. `<code>`, `<pre>`, `<kbd>`, `<samp>`, commands, paths, identifiers, single words and text from data pass.',
    why: 'The code font tells the reader "this is literal": a command to copy, a path, a token. On a label or a number it makes that promise and breaks it.',
    fix: 'Remove `font-mono`. For numbers that line up in columns use `tabular-nums`.',
  },
  {
    id: 'geometry-nested-radius',
    severity: 'warning',
    scope: 'design-system',
    description: 'A box with the same or a larger radius than the padded box directly around it.',
    catches:
      'a plain element with a fill or a border and `rounded-<size>` directly inside a plain element with padding and the same or a smaller `rounded-<size>`. Controls, icon tiles, `rounded-full`, a parent without padding and components pass.',
    why: 'Two corners look nested only when they share a centre. With the same radius the space between them is wider at the corner than at the sides.',
    fix: 'Step the inner radius down once for each padded layer: `rounded-lg` holds `rounded-md`, and `rounded-md` holds `rounded-sm`.',
  },
  {
    id: 'layout-nested-scroll',
    severity: 'warning',
    scope: 'design-system',
    description: 'A vertical scroll region that fills another vertical scroll region.',
    catches:
      'an element with `overflow-auto` or `overflow-y-auto`, or a `ScrollArea`, that fills (`h-full`, `flex-1`, `size-full`, `max-h-full`) an element that scrolls vertically too. A region with a height of its own (`max-h-64`), horizontal scrolling, floating and absolutely placed layers, and regions with a component between them pass.',
    why: 'Two scroll owners for one region give two bars side by side, and the wheel moves the outer one when the inner one ends.',
    fix: 'Keep one scroll owner per region: put `min-h-0 flex-1 overflow-y-auto` on the content and remove the overflow class around it, or use `AppShell` with `contained`.',
  },
];

export const CHECK_RULE_IDS: CheckRuleId[] = CHECK_RULES.map((r) => r.id);
const ruleIdSet = new Set<string>(CHECK_RULE_IDS);

/** Return every check rule ID matching any of the given semantic scopes. */
export function checkRuleIdsByScopes(scopes: readonly CheckRuleScope[]): CheckRuleId[] {
  const allowed = new Set<CheckRuleScope>(scopes);
  return CHECK_RULES.filter((r) => allowed.has(r.scope)).map((r) => r.id);
}

/** Whether a string (from the command line or .caustic/config.json) names a rule of this set. */
export function isCheckRuleId(value: string): value is CheckRuleId {
  return ruleIdSet.has(value);
}

export const checkRuleById: Map<CheckRuleId, CheckRule> = new Map(
  CHECK_RULES.map((r) => [r.id, r]),
);

export const checkRuleDocsFor = (id: string): string =>
  `https://github.com/caustic-ui/caustic/blob/main/packages/catalog/skills/caustic/reference/check.md#${id}`;
