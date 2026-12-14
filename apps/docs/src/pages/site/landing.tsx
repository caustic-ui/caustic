import { useRef, type JSX } from 'react';
import { ArrowRight } from '@caustic-ui/icons';
import { Button } from '@caustic-ui/react';
import { hrefFor, navigate } from '../../router.ts';
import { CopyLine, Heading, SiteFooter, SiteNav, scrollToId } from './chrome.tsx';
import { useFitZoom } from './hooks.ts';
import { LightField } from './light-field.tsx';
import { CausticFigure } from './line-art.tsx';
import { BuyerFaq } from './faq.tsx';
import { CheckFilm } from './film.tsx';
import { BespokeBridge, Editions, Waitlist } from './pricing.tsx';
import { ShowcaseScreen } from './screens/showcase.tsx';
import { AnywhereBand, Close, HeroChips, LogoBand, MethodStrip } from './sections.tsx';
import { SystemBand } from './system-band.tsx';
import { ThemeTeaser } from './theme-teaser.tsx';
import { ToolkitVignette } from './vignette-toolkit.tsx';
import './site.css';

/*
 * The landing page: the hero, a one-system band, the agent toolkit, the
 * before and after film, the method strip, a teaser of the theme builder, pricing with the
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
  const scale = useFitZoom(frameRef, HERO_LOGICAL_WIDTH);
  const fit =
    scale < 1
      ? {
          width: HERO_LOGICAL_WIDTH,
          height: `${100 / scale}%`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }
      : { width: '100%', height: '100%' };
  return (
    <div
      className="cx-real"
      ref={frameRef}
      role="img"
      aria-label="A product screen built with Caustic: an evaluation run with its suites, release gate and activity."
    >
      {/* The frame takes no pointer (.cx-fit), so the screen is a picture: its landmarks, headings and buttons stay out of the page's own. */}
      <div className="cx-fit" style={fit} aria-hidden="true" inert>
        <ShowcaseScreen />
      </div>
    </div>
  );
}

export function Landing(): JSX.Element {
  return (
    <div className="cx cx-site" data-theme="dark">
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
                A React UI system for the dense, working screens of SaaS and AI products. Its rules
                are checked before merge, so the interface holds when coding agents write it.
              </p>
              <div className="cx-hero-actions">
                <Button
                  size="lg"
                  radius="full"
                  iconEnd={<ArrowRight />}
                  onClick={() => navigate(hrefFor.install)}
                >
                  Start Free
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  radius="full"
                  onClick={() => scrollToId('waitlist')}
                >
                  Join Waitlist
                </Button>
              </div>
              <CopyLine />
            </div>
            <figure className="cx-fig">
              <CausticFigure className="cx-fig-canvas" />
              <figcaption className="cx-mono cx-dim">
                <span>Fig. 1</span> Light reflected inside a circle. Nothing draws the bright curve.
                It is where the rays agree. That curve is called a caustic.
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
        <section className="cx-wrap cx-section" id="toolkit">
          <Heading lead="No giant prompt file." rest="The agent asks.">
            Plan, archetypes, composition, component detail, tokens, then the check: each call
            returns only what is needed next.
          </Heading>
          <ToolkitVignette />
        </section>

        <AnywhereBand />

        {/* ── Before and after ─────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="film">
          <Heading lead="It looked finished." rest="Then the check ran.">
            Three screens as an agent first wrote them, after caustic check, then in tokens of your
            own.
          </Heading>
          <CheckFilm />
        </section>

        {/* ── Method ───────────────────────────────────────────────────────── */}
        <MethodStrip />

        {/* ── Brand adaptation ─────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="brand">
          <Heading lead="Make it your brand." rest="The layout holds.">
            Change tone, type and corners, and every screen follows without being laid out again.
          </Heading>
          <ThemeTeaser />
        </section>

        {/* ── Pricing, with the waitlist and the Bespoke row ───────────────── */}
        <section className="cx-wrap cx-section" id="pricing">
          <Heading lead="Free core now." rest="Paid editions soon.">
            Core is open source today, and Individual and Studio & Team open with the founding
            waitlist.
          </Heading>
          <Editions />
          <Waitlist />
          <BespokeBridge />
        </section>

        {/* ── Buyer questions ──────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section cx-faq-band" id="faq">
          <Heading lead="Before you choose." rest="The short answers.">
            Starting with the one most teams ask first.
          </Heading>
          <BuyerFaq />
        </section>

        <Close />
      </main>

      <SiteFooter current="product" />
    </div>
  );
}
