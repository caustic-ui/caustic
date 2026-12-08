# Caustic guide

> How to choose a component, fit it into a screen and check the result.

## Choosing

1. **Describe the need as a task, not as a widget name.** Start with `npx @caustic-ui/cli discover` (Hop 0) → `npx @caustic-ui/cli archetypes --family <f>` (Hop 1) → `npx @caustic-ui/cli compose <id…>` (Hop 2) for multi-region layouts, or pass a task to `npx @caustic-ui/cli find "<task>"` / `npx @caustic-ui/cli plan "<requirement>"`.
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

After you draw the screen, inspect the rendered result in both light and dark themes:

- **An icon and one line of text**: The icon center and text cap center align; the icon sits in a `1lh` box matching the adjacent text line height.
- **An icon beside wrapping text**: The icon aligns with the first line (`items-start`), never vertically centered (`items-center`) against the whole multi-line block.
- **Text inside a fixed-height control**: The text centers cleanly inside the control height and line height does not stretch the box.
- **Mixed text sizes on one line**: Baselines align cleanly across adjacent labels, controls, and badges.
- **Rows of the same kind**: Start edges, baselines, and end edges align across every row.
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
- `navlist-mixed-leading`, `media-unconstrained-img`, `css-custom-layout`, `cli-version-mismatch`: NavList leading consistency, constrained `<img>` sizing, custom CSS grid/`@media` checks, and package/CLI version alignment.
- `motion-literal`, `motion-overshoot`, `a11y-*`: hard-coded motion, unapproved overshoot curves, and static-element click/tabIndex/alt/aria-hidden issues.

Exit code `0` means pass; exit `1` means fixes are needed; exit `2` means the catalog or input could not be read. Static checks inspect code only, so visual alignment and theme contrast must still be verified on the rendered screen.
