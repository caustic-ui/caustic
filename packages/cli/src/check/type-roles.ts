// type-role-count (TL3): one region with more text roles than two pairings need. A role counts when an element states it for
// every state and width. Text inside components is not seen, so the real number is never lower than the reported one.
import ts from 'typescript';
import { TYPE_ROLE_NAMES, TYPE_ROLES_PER_REGION } from '@caustic-ui/catalog';
import { guardsCompatible, pathGuard, type Guard } from './exclusive.ts';
import { classesOf, isIntrinsic, plainUtilities, type JsxHost, type Opening } from './jsx.ts';

const REGION_TAGS = new Set(['section', 'article', 'aside', 'header', 'footer', 'form', 'nav']);
const REGION_EXPORTS = new Set(['Card', 'CardHeader', 'CardFooter', 'WellCard', 'WellCardPanel']);
/** The interface roles. Code roles name a voice (a command, a path), not a level of the hierarchy. */
const ROLES: ReadonlySet<string> = new Set(TYPE_ROLE_NAMES.filter((r) => !r.startsWith('code')));

const isRegion = (o: Opening, host: JsxHost): boolean => {
  const exp = host.resolveTag(o.tagName);
  if (exp !== undefined) return REGION_EXPORTS.has(exp) || host.isFloating(exp);
  return isIntrinsic(o) && REGION_TAGS.has(o.tagName.getText(host.sf));
};

/** The nearest region around an element in the same JSX tree. */
function regionOf(o: Opening, host: JsxHost): ts.JsxElement | undefined {
  const own = ts.isJsxOpeningElement(o) ? o.parent : o;
  for (let n: ts.Node | undefined = own.parent; n; n = n.parent) {
    if (ts.isJsxElement(n) && isRegion(n.openingElement, host)) return n;
    if (ts.isFunctionDeclaration(n) || ts.isSourceFile(n)) return undefined;
  }
  return undefined;
}

type Use = { role: string; o: Opening; guard: Guard };

/** The largest set of different roles that can show at the same time, in source order. */
function together(uses: readonly Use[]): Use[] {
  const roles = [...new Set(uses.map((u) => u.role))];
  let best: Use[] = [];
  const search = (at: number, chosen: Use[]): void => {
    if (chosen.length > best.length) best = chosen;
    const role = roles[at];
    if (role === undefined || chosen.length + roles.length - at <= best.length) return;
    for (const use of uses)
      if (use.role === role && chosen.every((c) => guardsCompatible(c.guard, use.guard)))
        search(at + 1, [...chosen, use]);
    search(at + 1, chosen);
  };
  search(0, []);
  return best.toSorted((a, b) => a.o.pos - b.o.pos);
}

/** Collects the roles during the walk; `finish` reports the regions that have too many. */
export function typeRoleCounter(host: JsxHost): { see: (o: Opening) => void; finish: () => void } {
  const regions = new Map<ts.JsxElement, Use[]>();
  return {
    see(o) {
      const classes = classesOf(o);
      if (!classes.known) return;
      const role = plainUtilities(classes.value)
        .findLast((u) => u.startsWith('text-') && ROLES.has(u.slice('text-'.length)))
        ?.slice('text-'.length);
      const region = role === undefined ? undefined : regionOf(o, host);
      if (role === undefined || !region) return;
      const element = ts.isJsxOpeningElement(o) ? o.parent : o;
      const uses = regions.get(region) ?? [];
      const guard = pathGuard(element, region);
      // The same role under the same conditions adds nothing.
      if (!uses.some((u) => u.role === role && u.guard.length === 0)) uses.push({ role, o, guard });
      regions.set(region, uses);
    },
    finish() {
      for (const [region, uses] of regions) {
        const shown = together(uses);
        const extra = shown[TYPE_ROLES_PER_REGION];
        if (!extra) continue;
        const list = shown.map((u) => `text-${u.role}`).join(', ');
        host.report(
          'type-role-count',
          extra.o.getStart(host.sf),
          extra.o.getText(host.sf),
          `<${region.openingElement.tagName.getText(host.sf)}> shows ${shown.length} text roles at once (${list}).`,
          `Use at most ${TYPE_ROLES_PER_REGION} in one region: pick one pairing for the title and one for the content (npx @caustic-ui/cli grammar typography), and tell the rest apart by ink.`,
        );
      }
    },
  };
}
