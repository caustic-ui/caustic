import { useRef, type JSX } from 'react';
import { ArrowRight } from '@caustic-ui/icons';
import { hrefFor, navigate } from '../../../router.ts';
import { CopyLine, scrollToId } from '../v4/chrome.tsx';
import { useFitZoom } from '../v4/hooks.ts';
import { LightField } from '../v4/light-field.tsx';
import { CausticFigure } from '../v4/line-art.tsx';
import { HeroChips, LogoBand } from '../v4/sections.tsx';
import { BuyerFaq } from '../v6/sections.tsx';
import { HeadingV7, SiteFooterV7, SiteNavV7 } from './chrome.tsx';
import { CheckFilmV7 } from './film.tsx';
import { BespokeBridge, EditionsV7, WaitlistV7 } from './pricing.tsx';
import { ShowcaseScreen } from './screens/showcase.tsx';
import { AnywhereBandV7, CloseV7, MethodStrip } from './sections.tsx';
import { SystemBand } from './system-band.tsx';
import { ThemeTeaser } from './theme-teaser.tsx';
import { ToolkitVignetteV7 } from './vignette-toolkit.tsx';
import '../v4/landing.css';
import '../v6/landing.css';
import './landing.css';

/*
 * Landing v7. The parts of three earlier variants that held up, in one page:
 * the v4 hero, a one-system band, the v6 toolkit (revised), the v5 film
 * (renewed), the method strip, a teaser of the theme builder, pricing with the
 * waitlist and the Bespoke row, questions and a two-track close.
 *
 * Every section reads the same way: a two-tone headline, one sentence, one
 * visual. The theme a visitor picks in the teaser lives in theme-store.ts, so
 * the Theme page opens on it.
 */

const HERO_LOGICAL_WIDTH = 1440;

/** The product screen, laid out for a wide display and scaled to the frame. */
function HeroScreen(): JSX.Element {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const zoom = useFitZoom(frameRef, HERO_LOGICAL_WIDTH);
  return (
    <div
      className="cx-real"
      ref={frameRef}
      role="img"
      aria-label="A product screen built with Caustic: an evaluation run with its suites, release gate and activity."
    >
      {/* The frame takes no pointer (.cx-fit), so the screen is a picture: its landmarks, headings and buttons stay out of the page's own. */}
      <div
        className="cx-fit"
        style={{ width: HERO_LOGICAL_WIDTH, height: `${100 / zoom}%`, zoom }}
        aria-hidden="true"
        inert
      >
        <ShowcaseScreen />
      </div>
    </div>
  );
}

export function LandingV7(): JSX.Element {
  return (
    <div className="cx cx7" data-theme="dark">
      <SiteNavV7 current="product" />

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
                <button type="button" className="cx-btn cx-btn-solid" onClick={() => navigate(hrefFor.install)}>
                  Start Free
                  <ArrowRight size={14} />
                </button>
                <button type="button" className="cx-btn cx-btn-quiet" onClick={() => scrollToId('waitlist')}>
                  Join Waitlist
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
              <LightField className="cx-stage-field" focus={[0.74, 0.86]} follow gain={0.6} />
              <HeroScreen />
            </div>
          </div>
        </section>

        <LogoBand />

        {/* ── One system ───────────────────────────────────────────────────── */}
        <SystemBand />

        {/* ── Agent toolkit ────────────────────────────────────────────────── */}
        <section className="cx-wrap cx7-section" id="toolkit">
          <HeadingV7 lead="No giant prompt file." rest="The agent asks.">
            Plan, archetypes, composition, component detail, tokens, then the check: each call returns only what is
            needed next.
          </HeadingV7>
          <ToolkitVignetteV7 />
        </section>

        <AnywhereBandV7 />

        {/* ── Before and after ─────────────────────────────────────────────── */}
        <section className="cx-wrap cx7-section" id="film">
          <HeadingV7 lead="It looked finished." rest="Then the check ran.">
            Three screens as an agent first wrote them, after caustic check, then in tokens of your own.
          </HeadingV7>
          <CheckFilmV7 />
        </section>

        {/* ── Method ───────────────────────────────────────────────────────── */}
        <MethodStrip />

        {/* ── Brand adaptation ─────────────────────────────────────────────── */}
        <section className="cx-wrap cx7-section" id="brand">
          <HeadingV7 lead="Make it your brand." rest="The layout holds.">
            Change tone, type and corners, and every screen follows without being laid out again.
          </HeadingV7>
          <ThemeTeaser />
        </section>

        {/* ── Pricing, with the waitlist and the Bespoke row ───────────────── */}
        <section className="cx-wrap cx7-section" id="pricing">
          <HeadingV7 lead="Free core now." rest="Paid editions soon.">
            Core is open source today, and Individual and Studio & Team open with the founding waitlist.
          </HeadingV7>
          <EditionsV7 />
          <WaitlistV7 />
          <BespokeBridge />
        </section>

        {/* ── Buyer questions ──────────────────────────────────────────────── */}
        <section className="cx-wrap cx7-section cx7-faq" id="faq">
          <HeadingV7 lead="Before you choose." rest="The short answers.">
            Starting with the one most teams ask first.
          </HeadingV7>
          <BuyerFaq />
        </section>

        <CloseV7 />
      </main>

      <SiteFooterV7 current="product" />
    </div>
  );
}
