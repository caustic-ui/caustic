// One walk over the JSX for the rules that compare an element with what is around it (disclosure.ts, layout.ts, type-roles.ts).
import ts from 'typescript';
import { checkFoldThreshold, checkSignalBudget } from './disclosure.ts';
import type { JsxHost } from './jsx.ts';
import { checkLayout } from './layout.ts';
import { typeRoleCounter } from './type-roles.ts';

export function checkComposition(host: JsxHost): void {
  const typeRoles = typeRoleCounter(host);
  const visit = (n: ts.Node): void => {
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const exp = host.resolveTag(n.tagName);
      checkFoldThreshold(n, exp, host);
      typeRoles.see(n);
      checkLayout(n, exp, host);
    }
    if (ts.isJsxElement(n) || ts.isJsxFragment(n)) checkSignalBudget(n, host);
    ts.forEachChild(n, visit);
  };
  visit(host.sf);
  typeRoles.finish();
}
