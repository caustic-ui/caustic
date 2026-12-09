import { useEffect, useState, type JSX } from 'react';
import { ArrowRight } from '@caustic-ui/icons';
import { hrefFor, navigate } from '../../../router.ts';
import { CausticMark } from '../../../brand.tsx';
import { CopyLine, openPricing, scrollToId } from '../v4/chrome.tsx';
import { LightField } from '../v4/light-field.tsx';
import { CausticFigure, PrincipleFigure, type PrincipleKind } from '../v4/line-art.tsx';
import { GITHUB_URL, Logo, NPM_URL } from '../v4/sections.tsx';

/* The v6 parts that are mostly copy: navigation, method band, why, pricing, questions, close, footer. */

function openInstall(): void {
  navigate(hrefFor.install);
}

/* ── Navigation ──────────────────────────────────────────────────────────── */
const NAV: readonly { readonly id: string; readonly label: string }[] = [
  { id: 'toolkit', label: 'Toolkit' },
  { id: 'customizer', label: 'Customize' },
  { id: 'preview', label: 'Pro preview' },
  { id: 'pricing', label: 'Pricing' },
] as const;

export function SiteNavV6(): JSX.Element {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="cx-nav" data-scrolled={scrolled ? '' : undefined}>
      <div className="cx-wrap cx-nav-row">
        <a
          className="cx-brandmark"
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            window.scrollTo({ top: 0 });
          }}
        >
          <CausticMark size={20} />
          <span>Caustic</span>
        </a>
        <nav className="cx-nav-links" aria-label="Page">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(event) => {
                event.preventDefault();
                scrollToId(item.id);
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
          <button type="button" className="cx-btn cx-btn-solid cx-btn-sm" onClick={openInstall}>
            Start Free
          </button>
        </div>
      </div>
    </header>
  );
}

/* ── Method band ─────────────────────────────────────────────────────────── */
const PRINCIPLES: readonly { readonly kind: PrincipleKind; readonly name: string; readonly body: string }[] = [
  { kind: 'extract', name: 'Extract', body: 'Judgment from interfaces people trust, drawn out as patterns.' },
  { kind: 'codify', name: 'Codify', body: 'A catalog and a grammar that people and agents both read.' },
  { kind: 'verify', name: 'Verify', body: 'A static check that holds the design on every change.' },
] as const;

export function MethodBand(): JSX.Element {
  return (
    <section className="cx-wrap cx6-method" aria-label="Method">
      {PRINCIPLES.map((item, index) => (
        <div className="cx6-method-cell" key={item.kind}>
          <PrincipleFigure kind={item.kind} />
          <div className="cx6-method-text">
            <h3>
              <span className="cx-mono cx-dim">0{index + 1}</span> {item.name}
            </h3>
            <p>{item.body}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

/* ── Why Caustic ─────────────────────────────────────────────────────────── */
const STACK: readonly { readonly kind: string; readonly gives: string; readonly gap: string; readonly own?: boolean }[] = [
  { kind: 'Copy-paste kits', gives: 'Component source you own.', gap: 'No guardrails once it is in your repository.' },
  { kind: 'Text-only design skills', gives: 'Written design guidance.', gap: 'No catalog to look up, no static check.' },
  { kind: 'Standalone theme tools', gives: 'Colour, type and radius.', gap: 'Cut off from layout and governance.' },
  {
    kind: 'Caustic',
    gives: 'Components, tokens, archetypes, a skill and a check.',
    gap: 'Designed together from the start, for the agent era.',
    own: true,
  },
] as const;

export function WhyCaustic(): JSX.Element {
  return (
    <div className="cx6-why">
      <figure className="cx6-why-fig">
        <CausticFigure className="cx6-why-canvas" />
        <figcaption className="cx-mono cx-dim">
          <span>Fig. 1</span> Light reflected inside a circle. Nothing draws the bright curve. It is where the rays
          agree.
        </figcaption>
      </figure>
      <div className="cx6-why-stack">
        <svg className="cx6-why-wires" viewBox="0 0 32 400" preserveAspectRatio="none" aria-hidden="true">
          <path d="M32 50 H12 V350" />
          <path d="M32 150 H12" />
          <path d="M32 250 H12" />
          <path className="cx6-why-out" d="M12 350 H32" />
        </svg>
        <ul className="cx6-why-rows">
          {STACK.map((item) => (
            <li key={item.kind} className="cx6-why-row" data-own={item.own ? '' : undefined}>
              <span className="cx6-why-kind">{item.kind}</span>
              <span className="cx6-why-gives">{item.gives}</span>
              <span className="cx6-why-gap">{item.gap}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── Pricing ─────────────────────────────────────────────────────────────── */
type PlanAction = 'install' | 'waitlist' | 'bespoke';

interface Plan {
  readonly name: string;
  readonly price: string;
  readonly status: string;
  readonly open: boolean;
  readonly body: string;
  readonly cta: string;
  readonly action: PlanAction;
  readonly brief?: boolean;
}

const PLANS: readonly Plan[] = [
  {
    name: 'Core',
    price: '$0',
    status: 'Available now',
    open: true,
    body: 'MIT open source. 111 components, tokens, 330 icons, the catalog, the CLI and the check.',
    cta: 'Start Free',
    action: 'install',
  },
  {
    name: 'Individual',
    price: '$149',
    status: 'Coming soon',
    open: false,
    body: 'One seat, one payment. Pro archetypes and templates for founders and independent engineers.',
    cta: 'Join Waitlist',
    action: 'waitlist',
  },
  {
    name: 'Studio & Team',
    price: '$399',
    status: 'Coming soon',
    open: false,
    body: 'Up to ten seats, one payment. For product teams and client studios.',
    cta: 'Join Waitlist',
    action: 'waitlist',
    brief: true,
  },
  {
    name: 'Bespoke',
    price: '$2,400+',
    status: 'Open now',
    open: true,
    body: 'We adapt the system to your brand: surface, type and corners across every component.',
    cta: 'See Bespoke',
    action: 'bespoke',
  },
] as const;

function runPlan(action: PlanAction): void {
  if (action === 'install') openInstall();
  else if (action === 'waitlist') scrollToId('waitlist');
  else openPricing('bespoke');
}

export function PricingStrip(): JSX.Element {
  return (
    <div className="cx6-plans">
      {PLANS.map((plan) => (
        <div key={plan.name} className="cx6-plan">
          <div className="cx6-plan-top">
            <span className="cx6-plan-name">{plan.name}</span>
            <span className="cx6-plan-status cx-mono" data-open={plan.open ? '' : undefined}>
              {plan.status}
            </span>
          </div>
          <span className="cx6-plan-price">{plan.price}</span>
          <p>{plan.body}</p>
          <div className="cx6-plan-foot">
            <button
              type="button"
              className={`cx-btn cx-btn-sm ${plan.action === 'install' ? 'cx-btn-solid' : 'cx-btn-quiet'}`}
              onClick={() => runPlan(plan.action)}
            >
              {plan.cta}
            </button>
            {plan.brief ? (
              <button type="button" className="cx-textlink" onClick={() => openPricing('paperwork')}>
                Expense brief
              </button>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Buyer questions ─────────────────────────────────────────────────────── */
/** The questions BuyerFaq shows. The FAQPage structured data of a page that shows them reads the same list. */
export const FAQ: readonly { readonly q: string; readonly a: string }[] = [
  {
    q: 'How is this different from combining a free component library, a theme tool and a free design skill?',
    a: 'You can assemble that stack, and each part does its own job well. The parts do not know about each other: the skill cannot look up the real props of the library, the theme tool does not see layout, and nothing checks the result. Caustic ships the components, the tokens, 12 archetypes, the agent skill and a 38-rule static check from one catalog, so what the agent is told, what it can look up and what is checked before merge agree.',
  },
  {
    q: 'What is free, and what will be paid?',
    a: 'The core is MIT licensed and available now: components, tokens, icons, the catalog, the CLI, the MCP server and the check. Individual and Studio & Team add Pro archetypes and templates and are not on sale yet. Bespoke brand adaptation is open now.',
  },
  {
    q: 'Do I depend on your package forever?',
    a: 'No. Install the package, or copy component source into your repository with add. diff shows how your copies differ from the registry, and update brings them forward without overwriting files you edited.',
  },
  {
    q: 'Which coding agents does it work with?',
    a: 'Anything that can run a shell command. init writes the instructions for Claude Code, Cursor, VS Code and any agent that reads AGENTS.md, and registers the MCP server where the client keeps a project config.',
  },
  {
    q: 'What does the check actually catch?',
    a: '38 static rules, among them literal colours and lengths, banned weights, nested cards, sibling margins and more than one primary action in a band. Each finding prints the rule, the line and the fix.',
  },
  {
    q: 'Does it fit an existing React and Tailwind app?',
    a: 'It targets React 19 and Tailwind v4. The theme replaces the default Tailwind palette and scales with token utilities, and light and dark come from the same tokens with no dark: variants.',
  },
  {
    q: 'What happens when I join the waitlist?',
    a: 'You get one email when the paid editions open, and the designs you asked for inform which templates are built first. Nothing is charged and no account is created.',
  },
] as const;

export function BuyerFaq(): JSX.Element {
  return (
    <div className="cx-faq">
      {FAQ.map((item, index) => (
        <details key={item.q} className="cx-faq-item" open={index === 0}>
          <summary>
            <span>{item.q}</span>
            <span className="cx-faq-mark" aria-hidden="true" />
          </summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}

/* ── Dual close ──────────────────────────────────────────────────────────── */
export function DualClose(): JSX.Element {
  return (
    <section className="cx-wrap cx6-close">
      <div className="cx-stage cx6-close-stage">
        <LightField className="cx-stage-field" focus={[0.5, 0.2]} seed={3} scale={0.7} gain={1.1} />
        <h2 className="cx-h2 cx6-close-head">
          Start free today. <span>Or reserve Pro.</span>
        </h2>
        <div className="cx6-close-tracks">
          <div className="cx6-close-track">
            <span className="cx-mono cx-dim">01 Free core, now</span>
            <p>Install the CLI, let your agent plan a screen and run the check on it.</p>
            <CopyLine />
          </div>
          <div className="cx6-close-track">
            <span className="cx-mono cx-dim">02 Pro, soon</span>
            <p>Pick the designs you want first and leave an email for the founding release.</p>
            <button type="button" className="cx-btn cx-btn-quiet" onClick={() => scrollToId('waitlist')}>
              Join Waitlist
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Footer ──────────────────────────────────────────────────────────────── */
export function SiteFooterV6(): JSX.Element {
  return (
    <footer className="cx-wrap cx-footer">
      <span className="cx-brandmark">
        <CausticMark size={16} />
        <span>Caustic</span>
      </span>
      <span className="cx6-footer-stack cx-dim">
        <span>React 19</span>
        <span>Tailwind v4</span>
        <span>MIT core</span>
      </span>
      <nav className="cx-footer-links" aria-label="Project links">
        <a
          href={hrefFor.install}
          onClick={(event) => {
            event.preventDefault();
            openInstall();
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
    </footer>
  );
}
