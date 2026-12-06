// Optional runner, never part of CI: renders the agent prompt of every brief and, when EVAL_AGENT_CMD is set, runs it.
//   tsx packages/gateway/evals/run.ts <run-dir> [--only id,id] [--briefs file]
// For each brief it writes <run-dir>/<brief-id>/PROMPT.md. If the environment variable EVAL_AGENT_CMD is set, the
// command runs through the shell with the prompt on stdin and the brief directory as the working directory; the agent
// is expected to write its screen files (.tsx) into that directory. Then score the run with score.ts.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBriefs, root, type Brief } from './lib.ts';

const cliBin = join(root, 'packages/cli/src/bin.ts');

function cli(args: string[]): string {
  const r = spawnSync(process.execPath, ['--import', 'tsx', cliBin, ...args], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (r.status !== 0) throw new Error(`caustic ${args.join(' ')} failed: ${r.stderr || r.stdout}`);
  return r.stdout;
}

/** The prompt an agent receives for one brief: the task, the library's own compositional plan, and the rules. */
export function renderPrompt(brief: Brief): string {
  const plan = cli(['plan', brief.requirement]).trim();
  return [
    `# Task: ${brief.id}`,
    '',
    'Build this screen as React code (TypeScript, .tsx) with the component library installed in this project.',
    '',
    '## Requirement',
    '',
    brief.requirement,
    '',
    '## Plan from the library',
    '',
    '```text',
    plan,
    '```',
    '',
    '## Rules',
    '',
    '- Write the screen into this directory, one or more .tsx files, exporting the screen component.',
    '- Use the library components for what they cover; do not rebuild them from raw HTML.',
    '- Run the library check on your files and fix what it reports before you finish.',
    '',
  ].join('\n');
}

export function main(argv: string[]): number {
  const args = [...argv];
  const take = (flag: string): string | undefined => {
    const i = args.indexOf(flag);
    if (i < 0) return undefined;
    const v = args[i + 1];
    args.splice(i, 2);
    return v;
  };
  const only = take('--only')?.split(',');
  const briefsPath = take('--briefs');
  const dir = args[0];
  if (!dir) {
    console.error('usage: run.ts <run-dir> [--only id,id] [--briefs file]');
    return 2;
  }
  const runDir = resolve(dir);
  const agent = process.env.EVAL_AGENT_CMD;
  const briefs = loadBriefs(briefsPath ? resolve(briefsPath) : undefined).filter(
    (b) => !only || only.includes(b.id),
  );
  let failed = 0;
  for (const b of briefs) {
    const dirOfBrief = join(runDir, b.id);
    mkdirSync(dirOfBrief, { recursive: true });
    const prompt = renderPrompt(b);
    writeFileSync(join(dirOfBrief, 'PROMPT.md'), prompt);
    if (!agent) {
      console.log(`${b.id}: prompt written`);
      continue;
    }
    const r = spawnSync(agent, {
      shell: true,
      input: prompt,
      cwd: dirOfBrief,
      encoding: 'utf8',
      stdio: ['pipe', 'inherit', 'inherit'],
    });
    if (r.status !== 0) {
      failed++;
      console.error(`${b.id}: agent command exited ${String(r.status)}`);
    } else console.log(`${b.id}: agent done`);
  }
  if (!agent)
    console.log(
      'EVAL_AGENT_CMD is not set: prompts only. Set it to run an agent, then score the run.',
    );
  return failed ? 1 : 0;
}

if (fileURLToPath(import.meta.url) === process.argv[1])
  process.exitCode = main(process.argv.slice(2));
