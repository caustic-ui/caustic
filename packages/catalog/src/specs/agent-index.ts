import type { ArchetypeGraphNode } from '../generated/rules/archetype-graph-builder.ts';
import type { AgentIndexArchetype } from '../schema/catalog.schema.ts';

/** The short entry of an archetype in agent-index.json: enough to route, not to build. */
export const toIndexArchetype = (n: ArchetypeGraphNode): AgentIndexArchetype => ({
  id: n.id,
  name: n.name,
  unit: n.unit,
  family: n.family,
  places: n.places,
  slots: n.slots,
  keywords: n.keywords,
  summary: n.summary,
  bestFor: n.bestFor,
});
