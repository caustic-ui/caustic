// Guarded release runner for the five lockstep @caustic-ui/* public packages.
// Enforces lockstep versions and prevents prereleases (e.g. 2.0.0-alpha.0) from publishing to npm "latest".
// Usage: tsx packages/gateway/src/release.ts [--tag <dist-tag>] [--dry-run]
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './paths.ts';

const PUBLIC_PACKAGES = ['tokens', 'icons', 'react', 'catalog', 'cli'] as const;
const VALID_TAG_RE = /^[a-z0-9][a-z0-9._-]*$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readJsonRecord(filePath: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(readFileSync(filePath, 'utf8'));
  if (!isRecord(parsed)) throw new Error(`${filePath}: expected a JSON object`);
  return parsed;
}

function readPublicVersions(): { name: string; version: string }[] {
  return PUBLIC_PACKAGES.map((dir) => {
    const filePath = join(root, 'packages', dir, 'package.json');
    const pkg = readJsonRecord(filePath);
    if (typeof pkg.name !== 'string' || typeof pkg.version !== 'string') {
      throw new Error(`${filePath}: missing string name or version`);
    }
    if (pkg.private === true) {
      throw new Error(`${filePath}: expected public package`);
    }
    return { name: pkg.name, version: pkg.version };
  });
}

function readPreModeTag(): string | undefined {
  const prePath = join(root, '.changeset/pre.json');
  if (!existsSync(prePath)) return undefined;
  const pre = readJsonRecord(prePath);
  if (pre.mode === 'pre' && typeof pre.tag === 'string' && pre.tag.length > 0) {
    return pre.tag;
  }
  return undefined;
}

function parseArgs(argv: readonly string[]): { tag: string | undefined; dryRun: boolean } {
  let tag: string | undefined;
  let dryRun = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') continue;
    if (arg === '--dry-run') {
      dryRun = true;
      continue;
    }
    if (arg === '--tag') {
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        throw new Error('release: --tag requires a dist-tag value (e.g. --tag next)');
      }
      tag = next;
      i += 1;
      continue;
    }
    if (arg?.startsWith('--tag=')) {
      tag = arg.slice('--tag='.length);
      continue;
    }
    throw new Error(`release: unknown argument "${String(arg)}"`);
  }
  const envTag = process.env.CAUSTIC_NPM_TAG?.trim();
  const resolvedTag = (tag ?? (envTag && envTag.length > 0 ? envTag : undefined))?.trim();
  if (resolvedTag !== undefined && !VALID_TAG_RE.test(resolvedTag)) {
    throw new Error(`release: invalid npm dist-tag "${resolvedTag}"`);
  }
  return { tag: resolvedTag, dryRun };
}

function runStep(cmd: string, args: readonly string[]): void {
  const result = spawnSync(cmd, args, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function main(): void {
  const { tag: explicitTag, dryRun } = parseArgs(process.argv.slice(2));
  const packages = readPublicVersions();
  const versions = [...new Set(packages.map((p) => p.version))];
  if (versions.length !== 1) {
    const summary = packages.map((p) => `${p.name}@${p.version}`).join(', ');
    throw new Error(`release: public packages must share one lockstep version (${summary})`);
  }
  const version = versions[0];
  if (!version) throw new Error('release: no public packages found');

  const preTag = readPreModeTag();
  if (preTag && explicitTag) {
    throw new Error(
      `release: .changeset/pre.json is in pre mode ("${preTag}"); omit --tag or exit pre mode first`,
    );
  }

  const effectiveTag = explicitTag ?? preTag ?? 'latest';
  const isPrerelease = version.includes('-');
  if (isPrerelease && effectiveTag === 'latest') {
    throw new Error(
      `release: refusing to publish prerelease ${version} to npm dist-tag "latest". Pass --tag next (or run pnpm release:next).`,
    );
  }

  const tagArgs = explicitTag ? ['--tag', explicitTag] : [];
  console.log(
    `release: ${packages.length} packages at ${version} -> npm dist-tag "${effectiveTag}"${dryRun ? ' (dry-run)' : ''}`,
  );

  if (dryRun) {
    console.log(
      `release: publish command -> pnpm exec changeset publish ${tagArgs.join(' ')}`.trim(),
    );
    runStep('pnpm', ['exec', 'changeset', 'publish-plan']);
    return;
  }

  runStep('pnpm', ['build']);
  runStep('pnpm', ['exec', 'changeset', 'publish', ...tagArgs]);
}

try {
  main();
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
