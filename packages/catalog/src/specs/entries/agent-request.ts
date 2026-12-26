import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'agent-request',
  intent:
    'Let the agent ask the person to decide inline: build a proposed plan, review a batch of changes, or allow an action.',
  keywords: [
    'approval',
    'permission prompt',
    'confirm',
    'proposal',
    'review changes',
    'human in the loop',
    'consent',
  ],
  pairs: ['message', 'token-diff', 'chip', 'choice-group', 'composer'],
  consider: [
    { id: 'dialog', when: 'the decision must block the whole app until it is answered' },
    { id: 'choice-group', when: 'the agent asks a clarifying question with a few answer options' },
    { id: 'alert', when: 'the agent reports something that needs no decision' },
  ],
  guidance: [
    'Your code sets the status once the person answers; the card then collapses into a one-line record.',
    'Once a proposal is built, replace it with an ActivityTree or collapse it; keep the pending look for open requests.',
    'When "always" grants more than this one call, say the scope in the subtitle.',
  ],
  category: 'agent',
  jobs: ['ask-approval'],
  props: {
    kind: 'Which request.',
    lead: 'The quiet lead-in before the title, joined to it with a colon. Default: none. A proposal then keeps a hidden "Proposal: " for screen readers; a given word replaces it and "" drops it.',
    status: 'Question or record.',
    tone: 'Status colour: the edge (proposal, review), the tile (permission, question, record) and the soft face. Unset follows the kind: neutral (proposal, review), warning (permission), info (question), success (record), neutral (denied record).',
    variant:
      'Emphasis: soft (default) = the tone soft face (review: the raised face); outline = no face, the tone edge; ghost = no face or edge (review: raised face, no elevation).',
    radius:
      "Root corner. Unset keeps the kind's own (proposal md, review lg, permission and question md, record md).",
    shadow:
      "Root elevation, floating only. Unset: lg for a review panel (none on ghost), none for the resting kinds. A set level on a resting kind takes the hairline's place.",
    size: 'The inset, the type and the action buttons. Inset: proposal xs 12, sm 16, md and lg 24; review xs 12, sm 16, md 24, lg 32; permission and question xs 8, sm 12, md 16, lg 24. The space between the parts follows the inset (header to body / between blocks / body to footer): 8 gives 8 / 4 / 4, 12 gives 12 / 8 / 8, 16 gives 12 / 12 / 8, 24 gives 20 / 16 / 12, 32 gives 28 / 24 / 16. The line above a proposal footer has equal space on both sides: xs 12, sm 16, md and lg 24.',
    title:
      'The request. For a proposal, the plan name (it follows the lead, if any). For a review, a count title with AgentRequestCount. On a record, the outcome.',
    subtitle: 'Source line, consequence and undo hint, or the record detail.',
    badge:
      'Header badge, pushed to the end. A string is drawn as a Badge tone info, e.g. "Plan mode"; any other node is rendered as given, so several Badge elements with their own tones can be composed.',
    icon: "Replaces the kind's glyph: the tile glyph of a permission or question, or the orb of a proposal or review.",
    busy: 'The answer is being sent: every action is disabled and the root is aria-busy. Say what is happening with busyLabel.',
    busyLabel:
      'Short status text at the start of the footer while busy (for example "Sending"). Announced politely; there is no built-in text.',
    footerStart:
      'Content at the start of the footer, before the actions: a disclosure button, a page indicator, a secondary button. The actions then sit at the end of the row.',
    actions:
      "{ id, label, tone: primary | secondary | danger, disabled } in reading order (disabled: the action is not pressable); unset = the kind's defaults (proposal: build Build it, edit Edit plan; review: reject Reject, approve Approve all; permission: deny Deny, always Always for this project, once Allow once). [] hides the footer.",
    children: 'The free body: AgentRequestProse, AgentRequestSummary, a TokenDiff, a ChoiceGroup.',
  },
  events: {
    onAction: 'an action is pressed; the payload is its id, and your code switches the status',
  },
  variants: {
    kind: 'proposal = the plan-mode proposal; review = the batch review panel; permission = the permission prompt; question = the agent asks the person: the permission card with an info message tile, a free body for the choices (ChoiceGroup layout answer, an Input) and the default actions Deny and Answer. Sets the lead (orb or tile), the layout, the role and the default actions.',
    status:
      'pending = the question; answered, allowed and denied collapse it into the one-line record (check on success; denied: x on the neutral track).',
    tone: 'Status colour: the edge (proposal, review), the tile (permission, question, record) and the soft face. Unset follows the kind: neutral (proposal, review), warning (permission), info (question), success (record), neutral (denied record). neutral is the ink default; a status tone only when the request carries that status.',
    variant:
      'Emphasis (strongest first). soft (default) = the tone soft face, no edge (review: raised surface). outline = no face, a 1px tone edge. ghost = no face and no edge; a review keeps its raised face without elevation.',
    radius:
      "Root corner (a composite takes BlockRadius; full is for single-piece components only). Unset keeps the kind's own: proposal md, review lg, permission and question md, record md.",
    shadow:
      "Elevation of the root (floating only). Unset: lg for a review panel (none on ghost), none for the resting kinds, which keep their 1px hairline. A set level on a resting kind takes the hairline's place, so the card has one depth cue.",
  },
  docs: {
    keyboard: {
      Tab: 'moves through the actions in reading order',
      Enter: 'activate the focused action',
      Space: 'activate the focused action',
    },
    pointer: ['pressing an action reports its id; your code switches the status'],
    a11yNotes: [
      'proposal and permission are role="group" named by the title; a pending review is role="dialog" with aria-modal false (focus is not trapped, the page is not inert; your code decides what Escape does). The record is a group.',
      'Provenance is stated in text (the hidden "Proposal: " or your lead, the review title); the orb and the tile are decorative. The orb stands still while the request waits, so nothing moves.',
      'A new request is announced because the transcript is a live region; the component never moves focus on its own.',
      'The decision is stated in text ("Allowed once"), not by the tile colour alone. Chip tones carry text ("AA kept").',
      'The consequence (how many things change) and the undo path belong in the subtitle of a permission; do not leave it empty for a destructive request.',
    ],
  },
});
