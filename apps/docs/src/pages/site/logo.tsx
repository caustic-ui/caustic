import { type CSSProperties, type JSX } from 'react';
import { BASE_URL } from '../../router.ts';

export const GITHUB_URL = 'https://github.com/caustic-ui/caustic';
export const NPM_URL = 'https://www.npmjs.com/package/@caustic-ui/react';

/* ── Logos ───────────────────────────────────────────────────────────────────
 * Third-party marks are drawn as a single ink silhouette through a CSS mask,
 * so every logo sits in the page's one colour.
 */
export function logoUrl(name: string): string {
  return `${BASE_URL}landing/logos/${name}.svg`;
}

export function Logo({ name, size = 18 }: { name: string; size?: number }): JSX.Element {
  const style: CSSProperties = { width: size, height: size, maskImage: `url(${logoUrl(name)})` };
  return <span className="cx-logo" style={style} aria-hidden="true" />;
}
