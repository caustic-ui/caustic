import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { componentsDir, repoRoot, scenariosDir } from './paths.ts';
import { isRecord } from './values.ts';

/** Optional CAUSTIC_ONLY=a,b limits the run to those component ids (for local iteration). */
function only(ids: string[]): string[] {
  const filter = (process.env.CAUSTIC_ONLY ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  if (filter.length === 0) return ids;
  // Say so on every run, so a leftover variable cannot make a partial run look like a full pass.
  process.stderr.write(`CAUSTIC_ONLY is set: running ${filter.join(', ')} only\n`);
  return ids.filter((id) => filter.includes(id));
}

/** Ids of the components that have a fixture (components/<id>/<id>.fixture.tsx), sorted. */
export function fixtureIds(): string[] {
  return only(
    readdirSync(componentsDir, { withFileTypes: true })
      .filter(
        (entry) =>
          entry.isDirectory() &&
          existsSync(join(componentsDir, entry.name, `${entry.name}.fixture.tsx`)),
      )
      .map((entry) => entry.name)
      .toSorted(),
  );
}

function catalogComponentIds(): Set<string> | undefined {
  const path = join(repoRoot, 'packages/catalog/generated/bundles/docs-catalog.json');
  if (!existsSync(path)) return undefined;
  const raw: unknown = JSON.parse(readFileSync(path, 'utf8'));
  const components = isRecord(raw) && isRecord(raw.components) ? raw.components : undefined;
  return components ? new Set(Object.keys(components)) : undefined;
}

/** Ids that have a scenario file (tests/scenarios/<id>.scenarios.ts) and belong to the catalog, sorted. */
export function scenarioIds(): string[] {
  const catalogIds = catalogComponentIds();
  return only(
    readdirSync(scenariosDir)
      .filter((file) => file.endsWith('.scenarios.ts'))
      .map((file) => file.slice(0, -'.scenarios.ts'.length))
      .filter((id) => !catalogIds || catalogIds.has(id))
      .toSorted(),
  );
}
