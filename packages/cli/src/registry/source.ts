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

/** Environment variable that holds a token for registries that need one. */
export const REGISTRY_TOKEN_ENV = 'CAUSTIC_REGISTRY_TOKEN';

export type RegistryOptions = {
  /**
   * Sent as `Authorization: Bearer <token>` to an https registry (or an http one on the loopback
   * interface). Ignored for file: URLs and folders. Never sent over plain http to another host.
   */
  token?: string | undefined;
};

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

function authHeaders(url: string, token: string | undefined): Record<string, string> {
  if (!token) return {};
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new RegistryUnavailableError(`invalid registry URL "${url}"`);
  }
  const { protocol, hostname } = parsed;
  if (protocol !== 'https:' && !LOOPBACK_HOSTS.has(hostname)) {
    throw new RegistryUnavailableError(
      `${REGISTRY_TOKEN_ENV} is set, but ${url} is not https; the token is only sent over https`,
    );
  }
  return { authorization: `Bearer ${token}` };
}

export type RegistrySource = {
  readonly location: string;
  index(): Promise<RegistryIndex>;
  item(id: string): Promise<RegistryItem>;
};

async function readJson(
  location: string,
  name: string,
  options: RegistryOptions,
): Promise<unknown> {
  let text: string;
  if (/^https?:\/\//.test(location)) {
    const url = `${location.replace(/\/$/, '')}/${name}`;
    const headers = authHeaders(url, options.token);
    let res: Response;
    try {
      res = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
    } catch (e) {
      throw new RegistryUnavailableError(
        `cannot reach ${url}: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
    if (!res.ok) {
      const hint =
        res.status === 401 || res.status === 403
          ? options.token
            ? `; check ${REGISTRY_TOKEN_ENV}`
            : `; this registry may need a token in ${REGISTRY_TOKEN_ENV}`
          : '';
      throw new RegistryUnavailableError(`${url} answered ${res.status}${hint}`);
    }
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

export function openRegistry(location: string, options: RegistryOptions = {}): RegistrySource {
  const cache = new Map<string, RegistryItem>();
  let index: RegistryIndex | undefined;
  return {
    location,
    async index() {
      return (index ??= parseIndex(
        await readJson(location, 'index.json', options),
        `${location}/index.json`,
      ));
    },
    async item(id) {
      if (!isSafeId(id)) throw new RegistryFormatError(`invalid registry item id "${id}"`);
      const hit = cache.get(id);
      if (hit) return hit;
      const item = parseItem(
        await readJson(location, `${id}.json`, options),
        `${location}/${id}.json`,
      );
      cache.set(id, item);
      return item;
    },
  };
}
