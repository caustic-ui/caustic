// Markdown context files for agents, generated from the slim Catalog bundle:
// guide.md (plus shared AGENT_HEADER and renderComponentApi helpers).
import type { Catalog, CatalogComponent, CatalogProp } from '../../schema/catalog.schema.ts';
import { CORE_DESIGN_CONSTITUTION } from '../../generated/grammar/constitution.ts';

const link = (label: string, path: string) => `[${label}](${path})`;
const code = (s: string) => `\`${s}\``;
const isNumericString = (v: string): boolean => /^-?\d+(?:\.\d+)?$/.test(v);
const fmtValueToken = (v: string): string => (isNumericString(v) ? JSON.stringify(v) : v);
const fmtValues = (values: string[], dflt?: string): string =>
  values.map((v) => (v === dflt ? `${fmtValueToken(v)}*` : fmtValueToken(v))).join(', ');
const fmtDefault = (v: unknown) => (typeof v === 'string' ? v : JSON.stringify(v));
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

/** The top of `caustic init` instruction blocks, derived from CORE_DESIGN_CONSTITUTION. */
export const AGENT_HEADER: string[] = [
  '## For agents',
  '',
  'Read this before you write code with Caustic.',
  '',
  `1. **Plan first.** Start with ${code('npx @caustic-ui/cli plan "<requirement>"')}: a frame when the request needs one, the sections, and for every slot what to put there and why. ${code('npx @caustic-ui/cli find "<need>"')} ranks components for one place, and ${code('npx @caustic-ui/cli discover')} lists everything. Run ${code('npx @caustic-ui/cli info')} once at the start of a session for installed versions.`,
  `2. **Inspect full component + sub-part contracts.** Run ${code('npx @caustic-ui/cli show <id> --depth api')} before writing JSX so every root and compound part prop, variant, and default is verified.`,
  `3. **Describe the need as a task, not as a widget name**, then compare candidates using "When not to use" (${code('consider')}). See ${link('Choosing', 'guide.md#choosing')}.`,
  `4. **Follow the Design Constitution & token utilities only** (never literal colors/lengths or ${code('dark:')} variants; token values are via ${code('npx @caustic-ui/cli tokens --values')} and ${link('grammar.md', 'grammar.md')}):`,
  ...CORE_DESIGN_CONSTITUTION.map((rule) => `   - ${rule}`),
  `5. **Check your work.** Run ${code('npx @caustic-ui/cli check <files>')} and fix every error (and review warnings — keep bespoke token-styled elements when they fit the screen better than forcing an ill-fitting widget). Then run ${code('npx @caustic-ui/cli audit <url>')} on the running app: it measures row alignment, resize handles, focus rings, nested outlines, hidden navigation and colour area in both themes. Look yourself only at what it does not measure: spacing by meaning, wrapped text, hover, empty and error states (${link('Checking', 'guide.md#checking')}).`,
];

export function guideMd(catalog: Catalog): string {
  return [
    '# Caustic guide',
    '',
    '> How to choose a component, fit it into a screen and check the result.',
    '',
    '## Choosing',
    '',
    catalog.guide.choosing.replace(/^### /gm, '#### '),
    '',
    '## Adapting',
    '',
    catalog.guide.adapting.replace(/^### /gm, '#### '),
    '',
    '## Checking',
    '',
    catalog.guide.checking.replace(/^### /gm, '#### '),
    '',
  ]
    .join('\n')
    .replace('#### When no component fits', '### When no component fits');
}

function propLine(name: string, p: CatalogProp): string {
  const dfltStr = p.default !== undefined ? fmtDefault(p.default) : undefined;
  const type = p.values
    ? fmtValues(p.values, typeof p.default === 'string' ? p.default : undefined)
    : p.type;
  const dflt = !p.values && dfltStr !== undefined ? `, default ${code(dfltStr)}` : '';
  const flags = `${p.required ? ', required' : ''}${p.deprecated ? ', deprecated' : ''}`;
  const desc = p.description ? ` ${oneLine(p.description)}` : '';
  return `- ${code(name)}: ${code(type)}${dflt}${flags}.${desc}`;
}

/** The checks that belong to one component, then the shared ones. */
export function componentChecks(c: CatalogComponent): string[] {
  const out: string[] = [];
  if (c.labelRequired)
    out.push('Give it an accessible name: a visible label, `aria-label` or `aria-labelledby`.');
  const nested = c.parts.filter((p) => p.parent);
  if (nested.length)
    out.push(
      `Place each part inside its parent: ${nested.map((p) => `${code(p.name)} in ${code(p.parent ?? '')}`).join(', ')}.`,
    );
  if (c.flags.floating) out.push('It floats: use one elevation shadow and no extra edge line.');
  if (c.flags.field) out.push('It owns its focus look: do not add a focus ring around it.');
  const rootProps = c.exportProps[c.name] ?? {};
  const deprecated = Object.entries(rootProps)
    .filter(([, p]) => p.deprecated)
    .map(([k]) => k);
  if (deprecated.length)
    out.push(`Do not use the deprecated props ${deprecated.map(code).join(', ')}.`);
  out.push(
    `Run ${code('npx @caustic-ui/cli check <file>')} after you write the code and fix every error.`,
  );
  return out;
}

/** Pure API reference lines (metadata, root props, parts & sub-part props, accessibility) for component prompts. */
export function renderComponentApi(c: CatalogComponent): string[] {
  const L: string[] = [
    `- Import: ${code(c.import)}`,
    `- Id: ${code(c.id)}, category ${c.category}, scope ${code(c.scope)}`,
    ...(c.keywords.length ? [`- Also known as: ${c.keywords.join(', ')}`] : []),
    '',
  ];

  const rootProps = Object.entries(c.exportProps[c.name] ?? {});
  if (rootProps.length) {
    L.push(`## Props of ${code(c.name)}`, '', ...rootProps.map(([k, p]) => propLine(k, p)), '');
  }

  if (c.functions?.length) {
    L.push('## Imperative API', '');
    for (const fn of c.functions) {
      L.push(`- ${code(fn.signature)}${fn.description ? ` ${oneLine(fn.description)}` : ''}`);
      for (const member of Object.values(fn.members ?? {})) {
        L.push(
          `- ${code(member.signature)}${member.description ? ` ${oneLine(member.description)}` : ''}`,
        );
      }
      if (fn.options && Object.keys(fn.options).length > 0) {
        L.push(
          '',
          `### ${fn.optionsType ? code(fn.optionsType) : `Options of ${code(fn.name)}()`}`,
          '',
          ...Object.entries(fn.options).map(([k, p]) => propLine(k, p)),
        );
      }
    }
    L.push('');
  }

  const subParts = Object.entries(c.exportProps).filter(
    ([exp, props]) => exp !== c.name && Object.keys(props).length > 0,
  );
  const partMap = new Map(c.parts.map((p) => [p.name, p]));
  if (c.parts.length > 0 || subParts.length > 0) {
    L.push('## Parts & Sub-part Props', '');
    for (const p of c.parts) {
      if (p.name === c.name) continue;
      L.push(
        `- ${code(p.name)}${p.parent ? ` (inside ${code(p.parent)})` : ''}${p.slot && !p.required ? ', optional' : ''}.${p.description ? ` ${oneLine(p.description)}` : ''}`,
      );
    }
    for (const [exp, props] of subParts) {
      const meta = partMap.get(exp);
      L.push(
        '',
        `### ${code(exp)}${meta?.parent ? ` (inside ${code(meta.parent)})` : ''}`,
        '',
        ...Object.entries(props).map(([k, p]) => propLine(k, p)),
      );
    }
    L.push('');
  }

  if (c.labelRequired) {
    L.push(
      '## Accessibility requirement',
      '',
      '- Needs an accessible name: a visible label, `aria-label`, or `aria-labelledby`.',
      '',
    );
  }

  return L;
}

/** Context markdown files shipped under generated/contexts/ (grammar.md is added by build). */
export function markdownFiles(catalog: Catalog): Map<string, string> {
  return new Map([['guide.md', guideMd(catalog)]]);
}
