// Where an archetype comes from: the public catalog or a pack merged over it.

/** Archetype id -> `core` or the name of the pack that supplied it. */
export type ArchetypeOrigins = Readonly<Record<string, string>>;

export const CORE_ARCHETYPE_ORIGIN = 'core';

/** `from <pack>` after a separator, for the facts printed beside an id; nothing for a core archetype. */
export const originLabel = (separator: string, origin: string | undefined): string =>
  origin === undefined || origin === CORE_ARCHETYPE_ORIGIN ? '' : `${separator}from ${origin}`;

export type ArchetypeSource = { name: string; archetypes: number };

/** Every source with its number of archetypes, core first. */
export function archetypeSources(origin: ArchetypeOrigins): ArchetypeSource[] {
  const counts = new Map<string, number>([[CORE_ARCHETYPE_ORIGIN, 0]]);
  for (const name of Object.values(origin)) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts].map(([name, archetypes]) => ({ name, archetypes }));
}

/** `14 core + 6 pro`, or nothing when every archetype is core. */
export function sourcesText(sources: readonly ArchetypeSource[]): string {
  return sources.length > 1 ? sources.map((s) => `${s.archetypes} ${s.name}`).join(' + ') : '';
}
