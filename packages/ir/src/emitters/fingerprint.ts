import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

export interface IrFingerprintManifest {
  readonly version: string;
  readonly generatedFrom: string;
  readonly dsFingerprint: string;
  readonly inputs: Readonly<Record<string, string>>;
}

function collectFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const entries = readdirSync(dir, { withFileTypes: true }).toSorted((a, b) =>
    a.name.localeCompare(b.name),
  );
  const files: string[] = [];
  for (const entry of entries) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(abs));
    } else if (
      entry.isFile() &&
      !entry.name.endsWith('.generated.ts') &&
      (entry.name.endsWith('.ts') ||
        entry.name.endsWith('.mjs') ||
        entry.name.endsWith('.css') ||
        entry.name.endsWith('.json'))
    ) {
      files.push(abs);
    }
  }
  return files;
}

function sha256Hex(content: string): string {
  return createHash('sha256').update(content).digest('hex');
}

export function computeIrFingerprint(options: {
  repoRoot: string;
  catalogVersion: string;
  generatedFrom: string;
}): IrFingerprintManifest {
  const irSrcRoot = join(options.repoRoot, 'packages/ir/src');
  const candidateFiles = [
    ...collectFiles(join(irSrcRoot, 'emitters')),
    ...collectFiles(join(irSrcRoot, 'foundation')),
    ...collectFiles(join(irSrcRoot, 'grammar')),
    ...collectFiles(join(irSrcRoot, 'rules')),
    join(options.repoRoot, 'packages/tokens/package.json'),
    join(options.repoRoot, 'packages/icons/package.json'),
    join(options.repoRoot, 'packages/react/package.json'),
    join(options.repoRoot, 'packages/catalog/package.json'),
  ].toSorted((a, b) => a.localeCompare(b));

  const inputs: Record<string, string> = {};
  const aggregate = createHash('sha256');
  for (const absPath of candidateFiles) {
    if (!existsSync(absPath)) continue;
    const relPath = relative(options.repoRoot, absPath).replaceAll('\\', '/');
    const fileHash = sha256Hex(readFileSync(absPath, 'utf8'));
    inputs[relPath] = fileHash;
    aggregate.update(`${relPath}:${fileHash}\n`);
  }

  return {
    version: options.catalogVersion,
    generatedFrom: options.generatedFrom,
    dsFingerprint: aggregate.digest('hex').slice(0, 12),
    inputs,
  };
}
