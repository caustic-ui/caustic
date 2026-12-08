import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runTokenBuild } from './token-engine.mjs';
import { emitIconContracts, emitReactContracts } from './emit-react-contracts.ts';
import { emitCatalogIr } from './emit-catalog-ir.ts';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '../../../..');
const checkOnly = process.argv.includes('--check');
const verbose = process.argv.includes('--verbose');

const tokenRes = runTokenBuild({ checkOnly, verbose });
const reactRes = emitReactContracts({
  reactLibDir: join(repoRoot, 'packages/react/src/lib'),
  checkOnly,
});
const iconRes = emitIconContracts({
  iconsSrcDir: join(repoRoot, 'packages/icons/src'),
  checkOnly,
});
const catalogRes = emitCatalogIr({
  repoRoot,
  checkOnly,
});

const allStale = [
  ...tokenRes.stale.map((f: string) => `packages/tokens/dist/${f}`),
  ...reactRes.stale,
  ...iconRes.stale,
  ...catalogRes.stale,
];

if (checkOnly) {
  if (!tokenRes.ok || allStale.length > 0) {
    if (allStale.length > 0) {
      process.stderr.write(
        `ir:check stale (${allStale.length}):\n${allStale.map((f) => `  - ${f}`).join('\n')}\nRun \`pnpm ir\`.\n`,
      );
    }
    process.exit(1);
  }
  process.stderr.write(
    `ir:check ok (dsFingerprint=${catalogRes.dsFingerprint}, react=${reactRes.files.length} generated modules, icons=${iconRes.files.length} generated modules)\n`,
  );
  process.exit(0);
}

if (!tokenRes.ok) {
  process.exit(1);
}

process.stderr.write(
  `ir: dsFingerprint=${catalogRes.dsFingerprint}, wrote react=${reactRes.wrote}, icons=${iconRes.wrote}, catalogIr=${catalogRes.wrote}, removed=${catalogRes.removed.length}\n`,
);
