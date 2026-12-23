// Generated from @caustic-ui/ir — do not edit by hand.
import { defineArchetype, type CompositionArchetypeGrammar } from './_schema.ts';

export const archetype: CompositionArchetypeGrammar = defineArchetype({
  id: 'asymmetric-narrative-chapter',
  name: 'Asymmetric Narrative Chapter',
  tier: 'section',
  family: 'narrative',
  secondaryFamilies: ['showcase'],
  flowAxis: 'vertical',
  surfaceMode: 'M1/M2',
  density: 'spacious',
  pageWidth: 'page-lg',
  measure: 'measure-narrow',
  scrollModel: 'document',
  rhythm: {
    sectionGap: 'sections',
    blockGap: 'blocks',
    lockupGap: 'none',
    containerPad: 'none',
    dividerRule: 'none',
  },
  typographyPairings: ['TL3-1'],
  topology: {
    kind: 'dual-weighted',
    tracks: 'minmax(0, 5fr) minmax(0, 7fr)',
    gap: 'columns',
    align: 'items-center',
    collapseBelow: {
      value: 900,
      unit: 'px',
      reason:
        'Below this viewport width the copy rail and the visual stage no longer fit side by side.',
    },
  },
  zones: [
    {
      slot: 'copy-rail',
      surface: 'bg-bg',
      emphasis: 'supporting',
      pad: 'none',
      measure: 'measure-narrow',
      typography: 'TL3-1',
      border: 'none',
      role: 'Unframed editorial 2-tone narrative copy rail holding heading, concise lead, and single primary action.',
    },
    {
      slot: 'visual-stage',
      surface: 'bg-surface',
      emphasis: 'focal',
      pad: 'card',
      radius: 'md',
      border: 'none',
      span: 'aspect 16/10 or 4/3 framed visual stage',
      role: 'Elevated matte canvas anchoring an interactive preview, live telemetry stage, or hairline diagram.',
    },
  ],
  summary:
    'Asymmetric 5:7 two-column editorial chapter contrasting an unframed copy rail against an elevated matte visual stage.',
  spatialSignature:
    'page-lg, spacious, 5:7 split, M1 copy-rail (measure-narrow) + M2 visual-stage, TL3-1',
  bestFor:
    'Product narrative sections, landing chapters, feature walkthroughs, and docs introductions.',
  keywords: [
    'landing',
    'editorial',
    'walkthrough',
    'intro',
    'overview',
    'docs',
    'guide',
    'story',
    'split',
    'preview',
    'narrative',
    'chapter',
  ],
  mixes: [
    {
      with: 'concentric-bento-tray',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'Transition directly from M1/M2 chapter to recessed M3 bento tray separated by gap-page-sections without a horizontal hairline.',
    },
    {
      with: 'borderless-ruled-flow',
      relation: 'stack-band',
      boundary: 'symmetric-hairline',
      gap: 'divider',
      note: 'Follow spacious opening chapter with unframed M1 ruled detail bands below a 1:1 divider.',
    },
    {
      with: 'pinned-footer-comparison-grid',
      relation: 'stack-band',
      boundary: 'surface-shift',
      gap: 'page-sections',
      note: 'Pair narrative problem statement above equal-height comparison columns.',
    },
    {
      with: 'centered-focus-stage',
      relation: 'stack-band',
      boundary: 'space-only',
      gap: 'page-sections',
      note: 'Conclude product narrative with a single centered conversion gate.',
    },
  ],
  avoid: [
    'Symmetric 50/50 text walls without focal hierarchy or figure-ground contrast between rail and stage',
    'Wrapping the copy rail inside a bordered container when the background surface already holds the hierarchy',
  ],
  sampleQueries: ['asymmetric narrative chapter with split visual showcase'],
});
