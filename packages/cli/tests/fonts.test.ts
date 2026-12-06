// `caustic fonts` and `caustic init --fonts`: token invariants, framework detection, local SHA-256 verification, and CLI output.
//   pnpm -s test:check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  FontError,
  GEIST_FONT_HREF,
  HANGUL_UNICODE_RANGE,
  SUIT_FONT_HREF,
  SUIT_WOFF2_SHA256,
  buildFontsCss,
  detectFontMode,
  setupLocalFonts,
} from '../src/fonts.ts';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../../..');
const bin = join(here, '../src/bin.ts');

const tmp = () => mkdtempSync(join(tmpdir(), 'caustic-fonts-'));
const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const run = (cwd: string, ...args: string[]) =>
  spawnSync(process.execPath, ['--import', 'tsx', bin, ...args, '--cwd', cwd], {
    encoding: 'utf8',
    cwd: repo,
  });

void describe('zero-redistribution token & registry invariants', () => {
  void it('exports fontHref, suitFontHref, and hangulUnicodeRange without bundled fonts or remote @import', async () => {
    const tokensDir = join(repo, 'packages/tokens');
    assert.equal(existsSync(join(tokensDir, 'fonts')), false);
    assert.equal(existsSync(join(tokensDir, 'dist/fonts.css')), false);

    const mod: unknown = await import(pathToFileURL(join(tokensDir, 'dist/tokens.mjs')).href);
    const def = isRecord(mod) ? mod.default : undefined;
    assert.ok(isRecord(def), 'tokens.mjs default export is an object');
    assert.equal(def.fontHref, GEIST_FONT_HREF);
    assert.equal(def.suitFontHref, SUIT_FONT_HREF);
    assert.equal(def.hangulUnicodeRange, HANGUL_UNICODE_RANGE);
    assert.equal('fontFaces' in def, false);

    for (const cssPath of [
      join(tokensDir, 'dist/caustic.css'),
      join(tokensDir, 'dist/caustic.tokens.css'),
      join(repo, 'packages/react/src/styles.css'),
    ]) {
      const css = readFileSync(cssPath, 'utf8');
      assert.doesNotMatch(css, /@import\s+(?:url\()?["']?https?:/i, cssPath);
    }

    const regDir = join(repo, 'apps/docs/public/registry');
    assert.equal(existsSync(join(regDir, 'tokens-fonts.json')), false);
    const index: unknown = JSON.parse(readFileSync(join(regDir, 'index.json'), 'utf8'));
    assert.ok(isRecord(index) && Array.isArray(index.items));
    assert.equal(
      index.items.some((item) => isRecord(item) && item.id === 'tokens-fonts'),
      false,
    );
    assert.equal(
      SUIT_WOFF2_SHA256,
      'aa894a204d5a6fbae259dac6868d350cbd373a390caee0313f92946af741df23',
    );
  });
});

void describe('detectFontMode', () => {
  void it('detects electron (local), next (next), and plain web (cdn)', () => {
    const cases: Array<{
      deps?: Record<string, string>;
      devDeps?: Record<string, string>;
      expected: string;
    }> = [
      { devDeps: { electron: '^35.0.0' }, expected: 'local' },
      { deps: { next: '16.3.1' }, expected: 'next' },
      { deps: { next: '16.3.1' }, devDeps: { electron: '^35.0.0' }, expected: 'local' },
      { deps: { react: '19.0.0' }, expected: 'cdn' },
    ];
    for (const c of cases) {
      const dir = tmp();
      try {
        writeFileSync(
          join(dir, 'package.json'),
          JSON.stringify({ dependencies: c.deps, devDependencies: c.devDeps }),
        );
        assert.equal(detectFontMode(dir).mode, c.expected);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }
    const emptyDir = tmp();
    try {
      assert.equal(detectFontMode(emptyDir).mode, 'cdn');
    } finally {
      rmSync(emptyDir, { recursive: true, force: true });
    }
  });
});

void describe('caustic fonts CLI modes', () => {
  void it('outputs cdn, next, system, and auto-detected local guidance without network calls', () => {
    const dir = tmp();
    try {
      const cdn = run(dir, 'fonts', 'cdn', '--json');
      assert.equal(cdn.status, 0, cdn.stderr);
      const cdnJson: unknown = JSON.parse(cdn.stdout);
      assert.ok(isRecord(cdnJson) && cdnJson.mode === 'cdn');
      const cdnText = run(dir, 'fonts', 'cdn');
      assert.equal(cdnText.status, 0, cdnText.stderr);
      assert.ok(cdnText.stdout.includes(GEIST_FONT_HREF));
      assert.ok(cdnText.stdout.includes(SUIT_FONT_HREF));

      const nextText = run(dir, 'fonts', 'next');
      assert.equal(nextText.status, 0, nextText.stderr);
      assert.match(nextText.stdout, /next\/font\/google/);
      assert.match(nextText.stdout, /--cs-font-ui/);
      assert.match(nextText.stdout, /--cs-font-mono/);

      const sysText = run(dir, 'fonts', 'system');
      assert.equal(sysText.status, 0, sysText.stderr);
      assert.match(sysText.stdout, /Apple SD Gothic Neo/);
      assert.match(sysText.stdout, /Malgun Gothic/);

      // Auto-detect in an Electron app recommends `fonts local` without downloading or writing files.
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({ devDependencies: { electron: '35.0.0' } }),
      );
      const auto = run(dir, 'fonts', '--json');
      assert.equal(auto.status, 0, auto.stderr);
      const autoJson: unknown = JSON.parse(auto.stdout);
      assert.ok(isRecord(autoJson));
      assert.equal(autoJson.mode, 'local');
      assert.equal(autoJson.detected, true);
      assert.equal(autoJson.applied, false);
      assert.equal(existsSync(join(dir, 'fonts/suit')), false);

      const bad = run(dir, 'fonts', 'cdm');
      assert.equal(bad.status, 1);
      assert.match(bad.stderr, /closest: cdn/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

void describe('setupLocalFonts (SHA-256 verification and HTTP handling)', () => {
  void it('downloads SUIT-Variable.woff2 + OFL.txt, verifies SHA-256, writes fonts.css, and rejects tampering', async () => {
    const payload = Buffer.from('mock-suit-woff2-binary-content');
    const payloadSha = createHash('sha256').update(payload).digest('hex');
    const licenseText = 'Copyright (c) 2022, SUNN\nSIL OPEN FONT LICENSE Version 1.1\n';
    let woff2Hits = 0;
    let serveTampered = false;
    let serveMissing = false;

    const server = createServer((req, res) => {
      if (serveMissing) {
        res.statusCode = 404;
        res.end('not found');
        return;
      }
      if (req.url === '/SUIT-Variable.woff2') {
        woff2Hits++;
        res.statusCode = 200;
        res.end(serveTampered ? Buffer.from('tampered-bytes') : payload);
        return;
      }
      if (req.url === '/LICENSE') {
        res.statusCode = 200;
        res.end(licenseText);
        return;
      }
      res.statusCode = 404;
      res.end();
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const address = server.address();
    const port = typeof address === 'object' && address !== null ? address.port : 0;
    const base = `http://127.0.0.1:${port}`;
    const app = tmp();

    try {
      mkdirSync(join(app, 'src'), { recursive: true });

      // 1. Happy path
      const first = await setupLocalFonts({
        cwd: app,
        woff2Url: `${base}/SUIT-Variable.woff2`,
        licenseUrl: `${base}/LICENSE`,
        expectedSha256: payloadSha,
      });
      assert.equal(first.dir, 'src/fonts/suit');
      assert.equal(first.downloaded, true);
      assert.equal(first.verified, true);
      assert.equal(first.cssImport, './fonts/suit/fonts.css');
      assert.deepEqual(readFileSync(join(app, 'src/fonts/suit/SUIT-Variable.woff2')), payload);
      assert.equal(readFileSync(join(app, 'src/fonts/suit/OFL.txt'), 'utf8'), licenseText);
      const css = readFileSync(join(app, 'src/fonts/suit/fonts.css'), 'utf8');
      assert.equal(css, buildFontsCss());
      assert.match(css, /font-family: "SUIT Variable"/);
      assert.ok(css.includes(HANGUL_UNICODE_RANGE));
      assert.equal(woff2Hits, 1);

      // 2. Idempotent second run reuses verified binary without re-downloading
      const second = await setupLocalFonts({
        cwd: app,
        woff2Url: `${base}/SUIT-Variable.woff2`,
        licenseUrl: `${base}/LICENSE`,
        expectedSha256: payloadSha,
      });
      assert.equal(second.downloaded, false);
      assert.equal(woff2Hits, 1);

      // 3. Edited fonts.css is preserved unless --force is passed
      writeFileSync(join(app, 'src/fonts/suit/fonts.css'), '/* edited */\n');
      await assert.rejects(
        setupLocalFonts({
          cwd: app,
          woff2Url: `${base}/SUIT-Variable.woff2`,
          licenseUrl: `${base}/LICENSE`,
          expectedSha256: payloadSha,
        }),
        /already exists and differs/,
      );
      await setupLocalFonts({
        cwd: app,
        force: true,
        woff2Url: `${base}/SUIT-Variable.woff2`,
        licenseUrl: `${base}/LICENSE`,
        expectedSha256: payloadSha,
      });
      assert.equal(readFileSync(join(app, 'src/fonts/suit/fonts.css'), 'utf8'), buildFontsCss());

      // 4. SHA-256 mismatch aborts before writing any file
      const badApp = tmp();
      serveTampered = true;
      try {
        await assert.rejects(
          setupLocalFonts({
            cwd: badApp,
            woff2Url: `${base}/SUIT-Variable.woff2`,
            licenseUrl: `${base}/LICENSE`,
            expectedSha256: payloadSha,
          }),
          (e: unknown) => e instanceof FontError && /SHA-256 mismatch/.test(e.message),
        );
        assert.equal(existsSync(join(badApp, 'fonts/suit')), false);
      } finally {
        serveTampered = false;
        rmSync(badApp, { recursive: true, force: true });
      }

      // 4b. Parent-relative --dir formats cssImport cleanly without ./../
      const relParentApp = join(app, 'nested/app');
      mkdirSync(relParentApp, { recursive: true });
      const relRes = await setupLocalFonts({
        cwd: relParentApp,
        dir: '../shared-fonts',
        woff2Url: `${base}/SUIT-Variable.woff2`,
        licenseUrl: `${base}/LICENSE`,
        expectedSha256: payloadSha,
      });
      assert.equal(relRes.cssImport, '../shared-fonts/fonts.css');

      // 5. HTTP 404 fails cleanly with FontError
      const errApp = tmp();
      serveMissing = true;
      try {
        await assert.rejects(
          setupLocalFonts({
            cwd: errApp,
            woff2Url: `${base}/SUIT-Variable.woff2`,
            licenseUrl: `${base}/LICENSE`,
            expectedSha256: payloadSha,
          }),
          (e: unknown) => e instanceof FontError && /HTTP 404/.test(e.message),
        );
      } finally {
        serveMissing = false;
        rmSync(errApp, { recursive: true, force: true });
      }
    } finally {
      server.close();
      rmSync(app, { recursive: true, force: true });
    }
  });
});

void describe('caustic init --fonts integration', () => {
  void it('recommends or prints font setup on init without breaking dry-run or invalid flag handling', () => {
    const dir = tmp();
    try {
      // Invalid --fonts leaves project untouched
      const bad = run(dir, 'init', '--no-skill', '--fonts', 'bogus');
      assert.equal(bad.status, 1);
      assert.equal(existsSync(join(dir, 'caustic.json')), false);

      // Dry-run --client + --fonts writes nothing
      const dry = run(dir, 'init', '--client', 'claude', '--dry-run', '--fonts', 'local');
      assert.equal(dry.status, 0, dry.stderr);
      assert.equal(existsSync(join(dir, 'caustic.json')), false);
      assert.equal(existsSync(join(dir, 'CLAUDE.md')), false);
      assert.equal(existsSync(join(dir, 'fonts/suit')), false);

      // Plain init includes recommendedFonts in JSON
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({ dependencies: { next: '16.3.1' } }),
      );
      const plain = run(dir, 'init', '--no-skill', '--json');
      assert.equal(plain.status, 0, plain.stderr);
      const plainJson: unknown = JSON.parse(plain.stdout);
      assert.ok(isRecord(plainJson) && isRecord(plainJson.recommendedFonts));
      assert.equal(plainJson.recommendedFonts.mode, 'next');

      // Explicit --fonts next with --force includes structured fonts output
      const explicit = run(dir, 'init', '--no-skill', '--force', '--fonts', 'next', '--json');
      assert.equal(explicit.status, 0, explicit.stderr);
      const explicitJson: unknown = JSON.parse(explicit.stdout);
      assert.ok(isRecord(explicitJson) && isRecord(explicitJson.fonts));
      assert.equal(explicitJson.fonts.mode, 'next');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
