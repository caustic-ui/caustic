import { useRef, useState, type JSX } from 'react';
import { ArrowRight } from '@caustic-ui/icons';
import { hrefFor, navigate } from '../../../router.ts';
import { CopyLine, Heading, SiteFooter, SiteNav, openPricing } from '../v4/chrome.tsx';
import { EDITIONS } from '../v4/editions.ts';
import { useFitZoom } from '../v4/hooks.ts';
import { LightField } from '../v4/light-field.tsx';
import { CausticFigure, PrincipleFigure, type PrincipleKind } from '../v4/line-art.tsx';
import { ReleaseConsoleScreen } from '../v4/screens/release-console.tsx';
import { AnywhereBand, Faq, HeroChips, LogoBand } from '../v4/sections.tsx';
import { GrammarVignette } from '../v4/vignette-grammar.tsx';
import { ToolkitVignette } from '../v4/vignette-toolkit.tsx';
import { Customizer } from './customizer.tsx';
import { CheckFilm } from './film.tsx';
import { StackFigure } from './stack.tsx';
import '../v4/landing.css';
import './landing.css';

/*
 * Landing v5. The same stage and materials as v4, re-cut around one claim: a
 * component system redesigned for coding agents, where the library, the design
 * judgment and the check are one system behind a CLI and an MCP server.
 */

type Theme = 'light' | 'dark';

const HERO_LOGICAL_WIDTH = 1440;

const HERO_THEMES: readonly { readonly id: Theme; readonly label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
] as const;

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

const ASSURANCES: readonly { readonly title: string; readonly body: string }[] = [
  {
    title: 'Verify before you pay',
    body: 'The MIT core and caustic check run on your own code, free.',
  },
  {
    title: 'The code is yours',
    body: 'Installed components are your project code. Read them, change them, keep them.',
  },
  {
    title: 'One payment',
    body: 'A paid edition is bought once. There is no subscription.',
  },
] as const;

/** The product screen, laid out for a wide display and scaled to the frame. */
function HeroScreen({ theme }: { theme: Theme }): JSX.Element {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const zoom = useFitZoom(frameRef, HERO_LOGICAL_WIDTH);
  return (
    <div className="cx-real" ref={frameRef} data-theme={theme}>
      <div className="cx-fit" style={{ width: HERO_LOGICAL_WIDTH, height: `${100 / zoom}%`, zoom }}>
        <ReleaseConsoleScreen />
      </div>
    </div>
  );
}

export function LandingV5(): JSX.Element {
  const [heroTheme, setHeroTheme] = useState<Theme>('dark');
  const openDocs = (): void => navigate(hrefFor.install);

  return (
    <div className="cx" data-theme="dark">
      <SiteNav current="product" />

      <main id="top">
        {/* ── 1. Hero ──────────────────────────────────────────────────────── */}
        <section className="cx-hero">
          <div className="cx-wrap cx5-hero-top">
            <div className="cx-hero-copy">
              <HeroChips />
              <h1 className="cx-h1">
                The UI system your coding agent builds with <span>and is checked against.</span>
              </h1>
              <p className="cx-hero-sub">
                A component library, a design skill and a static design check, delivered as one CLI and MCP server.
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
          </div>

          <div className="cx-wrap">
            <div className="cx-stage cx-hero-stage cx5-hero-stage">
              <LightField className="cx-stage-field" focus={[0.74, 0.86]} follow gain={1.05} />
              <div className="cx5-hero-bar">
                <span className="cx5-hero-file">screens/release-console.tsx</span>
                <div className="cx-seg" role="group" aria-label="Screen theme">
                  {HERO_THEMES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="cx-seg-item"
                      aria-pressed={item.id === heroTheme}
                      onClick={() => setHeroTheme(item.id)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <HeroScreen theme={heroTheme} />
            </div>
          </div>
        </section>

        <LogoBand />

        {/* ── 2. Before and after ──────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="film">
          <Heading index="01" label="Before and after" lead="It looked finished." rest="Then the check ran.">
            One settings screen, as an agent first wrote it and after it followed caustic check.
          </Heading>
          <CheckFilm />
        </section>

        {/* ── 3. Three in one ──────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="system">
          <Heading index="02" label="One system" lead="Usually three tools." rest="Here, one system.">
            The next generation of component system: library, design skill and linter, rebuilt as one for coding
            agents.
          </Heading>
          <StackFigure />
        </section>

        {/* ── 4. Agent toolkit ─────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="toolkit">
          <Heading index="03" label="Agent toolkit" lead="No giant prompt file." rest="The agent asks.">
            Plan, archetypes, composition, component detail, tokens, then the check: each call returns only what is
            needed next.
          </Heading>
          <ToolkitVignette />
        </section>

        <AnywhereBand />

        {/* ── 5. Make it yours ─────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="customize">
          <Heading index="04" label="Make it yours" lead="Change the tokens." rest="The layout holds.">
            Pick a theme, a corner scale and a surface tone, and two real screens follow.
          </Heading>
          <Customizer />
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

        {/* ── 6. Philosophy ────────────────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="method">
          <Heading index="05" label="Method" lead="Extract, codify, verify." rest="Taste made checkable.">
            Design judgment is drawn out, written down as rules, then held by a check.
          </Heading>
          <div className="cx5-method">
            <figure className="cx5-fig">
              <CausticFigure className="cx5-fig-canvas" />
              <figcaption className="cx-mono cx-dim">
                <span>Fig. 1</span> Light reflected inside a circle. Nothing draws the bright curve. It is where the rays
                agree. That curve is called a caustic.
              </figcaption>
            </figure>
            <ol className="cx5-principles">
              {PRINCIPLES.map((item, index) => (
                <li className="cx5-principle" key={item.kind}>
                  <PrincipleFigure kind={item.kind} />
                  <div className="cx5-principle-text">
                    <h3>
                      <span className="cx-mono cx-dim">0{index + 1}</span> {item.name}
                    </h3>
                    <p>{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="cx5-proof">
            <span className="cx-mono cx-dim">Proof</span>
            <h3>
              Each principle, measured on a real screen. <span>Pick one and see what the check finds.</span>
            </h3>
          </div>
          <GrammarVignette />
        </section>

        {/* ── 7. Risk removal and offer ────────────────────────────────────── */}
        <section className="cx-wrap cx-section" id="pricing">
          <Heading index="06" label="Pricing" lead="Verify it free." rest="Then pay once.">
            No subscription, no sales call, and the core stays MIT licensed.
          </Heading>
          <ol className="cx5-assure">
            {ASSURANCES.map((item, index) => (
              <li key={item.title}>
                <span className="cx-mono cx-dim">0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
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
                <span className="cx-pricecell-term cx-mono cx5-term">
                  {edition.term.split(' · ').map((part) => (
                    <span key={part}>{part}</span>
                  ))}
                </span>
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

        <section className="cx-wrap cx-section" id="faq">
          <Heading index="07" label="Questions" lead="Before you install." rest="The short answers.">
            The core is free to try first.
          </Heading>
          <Faq />
        </section>

        <section className="cx-wrap cx-close">
          <div className="cx-stage cx-close-stage">
            <LightField className="cx-stage-field" focus={[0.5, 0.2]} seed={3} scale={0.7} gain={1.1} />
            <div className="cx-close-copy">
              <h2 className="cx-h2">
                Give your agent a system to answer to. <span>The core is free and MIT licensed.</span>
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
