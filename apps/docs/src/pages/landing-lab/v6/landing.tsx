import { useState, type JSX } from 'react';
import { ArrowRight } from '@caustic-ui/icons';
import { hrefFor, navigate } from '../../../router.ts';
import { CopyLine, Heading, openPricing, scrollToId } from '../v4/chrome.tsx';
import { LightField } from '../v4/light-field.tsx';
import { AnywhereBand, HeroChips } from '../v4/sections.tsx';
import { Customizer, OwnIt } from './customizer.tsx';
import { HeroWipe } from './hero-wipe.tsx';
import { ProPreview, Waitlist } from './pro-preview.tsx';
import {
  BuyerFaq,
  DualClose,
  MethodBand,
  PricingStrip,
  SiteFooterV6,
  SiteNavV6,
  WhyCaustic,
} from './sections.tsx';
import { DEFAULT_CHOICE, type TokenChoice } from './tokens.ts';
import { ToolkitVignetteV6 } from './vignette-toolkit.tsx';
import '../v4/landing.css';
import './landing.css';

/*
 * Landing v6. Seven parts: hero, method band, agent toolkit, token customizer,
 * Pro preview, why Caustic, and pricing with questions and a two-track close.
 * The customizer's choice lives here because the Pro preview renders its
 * screens in the same tokens.
 */
export function LandingV6(): JSX.Element {
  const [choice, setChoice] = useState<TokenChoice>(DEFAULT_CHOICE);

  return (
    <div className="cx cx6" data-theme="dark">
      <SiteNavV6 />

      <main id="top">
        {/* ── 01 Hero ──────────────────────────────────────────────────────── */}
        <section className="cx6-hero">
          <div className="cx-wrap cx6-hero-top">
            <div className="cx6-hero-lead">
              <HeroChips />
              <h1 className="cx-h1">
                The React UI foundation, <span>rebuilt for people and coding agents.</span>
              </h1>
            </div>
            <div className="cx6-hero-side">
              <p className="cx-hero-sub">
                Restrained, standards-compliant, flexible components, with the design skill, progressive archetype
                discovery and pre-merge check that agents need. Free and open source.
              </p>
              <div className="cx-hero-actions">
                <button type="button" className="cx-btn cx-btn-solid" onClick={() => navigate(hrefFor.install)}>
                  Start Free
                  <ArrowRight size={14} />
                </button>
                <button type="button" className="cx-btn cx-btn-quiet" onClick={() => scrollToId('customizer')}>
                  Customize Tokens
                </button>
              </div>
              <CopyLine />
            </div>
          </div>

          <div className="cx-wrap">
            <div className="cx-stage cx6-hero-stage">
              <LightField className="cx-stage-field" focus={[0.74, 0.86]} follow gain={1.05} />
              <HeroWipe />
            </div>
          </div>
        </section>

        {/* ── Method band ──────────────────────────────────────────────────── */}
        <MethodBand />

        {/* ── 02 Agent toolkit ─────────────────────────────────────────────── */}
        <section className="cx-wrap cx6-section" id="toolkit">
          <Heading index="02" label="Agent toolkit" lead="Your agent stops guessing." rest="It asks.">
            Six calls over one CLI and one MCP server take a brief to a checked screen.
          </Heading>
          <ToolkitVignetteV6 />
        </section>

        <AnywhereBand />

        {/* ── 03 Token and foundation customizer ───────────────────────────── */}
        <section className="cx-wrap cx6-section" id="customizer">
          <Heading index="03" label="Tokens and foundation" lead="Own the foundation." rest="Tune it live.">
            Install the package or copy the source, then tune five token axes and watch real screens follow.
          </Heading>
          <Customizer choice={choice} onChange={setChoice} />
          <OwnIt />
          <div className="cx-bridge">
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
        </section>

        {/* ── 04 Pro preview ───────────────────────────────────────────────── */}
        <section className="cx-wrap cx6-section" id="preview">
          <Heading index="04" label="Pro preview" lead="Archetypes become screens." rest="In your tokens.">
            A preview of Pro templates: each blueprint takes the tokens you set above and resolves into a screen.
          </Heading>
          <ProPreview choice={choice} />
          <Waitlist />
        </section>

        {/* ── 05 Why Caustic ───────────────────────────────────────────────── */}
        <section className="cx-wrap cx6-section" id="why">
          <Heading index="05" label="Why Caustic" lead="Usually three tools." rest="Here, one system.">
            Components, design judgment and a check usually ship apart. Caustic was designed as one stack.
          </Heading>
          <WhyCaustic />
        </section>

        {/* ── 06 Pricing, questions, close ─────────────────────────────────── */}
        <section className="cx-wrap cx6-section" id="pricing">
          <Heading index="06" label="Pricing" lead="Free core now." rest="Paid editions soon.">
            Core is open source today. Individual and Studio & Team open with the founding waitlist.
          </Heading>
          <PricingStrip />
        </section>

        <section className="cx-wrap cx6-section cx6-section-tight" id="faq">
          <Heading index="" label="Buyer questions" lead="Before you choose." rest="The short answers.">
            Starting with the one most teams ask first.
          </Heading>
          <BuyerFaq />
        </section>

        <DualClose />
      </main>

      <SiteFooterV6 />
    </div>
  );
}
