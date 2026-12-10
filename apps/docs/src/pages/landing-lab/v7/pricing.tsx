import { useState, type FormEvent, type JSX } from 'react';
import { ArrowRight, Check } from '@caustic-ui/icons';
import { hrefFor, navigate } from '../../../router.ts';
import { openPricing, scrollToId } from '../v4/chrome.tsx';
import { BESPOKE, EDITIONS } from '../v4/editions.ts';

/*
 * Pricing on the v7 landing page, as a full section: the four editions with
 * what each includes, the founding waitlist, then the Bespoke row.
 *
 * The include lines are the ones in v4/editions.ts. The status wording is
 * v6's: Core is available, the two paid editions are not on sale yet, Bespoke
 * is open. Each price stands alone, with no second price beside it.
 */

type EditionAction = 'install' | 'waitlist' | 'bespoke';

interface Line {
  readonly text: string;
  /** A price of its own, for the Bespoke packages. */
  readonly value?: string;
}

export interface EditionV7 {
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
export const EDITIONS_V7: readonly EditionV7[] = [
  {
    name: 'Core',
    price: '$0',
    term: 'MIT open source',
    status: 'Available now',
    open: true,
    summary: CORE.summary,
    // v4 counts 55 primitives. The site counts the public components (data.ts componentIds; prerender.ts checks the figure), so the line says that.
    lines: CORE.lines.map((line) => (line.text === '55 core primitives' ? { text: '89 components' } : line)),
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

function run(action: EditionAction): void {
  if (action === 'install') navigate(hrefFor.install);
  else if (action === 'waitlist') scrollToId('waitlist');
  else openPricing('bespoke');
}

export function EditionsV7(): JSX.Element {
  return (
    <div className="cx7-eds">
      {EDITIONS_V7.map((edition) => (
        <article key={edition.name} className="cx7-ed">
          <div className="cx7-ed-top">
            <h3 className="cx7-ed-name">{edition.name}</h3>
            <span className="cx7-ed-status cx-mono" data-open={edition.open ? '' : undefined}>
              {edition.status}
            </span>
          </div>
          <p className="cx7-ed-price">{edition.price}</p>
          <p className="cx7-ed-term">{edition.term}</p>
          <p className="cx7-ed-summary">{edition.summary}</p>
          <ul className="cx7-ed-lines">
            {edition.lines.map((line) => (
              <li key={line.text}>
                <span>{line.text}</span>
                {line.value ? <span className="cx7-ed-value">{line.value}</span> : null}
              </li>
            ))}
          </ul>
          <div className="cx7-ed-foot">
            <button
              type="button"
              className={`cx-btn cx-btn-sm ${edition.action === 'install' ? 'cx-btn-solid' : 'cx-btn-quiet'}`}
              onClick={() => run(edition.action)}
            >
              {edition.cta}
            </button>
            {edition.brief ? (
              <button type="button" className="cx-textlink" onClick={() => openPricing('paperwork')}>
                Expense brief
              </button>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}

/* ── Founding waitlist ───────────────────────────────────────────────────────
 * A copy of v6's, without its eyebrow. It is a design comp: nothing is sent.
 */
const WANTS: readonly string[] = [
  'Dashboards and analytics',
  'Settings and billing',
  'Agent workspaces',
  'Auth and onboarding',
  'Tables and data views',
  'Marketing pages',
] as const;

export function WaitlistV7(): JSX.Element {
  const [email, setEmail] = useState('');
  const [wants, setWants] = useState<readonly string[]>([]);
  const [done, setDone] = useState(false);

  const toggle = (want: string): void => {
    setWants((current) => (current.includes(want) ? current.filter((item) => item !== want) : [...current, want]));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    // Design comp: the waitlist endpoint is not wired. Nothing leaves the page;
    // the email and the tags stay in component state and only the local
    // confirmation below is shown.
    setDone(true);
  };

  return (
    <div className="cx6-wait cx7-wait" id="waitlist">
      <div className="cx6-wait-copy">
        <h3>
          Join the founding waitlist. <span>Pick your screens first.</span>
        </h3>
        <p>One email when the paid editions open, with no payment and no account today.</p>
      </div>

      {done ? (
        <div className="cx6-wait-done" role="status">
          <span className="cx6-wait-tick" aria-hidden="true">
            <Check size={14} />
          </span>
          <div>
            <p>Noted{wants.length > 0 ? `, with ${wants.length} ${wants.length === 1 ? 'request' : 'requests'}` : ''}.</p>
            <p className="cx6-wait-small">
              This page is a preview and the waitlist is not connected yet, so nothing was sent or stored.
            </p>
          </div>
          <button type="button" className="cx-textlink" onClick={() => setDone(false)}>
            Edit
          </button>
        </div>
      ) : (
        <form className="cx6-wait-form" onSubmit={onSubmit}>
          <fieldset className="cx6-wait-tags">
            <legend>Which screens do you want first?</legend>
            <div>
              {WANTS.map((want) => (
                <button
                  key={want}
                  type="button"
                  className="cx6-want"
                  aria-pressed={wants.includes(want)}
                  onClick={() => toggle(want)}
                >
                  {want}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="cx6-wait-row">
            <label className="cx-sr" htmlFor="cx7-wait-email">
              Work email
            </label>
            <input
              id="cx7-wait-email"
              className="cx6-wait-input"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@company.com"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <button type="submit" className="cx-btn cx-btn-solid">
              Join Waitlist
              <ArrowRight size={14} />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/** The row that leads from the editions to Bespoke. */
export function BespokeBridge(): JSX.Element {
  return (
    <div className="cx-bridge cx7-bridge">
      <p>
        Want it unmistakably yours? <span>We adapt the whole system to your brand. Bespoke starts at $2,400+.</span>
      </p>
      <button type="button" className="cx-arrow-link" onClick={() => openPricing('bespoke')}>
        <span className="cx-arrow-ring" aria-hidden="true">
          <ArrowRight size={14} />
        </span>
        See Bespoke
      </button>
    </div>
  );
}
