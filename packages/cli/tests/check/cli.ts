// Runs `check` with the generated catalog (packages/catalog/generated/bundles/catalog.json), for the tests and manual scans.
//   tsx packages/cli/tests/check/cli.ts [--json] [--advisory] [--rules a,b] <files…>
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Catalog } from '@caustic-ui/catalog';
import { check } from '../../src/check/index.ts';

const here = dirname(fileURLToPath(import.meta.url));
export function testCatalog(): Catalog {
  const bundle = join(here, '../../../catalog/generated/bundles/catalog.json');
  if (!existsSync(bundle)) throw new Error(`${bundle} is missing: run \`pnpm catalog\` first.`);
  return JSON.parse(readFileSync(bundle, 'utf8'));
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const flag = (f: string) => {
    const i = args.indexOf(f);
    if (i >= 0) {
      args.splice(i, 1);
      return true;
    }
    return false;
  };
  const value = (f: string) => {
    const i = args.indexOf(f);
    if (i >= 0) {
      const v = args[i + 1];
      args.splice(i, 2);
      return v;
    }
    return undefined;
  };
  const rules = value('--rules')?.split(',');
  const opts = {
    json: flag('--json'),
    github: flag('--github'),
    advisory: flag('--advisory'),
    listRules: flag('--list-rules'),
    ...(rules !== undefined ? { rules } : {}),
    cwd: process.cwd(),
  };
  process.exitCode = await check(args, opts, testCatalog());
}
