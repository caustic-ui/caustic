/**
 * The focus band of a region that takes focus itself (useScrollFocus, a tab panel, a table row): the same 2px band as the
 * focus-ring utility, drawn inside its own edge, because a region fills a parent that clips a band outside it.
 * For a region of plain text: an outline does not scroll with it.
 */
export const regionFocusClass =
  'outline-none focus-visible:shadow-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring';

/**
 * The same band on the box around a scroll region, for a region whose rows have a fill, a position or an edge fade: those would
 * cover or fade a band on the region. The region is a direct child and drops its own band. Forced colours drop the shadow, so the
 * box takes the outline there.
 */
export const regionFocusFrameClass =
  'relative after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] has-[>:focus-visible]:after:shadow-[inset_0_0_0_2px_var(--cs-color-focus-ring)] forced-colors:has-[>:focus-visible]:outline-2 forced-colors:has-[>:focus-visible]:-outline-offset-2 forced-colors:has-[>:focus-visible]:outline-solid';

/**
 * For a box that clips or scrolls what it holds: a button that touches its edge would lose the half of the band outside the
 * button. Inside such a box every button draws the band inside its own edge (IL1). It reaches the buttons through
 * controlFocusClass, also through other components.
 */
export const clippedFocusClass = '[--focus-band-offset:-2px]';

/** The band of a button without a solid fill: over its edge, or inside it in a box with clippedFocusClass. */
export const controlFocusClass =
  'focus-visible:focus-ring focus-visible:outline-offset-[var(--focus-band-offset,-1px)]';

/** The band of a row as wide as its list: always inside, because the row does not know whether the box around it scrolls. */
export const rowFocusClass = 'focus-visible:focus-ring focus-visible:-outline-offset-2';
