import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'otp-input',
  intent: 'Enter a short verification code one character per cell; pasting fills every cell.',
  keywords: [
    'one-time password',
    'verification code',
    '2FA',
    'MFA',
    'pin code',
    'pin input',
    'auth code',
    'sign-in code',
  ],
  pairs: ['field', 'button', 'dialog'],
  consider: [
    { id: 'input', when: 'the code is long, free form or pasted from elsewhere as one string' },
  ],
  guidance: [
    'Six cells split 3–3 is the usual pattern.',
    'Put where the code was sent and when it can be resent in the Field hint under the group.',
    'Mark every cell invalid together and keep the message in the Field, not inside a cell.',
  ],
  category: 'form',
  jobs: ['enter-code'],
  labelRequired: true,
  props: {
    variant:
      'Cell face. soft (default) = recessed bg-bg-sunken cells; outline = matte surface squircle with a quiet 1px border. Invalid swaps the edge to danger.',
    radius: 'Corner radius of every cell by radius token. Default md. The root is a bare row.',
    size: 'Cell box and type: xs 32 × 40 (mono), sm 40 × 48 (mono-md), md 44 × 52 (mono-lg), lg 48 × 64 (mono-lg).',
    'aria-label': 'Accessible name of the group of cells. Default "Verification code".',
    cellLabel:
      'aria-label of each cell from its 0-based index and the length, so it can be translated. Default `Digit ${index + 1}`.',
    length: 'Number of cells.',
    value: 'Controlled code (characters, no separators).',
    defaultValue: 'Uncontrolled initial code.',
    separatorAfter:
      'Insert the dash after this many cells (3 for a 3–3 split). No dash when omitted.',
    inputMode: 'numeric accepts digits only; text accepts letters and digits.',
    invalid:
      'Danger border-strong edge on every cell; also taken from an enclosing Field with an error. Dropped while disabled.',
    disabled: 'Disables every cell; disabled fill, edge and text.',
    autoFocus: 'Focuses the first empty cell on mount.',
  },
  events: {
    onValueChange: 'the code changes',
    onComplete: 'every cell is filled',
  },
  variants: {
    variant:
      'Cell face (OtpInput passes it to every cell). soft (default) = recessed bg-bg-sunken cells, with one faint edge in dark; outline = matte surface fill with a quiet 1px border edge. A filled cell inverts to ink. Invalid adds a danger edge; focus keeps a quiet edge and adds the soft halo outside it.',
    radius: 'Corner radius of every cell by radius token. Default md. The root is a bare row.',
  },
  docs: {
    keyboard: {
      '0–9': 'write the character and move to the next cell',
      Backspace: 'clear the cell; on an empty cell move to the previous one and clear it',
      ArrowLeft: 'previous cell',
      ArrowRight: 'next cell',
      Home: 'first cell',
      End: 'last cell',
    },
    pointer: [
      'pressing a cell focuses it and selects its character',
      'pasting a code fills the cells from the focused one and focuses the next empty cell',
    ],
    a11yNotes: [
      'The group is labelled (aria-label or aria-labelledby); each cell is "Digit n".',
      'The first cell has autocomplete="one-time-code" so the platform can fill the whole code.',
      'Filled cells are not colour alone: they hold the character, and the inversion is a luminance swap visible in both themes. The caret mark is decorative (the cells keep their "Digit n" names); keyboard focus lands on the same cell.',
      'Group a visible Field label with the group via aria-labelledby; Field with multiControl renders a span label and role="group"; without it Field renders a label element, which targets a single control.',
    ],
  },
});
