// The prompt `npx @caustic-ui/cli prompt <id>` prints and the documentation site's "Copy prompt" button copies.
// Pure over the catalog and optional source files (no node:* imports so browser builds bundle it directly).
import type { Catalog, CatalogComponent } from '../../schema/catalog.schema.ts';
import { CORE_DESIGN_CONSTITUTION } from '../../generated/grammar/constitution.ts';
import { componentChecks, renderComponentApi } from './catalog-to-context.emitter.ts';

export type SourceFile = { path: string; content: string };
export type PromptOptions = {
  /** The component's source files. Omitted: the prompt says how to get the source instead of including it. */
  source?: SourceFile[];
  /** Output command style: 'cli' (default) prints npx @caustic-ui/cli commands; 'mcp' prints MCP tool names. */
  mode?: 'cli' | 'mcp';
};
export type Prompt = { kind: 'component'; id: string; text: string };

const fence = (lang: string, body: string) => {
  const longest = Math.max(2, ...[...body.matchAll(/`+/g)].map((m) => m[0].length));
  const ticks = '`'.repeat(longest + 1);
  return `${ticks}${lang}\n${body.replace(/\n$/, '')}\n${ticks}`;
};
const langOf = (path: string) =>
  path.endsWith('.tsx') ? 'tsx' : path.endsWith('.ts') ? 'ts' : path.endsWith('.css') ? 'css' : '';

const pkgTag = (version: string): string => (version.includes('-') ? '@next' : '');

function beforeSection(mode: 'cli' | 'mcp', tag: string): string[] {
  const cli = `npx @caustic-ui/cli${tag}`;
  const infoCmd = mode === 'mcp' ? '`info`' : `\`${cli} info\``;
  const verifyCmd =
    mode === 'mcp'
      ? '`component_info` and `tokens`'
      : `\`${cli} show <id> --depth api\` and \`${cli} tokens\``;
  return [
    '## Before you start',
    '',
    `- Run ${infoCmd}. It lists installed Caustic packages; if \`@caustic-ui/react\` and Tailwind 4 setup are missing, stop and tell the user.`,
    '- Read how this project is organized first and follow its file layout, imports, and screen conventions.',
    '- Follow the Caustic Design Constitution:',
    ...CORE_DESIGN_CONSTITUTION.map((rule) => `  - ${rule}`),
    `- Do not guess names: verify every prop, variant value, and token with ${verifyCmd}.`,
    '',
  ];
}

function keepSection(tag: string): string[] {
  const cli = `npx @caustic-ui/cli${tag}`;
  return [
    '## Do not change',
    '',
    '- Do not override the inner color, padding, type step, or radius of a Caustic component with classes. Choose a `variant`, `size`, or `radius` value, or fill a slot; use `className` only for outer width or grid position.',
    '- Do not write literal colors or lengths, a `dark:` variant, or an alpha modifier on a token color.',
    '- Do not add duplicate keyboard handling, focus rings, or accessible names that the component already provides.',
    `- Do not edit \`node_modules\` or unrelated global styles; if you copied source with \`${cli} add\`, preserve its \`data-slot\` names, exports, and token utilities.`,
    '',
  ];
}

function installSection(c: CatalogComponent, tag: string): string[] {
  const cli = `npx @caustic-ui/cli${tag}`;
  return [
    '## Install',
    '',
    'Use one of the two paths. Prefer the first unless the project already copies Caustic source into its own tree.',
    '',
    '1. Import from the package (import `@caustic-ui/react/styles.css` once in your Tailwind CSS v4 entry and configure fonts with `fonts`).',
    '',
    fence('bash', `npm install @caustic-ui/react${tag}\n${cli} fonts`),
    '',
    fence('tsx', c.import),
    '',
    '2. Copy the source into the project and edit it there (`init` writes `caustic.json` once).',
    '',
    fence('bash', `${cli} init\n${cli} add ${c.id} --install`),
    '',
    'Then import it from the path where the command put it.',
    '',
  ];
}

function sourceSection(c: CatalogComponent, opts: PromptOptions, tag: string): string[] {
  const cli = `npx @caustic-ui/cli${tag}`;
  if (!opts.source?.length) {
    return [
      '## Source',
      '',
      `The source is not included in this prompt. Run \`${cli} add ${c.id}\` to copy it into the project, or pass \`--registry <dir>\` to read from a local registry.`,
      '',
    ];
  }
  const out = [
    '## Source',
    '',
    'This is the component as it ships. Read it before you adapt anything.',
    '',
  ];
  for (const f of opts.source) out.push(`### ${f.path}`, '', fence(langOf(f.path), f.content), '');
  return out;
}

function referenceOf(c: CatalogComponent): string[] {
  const lines = renderComponentApi(c).map((line) => line.replace(/^(#+) /, '$1# '));
  return ['## Reference', '', ...lines, ''];
}

export function componentPrompt(
  catalog: Catalog,
  c: CatalogComponent,
  opts: PromptOptions = {},
): string {
  const mode = opts.mode ?? 'cli';
  const tag = pkgTag(catalog.version);
  const cli = `npx @caustic-ui/cli${tag}`;
  const guideRef = mode === 'mcp' ? '`docs({ name: "guide" })`' : `\`${cli} docs guide\``;
  const findRef =
    mode === 'mcp' ? '`find_components({ need: "..." })`' : `\`${cli} find "<need>"\``;
  const checkRef = mode === 'mcp' ? '`check`' : `\`${cli} check\``;
  const L: string[] = [`# Add the Caustic ${c.name} to this project`, '', `Goal: ${c.intent}`, ''];
  L.push(...beforeSection(mode, tag), ...installSection(c, tag));
  L.push('## Fit it into this project', '');
  if (c.guidance.length) {
    L.push(`Notes for ${c.name}:`, '', ...c.guidance.map((g) => `- ${g}`), '');
  }
  L.push(
    `- Adapt from least to most invasive: choose \`variant\` / \`size\` / \`radius\` first, pass content through slots and compound parts, and apply \`className\` only for outer placement (${guideRef} for full adapting rules).`,
    '',
  );
  L.push(...keepSection(tag));
  const alternatives = c.consider.filter((k) => catalog.components[k.id]);
  L.push('## Choose again if it does not fit', '');
  if (alternatives.length) {
    L.push(
      ...alternatives.map((k) => `- Use \`${k.id}\` instead when ${k.when.replace(/\.$/, '')}.`),
    );
  }
  L.push(
    `- If none fit, run ${findRef} or compose primitives from tokens rather than bending a component against its intent.`,
    '',
  );
  L.push(...referenceOf(c));
  const checks = componentChecks(c).map((x) =>
    x.replace(
      '`npx @caustic-ui/cli check <file>`',
      mode === 'mcp' ? '`check`' : `\`${cli} check <file>\``,
    ),
  );
  L.push(
    '## Check before you finish',
    '',
    ...checks.map((x) => `- ${x}`),
    '- Inspect rendered alignment (icons in `1lh` boxes, `items-start` on wrapping rows), single solid primary CTA per band, empty/loading/error states, and both light/dark themes.',
    '',
    `When you report back, say which component you used, anything you stretched past its intent and why, and the result of the last ${checkRef}.`,
    '',
  );
  L.push(...sourceSection(c, opts, tag));
  return `${L.join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd()}\n`;
}

export function promptFor(
  catalog: Catalog,
  id: string,
  opts: PromptOptions = {},
): Prompt | undefined {
  const c = catalog.components[id];
  if (c) return { kind: 'component', id: c.id, text: componentPrompt(catalog, c, opts) };
  return undefined;
}
