// `caustic fonts`: configure Geist, Geist Mono, and SUIT Variable without bundling font binaries.
// Modes: cdn (Google Fonts + jsDelivr), next (next/font/google + SUIT), local (SHA-256-verified self-hosting for Electron/offline), system (OS fallbacks).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { closest, UsageError } from './args.ts';
import { run } from './run.ts';

export const FONT_MODES = ['cdn', 'local', 'next', 'system'] as const;
export type FontMode = (typeof FONT_MODES)[number];

export const SUIT_VERSION = '2.0.5';
export const GEIST_FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400..600&display=swap';
export const SUIT_FONT_HREF =
  'https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2.0.5/fonts/variable/woff2/SUIT-Variable.css';
export const SUIT_WOFF2_URL =
  'https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2.0.5/fonts/variable/woff2/SUIT-Variable.woff2';
export const SUIT_LICENSE_URL = 'https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2.0.5/LICENSE';
export const SUIT_WOFF2_SHA256 = 'aa894a204d5a6fbae259dac6868d350cbd373a390caee0313f92946af741df23';
export const HANGUL_UNICODE_RANGE =
  'U+1100-11FF, U+3000-303F, U+3130-318F, U+A960-A97F, U+AC00-D7A3, U+D7B0-D7FF, U+FF00-FFEF';

export class FontError extends Error {}

export function parseFontMode(value: string): FontMode {
  const hit = FONT_MODES.find((m) => m === value);
  if (!hit)
    throw new UsageError(
      `unknown font mode "${value}"; use one of ${FONT_MODES.join(', ')}`,
      closest(value, FONT_MODES),
    );
  return hit;
}

function readPackageDeps(cwd: string): Set<string> {
  const pkgPath = join(cwd, 'package.json');
  if (!existsSync(pkgPath)) return new Set();
  try {
    const raw: unknown = JSON.parse(readFileSync(pkgPath, 'utf8'));
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return new Set();
    const deps = new Set<string>();
    for (const key of ['dependencies', 'devDependencies', 'peerDependencies']) {
      const section: unknown = Reflect.get(raw, key);
      if (typeof section === 'object' && section !== null && !Array.isArray(section)) {
        for (const name of Object.keys(section)) deps.add(name);
      }
    }
    return deps;
  } catch {
    return new Set();
  }
}

export function detectFontMode(cwd: string): { mode: FontMode; reason: string } {
  const deps = readPackageDeps(cwd);
  if (deps.has('electron') || deps.has('electron-builder') || deps.has('@electron-forge/cli')) {
    return {
      mode: 'local',
      reason: 'electron detected in package.json (CSP-safe offline self-hosting)',
    };
  }
  if (deps.has('next')) {
    return {
      mode: 'next',
      reason: 'next detected in package.json (next/font/google)',
    };
  }
  return {
    mode: 'cdn',
    reason: 'standard web project (Google Fonts + jsDelivr CDN)',
  };
}

export function buildFontsCss(woff2RelativePath = './SUIT-Variable.woff2'): string {
  return [
    `/* SUIT Variable v${SUIT_VERSION} (github.com/sun-typeface/SUIT), SIL OFL 1.1 (see ./OFL.txt) */`,
    '@font-face {',
    '  font-family: "SUIT Variable";',
    `  src: url("${woff2RelativePath}") format("woff2");`,
    '  font-weight: 100 900;',
    '  font-style: normal;',
    '  font-display: swap;',
    `  unicode-range: ${HANGUL_UNICODE_RANGE};`,
    '}',
    '',
  ].join('\n');
}

export type FontSnippet = { label: string; code: string };
export type FontModeGuidance = {
  summary: string;
  snippets: FontSnippet[];
  notes: string[];
};
export type FontSetupGuidance = {
  policy: string;
  command: string;
  urls: {
    geist: string;
    suit: string;
    suitWoff2: string;
    suitLicense: string;
  };
  suitSha256: string;
  hangulUnicodeRange: string;
  modes: Record<FontMode, FontModeGuidance>;
};

export function fontSetupGuidance(): FontSetupGuidance {
  const localCss = buildFontsCss();
  return {
    policy:
      'Zero font redistribution: @caustic-ui/tokens ships font stacks and URL constants only (pure MIT) and never emits remote @import calls in caustic.css or styles.css.',
    command: run('fonts [cdn|local|next|system]'),
    urls: {
      geist: GEIST_FONT_HREF,
      suit: SUIT_FONT_HREF,
      suitWoff2: SUIT_WOFF2_URL,
      suitLicense: SUIT_LICENSE_URL,
    },
    suitSha256: SUIT_WOFF2_SHA256,
    hangulUnicodeRange: HANGUL_UNICODE_RANGE,
    modes: {
      cdn: {
        summary:
          'Standard web apps: load Geist & Geist Mono via Google Fonts and SUIT Variable v2.0.5 via jsDelivr.',
        snippets: [
          {
            label: 'index.html <head>',
            code: [
              '<link rel="preconnect" href="https://fonts.googleapis.com">',
              '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
              `<link href="${GEIST_FONT_HREF}" rel="stylesheet">`,
              `<link href="${SUIT_FONT_HREF}" rel="stylesheet">`,
            ].join('\n'),
          },
        ],
        notes: [
          'caustic.css and styles.css contain zero remote @import calls; add the <link> tags in your HTML shell.',
          'Hangul tracking under [lang|="ko"] is already included in caustic.css.',
        ],
      },
      next: {
        summary:
          'Next.js apps: load Geist and Geist_Mono with next/font/google, bind --cs-font-* variables, and load SUIT Variable.',
        snippets: [
          {
            label: 'app/layout.tsx',
            code: [
              "import { Geist, Geist_Mono } from 'next/font/google';",
              "import './globals.css';",
              '',
              "const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' });",
              "const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });",
              '',
              'export default function RootLayout({ children }: { children: React.ReactNode }) {',
              '  return (',
              '    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>',
              '      <head>',
              `        <link href="${SUIT_FONT_HREF}" rel="stylesheet" />`,
              '      </head>',
              '      <body>{children}</body>',
              '    </html>',
              '  );',
              '}',
            ].join('\n'),
          },
          {
            label: 'app/globals.css',
            code: [
              '@import "@caustic-ui/react/styles.css";',
              '',
              ':root {',
              '  --cs-font-ui: var(--font-geist-sans), "SUIT Variable", "SUIT", "Apple SD Gothic Neo", "Malgun Gothic", ui-sans-serif, system-ui, sans-serif;',
              '  --cs-font-voice: var(--cs-font-ui);',
              '  --cs-font-mono: var(--font-geist-mono), ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace;',
              '}',
            ].join('\n'),
          },
        ],
        notes: [
          `For strict CSP or offline Next.js apps, run \`${run('fonts local')}\` instead of the SUIT <link> and import the generated fonts.css.`,
        ],
      },
      local: {
        summary: `Electron, offline, or strict-CSP apps: download SUIT-Variable.woff2 (v${SUIT_VERSION}, SHA-256 verified) + OFL.txt locally, write fonts.css, and install Geist via npm.`,
        snippets: [
          {
            label: 'Fetch SUIT Variable locally',
            code: run('fonts local'),
          },
          {
            label: 'Install Geist locally (npm)',
            code: 'npm install geist\n# or: npm install @fontsource-variable/geist @fontsource-variable/geist-mono',
          },
          {
            label: 'src/index.css / app entry',
            code: [
              "import 'geist/font/sans';",
              "import 'geist/font/mono';",
              "import './fonts/suit/fonts.css';",
            ].join('\n'),
          },
          {
            label: 'Generated fonts.css',
            code: localCss.trimEnd(),
          },
        ],
        notes: [
          `SUIT-Variable.woff2 is verified against SHA-256 ${SUIT_WOFF2_SHA256} before writing.`,
          'SIL OFL 1.1 license text is saved beside the binary as OFL.txt.',
        ],
      },
      system: {
        summary:
          'Zero external font requests: use OS native sans/monospace faces with Hangul tracking intact.',
        snippets: [
          {
            label: 'No extra imports needed',
            code: '/* @caustic-ui/react/styles.css already falls back to Apple SD Gothic Neo, Malgun Gothic, ui-sans-serif, system-ui, and ui-monospace. */',
          },
        ],
        notes: [
          'Zero network requests and zero extra font assets.',
          'Korean [lang|="ko"] tracking and word-break: keep-all remain active in caustic.css.',
        ],
      },
    },
  };
}

export type LocalFontOptions = {
  cwd: string;
  dir?: string | undefined;
  force?: boolean | undefined;
  woff2Url?: string | undefined;
  licenseUrl?: string | undefined;
  expectedSha256?: string | undefined;
};

export type LocalFontsResult = {
  mode: 'local';
  detected: false;
  applied: true;
  dir: string;
  files: string[];
  sha256: string;
  verified: true;
  downloaded: boolean;
  cssImport: string;
  geistPackages: string[];
  summary: string;
  snippets: FontSnippet[];
  notes: string[];
};

const toPosix = (p: string) => p.split('\\').join('/');
const sha256Hex = (data: Buffer) => createHash('sha256').update(data).digest('hex');

async function fetchBytes(url: string, label: string): Promise<Buffer> {
  let res: Response;
  try {
    res = await globalThis.fetch(url, { signal: AbortSignal.timeout(15_000) });
  } catch (e) {
    throw new FontError(
      `failed to download ${label} from ${url}: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
  if (!res.ok) {
    throw new FontError(`failed to download ${label} from ${url}: HTTP ${res.status}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

export async function setupLocalFonts(opts: LocalFontOptions): Promise<LocalFontsResult> {
  const defaultRel = existsSync(join(opts.cwd, 'src')) ? 'src/fonts/suit' : 'fonts/suit';
  const targetDir = resolve(opts.cwd, opts.dir ?? defaultRel);
  const relDir = toPosix(relative(opts.cwd, targetDir) || '.');
  const woff2Path = join(targetDir, 'SUIT-Variable.woff2');
  const licensePath = join(targetDir, 'OFL.txt');
  const cssPath = join(targetDir, 'fonts.css');
  const cssContent = buildFontsCss();
  const expected = opts.expectedSha256 ?? SUIT_WOFF2_SHA256;
  const woff2Url = opts.woff2Url ?? SUIT_WOFF2_URL;
  const licenseUrl = opts.licenseUrl ?? SUIT_LICENSE_URL;
  const force = Boolean(opts.force);

  if (existsSync(cssPath) && !force && readFileSync(cssPath, 'utf8') !== cssContent) {
    throw new UsageError(
      `${relDir}/fonts.css already exists and differs; pass --force to overwrite`,
    );
  }

  let woff2Bytes: Buffer | undefined;
  const haveValidWoff2 =
    existsSync(woff2Path) && !force && sha256Hex(readFileSync(woff2Path)) === expected;
  if (!haveValidWoff2) {
    const downloaded = await fetchBytes(woff2Url, 'SUIT-Variable.woff2');
    const actual = sha256Hex(downloaded);
    if (actual !== expected) {
      throw new FontError(
        `SHA-256 mismatch for SUIT-Variable.woff2: expected ${expected}, got ${actual}`,
      );
    }
    woff2Bytes = downloaded;
  }

  let licenseBytes: Buffer | undefined;
  if (!existsSync(licensePath) || force) {
    licenseBytes = await fetchBytes(licenseUrl, 'SUIT OFL.txt');
  }

  mkdirSync(targetDir, { recursive: true });
  if (woff2Bytes) writeFileSync(woff2Path, woff2Bytes);
  if (licenseBytes) writeFileSync(licensePath, licenseBytes);
  if (!existsSync(cssPath) || readFileSync(cssPath, 'utf8') !== cssContent) {
    writeFileSync(cssPath, cssContent);
  }

  const cssImport =
    relDir === '.'
      ? './fonts.css'
      : relDir.startsWith('src/')
        ? `./${relDir.slice(4)}/fonts.css`
        : relDir.startsWith('..')
          ? `${relDir}/fonts.css`
          : `./${relDir}/fonts.css`;

  return {
    mode: 'local',
    detected: false,
    applied: true,
    dir: relDir,
    files: [`${relDir}/SUIT-Variable.woff2`, `${relDir}/OFL.txt`, `${relDir}/fonts.css`],
    sha256: expected,
    verified: true,
    downloaded: Boolean(woff2Bytes),
    cssImport,
    geistPackages: ['geist', '@fontsource-variable/geist', '@fontsource-variable/geist-mono'],
    summary: `Self-hosted SUIT Variable v${SUIT_VERSION} in ${relDir}/ (SHA-256 verified).`,
    snippets: [
      {
        label: 'Import generated fonts.css (CSS)',
        code: `@import "${cssImport}";`,
      },
      {
        label: 'Install Geist locally (npm)',
        code: 'npm install geist\n# or: npm install @fontsource-variable/geist @fontsource-variable/geist-mono',
      },
    ],
    notes: [
      `SHA-256 verified: ${expected}`,
      'Install geist (import "geist/font/sans"; import "geist/font/mono";) or @fontsource-variable/geist for local Latin/mono faces.',
    ],
  };
}

export type FontsGuideResult = {
  mode: FontMode;
  detected: boolean;
  reason?: string | undefined;
  applied: false;
  command?: string | undefined;
  urls: FontSetupGuidance['urls'];
  hangulUnicodeRange: string;
  summary: string;
  snippets: FontSnippet[];
  notes: string[];
};

export type FontsCommandResult = LocalFontsResult | FontsGuideResult;

export type RunFontsOptions = {
  mode?: FontMode | undefined;
  cwd: string;
  dir?: string | undefined;
  force?: boolean | undefined;
  woff2Url?: string | undefined;
  licenseUrl?: string | undefined;
  expectedSha256?: string | undefined;
};

export async function runFonts(opts: RunFontsOptions): Promise<FontsCommandResult> {
  const guidance = fontSetupGuidance();
  if (opts.mode === undefined) {
    const detected = detectFontMode(opts.cwd);
    const modeInfo = guidance.modes[detected.mode];
    return {
      mode: detected.mode,
      detected: true,
      reason: detected.reason,
      applied: false,
      ...(detected.mode === 'local' ? { command: run('fonts local') } : {}),
      urls: guidance.urls,
      hangulUnicodeRange: guidance.hangulUnicodeRange,
      summary: modeInfo.summary,
      snippets: modeInfo.snippets,
      notes:
        detected.mode === 'local'
          ? [
              `Run \`${run('fonts local')}\` to download SUIT-Variable.woff2 and write fonts.css.`,
              ...modeInfo.notes,
            ]
          : modeInfo.notes,
    };
  }
  if (opts.mode === 'local') {
    return setupLocalFonts({
      cwd: opts.cwd,
      dir: opts.dir,
      force: opts.force,
      woff2Url: opts.woff2Url,
      licenseUrl: opts.licenseUrl,
      expectedSha256: opts.expectedSha256,
    });
  }
  const modeInfo = guidance.modes[opts.mode];
  return {
    mode: opts.mode,
    detected: false,
    applied: false,
    urls: guidance.urls,
    hangulUnicodeRange: guidance.hangulUnicodeRange,
    summary: modeInfo.summary,
    snippets: modeInfo.snippets,
    notes: modeInfo.notes,
  };
}

export function formatFontsLines(result: FontsCommandResult): string[] {
  const head = result.detected
    ? `fonts: ${result.mode} (detected: ${result.reason ?? ''})`
    : `fonts: ${result.mode}`;
  const lines = [head, result.summary];
  if (result.applied) {
    lines.push(
      `files (${result.downloaded ? 'downloaded' : 'reused verified binary'}): ${result.files.join(', ')}`,
    );
  }
  for (const snippet of result.snippets) {
    lines.push('', `${snippet.label}:`, ...snippet.code.split('\n').map((l) => `  ${l}`));
  }
  if (result.notes.length) {
    lines.push('', 'notes:', ...result.notes.map((n) => `  - ${n}`));
  }
  return lines;
}
