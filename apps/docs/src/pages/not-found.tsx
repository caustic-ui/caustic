import { type JSX } from 'react';
import { SITE_NAV } from '../router.ts';
import { NOT_FOUND_DESCRIPTION } from '../routes.tsx';
import { Page, PageHeader } from '../ui.tsx';

/*
 * The page for an address under /docs/ that leads nowhere, inside the docs
 * shell: an unknown path, or a component or foundation page that does not exist.
 * Every other address gets the site version (landing-lab/v7/not-found.tsx).
 */
export function DocsNotFoundPage(): JSX.Element {
  return (
    <Page>
      <PageHeader title="Page not found" lead={NOT_FOUND_DESCRIPTION} />
      <nav aria-label="Pages" className="flex flex-wrap gap-16 font-ui text-body">
        {SITE_NAV.map((item) => (
          <a key={item.id} className="text-text underline underline-offset-2" href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
    </Page>
  );
}
