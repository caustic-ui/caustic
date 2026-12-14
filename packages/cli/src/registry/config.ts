// caustic.json: the app's install settings and the record of what `caustic add` copied.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { run } from '../run.ts';

export const CONFIG_FILE = 'caustic.json';
export const DEFAULT_REGISTRY = 'https://caustic-ui.github.io/caustic/registry';
export const DEFAULT_PRO_REGISTRY = 'https://registry.causticui.com/pro';
export const PRO_REGISTRY_ENV = 'CAUSTIC_PRO_REGISTRY';

type InstalledItem = {
  /** The registry version the files came from. */
  version: string;
  /** sha256 of each file as written to the app (after the import rewrite), by registry path. */
  files: Record<string, string>;
};

export type CausticConfig = {
  formatVersion: 1;
  /** Registry location: https URL, file: URL or a local folder. `CAUSTIC_REGISTRY` overrides it. */
  registry: string;
  /** Optional Pro registry location for `pro/<id>` items. `CAUSTIC_PRO_REGISTRY` overrides it. */
  proRegistry?: string;
  /** Folder (relative to caustic.json) that receives components/, lib/, hooks/, icons/, tokens/ and styles.css. */
  dir: string;
  /** Import prefix that maps to `dir` (for example "@/caustic"); empty means relative imports. */
  alias: string;
  /** The app's Tailwind CSS entry. `caustic add` creates it when missing and tells you to import styles.css there. */
  css: string;
  installed: Record<string, InstalledItem>;
};

export class ConfigError extends Error {}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

export function readConfig(cwd: string): CausticConfig {
  const path = join(cwd, CONFIG_FILE);
  if (!existsSync(path))
    throw new ConfigError(
      `${CONFIG_FILE} not found in ${cwd}. Run \`${run('init')}\` in the app root first.`,
    );
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch (e) {
    throw new ConfigError(
      `${CONFIG_FILE} cannot be read: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new ConfigError(`${CONFIG_FILE} is not valid JSON`);
  }
  if (!isRecord(raw) || raw.formatVersion !== 1)
    throw new ConfigError(`${CONFIG_FILE} has an unsupported formatVersion`);
  const { registry, proRegistry, dir, alias, css, installed } = raw;
  if (
    typeof registry !== 'string' ||
    (proRegistry !== undefined && typeof proRegistry !== 'string') ||
    typeof dir !== 'string' ||
    typeof alias !== 'string' ||
    typeof css !== 'string' ||
    !isRecord(installed)
  ) {
    throw new ConfigError(`${CONFIG_FILE} needs registry, dir, alias, css and installed`);
  }
  const record: Record<string, InstalledItem> = {};
  for (const [id, v] of Object.entries(installed)) {
    if (!isRecord(v) || typeof v.version !== 'string' || !isRecord(v.files))
      throw new ConfigError(`${CONFIG_FILE}: installed.${id} is malformed`);
    record[id] = {
      version: v.version,
      files: Object.fromEntries(
        Object.entries(v.files).filter((e): e is [string, string] => typeof e[1] === 'string'),
      ),
    };
  }
  return {
    formatVersion: 1,
    registry,
    ...(typeof proRegistry === 'string' ? { proRegistry } : {}),
    dir,
    alias,
    css,
    installed: record,
  };
}

export function writeConfig(cwd: string, config: CausticConfig): void {
  const installed = Object.fromEntries(
    Object.entries(config.installed).toSorted(([a], [b]) => a.localeCompare(b)),
  );
  writeFileSync(join(cwd, CONFIG_FILE), `${JSON.stringify({ ...config, installed }, null, 2)}\n`);
}
