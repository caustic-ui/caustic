import { useEffect, type JSX } from 'react';
import { ArrowRight, Check } from '@caustic-ui/icons';
import { hrefFor, navigate } from '../../../router.ts';
import { CopyLine, Heading, SiteFooter, SiteNav, scrollToId, takePendingAnchor } from './chrome.tsx';
import { BESPOKE, COMPARE, EDITIONS, TRUST } from './editions.ts';
import { LightField } from './light-field.tsx';
import './landing.css';

/*
 * Everything about buying Caustic on one page: the four editions, what the paid
 * ones add to MIT Core, the Bespoke packages, and the two one-page documents a
 * buyer or their manager asks for.
 */
const JUMPS: readonly { readonly id: string; readonly label: string }[] = [
  { id: 'editions', label: 'Editions' },
  { id: 'pro', label: 'What Pro adds' },
  { id: 'bespoke', label: 'Bespoke' },
  { id: 'paperwork', label: 'License and expense brief' },
] as const;

function Cell({ value }: { value: string }): JSX.Element {
  if (value === 'yes') {
    return (
      <span className="cx-compare-yes">
        <Check size={14} aria-hidden="true" />
        <span className="cx-sr">Included</span>
      </span>
    );
  }
  if (value === 'no') {
    return (
      <span className="cx-compare-no">
        <span aria-hidden="true">–</span>
        <span className="cx-sr">Not included</span>
      </span>
    );
  }
  return <span>{value}</span>;
}

export function PricingPage(): JSX.Element {
  useEffect(() => {
    const anchor = takePendingAnchor();
    if (anchor) scrollToId(anchor);
  }, []);

  const openDocs = (): void => navigate(hrefFor.install);

  return (
    <div className="cx" data-theme="dark">
      <SiteNav current="pricing" />

      <main id="top">
        <section className="cx-wrap cx-pagehead">
          <span className="cx-mono cx-dim">Pricing</span>
          <h1 className="cx-h1">
            Pay once. <span>Keep it for good.</span>
          </h1>
          <p className="cx-hero-sub">
            One payment, no subscription, no sales. Start on the free MIT core and move up only when you need to.
          </p>
          <nav className="cx-jumps" aria-label="On this page">
            {JUMPS.map((jump) => (
              <a
                key={jump.id}
                href={`#${jump.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToId(jump.id);
                }}
              >
                {jump.label}
              </a>
            ))}
          </nav>
        </section>

        {/* ── Editions ─────────────────────────────────────────────────────── */}
        <section className="cx-wrap cx-pagesection" id="editions">
          <div className="cx-editions">
            {EDITIONS.map((edition) => (
              <article className="cx-edition" key={edition.name}>
                <h2 className="cx-edition-name">{edition.name}</h2>
                <div className="cx-edition-price">{edition.price}</div>
                <div className="cx-edition-term cx-mono">{edition.term}</div>
                <p className="cx-edition-summary">{edition.summary}</p>
                <ul className="cx-edition-lines">
                  {edition.lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <div className="cx-edition-foot">
                  <button
                    type="button"
                    className={edition.primary ? 'cx-btn cx-btn-solid cx-btn-block' : 'cx-btn cx-btn-quiet cx-btn-block'}
                    onClick={
                      edition.name === 'Core'
                        ? openDocs
                        : edition.name === 'Bespoke'
                          ? () => scrollToId('bespoke')
                          : undefined
                    }
                  >
                    {edition.cta}
                  </button>
                  {edition.aside ? (
                    <button type="button" className="cx-textlink" onClick={() => scrollToId('paperwork')}>
                      {edition.aside} Read the 1-Page Expense Brief
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
          <div className="cx-terms">
            <p>
              One-time payment. No subscription. No seasonal discounts or promo codes. Founding Edition pricing moves
              permanently to $199 and $549 when the second wave of blocks ships.
            </p>
          </div>
        </section>

        {/* ── What Pro adds ────────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="pro">
          <Heading index="01" label="What Pro adds" lead="Core proves it." rest="Pro saves the weeks.">
            Core is the whole foundation. The paid editions add finished blocks, the private registry and seats.
          </Heading>
          <div className="cx-compare" role="table" aria-label="Editions compared">
            <div className="cx-compare-row cx-compare-head" role="row">
              <span role="columnheader" />
              <span role="columnheader">
                Core <small>$0</small>
              </span>
              <span role="columnheader">
                Individual <small>$149</small>
              </span>
              <span role="columnheader">
                Studio &amp; Team <small>$399</small>
              </span>
            </div>
            {COMPARE.map((line) => (
              <div className="cx-compare-row" role="row" key={line.row}>
                <span role="rowheader">{line.row}</span>
                {line.cells.map((value, i) => (
                  <span role="cell" key={i}>
                    <Cell value={value} />
                  </span>
                ))}
              </div>
            ))}
          </div>
          <p className="cx-compare-note">
            Pro blocks cover auth, billing, data tables, observability, agent workflows and launch pages, each with its
            loading, empty and error states built in.
          </p>
        </section>

        {/* ── Bespoke ──────────────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="bespoke">
          <Heading index="02" label="Bespoke" lead="Unmistakably yours." rest="Built on the same foundation.">
            Three fixed packages for teams that have outgrown the defaults. We do the work; you keep the source.
          </Heading>
          <div className="cx-stage cx-bespoke-stage">
            <LightField className="cx-stage-field" focus={[0.8, 0.1]} seed={7} gain={0.6} />
            <div className="cx-bespoke">
              {BESPOKE.map((pack, i) => (
                <article className="cx-pack" key={pack.name}>
                  <span className="cx-mono cx-dim">0{i + 1}</span>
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
          <div className="cx-bridge">
            <p>
              Tell us about the product and the brand. <span>You get a one-page proposal with a fixed price.</span>
            </p>
            <button type="button" className="cx-arrow-link">
              <span className="cx-arrow-ring" aria-hidden="true">
                <ArrowRight size={14} />
              </span>
              Inquire for Bespoke
            </button>
          </div>
        </section>

        {/* ── Paperwork ────────────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="paperwork">
          <Heading index="03" label="Paperwork" lead="One page each." rest="Nothing to negotiate.">
            The license in plain words, and a brief you can forward for approval.
          </Heading>
          <div className="cx-papers">
            {([TRUST.license, TRUST.expense] as const).map((paper) => (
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

        <section className="cx-wrap cx-close">
          <div className="cx-stage cx-close-stage">
            <LightField className="cx-stage-field" focus={[0.5, 0.2]} seed={3} scale={0.7} gain={1.1} />
            <div className="cx-close-copy">
              <h2 className="cx-h2">
                Check it yourself first. <span>The core is free and MIT licensed.</span>
              </h2>
              <CopyLine />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
