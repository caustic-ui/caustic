// Generated from @caustic-ui/ir — do not edit by hand.
export * from './_schema.ts';
import { CompositionArchetypesSchema, type CompositionArchetypeGrammar } from './_schema.ts';
import { archetype as asymmetricNarrativeChapter } from './asymmetric-narrative-chapter.ts';
import { archetype as concentricBentoTray } from './concentric-bento-tray.ts';
import { archetype as borderlessRuledFlow } from './borderless-ruled-flow.ts';
import { archetype as recessedMetricWell } from './recessed-metric-well.ts';
import { archetype as pinnedFooterComparisonGrid } from './pinned-footer-comparison-grid.ts';
import { archetype as contextualProductShell } from './contextual-product-shell.ts';
import { archetype as centeredReadingRail } from './centered-reading-rail.ts';
import { archetype as centeredFocusStage } from './centered-focus-stage.ts';
import { archetype as masterDetailSplit } from './master-detail-split.ts';
import { archetype as filterableCollectionIndex } from './filterable-collection-index.ts';
import { archetype as chronologicalActivitySpine } from './chronological-activity-spine.ts';
import { archetype as stickyRailWorkspace } from './sticky-rail-workspace.ts';
import { archetype as credentialEntrySurface } from './credential-entry-surface.ts';
import { archetype as threadedPromptStream } from './threaded-prompt-stream.ts';

export const compositionArchetypes: CompositionArchetypeGrammar[] =
  CompositionArchetypesSchema.parse([
    asymmetricNarrativeChapter,
    concentricBentoTray,
    borderlessRuledFlow,
    recessedMetricWell,
    pinnedFooterComparisonGrid,
    contextualProductShell,
    centeredReadingRail,
    centeredFocusStage,
    masterDetailSplit,
    filterableCollectionIndex,
    chronologicalActivitySpine,
    stickyRailWorkspace,
    credentialEntrySurface,
    threadedPromptStream,
  ]);
