/**
 * The focus ring of a scroll region that takes focus itself (useScrollFocus): the 2px ring drawn inside its own edge, because a
 * region fills a parent that clips a ring outside it. For a region of plain text: an outline does not scroll with it.
 */
export const regionFocusClass =
  'outline-none focus-visible:shadow-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring';

/**
 * The same ring on the box around a scroll region, for a region whose rows have a fill, a position or an edge fade: those would
 * cover or fade a ring on the region. The region is a direct child and drops its own ring.
 */
export const regionFocusFrameClass =
  'relative after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] has-[>:focus-visible]:after:shadow-[inset_0_0_0_2px_var(--cs-color-focus-ring)]';
