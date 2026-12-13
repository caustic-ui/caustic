import { useState, type JSX } from 'react';
import { ArrowRight } from '@caustic-ui/icons';
import { hrefFor } from '../../router.ts';
import { scrollToId } from './chrome.tsx';
import { BESPOKE, EDITIONS, WAITLIST_EMAIL, buildWaitlistMailto } from './editions.ts';

/*
 * Pricing on the landing page, as a full section: the four editions with
 * what each includes, the founding waitlist, then the Bespoke row.
 */

type EditionAction = 'install' | 'waitlist' | 'bespoke';

interface Line {
  readonly text: string;
  /** A price of its own, for the Bespoke packages. */
  readonly value?: string;
}

export interface EditionCard {
  readonly name: string;
  readonly price: string;
  readonly term: string;
  readonly status: string;
  readonly open: boolean;
  readonly summary: string;
  readonly lines: readonly Line[];
  readonly cta: string;
  readonly action: EditionAction;
  readonly brief?: boolean;
}

function source(name: string): { readonly summary: string; readonly lines: readonly Line[] } {
  const edition = EDITIONS.find((item) => item.name === name);
  return {
    summary: edition?.summary ?? '',
    lines: (edition?.lines ?? []).map((text) => ({ text })),
  };
}

const CORE = source('Core');
const INDIVIDUAL = source('Individual');
const STUDIO = source('Studio & Team');

/** The four editions as the site shows them. The structured data of the pricing page reads its offers from here. */
export const EDITION_CARDS: readonly EditionCard[] = [
  {
    name: 'Core',
    price: '$0',
    term: 'MIT open source',
    status: 'Available now',
    open: true,
    summary: CORE.summary,
    lines: CORE.lines,
    cta: 'Start Free',
    action: 'install',
  },
  {
    name: 'Individual',
    price: '$149',
    term: 'One seat, one payment',
    status: 'Coming soon',
    open: false,
    summary: INDIVIDUAL.summary,
    lines: INDIVIDUAL.lines,
    cta: 'Join Waitlist',
    action: 'waitlist',
  },
  {
    name: 'Studio & Team',
    price: '$399',
    term: 'Up to ten seats, one payment',
    status: 'Coming soon',
    open: false,
    summary: STUDIO.summary,
    lines: STUDIO.lines,
    cta: 'Join Waitlist',
    action: 'waitlist',
    brief: true,
  },
  {
    name: 'Bespoke',
    price: '$2,400+',
    term: 'Fixed price per package',
    status: 'Open now',
    open: true,
    summary: source('Bespoke').summary,
    lines: BESPOKE.map((pack) => ({ text: pack.name, value: pack.price })),
    cta: 'See Bespoke',
    action: 'bespoke',
  },
] as const;

export function Editions(): JSX.Element {
  return (
    <div className="cx-eds">
      {EDITION_CARDS.map((edition) => (
        <article key={edition.name} className="cx-ed">
          <div className="cx-ed-top">
            <h3 className="cx-ed-name">{edition.name}</h3>
            <span className="cx-ed-status cx-mono" data-open={edition.open ? '' : undefined}>
              {edition.status}
            </span>
          </div>
          <p className="cx-ed-price">{edition.price}</p>
          <p className="cx-ed-term">{edition.term}</p>
          <p className="cx-ed-summary">{edition.summary}</p>
          <ul className="cx-ed-lines">
            {edition.lines.map((line) => (
              <li key={line.text}>
                <span>{line.text}</span>
                {line.value ? <span className="cx-ed-value">{line.value}</span> : null}
              </li>
            ))}
          </ul>
          <div className="cx-ed-foot">
            {edition.action === 'install' ? (
              <a className="cx-btn cx-btn-sm cx-btn-solid" href={hrefFor.install}>
                {edition.cta}
              </a>
            ) : edition.action === 'bespoke' ? (
              <a className="cx-btn cx-btn-sm cx-btn-quiet" href={`${hrefFor.pricing}#bespoke`}>
                {edition.cta}
              </a>
            ) : (
              <button
                type="button"
                className="cx-btn cx-btn-sm cx-btn-quiet"
                onClick={() => scrollToId('waitlist')}
              >
                {edition.cta}
              </button>
            )}
            {edition.brief ? (
              <a className="cx-textlink" href={`${hrefFor.pricing}#paperwork`}>
                Expense brief
              </a>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}

/* ── Founding waitlist ───────────────────────────────────────────────────────
 * Prefills a direct mailto inquiry to hello@causticui.com; nothing is stored
 * or sent by the page itself.
 */
const WANTS: readonly string[] = [
  'Dashboards and analytics',
  'Settings and billing',
  'Agent workspaces',
  'Auth and onboarding',
  'Tables and data views',
  'Marketing pages',
] as const;

export function Waitlist(): JSX.Element {
  const [wants, setWants] = useState<readonly string[]>([]);

  const toggle = (want: string): void => {
    setWants((current) =>
      current.includes(want) ? current.filter((item) => item !== want) : [...current, want],
    );
  };

  return (
    <div className="cx-wait" id="waitlist">
      <div className="cx-wait-copy">
        <h3>
          Join the founding waitlist. <span>Pick your screens first.</span>
        </h3>
        <p>
          Select the screens you want first and email {WAITLIST_EMAIL}. Opens your mail client —
          nothing is stored on this page.
        </p>
      </div>

      <div className="cx-wait-form">
        <fieldset className="cx-wait-tags">
          <legend>Which screens do you want first? (optional)</legend>
          <div>
            {WANTS.map((want) => (
              <button
                key={want}
                type="button"
                className="cx-want"
                aria-pressed={wants.includes(want)}
                onClick={() => toggle(want)}
              >
                {want}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="cx-wait-row">
          <a className="cx-btn cx-btn-solid" href={buildWaitlistMailto(wants)}>
            Email Founding Waitlist
            <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}

/** The row that leads from the editions to Bespoke. */
export function BespokeBridge(): JSX.Element {
  return (
    <div className="cx-bridge">
      <p>
        Want it unmistakably yours?{' '}
        <span>We adapt the whole system to your brand. Bespoke starts at $2,400+.</span>
      </p>
      <a className="cx-arrow-link" href={`${hrefFor.pricing}#bespoke`}>
        <span className="cx-arrow-ring" aria-hidden="true">
          <ArrowRight size={14} />
        </span>
        See Bespoke
      </a>
    </div>
  );
}
