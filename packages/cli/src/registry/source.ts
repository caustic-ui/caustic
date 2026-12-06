// Where registry items come from: an https URL, a file: URL, or a local directory.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isSafeId,
  parseIndex,
  parseItem,
  RegistryFormatError,
  type RegistryIndex,
  type RegistryItem,
} from './item.ts';

export class RegistryUnavailableError extends Error {}

export type RegistrySource = {
  readonly location: string;
  index(): Promise<RegistryIndex>;
  item(id: string): Promise<RegistryItem>;
};

async function readJson(location: string, name: string): Promise<unknown> {
  let text: string;
  if (/^https?:\/\//.test(location)) {
    const url = `${location.replace(/\/$/, '')}/${name}`;
    let res: Response;
    try {
      res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    } catch (e) {
      throw new RegistryUnavailableError(
        `cannot reach ${url}: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
    if (!res.ok) throw new RegistryUnavailableError(`${url} answered ${res.status}`);
    text = await res.text();
  } else {
    let dir: string;
    if (location.startsWith('file:')) {
      try {
        dir = fileURLToPath(location);
      } catch (e) {
        throw new RegistryUnavailableError(
          `invalid file URL "${location}": ${e instanceof Error ? e.message : String(e)}`,
        );
      }
    } else {
      dir = location;
    }
    const path = join(dir, name);
    if (!existsSync(path)) throw new RegistryUnavailableError(`${path} does not exist`);
    text = readFileSync(path, 'utf8');
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new RegistryFormatError(`${name} in ${location} is not valid JSON`);
  }
}

export function openRegistry(location: string): RegistrySource {
  const cache = new Map<string, RegistryItem>();
  let index: RegistryIndex | undefined;
  return {
    location,
    async index() {
      return (index ??= parseIndex(
        await readJson(location, 'index.json'),
        `${location}/index.json`,
      ));
    },
    async item(id) {
      if (!isSafeId(id)) throw new RegistryFormatError(`invalid registry item id "${id}"`);
      const hit = cache.get(id);
      if (hit) return hit;
      const item = parseItem(await readJson(location, `${id}.json`), `${location}/${id}.json`);
      cache.set(id, item);
      return item;
    },
  };
}
