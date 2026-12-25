import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'code-diff',
  intent:
    'Let a person review code the agent wrote as a unified diff with line numbers and Accept or Reject.',
  keywords: [
    'patch',
    'changes',
    'unified diff',
    'pull request',
    'code review',
    'changeset',
    'added removed lines',
  ],
  pairs: ['tool-call', 'agent-request', 'message'],
  consider: [
    { id: 'token-diff', when: 'the change is a set of token values rather than lines of code' },
  ],
  guidance: [
    'Inside a hunk put removed lines before added ones; removed lines carry the old number, others the new one.',
  ],
  category: 'agent',
  jobs: ['show-diff'],
  labelRequired: true,
  props: {
    variant: 'Card emphasis: surface (default), ghost (default inside another surface) or outline.',
    radius: 'Card corner radius.',
    size: 'Line height and code type, read by every CodeDiffLine: xs 16px / mono-sm, sm 18px / mono-md, md 20px / mono-relaxed, lg 24px / mono. The header does not change.',
    wrap: 'Wrap long lines anywhere instead of scrolling the diff sideways; the line number and sign stay on the first line. Default false.',
    'aria-label': 'Accessible name of the figure.',
    filename: 'File name.',
    added: 'Added line count for "+N". Derived from the lines when omitted.',
    removed: 'Removed line count for "−N". Derived from the lines when omitted.',
    kind: 'CodeDiffLine prop. Fixture convention: applied to the first line in probes.',
    syntax: 'CodeDiffToken prop. Fixture convention: applied to the first token.',
    number: 'CodeDiffLine prop. Line number (old for removed, new for added and context).',
    actions:
      'CodeDiff: show Reject and Accept in the header. CodeDiffHunk: show them in the hunk header.',
    labels:
      'CodeDiff prop. Localizable labels for Accept/Reject buttons and added/removed screen-reader prefixes.',
    extraActions:
      'CodeDiffHunk prop. Extra controls rendered in the hunk header actions slot before Reject/Accept (or alone when actions is false).',
    acceptLabel: 'CodeDiffHunk prop. Override the hunk Accept button label.',
    rejectLabel: 'CodeDiffHunk prop. Override the hunk Reject button label.',
    signLabel:
      'CodeDiffLine prop. Override the visually hidden screen-reader text for the sign column.',
    header:
      'CodeDiffHunk prop. The hunk header text, e.g. "@@ -12,5 +12,6 @@ PricingCard". Fixture convention: setting it renders the lines as one hunk with a comment.',
    decision:
      'CodeDiffHunk prop. The review decision of the hunk: sets data-decision and which button is pressed. Fixture convention: setting it renders the lines as one hunk with a comment.',
    onDecide: 'CodeDiffHunk prop. Called when the hunk Reject or Accept is pressed.',
    onComment:
      'CodeDiffLine prop. Shows the add-comment button over the line number; called when it is pressed.',
    commentLabel:
      'CodeDiffLine prop. aria-label of the add-comment button; required with onComment, no built-in default.',
    author: 'CodeDiffComment prop. Who wrote the comment (bold, before the text).',
  },
  events: {
    onReject: 'Reject is activated',
    onAccept: 'Accept is activated',
    onDecide: 'a hunk Reject or Accept is activated',
    onComment: 'the add-comment button of a line is activated',
  },
  variants: {
    variant:
      'Card emphasis. surface (default) = bg-surface, no edge; outline = bg-surface with the 1px inset edge (border-subtle); ghost = no fill and no edge, the default inside another surface. The card has no tone.',
    radius: 'Card corner radius (BlockRadius: a container takes no full). Default md.',
    kind: 'CodeDiffLine kind. add = success wash with a + sign; remove = danger wash with a − sign.',
    syntax: 'CodeDiffToken kind.',
  },
  docs: {
    keyboard: {
      Tab: 'moves to Reject, then Accept; the body scrolls with the arrow keys when it has focus (tabindex 0 while it overflows and holds no comment button)',
      'Enter / Space': 'activates the focused button',
    },
    pointer: [
      'pressing Reject discards the realization; pressing Accept applies it (the caller records a checkpoint)',
    ],
    a11yNotes: [
      'Added and removed lines are told apart by the sign column text (+ / −), not by the wash alone; added and removed lines carry a visually hidden "added" / "removed" prefix (overridable via CodeDiff labels or CodeDiffLine signLabel) for screen readers.',
      'Line numbers and the sign are not selectable (user-select none) so copied code is clean.',
      'Text on the added and removed washes passes 7:1. Syntax colours (syntax-*) and the sign colours (success-text, danger-text, semibold) pass 4.5:1 on both washes.',
      'The body is a pre; when it scrolls horizontally it has role="region" and the figure label, and it is a tab stop only while no comment button inside can take focus.',
    ],
  },
});
