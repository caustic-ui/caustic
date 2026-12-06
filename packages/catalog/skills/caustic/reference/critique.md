# Critique: a review pass after the build

Load this in step 6, after `npx @caustic-ui/cli check` is clean. This is a short pass against Caustic's own principles, not a
general taste review. Look at the rendered screen if you can; otherwise read the JSX region by region. Fix what you
find, then run `npx @caustic-ui/cli check` again.

For each question, note one line: pass, or what you changed. Do not score.

## 1. Hierarchy

- Can you name the one thing each region is for, and is it the most visible thing there?
- Type does the ranking: one title per region (`text-title-sm`, `text-title`, `text-title-lg`), body in `text-body`, support text in
  `text-text-secondary`, meta in `text-text-tertiary`. Emphasis comes from weight and size, not colour.
- Headers carry their own weight. A small label above every heading, or numbered sections, is a default to drop
  unless the sequence matters.

## 2. Density

- Caustic targets calm, high-density product UI: controls default to compact product heights (`md` by default; `sm` and `xs` in dense toolbars and inspectors), not marketing-scale chrome.
- Space follows the 10-step Polar canonical ladder (`0, 4, 8, 12, 16, 24, 32, 48, 64, 96`): tight inside a group, at least `2x` wider between groups. Cards and panels use semantic insets (`p-card` 24px, `p-card-sm` 16px, `p-panel` 24px).
- No container without a reason. A section with a `SectionHeader` and plain content often reads better than the same
  content wrapped in a card. Never a card inside a card.

## 3. Ink first, one primary action

- Count solid fills per region. More than one confirming action is a finding.
- Primary actions are ink (the default `Button`); secondary is `variant="soft"`, quiet is `variant="ghost"`.
- Emphasis is ink, not a hue. If a colour fill is decoration, remove it.
- Status colours (success, warning, danger, info) appear only where they mean status, and `tone` is used only on the
  components that have it (see [composition.md](composition.md#the-style-props)).

## 4. Depth

- Resting things (cards, lists, inputs, sections) are solid with one 1px edge line (`shadow-edge`), no elevation.
- Floating things (toolbars, popovers, menus, toasts, sheets, floating panels) are solid with one elevation shadow.
- No surface has both an edge line and a shadow. No translucency, no `backdrop-blur`, no glow.
- A `shadow` prop is set only on components that have one; a control or an editor never floats.
- Corners are concentric: an inner radius is never larger than its container's.

## 5. Agent screens

- Everything readable is one sans family (`Message` and `Thinking` set agent replies in the `prose` style). Mono is
  only for real code: a diff, a copy line, inline code, a command line.
- Approvals and questions from the agent use `agent-request` (`AgentRequest`) components in the flow, not a generic modal.

## 6. Focus and access

- Tab through the screen in your head: every control is reachable, in reading order, and shows focus. Components
  draw their own focus; custom focusable elements use `focus-ring` or, for a text field box, `focus-field`.
- Every icon-only control and every unnamed list, tree or slider has a label.
- Text is never below 12px (`text-caption` floor); pointer targets are at least 24 × 24.
- Motion has a job: feedback is quick, movement springs, only indicators of running work loop, and reduced motion stops them.

## 7. Coverage

- Every requirement of the brief is on the screen and findable.
- Each region has its empty, loading and error state where data can be missing (`EmptyState`, `Skeleton`, `Alert`).
- Where you hand-built something, run `npx @caustic-ui/cli find` for it once more. If a component fits, switch.

## Report

End with three lines at most: what you changed, any component adapted beyond its usual intent and why, and anything you
left on purpose.
