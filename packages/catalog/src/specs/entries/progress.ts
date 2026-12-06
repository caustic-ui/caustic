import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'progress',
  intent:
    'Show how far a known amount has gone: work that is running, or a measurement against a limit such as a budget or a quota.',
  keywords: [
    'progress bar',
    'gauge',
    'meter',
    'budget bar',
    'quota',
    'usage meter',
    'limit',
    'ring progress',
  ],
  pairs: ['button', 'file-upload', 'alert'],
  consider: [
    { id: 'loading-indicator', when: 'the amount is unknown' },
    { id: 'stepper', when: 'the progress is a sequence of named steps' },
  ],
  guidance: [
    'Use kind="meter" for a measurement against a limit; pass high as 50% of max for a budget so half spent reads warning and the full budget reads danger.',
    'For work with no known amount use LoadingIndicator; never invent a number.',
    'The tone colours the bar only; keep the label and value as neutral text.',
  ],
  category: 'data',
  labelRequired: true,
  props: {
    value:
      'Current amount, 0 to max. For an unknown amount use LoadingIndicator; never invent a number.',
    max: 'Upper bound. With kind="meter", a value at or over max reads danger.',
    kind: 'progress is work that is running (role progressbar). meter is a measurement against a limit (role meter): its tone follows low, high and max unless tone is set.',
    low: 'Meter only: a value at or under this reads warning (a quota that is running out).',
    high: 'Meter only: a value at or over this reads warning (a budget half spent: pass 50% of max).',
    valueText:
      'Human text for the value (aria-valuetext), e.g. "6.2 of 10 hours". Pass it for a meter so the state is in words.',
    layout: 'Horizontal bar, or compact ring.',
    tone: 'Fill colour. neutral is the ink; status tones fill with the status solid.',
    variant:
      'Track emphasis: solid (default, crisp hairline bar/ring) or soft (muted status wash track).',
    size: 'Bar height: xs 2px, sm 4px, md size-progress-h (6px), lg 8px. Ring and stroke: xs icon-xs 1.5px, sm icon-sm (14) 1.5px, md icon-lg (20) 2px, lg size-spinner-lg (28) 2px.',
    label: 'Accessible name (aria-label); or use aria-labelledby.',
    decorative:
      'aria-hidden with no role; use inside a control that already says it is busy (e.g. a loading Button).',
  },
  variants: {
    layout: 'Inner shape. bar = horizontal track (default); ring = compact arc for inline use.',
    tone: 'Status colour of the fill. neutral (default) is the ink: surface-inverse on a bar, the same ink arc on a ring. success = finished, warning = at risk, danger = failed, info = informational; each fills with its status solid.',
    variant:
      'Track emphasis: solid (default) = crisp hairline surface-muted track; soft = muted status wash track. The fill keeps the tone solid.',
  },
  docs: {
    a11yNotes: [
      'Name every Progress (label or aria-labelledby); announce completion elsewhere.',
      'Colour alone never carries a meter tone: pass valueText that states the state in words when it matters (for example "9 of 10 hours, near limit").',
    ],
  },
});
