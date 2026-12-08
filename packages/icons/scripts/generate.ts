// Generates tree-shakeable icon components, metadata, SVG map, and standalone .svg files
// from the Caustic Squircle icon definitions in src/definitions/.
// Usage: tsx scripts/generate.ts [--check]
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_ICON_DEFS } from '../src/definitions/index.ts';
import { ICON_STROKE_SPEC } from '../src/stroke-spec.generated.ts';
import type { GlyphData, IconDef, SvgPrimitive } from '../src/types.ts';

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(pkgRoot, 'src');
const svgDir = join(pkgRoot, 'svg');
const checkOnly = process.argv.includes('--check');

function toKebab(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .toLowerCase();
}

function validatePrimitive(iconName: string, layer: string, node: SvgPrimitive): string[] {
  const errs: string[] = [];
  const tag = node[0];
  const attrs = node[1];
  const checkCoord = (label: string, val: number) => {
    if (!Number.isFinite(val) || val < -2 || val > 26) {
      errs.push(`${iconName} (${layer}): ${tag}.${label}=${val} out of 24x24 bounds`);
    }
  };
  if (tag === 'path') {
    if (!attrs.d || attrs.d.trim().length < 2) {
      errs.push(`${iconName} (${layer}): empty path d`);
    }
    if (/NaN|Infinity|#/i.test(attrs.d)) {
      errs.push(`${iconName} (${layer}): invalid token in path d`);
    }
  } else if (tag === 'circle') {
    checkCoord('cx', attrs.cx);
    checkCoord('cy', attrs.cy);
    if (!Number.isFinite(attrs.r) || attrs.r <= 0 || attrs.r > 13) {
      errs.push(`${iconName} (${layer}): invalid circle r=${attrs.r}`);
    }
  } else if (tag === 'rect') {
    checkCoord('x', attrs.x);
    checkCoord('y', attrs.y);
    if (!Number.isFinite(attrs.width) || attrs.width <= 0 || attrs.x + attrs.width > 26) {
      errs.push(`${iconName} (${layer}): invalid rect width=${attrs.width}`);
    }
    if (!Number.isFinite(attrs.height) || attrs.height <= 0 || attrs.y + attrs.height > 26) {
      errs.push(`${iconName} (${layer}): invalid rect height=${attrs.height}`);
    }
  } else if (tag === 'line') {
    checkCoord('x1', attrs.x1);
    checkCoord('y1', attrs.y1);
    checkCoord('x2', attrs.x2);
    checkCoord('y2', attrs.y2);
  }
  return errs;
}

function validateAll(defs: readonly IconDef[]): string[] {
  const errs: string[] = [];
  const seenNames = new Set<string>();
  const seenKebabs = new Set<string>();
  for (const def of defs) {
    if (!/^[A-Z][A-Za-z0-9]*$/.test(def.name)) {
      errs.push(`Invalid icon name "${def.name}" (must be PascalCase)`);
    }
    if (seenNames.has(def.name)) {
      errs.push(`Duplicate icon name "${def.name}"`);
    }
    seenNames.add(def.name);
    const kebab = toKebab(def.name);
    if (seenKebabs.has(kebab)) {
      errs.push(`Duplicate kebab name "${kebab}" (from ${def.name})`);
    }
    seenKebabs.add(kebab);
    if (def.outline.length === 0) {
      errs.push(`${def.name}: outline must have at least one primitive`);
    }
    if (def.tags.length === 0) {
      errs.push(`${def.name}: tags must not be empty`);
    }
    for (const p of def.outline) errs.push(...validatePrimitive(def.name, 'outline', p));
    if (def.solid) {
      if (def.solid.fill.length === 0) {
        errs.push(`${def.name}: solid.fill must have at least one primitive`);
      }
      for (const p of def.solid.fill) errs.push(...validatePrimitive(def.name, 'solid.fill', p));
      if (def.solid.cut) {
        for (const p of def.solid.cut) errs.push(...validatePrimitive(def.name, 'solid.cut', p));
      }
      if (def.solid.stroke) {
        for (const p of def.solid.stroke) {
          errs.push(...validatePrimitive(def.name, 'solid.stroke', p));
        }
      }
    }
  }
  return errs;
}

function attrStr(attrs: Record<string, string | number | undefined>): string {
  const parts: string[] = [];
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined) parts.push(`${k}="${String(v)}"`);
  }
  return parts.length > 0 ? ` ${parts.join(' ')}` : '';
}

function outlineVectorEffect(stroke?: 'none' | 'currentColor'): 'non-scaling-stroke' | undefined {
  if (!ICON_STROKE_SPEC.nonScaling) return undefined;
  return stroke === 'none' ? undefined : 'non-scaling-stroke';
}

function renderOutlineSvg(def: IconDef): string {
  const body = def.outline
    .map((node) => {
      const tag = node[0];
      if (tag === 'path') {
        const a = node[1];
        return `<path${attrStr({ d: a.d, fill: a.fill, stroke: a.stroke, 'stroke-width': a.strokeWidth, 'fill-rule': a.fillRule, 'vector-effect': outlineVectorEffect(a.stroke) })} />`;
      }
      if (tag === 'circle') {
        const a = node[1];
        return `<circle${attrStr({ cx: a.cx, cy: a.cy, r: a.r, fill: a.fill, stroke: a.stroke, 'stroke-width': a.strokeWidth, 'vector-effect': outlineVectorEffect(a.stroke) })} />`;
      }
      if (tag === 'rect') {
        const a = node[1];
        return `<rect${attrStr({ x: a.x, y: a.y, width: a.width, height: a.height, rx: a.rx, ry: a.ry, fill: a.fill, stroke: a.stroke, 'stroke-width': a.strokeWidth, 'vector-effect': outlineVectorEffect(a.stroke) })} />`;
      }
      if (tag === 'line') {
        const a = node[1];
        return `<line${attrStr({ x1: a.x1, y1: a.y1, x2: a.x2, y2: a.y2, 'stroke-width': a.strokeWidth, 'vector-effect': outlineVectorEffect() })} />`;
      }
      if (tag === 'polyline') {
        const a = node[1];
        return `<polyline${attrStr({ points: a.points, 'stroke-width': a.strokeWidth, 'vector-effect': outlineVectorEffect() })} />`;
      }
      const a = node[1];
      return `<polygon${attrStr({ points: a.points, fill: a.fill, stroke: a.stroke, 'vector-effect': outlineVectorEffect(a.stroke) })} />`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${ICON_STROKE_SPEC.default}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>\n`;
}

function toGlyphData(def: IconDef): GlyphData {
  return def.solid
    ? { name: def.name, outline: def.outline, solid: def.solid }
    : { name: def.name, outline: def.outline };
}

function emitIconsTs(sorted: readonly IconDef[]): string {
  const lines: string[] = [
    "'use client';",
    '// Generated by packages/icons/scripts/generate.ts — do not edit by hand.',
    "import { createCausticIcon } from './create-icon.tsx';",
    "import type { CausticIcon } from './types.ts';",
    '',
  ];
  for (const def of sorted) {
    const payload = JSON.stringify(toGlyphData(def));
    lines.push(
      `export const ${def.name}: CausticIcon = /*#__PURE__*/ createCausticIcon(${payload});`,
    );
  }
  lines.push('');
  return lines.join('\n');
}

function emitGlyphMapTs(sorted: readonly IconDef[]): string {
  const lines: string[] = [
    '// Generated by packages/icons/scripts/generate.ts — do not edit by hand.',
    "import type { GlyphData } from './types.ts';",
    '',
    'export const glyphMap: Readonly<Record<string, GlyphData>> = {',
  ];
  for (const def of sorted) {
    lines.push(`  ${def.name}: ${JSON.stringify(toGlyphData(def))},`);
  }
  lines.push('};', '');
  return lines.join('\n');
}

function emitMetaTs(sorted: readonly IconDef[]): string {
  const categories = [...new Set(sorted.map((d) => d.category))].toSorted();
  const domains = [...new Set(sorted.map((d) => d.domain))].toSorted();
  const metaRows = sorted.map((d) => ({
    name: d.name,
    kebab: toKebab(d.name),
    category: d.category,
    domain: d.domain,
    tags: d.tags,
    hasSolid: d.solid !== undefined,
  }));
  return [
    '// Generated by packages/icons/scripts/generate.ts — do not edit by hand.',
    "import type { IconCategory, IconDomain, IconMeta } from './types.ts';",
    '',
    `export const iconCount: number = ${sorted.length};`,
    '',
    `export const ICON_CATEGORIES: readonly IconCategory[] = ${JSON.stringify(categories)} as const;`,
    '',
    `export const ICON_DOMAINS: readonly IconDomain[] = ${JSON.stringify(domains)} as const;`,
    '',
    `export const iconMeta: readonly IconMeta[] = ${JSON.stringify(metaRows, null, 2)};`,
    '',
  ].join('\n');
}

const errors = validateAll(ALL_ICON_DEFS);
if (errors.length > 0) {
  process.stderr.write(`Icon validation failed (${errors.length} error(s)):\n`);
  for (const err of errors) process.stderr.write(`  - ${err}\n`);
  process.exit(1);
}

const sorted = [...ALL_ICON_DEFS].toSorted((a, b) => a.name.localeCompare(b.name));
const expectedFiles = new Map<string, string>([
  [join(srcDir, 'icons.ts'), emitIconsTs(sorted)],
  [join(srcDir, 'glyph-map.ts'), emitGlyphMapTs(sorted)],
  [join(srcDir, 'meta.ts'), emitMetaTs(sorted)],
]);

const expectedSvgs = new Map<string, string>();
for (const def of sorted) {
  expectedSvgs.set(join(svgDir, `${toKebab(def.name)}.svg`), renderOutlineSvg(def));
}

if (checkOnly) {
  const stale: string[] = [];
  for (const [file, content] of [...expectedFiles, ...expectedSvgs]) {
    if (!existsSync(file) || readFileSync(file, 'utf8') !== content) {
      stale.push(file);
    }
  }
  if (existsSync(svgDir)) {
    for (const entry of readdirSync(svgDir)) {
      const full = join(svgDir, entry);
      if (entry.endsWith('.svg') && !expectedSvgs.has(full)) {
        stale.push(`${full} (extra)`);
      }
    }
  }
  if (stale.length > 0) {
    process.stderr.write(
      `Icons are out of date (${stale.length} file(s)). Run pnpm icons:build.\n${stale.slice(0, 10).join('\n')}\n`,
    );
    process.exit(1);
  }
  process.stdout.write(`icons:check ok (${sorted.length} glyphs)\n`);
} else {
  for (const [file, content] of expectedFiles) {
    writeFileSync(file, content, 'utf8');
  }
  rmSync(svgDir, { recursive: true, force: true });
  mkdirSync(svgDir, { recursive: true });
  for (const [file, content] of expectedSvgs) {
    writeFileSync(file, content, 'utf8');
  }
  process.stdout.write(`generated ${sorted.length} Caustic icons (src + svg/)\n`);
}
