import { useEffect, useState, type JSX, type ReactNode } from 'react';
import { Check, Copy } from '@caustic-ui/icons';
import { hrefFor, navigate } from '../../../router.ts';
import { CausticMark } from '../../../brand.tsx';
import { GITHUB_URL, Logo, NPM_URL } from './sections.tsx';

/* The parts the landing page and the pricing page share: navigation, footer, section heading, install line. */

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

/** A section heading in two tones: the claim in ink, the continuation in grey. */
export function Heading({
  index,
  label,
  lead,
  rest,
  children,
}: {
  index: string;
  label: string;
  lead: string;
  rest: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <header className="cx-head">
      <div className="cx-head-tag">
        <span className="cx-dim">{index}</span> {label}
      </div>
      <div className="cx-head-main">
        <h2 className="cx-h2">
          {lead} <span>{rest}</span>
        </h2>
        <p className="cx-lede">{children}</p>
      </div>
    </header>
  );
}

type NavItem = 'product' | 'showcase' | 'docs' | 'pricing';

const NAV: readonly { readonly id: NavItem; readonly label: string; readonly href: string }[] = [
  { id: 'product', label: 'Product', href: hrefFor.labV4 },
  { id: 'showcase', label: 'Showcase', href: hrefFor.showcase },
  { id: 'docs', label: 'Docs', href: hrefFor.install },
  { id: 'pricing', label: 'Pricing', href: hrefFor.pricing },
] as const;

export function SiteNav({ current }: { current: NavItem }): JSX.Element {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (item: NavItem, href: string): void => {
    if (item === 'pricing') openPricing();
    else if (item === 'product' && current === 'product') scrollToId('toolkit');
    else navigate(href);
  };

  return (
    <header className="cx-nav" data-scrolled={scrolled ? '' : undefined}>
      <div className="cx-wrap cx-nav-row">
        <a
          className="cx-brandmark"
          href={hrefFor.labV4}
          onClick={(event) => {
            event.preventDefault();
            if (current === 'product') window.scrollTo({ top: 0 });
            else navigate(hrefFor.labV4);
          }}
        >
          <CausticMark size={20} />
          <span>Caustic</span>
        </a>
        <nav className="cx-nav-links" aria-label="Site">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={item.id === current && item.id !== 'product' ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                go(item.id, item.href);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="cx-nav-end">
          <a className="cx-nav-icon" href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="Caustic on GitHub">
            <Logo name="github" size={18} />
          </a>
          <button type="button" className="cx-btn cx-btn-solid cx-btn-sm" onClick={() => openPricing('editions')}>
            Get Founding Edition
          </button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter(): JSX.Element {
  return (
    <footer className="cx-wrap cx-footer">
      <span className="cx-brandmark">
        <CausticMark size={16} />
        <span>Caustic</span>
      </span>
      <span className="cx-dim">React 19 · Tailwind v4 · MIT core</span>
      <nav className="cx-footer-links" aria-label="Project links">
        <a
          href={hrefFor.install}
          onClick={(event) => {
            event.preventDefault();
            navigate(hrefFor.install);
          }}
        >
          Docs
        </a>
        <a
          href={hrefFor.pricing}
          onClick={(event) => {
            event.preventDefault();
            openPricing();
          }}
        >
          Pricing
        </a>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">
          <Logo name="github" size={14} />
          GitHub
        </a>
        <a href={NPM_URL} target="_blank" rel="noreferrer">
          <Logo name="npm" size={14} />
          npm
        </a>
      </nav>
      <span className="cx-dim">Sold direct. Never discounted.</span>
    </footer>
  );
}
