# Contributing to Caustic

This guide is written for agents (and people) adding or fixing components. The design is fixed by two sources, in this order:

1. **Layer 0 IR (tokens, grammar, archetypes & rules).** `packages/ir/src/foundation/tokens.mjs` is the only place a color, size, radius, shadow, type role, or duration is defined; `packages/ir/src/grammar/grammar.ts` and `packages/ir/src/grammar/archetypes/` are the typed sources for Design Grammar v2 (`BL / SL / SZ / TL / GL / CG / PL`); `packages/ir/src/rules/` owns shared check rules and predicates. Run `pnpm ir` after editing Layer 0 IR.
2. **The code.** There is no separate component contract. A component's props, variants, sizes, slots, and examples are read from its source (`<id>.tsx`, `<id>.variants.ts`, `<id>.fixture.tsx`) by the catalog build. Text the code cannot say (intent, guidance, keyboard, and accessibility notes) lives in `packages/catalog/src/specs/entries/<id>.ts`.

Implementation follows the tokens; it never leads them. `pnpm check` is how that is enforced.

Two documents provide background. [FOUNDATION.md](../docs/FOUNDATION.md) explains the design rationale (why monochrome ink-first, why opaque matte, why Polar rhythm) and points to the token and grammar sources. [PRINCIPLES.md](../docs/PRINCIPLES.md) covers UX principles and how consumers choose and compose components (including tiers in section 2 and style axes in section 4.2). Component authoring rules (`B1`–`B27`) and the review checklist live in this guide. If this guide, `FOUNDATION.md`, `PRINCIPLES.md`, and the token/grammar sources disagree, stop and report it; do not pick one.

## Roles

| Role | Can change | Must not change |
|---|---|---|
| Maintainer (main session) | `packages/ir/`, tokens, `packages/gateway/`, catalog schema and specs, the allowlists in `packages/ir/src/foundation/principles.json` | |
| Implementer (subagent) | `packages/react/src/components/<id>/*` and `packages/catalog/src/specs/entries/<id>.ts` for the ids it was given | tokens, `packages/gateway/`, other components, generated registries |

If an implementer believes a token or an allowlist is wrong, it stops and reports the conflict with evidence. It does not work around a check.

## Files per component

```
packages/react/src/components/<id>/
  <id>.tsx            component(s); 'use client' first line
  <id>.variants.ts    cva definitions (when the component has variants or sizes)
  <id>.fixture.tsx    default-exported defineFixture({ id, render, examples, frame? })
  index.ts            public exports: component(s), Props types, *Variants if useful
```

The registries are generated; do not edit them. Run `pnpm registry` after adding or removing a component directory. This regenerates:

- `packages/react/src/index.ts`
- `packages/react/src/fixtures.ts`

`<id>` is kebab-case. The component name is the PascalCase of the id, and `index.ts` must export it.

## Writing the component

- **React 19.** `ref` is a regular prop; no `forwardRef`. Extend `ComponentProps<'el'>` (omit conflicting keys) and spread `...props` last onto the root.
- **Slots.** Every part that the catalog should list carries a `data-slot`. The root carries `data-slot="<id>"`, and other slots carry `data-slot="<id>-<slot>"`. Expose variant state as `data-*` attributes where they help styling or tests, for example `data-tone` or `data-state`.
- **Tiers & Scope (B1, B7, B21, B24, B25, B26):**
  - Decide the tier first (PRINCIPLES section 2.2: "Can you picture, from the name alone, the screen this component goes on?"), then keep only the axes that tier carries (PRINCIPLES section 4.2).
  - The library holds only reusable parts (`B21`). Ask whether a second screen will use it; product-specific parts live in product code. Structural primitives (`separator`, `scroll-area`, `resize-handle`) take only structural props.
  - Different behaviors call for different components (`B7`): if one flag splits behavior, split the component (`progress` vs `loading-indicator`, `number-field` vs `number-stepper`); if two components are nearly identical, merge them.
  - Units and prefixes (`currency`, `%`) are `prefix` / `suffix` slots on `number-field` or `input`, not separate components (`B24`).
  - Icon-like marks (status dots, orbs, glyphs) live in `icons/` as graphics, not as components with variants (`B25`).
  - Click-to-open content is a `popover`; hover-to-read help is a `tooltip`. A popover never opens on hover (`B26`).
- **Props & Axes (B2–B6, B8–B14, B23):**
  - Do not add props that affect neither shape nor behavior (`B8`); trace every prop to a class, `data-*` attribute, or behavior. Names must describe the actual role matching `intent` (`B10`).
  - Every value on an axis must produce a visible difference (`B4`). Remove duplicate-looking values or create a real step between them.
  - `variant` sets appearance only (`B5`). Structural choices (`placement`, `padding`, `floating`, `attached`, `compact`, `inline`) go in separate props.
  - `variant` is the rung of a role (`B2`, emphasis law `EL1`–`EL3`): `ghost`, `soft`, `solid`, with `outline` as the exception on a surface of the same lightness. Reserve `solid` for primary CTAs (`Button`, `IconButton`), `Toast` surface, and `ColorPicker` popup surface. Never combine a border and a recessed fill for emphasis.
  - **A new component with a `variant` prop declares its role.** Add every export that has the prop to `COMPONENT_EMPHASIS` in `packages/ir/src/foundation/style-vocab.ts` (its roles, the default role first; `values` when a rung has another name, such as `surface`; `nests` when it turns ghost inside another surface), run `pnpm ir`, and read the default from the generated table: `defaultVariants: { variant: emphasisDefault.MyPanel }` from `lib/emphasis.generated.ts`. A `nests` component also resolves its variant with `useContainerVariant`, and a component that is a surface wraps its content in `SurfaceScopeContext`. If no role fits, add it to `EMPHASIS_EXEMPT` with the reason. Gate G-5 (`emphasis.role-default`) fails when an export is in neither list or its default is not the rung of its role.
  - A composite (`card`, `composer`, `date-picker`, property editors, and the like) keeps one layout and exposes `variant` only where surface face genuinely differs (`B3`: e.g. `well-card` `surface | outline`, `message` `soft | outline | ghost`, `agent-request` `soft | outline | ghost`, `color-picker`, inspector editors). Single-design components (`floating-bar`, `calendar`, `side-panel`, `timeline`, `progress`, `separator`, `slider`) expose no `variant` axis.
  - State signals (`on`, `selected`, `error`, thumb, check mark, selection outline) stay the same even when `variant` and `tone` differ (`B6`).
  - `tone` only on the status components `alert`, `toast`, `badge`, `progress`, `empty-state`, `loading-indicator`, `agent-request`, `avatar`, and `kbd`, and on the controls `button`, `icon-button`, `chip`, `checkbox`, `switch`, `slider`, and `radio-group` (`B11`). A status that belongs to one row (`severity`, `warning`, `status`, upload progress) is a row prop, not a `tone` or state prop on the container (`B12`).
  - `shadow` only on floating components (`dialog`, `popover`, `menu`, `toast`, `floating-bar`, `date-picker`, `sheet`, `tooltip`, and the popups of `select`, `combobox`, and `color-picker`) and on card and surface components (`side-panel`, `card`, `well-card`, `choice-tiles`, `theme-gallery`, `property-stack`, `stack-row`, `calendar`, `agent-request`, and `accordion`) (`B14`). Listed components without a `shadow` prop (`sheet`, `tooltip`, `select` popup) use fixed elevation; controls and editors have no `shadow` prop. If a shadow belongs to a single part, apply it to that part.
  - `radius` takes the radius token names only: `none`, `xs`, `sm`, `md`, `lg`, `xl`, `full`. Do not use `2xs`, `2xl`, `3xl`, or `4xl`. `full` is for single-piece components.
  - Components that list items (`list`, `timeline`, `stepper`, grouping containers) take a spacing prop (`gap`, `itemGap`, or `spacing`) from the shared `gap` set (`B9`).
  - **Keep behavior in the component that owns it (`B13`):** A container provides a slot (e.g., `trailing`), not props like `open`/`onOpenChange` absorbed from a nested `Menu` or raw `<button>` elements drawn inside the container.
  - **Mixed & system-owned values (`B23`):** Single-value controls (`input`, `number-field`, `number-stepper`, `select`, `combobox`, `slider`, `color-well`) accept `null` as their value to show a multi-selection mixed state (`value={null}` with a placeholder such as `"Mixed"`) and use `readOnly` for system-owned values; never add a `mixed` or `reserved` prop. Multi-field composite editors (`auto-layout`, `color-picker`, `position-size`, inspectors) accept per-field `mixed` and `readOnly` maps and pass `null` / `readOnly` down to their field controls.
- **Styling (B15–B20, B22, B27):**
  - Use Tailwind classes in cva only, and merge them with `cn()` from `lib/cn.ts`.
  - Write class strings as static literals. G2 rejects template-built class names.
  - Use token utilities only, for example `bg-surface`, `h-control-lg`, `rounded-md`, `text-body`, `shadow-md`, `duration-quick`. The names come from `packages/ir/src/foundation/tokens.mjs`.
  - Follow Design Grammar v2 (`BL / SL / SZ / TL / GL / CG`) in `packages/catalog/generated/contexts/grammar.md` (`B18`): escalate boundaries as `Space -> Surface -> 1px Hairline`, separate siblings exclusively with parent `gap-*` (reserving `margin` for `reset`, `auto`, `negative-bleed`, and audited `design-allow`), use the Polar 10-step canonical ladder and `400`/`500` typography (`font-semibold` is banned; `font-emphasis` is for words inside body text, and on a heading only with a reason under `designAllow` in `typography-language.json`), and derive concentric inner radii with `concentricInnerRadius`.
  - The theme resets every Tailwind namespace, so `bg-red-500` or `p-7` does not compile. G2 flags them.
  - Arbitrary values may reference `var(--cs-*)`. The only literal lengths allowed are the hairlines `0.5px`, `1px`, `1.5px`, and `2px`. Never use a literal color, `!important`, inline styles, or CSS files.
  - Box dimensions (padding, margin, gap, width, height, min/max) must be a scale step or a named size token. A `calc(var(--spacing)*N)` box dimension is rejected; positions (`top`/`left`/`translate`) may derive from it. If no token fits, report a token request instead of working around it.
  - Inline `style` may only set CSS custom properties (runtime data such as a swatch color or a drag offset), read back by a utility like `bg-(--swatch)`.
  - Theming is automatic through the semantic tokens. Never use the `dark:` variant.
  - Alpha modifiers (`/50`) are not allowed; use the alpha tokens instead.
  - Use `font-mono` only where the component shows code (`B15`). Everything else (including numeric cells, names, and values) inherits the parent font; align digits with `tabular-nums`.
  - Text and icons scale together at each size step (`B16`): size an icon by the text role beside it (`size-icon-body` with `text-body`), one step more when there is no label (`size-icon-only-body`), and name one size per element, because two size classes on it are settled by the order of the CSS; an icon is never taller than the line height of the adjacent text, and components in the same sizing family (`SZ1`) match height, surface, and typography step (`B22`).
  - Put an icon next to text in a `1lh` box as tall as the text's line height (`B17`, PRINCIPLES section 5.2). Use `items-start` when text can wrap to multiple lines; do not center an icon (`items-center`) on a multi-line block.
  - Never put a middle dot in rendered text as a separator (`B19`). Join pieces with layout (`gap`) or with a slot such as `trailing`.
  - Swatch-like items (`color-well`, `color-tile`, `color-picker` swatches, `theme-gallery` tiles) show selection with a 2px ink outline offset by 2px (`outline-offset` / `ring-offset`), never covering or inverting their fill color (`B27`).
  - Motion lengths and curves come from the motion tokens (`duration-quick`, `duration-swift`, `duration-base`, `duration-gentle`, `duration-slow`; `ease-out`, `ease-in-out`, and `ease-spring` with `duration-spring`) and stop under `prefers-reduced-motion` (`B20`). Nothing overshoots its target. The only exception is directly manipulated inputs (`slider`, `switch`), through the `ease-spring-soft` token.
- **Materials:** FOUNDATION explains why surfaces are opaque and depth is one mark: `shadow-edge` for a surface that sits, one height shadow for a surface that floats. Do not add new uses of `glass`, `glass-thin`, `glass-thick`, or `frost`. `focus-ring` and `focus-field` stay. The policies below still constrain whatever uses remain.
- **Behavior:**
  - Use `useControllableState` for `value`, `open`, and `checked` props: `value` / `defaultValue` / `onValueChange`, and the same pattern for `open` and `checked`.
  - A floating layer passes `container={usePortalContainer()}` to its Radix `Portal`, so `PortalContainerContext` can keep the layer inside a scoped subtree (for example a themed preview). Without a provider the layer mounts in `document.body`. `packages/react/tests/portal-container.test.ts` checks every portal.
  - Radix primitives (`@radix-ui/react-*`), `motion/react`, and `react-dom` (a peer dependency, for `flushSync`; not `react-dom/client` or `react-dom/server`) are the allowed external imports besides `react` and `class-variance-authority`.
  - Icons come from the caustic icon adapter, `import { Check } from '../../icons/index.ts'` (public path `@caustic-ui/react/icons`, wrapping Caustic's dedicated MIT set `@caustic-ui/icons`). The orb marks (`DotOrb`, `ProgressOrb`) are not in the adapter: a component imports them from `'../../icons/dot-orb.tsx'` (public path `@caustic-ui/react/orbs`), because they need the `thinking-orbs` package and the registry ships them as their own item, `icons-orbs`. Never import third-party icon packs (`lucide-react`, `@solar-icons/react`, Heroicons, Phosphor) in components; keep dedicated MIT glyphs in `@caustic-ui/icons` (`packages/icons/`). See `packages/react/ICONS-NOTICE.md`.
  - The only runtime dependencies are `@caustic-ui/icons`, `@caustic-ui/tokens`, `@radix-ui/react-*`, `class-variance-authority`, `tailwind-merge`, `motion`, and `thinking-orbs`.
- **Imports:** a component may import from `lib/`, `hooks/`, `icons/`, `effects/`, its own directory, other component directories, Radix, `motion/react`, `react`, and `class-variance-authority`. Nothing else. The catalog reads `uses` from these imports.
- **SSR:** do not touch `window` or `document` during render.

## Principles checked by `pnpm check`

Static rules (G2) read the allowlists in `packages/gateway/src/principles.json` (plus `spatial-language.json`, `typography-language.json`, `geometry-language.json`, and `migrated-components.json`). To add a component to an allowlist, edit that file with the maintainer's approval.

| Rule | What it checks |
|---|---|
| tone | A `tone` prop, cva axis, or compound key exists only on the ids in `tone.allow`. |
| shadow-prop | A `shadow` prop or cva axis exists only on the ids in `shadow.floating` and `shadow.surface`. |
| font-mono | The `font-mono` class appears only on the ids in `fontMono.allow` (real code). |
| middle-dot | No middle dot character in any source string or JSX text. |
| P1 glass | Glass classes only on floating components (`floating`, `frost`). |
| P2 spectrum | The agent utilities (`orb`, `shimmer`, `spectrum-*`) only in components and variants listed in `agent`. |
| P3 flat | No gradients or inset highlights on controls (`gradient` lists the surface components that may). |
| P4 voices | `text-code` and `text-code-sm` come with `font-mono`; human-readable copy uses sans `font-ui`. |
| P8 motion | Infinite animations only for ids in `motionLoop` or `agent`. |
| CL1–CL6 | The colour language: slot tokens only, disabled is colour, selection is not focus, no literal colours. |
| SL1–SL5 | The spatial language: parent `gap` over sibling margin, no legacy spacing aliases, Polar 12-step ladder, `gap <= padding`, hairline padding. |
| TL1–TL6 | The typography language: no `font-semibold` or arbitrary type sizes, `font-emphasis` off headings, balanced headings, semantic measures, kicker tracking, `tabular-nums`, placeholder tokens. |
| emphasis.role-default | G-5: the role table (`COMPONENT_EMPHASIS`) equals the component defaults, and every `variant` prop has a role or a reason. |
| GL1–GL4 | The geometry language: single depth cue, container no `rounded-full`, no `box-content` or slot overrides, coupled size ladders. |

The runtime principles are unit tests: axe accessibility, the keyboard and behaviour scenarios, and reduced motion (see Checks).

## Compound components

Props of a part (`NavListItem`, `CardTitle`) belong on that part, not on the root. The catalog lists every export's props under `exportProps` and the main export's under `props`.

## Fixtures

`render(props)` renders one instance. The docs playground and the unit tests call it, passing event handlers that record calls: pass `props` through. `examples[exampleId]` is shown on the component page and its source is copied into the catalog (at most 60 lines), so keep examples short and self-contained. Fixture text and example values stay neutral: no product names.

Use `frame` only when a case needs a container, such as a fixed-width column.

## Checks

```sh
pnpm check           # G0 foundation, G2 static source rules, then the unit tests
pnpm check:static    # G0 and G2 only (all components, or ids: pnpm check:static button chip)
pnpm check:selftest  # the rules themselves, on synthetic snippets
pnpm test            # unit tests only
pnpm lint:strict     # oxlint, any warning fails
pnpm fmt:check       # oxfmt
pnpm knip            # unused files, exports and dependencies
pnpm depcruise       # package boundaries and import cycles
```

| Check | What it does |
|---|---|
| G0 | Foundation, once per run: the token build reproduces `dist/`, contrast floors, theme coverage, token names, semantic references, the concentric studio chain, colour slot contrast. |
| G2 | Static analysis of each component folder: classes and tokens, arbitrary values, inline styles, literal colours, spacing scale, motion and z tokens, imports, root `data-slot`, the principle rules above, and the colour/spatial/typography/geometry languages. |
| E2E & invariant suites | `packages/react/tests/`: `axe.test.ts` (axe over every fixture and example, light and dark), `geometry.test.ts` (hit-target, type floor, concentric radius, box-sizing sweep), `scenarios.test.ts` (keyboard and pointer E2E scenarios from `tests/scenarios/<id>.scenarios.ts`), `reduced-motion.test.ts`, `portal-container.test.ts`, and `catalog-size-drift.test.ts`. Browser suites render fixtures in Chromium through the Vite harness (`tests/harness/`). |

A failing G2 finding prints the rule, `file:line`, and a fix hint. Fix the code; do not edit a rule or an allowlist to pass. Waivers for axe colour contrast live in `packages/gateway/src/color-language.json` (`designOverContrast`), known axe failures in `packages/react/tests/axe-known.json`.

**Testing policy (strict):** Do **not** add standalone unit tests, SSR `renderToStaticMarkup` tests, or one-off single-component PR regression test files. Verification belongs strictly in:
1. **Static, structural, dependency, and parity gates** (`typecheck`, `lint:strict`, `knip`, `depcruise`, `ir/tokens/icons/catalog/registry:check`, `check:static`, `docs-drift`, `ir-cli-mcp-parity`).
2. **System-wide E2E sweeps** (`axe.test.ts`, `geometry.test.ts`, `reduced-motion.test.ts`, `portal-container.test.ts`, `test:install`) and declarative browser behavior scenarios (`packages/react/tests/scenarios/<id>.scenarios.ts` exporting an array of `Scenario` from `tests/scenario-types.ts`, with slots named like the catalog's slot names such as `root`, `close`). A step `update` passes other props to the mounted component, and the expectation `steady` checks that a slot kept its place and height. A component that folds and has a status needs a scenario from running to done (`DL2`).

`pnpm docs:dev` serves the docs app (`apps/docs`); `pnpm docs:build` builds it.

## Catalog entries

Agents that build with Caustic route through the catalog (`@caustic-ui/catalog`). When you add a
component or change what it is for, update `packages/catalog/src/specs/entries/<id>.ts` and run `pnpm catalog`
(`pnpm catalog:check` fails when `packages/catalog/generated/` is stale or an entry is missing or invalid).

- **Write** only what the code cannot say: `intent` (one consumer sentence), `category`, `scope`, `keywords`, `pairs`,
  `consider` (`{ id, when }`), at most three `guidance` notes, and an optional `docs.detail`.
- Also write the text the code cannot say: `docs.keyboard` and `docs.pointer` behaviour, `labelRequired` and
  `docs.a11yNotes`, and a short note per prop, event, or cva axis in `props`, `events`, `variants`. A note whose prop,
  event, or axis no longer exists makes `pnpm catalog:check` fail.
- A part export that has no TSDoc comment gets its one-line description from `parts: { PartName: '...' }`; the
  generator otherwise reads it from the TSDoc above the export. Prefer the TSDoc.
- `pnpm catalog:check` fails on internal wording in entries: step codes (`K2e`), decision numbers (`D8`),
  the middle dot, Korean text, product names, the word "spec", and history phrasing (`packages/catalog/src/rules/wording-linter.ts`).
- **Do not write** anything derivable (prop types and defaults, variant values, sizes, slots, parts, examples, `uses`):
  the generator reads it from the TypeScript types, the cva config, `data-slot` attributes, and the fixture.
- **Wording:** fit, not prohibition. `consider` says "also consider X when …", never "do not use". No internal
  history, owner decisions, rounds, or gate names.
- A new `caustic check` rule needs a section in `packages/catalog/skills/caustic/reference/check.md` with its `<!-- rule:<id> -->`
  marker.

### Which docs are for whom

| Layer | Readers | Files |
|---|---|---|
| Agent-facing (shipped) | consumer agents and people | `packages/catalog/skills/caustic/` (`SKILL.md` and `reference/`), the `caustic` CLI output, `packages/catalog/generated/{bundles,contexts}/` (`catalog.json`, `agent-index.json`, `grammar.md`, `guide.md`), `packages/react/AGENTS.md`, the docs site "For agents" page |
| Authoring source | contributors | `packages/ir/src/` (`foundation`, `grammar`, `rules`, `emitters`) and `packages/catalog/src/` (`schema`, `specs/{catalog-scope,guide,entries}`, `pipeline`) |
| Repo guides | people and agents working with this repo at hand | `PRINCIPLES.md` (UX principles and selection/composition), `FOUNDATION.md` (design rationale) |
| Internal | contributors | this guide, the gateway |

Agent-facing docs are written for an agent that has never seen this repo: no internal paths it cannot reach, no
history, no gates. Internal docs may reference anything.

## Review checklist

Ask these questions before handing off a component (`pnpm check:static <id>` answers `B11`, `B14`, `B15`, `B19`, and `SL`/`TL`/`GL`). If the answer is no, fix the component against the rule indicated.

| Question | Rule |
|---|---|
| Is the tier set, and does it have only that tier's axes? | B1 |
| If it is a primitive, does it support the shared `variant` set? If it is a composite, does it have one default design, apart from the `variant` exception for `well-card` and `message`? | B2, B3 |
| Does every export with a `variant` declare its role in `COMPONENT_EMPHASIS`, or its reason in `EMPHASIS_EXEMPT`? | B2, EL2 |
| Does each value on an axis look visibly different? Do text and icons change together at each size? | B4, B16 |
| Is no structural choice mixed into `variant`? | B5 |
| Do state signals stay the same when `variant` and `tone` change? | B6 |
| Are different behaviors kept apart rather than folded into one flag? | B7 |
| Are there no props that change nothing? Does the name state the role? | B8, B10 |
| Does a component that lists items have a spacing prop? | B9 |
| Are `tone` and `shadow` present only on components that should have them? Are row states row props? | B11, B12, B14 |
| Does it avoid absorbing the behavior of other components? | B13 |
| Is monospace font used only for code? Are there no middle-dot separators? | B15, B19 |
| Are the centers of icons and text aligned? Are siblings spaced with `gap`? | B17, B18 |
| Does motion use tokens and stop under reduced motion? | B20 |
| Is there a second screen where it will be used? Does it look right next to components from the same family? | B21, B22 |
| Does a single-value control show a mixed value as `null` with a placeholder and an owned value as `readOnly`, with no `mixed` or `reserved` prop, and does a multi-field editor use per-field `mixed` and `readOnly` maps? | B23 |
| Are units and prefixes slots of the field rather than separate components? | B24 |
| Are icon-like marks graphics in `icons/`, not components with variants? | B25 |
| Does click-to-open content use a popover, and does hover-to-read help use a tooltip? | B26 |
| Do swatch-like items show selection with a 2px ink outline offset 2px, without covering or inverting their color? | B27 |
| Are the catalog entry fields (`intent`, `category`, `keywords`, `consider`) filled in and `pnpm catalog:check` passing? | Catalog entries |

## When checks run

Node and pnpm versions come from `package.json` (`engines`, `packageManager`); `just` and `mise` are optional conveniences.

- **While working:** `pnpm ir:check`, `pnpm typecheck`, `pnpm tokens:check`, `pnpm catalog:check`, `pnpm check:static <id>` for the components you changed.
- **Before a PR:** `pnpm check` (G0, G2 and the unit tests; the unit tests take a few minutes because they render every fixture).
- **Code quality:** `pnpm lint:strict` (oxlint, no warnings allowed), `pnpm fmt:check` (oxfmt), `pnpm knip` (unused code), `pnpm depcruise` (package boundaries). All four must pass. Format with `pnpm fmt` or `pnpm exec oxfmt <files>`.
- **Blame:** repository-wide formatting commits are listed in `.git-blame-ignore-revs`. Run `git config blame.ignoreRevsFile .git-blame-ignore-revs` once so `git blame` skips them locally (GitHub reads the file on its own).
- **CI** (`verify.yml` / `release.yml`): install, `ir:check`, `typecheck`, `typecheck:tests`, `tokens:check`, `icons:check`, `catalog:check`, `registry:check`, `test:catalog`, `test:install`, `pnpm check`, `lint:strict`, `fmt:check`, `knip`, and `depcruise`.

## Registry

`pnpm registry:build` writes the registry the docs site serves at `/registry/`: `apps/docs/public/registry/index.json` and one `<id>.json` per item. The files are committed; `pnpm registry:check` fails when they are stale, so run the build after you change a component, a lib, a hook, an icon, the tokens, or the package version. The builder is `packages/gateway/src/registry-build.ts`.

Items: one per component (`<id>`), one per shared file (`lib-<name>`, `hook-<name>`, `effect-<name>`), `icons`, `icons-orbs`, `tokens`, and `styles` (the stylesheet entry). Fixtures are not part of any item.

### Item format (`formatVersion: 1`)

The type and the reader are in `packages/cli/src/registry/item.ts`. An item is one JSON object:

| Field | Meaning |
|---|---|
| `formatVersion` | `1`. A reader refuses a version it does not know. |
| `id`, `kind`, `title` | `kind` is `component`, `lib`, `tokens`, or `template` (page files that use other items through `registryDependencies`). An id may contain dots (`marketing.pricing.04`); it is read from `<id>.json`. |
| `version` | The `@caustic-ui/react` version the item was built from. |
| `files` | `{ path, content, encoding?, sha256 }`. `path` is relative to the app's Caustic folder, and the relative imports inside the sources follow that layout. `encoding: "base64"` marks binary assets if any are ever added (fonts are zero-redistribution MIT and are never bundled). |
| `dependencies` | npm packages the files import, name to exact version. |
| `registryDependencies` | Ids of other items the files import; `caustic add` copies them too. |

`index.json` lists `{ id, kind, title, files, dependencies, registryDependencies }` for every item plus the version. Every bare import in a copied file must be a dependency of `@caustic-ui/react`, and every relative import must land in some item; the build fails otherwise. The app side (`caustic add`) drops `.ts` endings from imports and points imports that cross folders at the alias in `caustic.json`.

## Packaging and releasing

`@caustic-ui/react`, `@caustic-ui/icons`, `@caustic-ui/tokens`, `@caustic-ui/catalog`, and `@caustic-ui/cli` are published; `@caustic-ui/ir` and `@caustic-ui/gateway` are private. In the workspace the packages export their TypeScript sources; `publishConfig.exports` swaps in the built files when you run `pnpm pack` or `pnpm publish`, so publish with pnpm, not npm. `pnpm build` builds all five (`dist/`).

Publishing with npm would ship a broken package: npm ignores `publishConfig.exports`, so `exports` would point at `src/` files that are not in the package, and `workspace:` ranges would go out unreplaced. Each public package therefore has a `prepublishOnly` script that fails unless the publishing tool is pnpm. `pnpm release` (`changeset publish`) uses pnpm in this repository and passes it.

- `pnpm test:install` installs the packed packages and the registry copies into an empty Vite + React + Tailwind 4 app (offline, from the pnpm store) and checks type-check, build, server render, and the generated CSS. `pnpm test:install:next` does the same for Next.js and needs the network.
- Versions are managed with changesets and move together: `pnpm changeset`, then `pnpm version-packages`, `pnpm registry:build`, commit, and `pnpm release` (or `pnpm release:next` / `pnpm release -- --tag next` for prereleases such as `2.0.0-alpha.0`, which are blocked from publishing to `latest`).
