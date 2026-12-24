// Which component can do which job, read from the catalog. Archetypes name a job; this is the only link to component ids.
import type { JobsByComponent } from '../generated/grammar/units/types.ts';
import type { AgentIndexComponent } from '../schema/catalog.schema.ts';

type ComponentWithJobs = Pick<AgentIndexComponent, 'id' | 'scope' | 'jobs'>;

/** The components that have a job, core before studio, so `componentsFor` offers a general component before a design-tool one. */
export function jobsByComponent(catalog: {
  components: Readonly<Record<string, ComponentWithJobs>>;
}): JobsByComponent {
  const withJobs = Object.values(catalog.components).filter((c) => c.jobs.length > 0);
  const ordered = [
    ...withJobs.filter((c) => c.scope === 'core'),
    ...withJobs.filter((c) => c.scope !== 'core'),
  ];
  return Object.fromEntries(ordered.map((c) => [c.id, c.jobs]));
}
