# Caustic guide

> How to choose a component, fit it into a screen and check the result.

## Choosing

1. **Describe the need as a task, not as a widget name.** For a screen or a part of one, start with `npx @caustic-ui/cli plan "<requirement>"`: it gives a frame when the request needs one, the sections, and for every slot what to put there and why. It picks by words: when a pick is not what you mean, or it picks nothing, choose from the list by meaning and run it again with `--use <id,...>`. For one place, pass the task to `npx @caustic-ui/cli find "<task>"`. To look around first, run `npx @caustic-ui/cli discover`.
2. **Match the task first, then the context.** Components that do the same task belong in different contexts: in a form, `select` fits; in a toolbar, `segmented-control` fits.
3. **Read every `when` in `consider`.** Compare candidates with `npx @caustic-ui/cli show <id...> --depth api`. If a line describes your situation, switch to that component; otherwise keep your first pick.
4. **Prefer tailored composites over hand-assembled primitives.** For check results, use `policy-findings` rather than building rows with `list`.
5. **If nothing fits, do not force one in.** See "When no component fits" below.

### When no component fits

- **Several existing components can be placed together**: Compose them. Do not create a new component.
- **A composite is nearly right, but the design must differ**: Do not bend the composite. Drop down to the primitives it uses and assemble them directly.
- **No suitable primitive exists**: Prefer Caustic layout primitives (`PageContainer`, `SplitLayout`, `ResizableSplit`, `AutoGrid`, `BentoGrid`, `MasonryGrid`, `Switcher`, `Cover`, `AspectFrame`, `ScrollRail`, `OverflowCluster`) first; otherwise build the smallest possible part directly with token utilities and flex/grid. Record in one line what you looked for and why it did not fit.
- **The same composition repeats across several screens**: Wrap it in a component inside the product code.

Building something small from scratch is better than forcing a component against its intended meaning. Conversely, do not hand-build a component that already exists.

## Adapting

- **Place parts inside their parent.** A part name starts with its parent name (`Card` and `CardHeader`, `Tabs` and `TabsList`). Verify every part prop with `npx @caustic-ui/cli show <id> --depth api`.
- **Put content in slots.** Pass other Caustic components to slot props such as `leading`, `trailing`, and `footer`. For a menu in a card corner, pass `trailing={<Menu ... />}`; `Menu` manages its open state.
- **Let the component that owns a behavior handle it.** Prefer `Button`, `IconButton`, and `Menu` over hand-built triggers when they fit; reserve raw `<button>` for minimal bespoke token-styled primitives when no component fits.
- **Do not reassemble what is already assembled.** Check `parts` and `guidance` in `npx @caustic-ui/cli show <id> --depth api` before building inner structure by hand.
- **Pass state in one way only.** Use `value`, `defaultValue`, and `onValueChange` for values; `open`, `defaultOpen`, and `onOpenChange` for open state; and `checked`, `defaultChecked`, and `onCheckedChange` for checked state. Never mix a controlled prop with its default prop on the same instance.
- **Give icon-only controls an accessible name.** Keyboard behavior is built into the component, so do not add duplicate key handlers.

#### Adapting a component

Start with the least invasive option.

1. **Choose an axis.** First check whether `variant`, `size`, `radius`, and (where exposed) `tone`, `shadow`, or `gap` produce the shape you want.
2. **Change the content with slots and parts.**
3. **Apply class names only for outer layout.** Use `className` on a component only to control width, outer position, or grid cell assignment. Use token utilities only.
4. **Do not override the inner shape.** Overriding inner color, padding, typography step, or radius with classes breaks state, contrast, and sizing parity. If the shape you need is not on an axis, see "When no component fits".

## Checking

After you draw the screen, measure it first: `npx @caustic-ui/cli audit <url>` opens the running app in both themes and reports what is off (see below). Then look at what it does not measure:

- **An icon and one line of text**: The icon center and text cap center align; the icon sits in a `1lh` box matching the adjacent text line height.
- **An icon beside wrapping text**: The icon aligns with the first line (`items-start`), never vertically centered (`items-center`) against the whole multi-line block.
- **Text inside a fixed-height control**: The text centers cleanly inside the control height and line height does not stretch the box.
- **Mixed text sizes on one line**: Baselines align cleanly across adjacent labels, controls, and badges.
- **Rows of the same kind**: `audit` measures start edges and heights; check that baselines and end edges align too.
- **An item that runs and finishes**: Nothing opens, closes or moves when its status changes.
- **Interactive states**: Hover, pressed, keyboard focus rings, and disabled states respond cleanly without custom overrides.
- **Primary action**: Each viewport band has at most one solid neutral primary button.
- **Empty, loading, and error states**: Every data-backed area handles all three states with a single loading signal per area.
- **Light and dark themes**: Text, surfaces, and hairlines stay legible in both themes using semantic tokens alone, with no `dark:` variants.

For boundary escalation, spacing ladder, typography pairing, and geometry rules, read `grammar.md` or run `npx @caustic-ui/cli grammar`.

#### `npx @caustic-ui/cli check`

After you write code, run `npx @caustic-ui/cli check <files...>`. Fix every error and review every warning.

- `token-unknown-class`, `token-literal`, `token-dark-variant`: unknown utility classes, literal colors or lengths, or `dark:` variants.
- `component-unknown`, `prop-unknown`, `prop-invalid-value`, `prop-deprecated`, `prop-missing-label`: unknown components or props, invalid literal values, deprecated props, or missing accessible names.
- `compose-outside-parent`, `compose-reinvented`, `compose-multi-primary`, `compose-decorative-button-tone`: parts outside their parent, hand-rebuilt primitives, competing primary CTAs, or decorative button tones.
- `layout-*`, `typo-*`, `geometry-*`, `color-*`: spacing ladder, sibling margins, proximity, card nesting, weight, balance, measure, depth cue, and disabled-opacity checks.
- `fold-threshold`, `signal-budget` (advisory), `type-role-count`: a fold around short content, three or more badges, chips or dots in one group, and more than four text roles in one region.
- `raised-active-row`, `hairline-asymmetry`, `layout-tier-jump`, `control-size-mixed`, `geometry-nested-radius`, `layout-nested-scroll`: an element that does not fit the one around it.
- `navlist-mixed-leading`, `media-unconstrained-img`, `css-custom-layout`, `cli-version-mismatch`: NavList leading consistency, constrained `<img>` sizing, custom CSS grid/`@media` checks, and package/CLI version alignment.
- `motion-literal`, `motion-overshoot`, `a11y-*`: hard-coded motion, unapproved overshoot curves, and static-element click/tabIndex/alt/aria-hidden issues.

Exit code `0` means pass; exit `1` means fixes are needed; exit `2` means the catalog or input could not be read. Static checks inspect code only, so the rendered screen is measured by `audit`.

#### `npx @caustic-ui/cli audit`

Run `npx @caustic-ui/cli audit <url>` on the running app, with `--route <path>` for each screen you changed. It needs Playwright and says how to install it when it is missing. It only reads: it opens the pages, measures them and presses Tab, and never clicks, types or submits.

Add `--viewport 390x844` (repeatable) to measure a narrow window too; the default is 1440x900. For a screen behind a sign-in or a few clicks, start the browser with `--remote-debugging-port=9222` (Chrome also needs `--user-data-dir=<folder>`), go to the screen and run `npx @caustic-ui/cli audit --cdp http://127.0.0.1:9222`: it measures the open page without reloading it. A `not run:` line names a rule that was skipped and why.

- `audit-axis-drift`: one row of a list starts at another x or has another height than the rest.
- `audit-handle-offset`: a resize handle is not centred on the line it moves.
- `audit-region-focus`: a focus ring is drawn around a region instead of a control.
- `audit-nested-outline`: an outlined box sits directly inside another outlined box.
- `audit-hidden-nav`: at a desktop width the main navigation or search is only behind a menu button.
- `audit-chroma-area` (advisory): strong colour covers much of the first screen.

It reports only what it can measure for certain, so contrast, wrapped text and the states behind a click stay yours to review. Exit codes are those of `check`; `2` also means that Playwright is missing, the page did not open, or no rule could run.
