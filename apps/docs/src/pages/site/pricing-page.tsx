import { useEffect, type JSX } from 'react';
import { scrollToId, takePendingAnchor } from './chrome.tsx';
import { BESPOKE, TRUST } from './editions.ts';
import { LightField } from './light-field.tsx';
import { BuyerFaq } from './faq.tsx';
import { Heading, SiteFooter, SiteNav } from './chrome.tsx';
import { BespokeBridge, Editions, Waitlist } from './pricing.tsx';
import './site.css';

/*
 * The pricing page, from the same parts as the landing page's pricing section:
 * the four editions, the founding waitlist and the Bespoke row. Under them it
 * adds what the section's buttons point at: the three Bespoke packages
 * (#bespoke) and the two one-page documents (#paperwork), then the questions.
 */

type Paper = (typeof TRUST)['license'];

/**
 * The expense brief with the cost as the site states it: one price, standing alone.
 * The row in editions.ts also names a later price, which the site does not show.
 */
const EXPENSE: Paper = {
  title: TRUST.expense.title,
  rows: TRUST.expense.rows.map(([term, detail]) =>
    term === 'Cost' ? ([term, '$399. One payment, no recurring subscription.'] as const) : ([term, detail] as const),
  ),
};

const PAPERS: readonly Paper[] = [TRUST.license, EXPENSE] as const;

export function PricingPage(): JSX.Element {
  // A button on another page can ask for a section of this one.
  useEffect(() => {
    const anchor = takePendingAnchor();
    if (anchor) scrollToId(anchor);
  }, []);

  return (
    <div className="cx cx-site" data-theme="dark">
      <SiteNav current="pricing" />

      <main id="top" className="cx-pricing">
        {/* ── Editions, with the waitlist and the Bespoke row ──────────────── */}
        <section className="cx-wrap cx-section" id="editions">
          <Heading level={1} lead="Pay once." rest="Start on the free core.">
            Core is open source today. Individual and Studio & Team are one payment each and open with the founding
            waitlist.
          </Heading>
          {/* The edition names are h3, as on the landing page. This names the level between them and the page title. */}
          <h2 className="cx-sr">Editions</h2>
          <Editions />
          <Waitlist />
          <BespokeBridge />
        </section>

        {/* ── Bespoke packages ─────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="bespoke">
          <Heading lead="Unmistakably yours." rest="Built on the same system.">
            Three packages at a fixed price. We do the work and you keep the source.
          </Heading>
          <div className="cx-stage cx-bespoke-stage">
            <LightField className="cx-stage-field" focus={[0.8, 0.1]} seed={7} gain={0.6} />
            <div className="cx-bespoke">
              {BESPOKE.map((pack) => (
                <article className="cx-pack" key={pack.name}>
                  <h3>{pack.name}</h3>
                  <p>{pack.body}</p>
                  <dl>
                    <div>
                      <dt>From</dt>
                      <dd>{pack.price}</dd>
                    </div>
                    <div>
                      <dt>Takes</dt>
                      <dd>{pack.time}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── License and expense brief ────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="paperwork">
          <Heading lead="One page each." rest="Nothing to negotiate.">
            The license in plain words, and a brief you can forward for approval.
          </Heading>
          <div className="cx-papers">
            {PAPERS.map((paper) => (
              <article className="cx-paper" key={paper.title}>
                <h3 className="cx-mono">{paper.title}</h3>
                <dl>
                  {paper.rows.map(([term, detail]) => (
                    <div key={`${term}-${detail}`}>
                      <dt>{term}</dt>
                      <dd>{detail}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </section>

        {/* ── Buyer questions ──────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section cx-faq-band" id="faq">
          <Heading lead="Before you choose." rest="The short answers.">
            Starting with the one most teams ask first.
          </Heading>
          <BuyerFaq />
        </section>
      </main>

      <SiteFooter current="pricing" />
    </div>
  );
}
