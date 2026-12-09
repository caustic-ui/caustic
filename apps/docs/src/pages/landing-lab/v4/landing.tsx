import { useRef, type JSX } from 'react';
import { ArrowRight } from '@caustic-ui/icons';
import { hrefFor, navigate } from '../../../router.ts';
import { CopyLine, Heading, SiteFooter, SiteNav, openPricing } from './chrome.tsx';
import { EDITIONS } from './editions.ts';
import { useFitZoom } from './hooks.ts';
import { LightField } from './light-field.tsx';
import { CausticFigure, PrincipleFigure, type PrincipleKind } from './line-art.tsx';
import { ReleaseConsoleScreen } from './screens/release-console.tsx';
import { AnywhereBand, Faq, HeroChips, LogoBand } from './sections.tsx';
import { ToolkitVignette } from './vignette-toolkit.tsx';
import { AdaptVignette } from './vignette-adapt.tsx';
import { GrammarVignette } from './vignette-grammar.tsx';
import './landing.css';

const PRINCIPLES: readonly { readonly kind: PrincipleKind; readonly name: string; readonly body: string }[] = [
  {
    kind: 'extract',
    name: 'Extract',
    body: 'The judgment behind interfaces people trust, drawn out as repeatable patterns.',
  },
  {
    kind: 'codify',
    name: 'Codify',
    body: 'Principles, a design language and a catalog that people and coding agents both read.',
  },
  {
    kind: 'verify',
    name: 'Verify',
    body: 'A static design check that holds hierarchy and density on every change.',
  },
] as const;

const HERO_LOGICAL_WIDTH = 1440;

/** The product screen, laid out for a wide display and scaled to the frame. */
function HeroScreen(): JSX.Element {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const zoom = useFitZoom(frameRef, HERO_LOGICAL_WIDTH);
  return (
    <div className="cx-real" ref={frameRef}>
      <div className="cx-fit" style={{ width: HERO_LOGICAL_WIDTH, height: `${100 / zoom}%`, zoom }}>
        <ReleaseConsoleScreen />
      </div>
    </div>
  );
}

export function LandingV4(): JSX.Element {
  const openDocs = (): void => navigate(hrefFor.install);

  return (
    <div className="cx" data-theme="dark">
      <SiteNav current="product" />

      <main id="top">
        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <section className="cx-hero">
          <div className="cx-wrap cx-hero-top">
            <div className="cx-hero-copy">
              <HeroChips />
              <h1 className="cx-h1">
                Make your product look <span>as solid as your engineering.</span>
              </h1>
              <p className="cx-hero-sub">
                A React UI system for the dense, working screens of SaaS and AI products. Its rules are checked before
                merge, so the interface holds when coding agents write it.
              </p>
              <div className="cx-hero-actions">
                <button type="button" className="cx-btn cx-btn-solid" onClick={() => openPricing()}>
                  Get Founding Edition
                  <ArrowRight size={14} />
                </button>
                <button type="button" className="cx-btn cx-btn-quiet" onClick={openDocs}>
                  Verify with MIT Core
                </button>
              </div>
              <CopyLine />
            </div>
            <figure className="cx-fig">
              <CausticFigure className="cx-fig-canvas" />
              <figcaption className="cx-mono cx-dim">
                <span>Fig. 1</span> Light reflected inside a circle. Nothing draws the bright curve. It is where the rays
                agree. That curve is called a caustic.
              </figcaption>
            </figure>
          </div>

          <div className="cx-wrap">
            <div className="cx-stage cx-hero-stage">
              <LightField className="cx-stage-field" focus={[0.74, 0.86]} follow gain={1.05} />
              <HeroScreen />
            </div>
          </div>
        </section>

        <LogoBand />

        {/* ── Method ───────────────────────────────────────────────────────── */}
        <section className="cx-wrap cx-principles" aria-label="Method">
          {PRINCIPLES.map((item, index) => (
            <div className="cx-principle" key={item.kind}>
              <PrincipleFigure kind={item.kind} />
              <div className="cx-principle-text">
                <h3>
                  <span className="cx-mono cx-dim">0{index + 1}</span> {item.name}
                </h3>
                <p>{item.body}</p>
              </div>
            </div>
          ))}
        </section>

        {/* ── Toolkit ──────────────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="toolkit">
          <Heading index="01" label="Agent toolkit" lead="Your agent stops guessing." rest="It asks.">
            One brief, six calls, one finished screen.
          </Heading>
          <ToolkitVignette />
        </section>

        <AnywhereBand />

        {/* ── Grammar and check ────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="grammar">
          <Heading index="02" label="Grammar and check" lead="Looking right is written down." rest="So it can be checked.">
            Five principles, 38 rules. Every miss is named with its line and its fix.
          </Heading>
          <GrammarVignette />
        </section>

        {/* ── Adaptation ───────────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="adaptation">
          <Heading index="03" label="Brand adaptation" lead="One foundation." rest="Never a clone.">
            Change tone, type and corners. The layout does not move.
          </Heading>
          <AdaptVignette />
          <div className="cx-bridge">
            <p>
              Want it to be unmistakably yours? <span>We adapt the system to your brand, from $2,400.</span>
            </p>
            <button type="button" className="cx-arrow-link" onClick={() => openPricing('bespoke')}>
              <span className="cx-arrow-ring" aria-hidden="true">
                <ArrowRight size={14} />
              </span>
              See Bespoke
            </button>
          </div>
        </section>

        {/* ── Pricing ──────────────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="pricing">
          <Heading index="04" label="Pricing" lead="Pay once." rest="Keep it for good.">
            One payment, no subscription, no sales.
          </Heading>
          <div className="cx-pricestrip">
            {EDITIONS.map((edition) => (
              <a
                key={edition.name}
                className="cx-pricecell"
                href={hrefFor.pricing}
                onClick={(event) => {
                  event.preventDefault();
                  openPricing(edition.name === 'Bespoke' ? 'bespoke' : 'editions');
                }}
              >
                <span className="cx-pricecell-name">{edition.name}</span>
                <span className="cx-pricecell-price">{edition.price}</span>
                <span className="cx-pricecell-term cx-mono">{edition.term}</span>
              </a>
            ))}
          </div>
          <div className="cx-bridge">
            <p>
              What each edition includes, <span>Bespoke packages, the license and the expense brief.</span>
            </p>
            <button type="button" className="cx-arrow-link" onClick={() => openPricing()}>
              <span className="cx-arrow-ring" aria-hidden="true">
                <ArrowRight size={14} />
              </span>
              See pricing
            </button>
          </div>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="faq">
          <Heading index="05" label="Questions" lead="Before you install." rest="The short answers.">
            The core is free to try first.
          </Heading>
          <Faq />
        </section>

        {/* ── Close ────────────────────────────────────────────────────────── */}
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
