import { type JSX } from 'react';
import { ArrowRight } from '@caustic-ui/icons';
import { CopyLine, Heading, scrollToId } from './chrome.tsx';
import { LightField } from './light-field.tsx';
import { PrincipleFigure, type PrincipleKind } from './line-art.tsx';
import { GITHUB_URL, Logo, logoUrl, NPM_URL } from './logo.tsx';
import { AGENT_CLIENTS, MCP_TOOLS } from './toolkit-agents.ts';

/* The parts of the landing page that are mostly copy: hero chips, the trust band, the runs-anywhere band, the method strip and the close. */

const VERSION = '2.0.0-alpha.0';

/* ── Hero chips ──────────────────────────────────────────────────────────── */
export function HeroChips(): JSX.Element {
  return (
    <div className="cx-chips">
      <a className="cx-chip" href={NPM_URL} target="_blank" rel="noreferrer">
        <Logo name="npm" size={14} />
        <span>@caustic-ui/react</span>
        <span className="cx-chip-meta">{VERSION}</span>
      </a>
      <a className="cx-chip" href={GITHUB_URL} target="_blank" rel="noreferrer">
        <Logo name="github" size={14} />
        <span>caustic-ui/caustic</span>
      </a>
      <span className="cx-chip" data-static="">
        <span>MIT core</span>
      </span>
    </div>
  );
}

/* ── Trust and compatibility band ────────────────────────────────────────── */
export function LogoBand(): JSX.Element {
  const row = (hidden: boolean): JSX.Element => (
    <ul className="cx-marquee-row" aria-hidden={hidden ? 'true' : undefined}>
      {AGENT_CLIENTS.map((client) => (
        <li key={client.id}>
          <Logo name={client.logo} size={20} />
          <span>{client.name}</span>
        </li>
      ))}
      <li>
        <Logo name="visualstudiocode" size={20} />
        <span>VS Code</span>
      </li>
    </ul>
  );
  return (
    <section className="cx-wrap cx-band" aria-label="Trusted by and works with">
      <div className="cx-band-trust">
        <span className="cx-band-label">Trusted by</span>
        <span className="cx-band-org">
          <img src={logoUrl('rokaf')} alt="" width={30} height={30} />
          <span>
            ROKAF
            <span className="cx-dim">Republic of Korea Air Force</span>
          </span>
        </span>
      </div>
      <div className="cx-band-works">
        <span className="cx-band-label">Works in</span>
        <div className="cx-marquee">
          <div className="cx-marquee-track">
            {row(false)}
            {row(true)}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Runs anywhere ───────────────────────────────────────────────────────────
 * Caustic is a CLI and an MCP
 * server, so it runs wherever a coding agent can run a shell or call a tool.
 */
export function AnywhereBand(): JSX.Element {
  return (
    <section className="cx-wrap cx-any" id="agents" aria-labelledby="cx-any-title">
      <div className="cx-any-frame">
        <div className="cx-any-copy">
          <h3 id="cx-any-title">
            One CLI, one MCP server. <span>Every agent.</span>
          </h3>
          <p>Works wherever an agent can run a shell or call a tool, with no account or key.</p>
          <code className="cx-any-cmd">
            <span aria-hidden="true">$</span> npx @caustic-ui/cli init
          </code>
        </div>

        <div className="cx-any-map">
          <div className="cx-any-sources">
            <span className="cx-any-source">
              CLI <small>any shell</small>
            </span>
            <span className="cx-any-source">
              MCP <small>{MCP_TOOLS.length} tools, stdio</small>
            </span>
          </div>
          <svg className="cx-any-wires" viewBox="0 0 120 200" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 62 C34 62 30 100 60 100" />
            <path d="M0 138 C34 138 30 100 60 100" />
            <path d="M60 100 C92 100 88 33 120 33" />
            <path d="M60 100 H120" />
            <path d="M60 100 C92 100 88 167 120 167" />
          </svg>
          <ul className="cx-any-targets">
            {AGENT_CLIENTS.map((item) => (
              <li key={item.id}>
                <Logo name={item.logo} size={18} />
                {item.name}
              </li>
            ))}
            <li>
              <span className="cx-any-glyph" aria-hidden="true">
                &gt;_
              </span>
              CI and any shell
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── Method strip ────────────────────────────────────────────────────────────
 * Why the film above works.
 */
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

export function MethodStrip(): JSX.Element {
  return (
    <section className="cx-wrap cx-method" id="method" aria-labelledby="cx-method-title">
      <Heading level={3} id="cx-method-title" lead="Why the check works." rest="Taste, made checkable.">
        Judgment becomes patterns, patterns become a catalog, and a static check holds them on every change.
      </Heading>
      <div className="cx-method-row">
        {PRINCIPLES.map((item) => (
          <div className="cx-method-cell" key={item.kind}>
            <PrincipleFigure kind={item.kind} />
            <div className="cx-method-text">
              <h4>{item.name}</h4>
              <p>{item.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Close ───────────────────────────────────────────────────────────────────
 * The two-track close, with a name on each track.
 */
export function Close(): JSX.Element {
  return (
    <section className="cx-wrap cx-close">
      <div className="cx-stage cx-close-stage">
        <LightField className="cx-stage-field" focus={[0.5, 0.2]} seed={3} scale={0.7} gain={1.1} />
        <h2 className="cx-h2 cx-close-head">
          Start free today. <span>Or reserve Pro.</span>
        </h2>
        <div className="cx-close-tracks">
          <div className="cx-close-track">
            <h3 className="cx-close-name">Free core, now</h3>
            <p>Install the CLI, let your agent plan a screen and run the check on it.</p>
            <CopyLine />
          </div>
          <div className="cx-close-track">
            <h3 className="cx-close-name">Pro, soon</h3>
            <p>Pick the screens you want first and leave an email for the founding release.</p>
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
