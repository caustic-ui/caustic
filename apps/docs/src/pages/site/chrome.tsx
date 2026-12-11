import { useEffect, useState, type JSX, type ReactNode } from 'react';
import { Check, Copy } from '@caustic-ui/icons';
import { hrefFor, navigate, SITE_NAV, type SiteNavItem } from '../../router.ts';
import { CausticMark } from '../../brand.tsx';
import { GITHUB_URL, Logo, NPM_URL } from './logo.tsx';

/* The parts the product pages share: the URLs, the navigation, the footer and the heading, and the helpers they use. */

const INSTALL = 'npx @caustic-ui/cli init';

export function scrollToId(id: string): void {
  const node = document.getElementById(id);
  if (!node) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  node.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

/** An anchor to land on once the pricing page has rendered. */
let pendingAnchor: string | null = null;

export function takePendingAnchor(): string | null {
  const anchor = pendingAnchor;
  pendingAnchor = null;
  return anchor;
}

export function openPricing(anchor?: string): void {
  if (window.location.pathname === hrefFor.pricing) {
    if (anchor) scrollToId(anchor);
    return;
  }
  pendingAnchor = anchor ?? null;
  navigate(hrefFor.pricing);
}

export function CopyLine(): JSX.Element {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);
  return (
    <button
      type="button"
      className="cx-copy"
      data-copied={copied ? '' : undefined}
      onClick={() => {
        void navigator.clipboard.writeText(INSTALL).then(
          () => setCopied(true),
          () => setCopied(false),
        );
      }}
    >
      <span className="cx-copy-prompt" aria-hidden="true">
        $
      </span>
      <span className="cx-copy-text">{INSTALL}</span>
      <span className="cx-copy-icon" aria-hidden="true">
        {copied ? <Check size={13} /> : <Copy size={13} />}
      </span>
      <span className="cx-sr" role="status">
        {copied ? 'Copied' : ''}
      </span>
    </button>
  );
}

export const SITE_HREF: { readonly landing: string; readonly theme: string; readonly pricing: string } = {
  landing: hrefFor.site,
  theme: hrefFor.customize,
  pricing: hrefFor.pricing,
};

/** The page a component is rendered on. 'none' is a page outside the navigation, such as the not-found page. */
export type SitePage = 'product' | 'theme' | 'pricing' | 'none';

/** Follow a navigation item. The item of the page itself scrolls instead of navigating. */
function go(item: SiteNavItem, current: SitePage): void {
  if (item.id === current) {
    if (item.id === 'product') scrollToId('toolkit');
    else window.scrollTo({ top: 0 });
  } else if (item.id === 'pricing') openPricing();
  else navigate(item.href);
}

function goHome(current: SitePage): void {
  if (current === 'product') window.scrollTo({ top: 0 });
  else navigate(SITE_HREF.landing);
}

/** The site navigation: four items and one button. */
export function SiteNav({ current }: { current: SitePage }): JSX.Element {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="cx-nav" data-scrolled={scrolled ? '' : undefined}>
      {/* The first stop of the keyboard: it shows on focus and jumps past the navigation to the page's main#top. */}
      <a className="cx-skip" href="#top">
        Skip to content
      </a>
      <div className="cx-wrap cx-nav-row">
        <a
          className="cx-brandmark"
          href={SITE_HREF.landing}
          onClick={(event) => {
            event.preventDefault();
            goHome(current);
          }}
        >
          <CausticMark size={20} />
          <span>Caustic</span>
        </a>
        <nav className="cx-nav-links" aria-label="Site">
          {SITE_NAV.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={item.id === current ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                go(item, current);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="cx-nav-end">
          <button type="button" className="cx-btn cx-btn-solid cx-btn-sm" onClick={() => navigate(hrefFor.install)}>
            Start Free
          </button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ current }: { current: SitePage }): JSX.Element {
  return (
    <footer className="cx-wrap cx-footer">
      <a
        className="cx-brandmark"
        href={SITE_HREF.landing}
        onClick={(event) => {
          event.preventDefault();
          goHome(current);
        }}
      >
        <CausticMark size={16} />
        <span>Caustic</span>
      </a>
      <nav className="cx-footer-links" aria-label="Site and project links">
        {SITE_NAV.map((item) => (
          <a
            key={item.id}
            href={item.href}
            aria-current={item.id === current ? 'page' : undefined}
            onClick={(event) => {
              event.preventDefault();
              if (item.id === current) window.scrollTo({ top: 0 });
              else go(item, current);
            }}
          >
            {item.label}
          </a>
        ))}
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">
          <Logo name="github" size={14} />
          GitHub
        </a>
        <a href={NPM_URL} target="_blank" rel="noreferrer">
          <Logo name="npm" size={14} />
          npm
        </a>
      </nav>
    </footer>
  );
}

/**
 * The one heading pattern of the site: a two-tone headline, the claim in ink and the
 * continuation in grey, with one sentence under it. No index and no label.
 */
export function Heading({
  lead,
  rest,
  level = 2,
  id,
  children,
}: {
  lead: string;
  rest: string;
  /** 1 for the page title of a tool page, 3 for a heading inside a band. */
  level?: 1 | 2 | 3;
  id?: string;
  children: ReactNode;
}): JSX.Element {
  const title = (
    <>
      {lead} <span>{rest}</span>
    </>
  );
  return (
    <header className="cx-head" data-level={level}>
      {level === 1 ? (
        <h1 className="cx-h2" id={id}>
          {title}
        </h1>
      ) : level === 3 ? (
        <h3 className="cx-head-sm" id={id}>
          {title}
        </h3>
      ) : (
        <h2 className="cx-h2" id={id}>
          {title}
        </h2>
      )}
      <p className="cx-lede">{children}</p>
    </header>
  );
}
