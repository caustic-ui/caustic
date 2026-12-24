// Tailwind 4 compiler bound to the Caustic theme. Used by G2 to prove that every class
// a component uses resolves to a token-backed utility.
import { compile } from '@tailwindcss/node';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './paths.ts';

let compiler: Awaited<ReturnType<typeof compile>> | null = null;

export async function twCompiler(): Promise<Awaited<ReturnType<typeof compile>>> {
  if (compiler) return compiler;
  const base = join(root, 'packages/react/src');
  const css = readFileSync(join(base, 'styles.css'), 'utf8').replace(/@source[^;]*;/g, '');
  compiler = await compile(css, { base, onDependency() {} });
  return compiler;
}

/** Every class name a stylesheet selects, unescaped (`.hover\:p-16:hover` gives `hover:p-16`). */
function* classNamesIn(css: string): Generator<string> {
  for (const [, name = ''] of css.matchAll(
    /\.((?:\\[0-9a-f]{1,6}\s?|\\[^\n]|[\w-]|[^\0-\x7f])+)/gi,
  ))
    yield name.replace(/\\(?:([0-9a-f]{1,6})\s?|(.))/gi, (_m, hex?: string, char?: string) =>
      hex === undefined ? (char ?? '') : String.fromCodePoint(Number.parseInt(hex, 16)),
    );
}

/** Whether the theme generates a class. The answer never changes in a run, so each class is asked once. */
const generated = new Map<string, boolean>();

/** Returns the classes that produce no CSS (not backed by the Caustic theme). */
export async function unknownClasses(candidates: string[]): Promise<string[]> {
  const all = [...new Set(candidates)];
  const asked = all.filter((c) => !generated.has(c));
  if (asked.length > 0) {
    // build() returns the CSS of every class asked for so far, so one call and one read answer for the whole list.
    const names = new Set(classNamesIn((await twCompiler()).build(asked)));
    for (const c of asked) generated.set(c, names.has(c));
  }
  // Marker classes emit no CSS of their own: group, peer and their named forms (group/card).
  return all.filter((c) => !generated.get(c) && !/^(group|peer)(\/[a-z0-9-]+)?$/.test(c));
}

/** CSS generated for one class, for rule checks (e.g. literal values inside arbitrary utilities). */
export async function cssFor(candidate: string): Promise<string> {
  const c = await twCompiler();
  return c.build([candidate]);
}
