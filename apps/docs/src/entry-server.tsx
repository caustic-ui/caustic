import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './app.tsx';
import { componentIds, foundationPages } from './data.ts';
import { type Route } from './router.ts';
import { metaForRoute, type PageMeta } from './seo.ts';

export interface PrerenderResult {
  readonly html: string;
  readonly meta: PageMeta;
}

export function getAllPrerenderRoutes(): Route[] {
  return [
    { page: 'home' },
    { page: 'install' },
    { page: 'showcase' },
    { page: 'icons' },
    { page: 'agents' },
    { page: 'design-language' },
    { page: 'principles' },
    { page: 'changelog' },
    ...foundationPages.map((p): Route => ({ page: 'foundation', slug: p.slug })),
    ...componentIds.map((id): Route => ({ page: 'component', id })),
  ];
}

export function renderRoute(route: Route): PrerenderResult {
  const html = renderToString(
    <StrictMode>
      <App initialRoute={route} />
    </StrictMode>,
  );
  return { html, meta: metaForRoute(route) };
}
