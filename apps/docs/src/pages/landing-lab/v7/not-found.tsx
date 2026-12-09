import { type JSX } from 'react';
import { SITE_NAV } from '../../../router.ts';
import { NOT_FOUND_DESCRIPTION } from '../../../routes.tsx';
import { HeadingV7, SiteFooterV7, SiteNavV7 } from './chrome.tsx';
import '../v4/landing.css';
import '../v6/landing.css';
import './landing.css';

/*
 * The page for an address that leads nowhere, in the site's chrome: a heading,
 * one sentence and the way back to the four pages of the site navigation.
 * Addresses under /docs/ get the docs version (src/pages/not-found.tsx).
 */
export function NotFoundV7(): JSX.Element {
  return (
    <div className="cx cx7" data-theme="dark">
      <SiteNavV7 current="none" />

      <main id="top" className="cx7-pricing">
        <section className="cx-wrap cx7-section">
          <HeadingV7 level={1} lead="Page not found." rest="Start again from here.">
            {NOT_FOUND_DESCRIPTION}
          </HeadingV7>
          <nav className="cx-hero-actions" aria-label="Pages">
            {SITE_NAV.map((item) => (
              <a key={item.id} className="cx-btn cx-btn-quiet" href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
        </section>
      </main>

      <SiteFooterV7 current="none" />
    </div>
  );
}
