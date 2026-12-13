import { type JSX } from 'react';
import { SITE_NAV } from '../../router.ts';
import { NOT_FOUND_DESCRIPTION } from '../../route-paths.ts';
import { Heading, SiteFooter, SiteNav } from './chrome.tsx';
import './site.css';

/*
 * The page for an address that leads nowhere, in the site's chrome: a heading,
 * one sentence and the way back to the four pages of the site navigation.
 * Addresses under /docs/ get the docs version (src/pages/not-found.tsx).
 */
export function NotFound(): JSX.Element {
  return (
    <div className="cx cx-site" data-theme="dark">
      <SiteNav current="none" />

      <main id="top" className="cx-pricing">
        <section className="cx-wrap cx-section">
          <Heading level={1} lead="Page not found." rest="Start again from here.">
            {NOT_FOUND_DESCRIPTION}
          </Heading>
          <nav className="cx-hero-actions" aria-label="Pages">
            {SITE_NAV.map((item) => (
              <a key={item.id} className="cx-btn cx-btn-quiet" href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
        </section>
      </main>

      <SiteFooter current="none" />
    </div>
  );
}
