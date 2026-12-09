import { type JSX } from 'react';
import { ArrowRight } from '@caustic-ui/icons';
import { CopyLine, scrollToId } from '../v4/chrome.tsx';
import { LightField } from '../v4/light-field.tsx';
import { PrincipleFigure, type PrincipleKind } from '../v4/line-art.tsx';
import { Logo } from '../v4/sections.tsx';
import { AGENT_CLIENTS, MCP_TOOLS } from '../v4/toolkit-agents.ts';
import { HeadingV7 } from './chrome.tsx';

/* The v7 parts that are mostly copy: the runs-anywhere band, the method strip and the close. */

/* ── Runs anywhere ───────────────────────────────────────────────────────────
 * A copy of the v4 band without its eyebrow: Caustic is a CLI and an MCP
 * server, so it runs wherever a coding agent can run a shell or call a tool.
 */
export function AnywhereBandV7(): JSX.Element {
  return (
    <section className="cx-wrap cx-any" id="agents" aria-labelledby="cx7-any-title">
      <div className="cx-any-frame">
        <div className="cx-any-copy">
          <h3 id="cx7-any-title">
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
 * The v4 strip, compact: why the film above works.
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
    <section className="cx-wrap cx7-method" id="method" aria-labelledby="cx7-method-title">
      <HeadingV7 level={3} id="cx7-method-title" lead="Why the check works." rest="Taste, made checkable.">
        Judgment becomes patterns, patterns become a catalog, and a static check holds them on every change.
      </HeadingV7>
      <div className="cx7-method-row">
        {PRINCIPLES.map((item) => (
          <div className="cx7-method-cell" key={item.kind}>
            <PrincipleFigure kind={item.kind} />
            <div className="cx7-method-text">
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
 * A copy of v6's two-track close, with a name on each track instead of a
 * numbered label.
 */
export function CloseV7(): JSX.Element {
  return (
    <section className="cx-wrap cx6-close">
      <div className="cx-stage cx6-close-stage">
        <LightField className="cx-stage-field" focus={[0.5, 0.2]} seed={3} scale={0.7} gain={1.1} />
        <h2 className="cx-h2 cx6-close-head">
          Start free today. <span>Or reserve Pro.</span>
        </h2>
        <div className="cx6-close-tracks">
          <div className="cx6-close-track">
            <h3 className="cx7-close-name">Free core, now</h3>
            <p>Install the CLI, let your agent plan a screen and run the check on it.</p>
            <CopyLine />
          </div>
          <div className="cx6-close-track">
            <h3 className="cx7-close-name">Pro, soon</h3>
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
