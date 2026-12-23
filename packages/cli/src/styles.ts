// Where the Caustic stylesheet of a project is.
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readConfig } from './registry/config.ts';

/** styles.css of @caustic-ui/react, resolved from the consumer first, then from this workspace. */
export function findStyles(cwd: string): string | undefined {
  try {
    const req = createRequire(join(cwd, 'package.json'));
    const p = req.resolve('@caustic-ui/react/styles.css');
    if (existsSync(p)) return p;
  } catch {
    /* not installed in the consumer */
  }
  // Components copied by `caustic add`: the stylesheet entry sits in the Caustic folder named by caustic.json.
  try {
    const copied = join(cwd, readConfig(cwd).dir, 'styles.css');
    if (existsSync(copied)) return copied;
  } catch {
    /* no caustic.json */
  }
  const here = dirname(fileURLToPath(import.meta.url));
  const local = join(here, '../../react/src/styles.css');
  return existsSync(local) ? local : undefined;
}
