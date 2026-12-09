import { useEffect, useRef, useState, type CSSProperties, type JSX } from 'react';
import { BASE_URL } from '../../../router.ts';
import { useInView, usePrefersReducedMotion } from './hooks.ts';
import { LightField } from './light-field.tsx';
import { AGENT_CLIENTS, MCP_TOOLS } from './toolkit-agents.ts';

export const VERSION = '2.0.0-alpha.0';
export const GITHUB_URL = 'https://github.com/caustic-ui/caustic';
export const NPM_URL = 'https://www.npmjs.com/package/@caustic-ui/react';

/* ── Logos ───────────────────────────────────────────────────────────────────
 * Third-party marks are drawn as a single ink silhouette through a CSS mask,
 * so every logo sits in the page's one colour.
 */
function logoUrl(name: string): string {
  return `${BASE_URL}landing/logos/${name}.svg`;
}

export function Logo({ name, size = 18 }: { name: string; size?: number }): JSX.Element {
  const style: CSSProperties = { width: size, height: size, maskImage: `url(${logoUrl(name)})` };
  return <span className="cx-logo" style={style} aria-hidden="true" />;
}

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
 * A half-height band: Caustic is a CLI and an MCP server, so it runs wherever
 * a coding agent can run a shell or call a tool.
 */
export function AnywhereBand(): JSX.Element {
  return (
    <section className="cx-wrap cx-any" id="agents" aria-label="Runs anywhere">
      <div className="cx-any-frame">
        <div className="cx-any-copy">
          <span className="cx-mono cx-dim">Runs anywhere</span>
          <h3>
            One CLI. One MCP server. <span>Every agent you already use.</span>
          </h3>
          <p>
            Works wherever an agent can run a shell or call a tool. No account, no key.
          </p>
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

/* ── FAQ ─────────────────────────────────────────────────────────────────── */
const FAQ: readonly { readonly q: string; readonly a: string }[] = [
  {
    q: 'Which coding agents does it work with?',
    a: 'Anything that can run a shell command. init writes the instructions for Claude Code, Cursor, VS Code and any agent that reads AGENTS.md, such as Codex and Antigravity, and registers the MCP server where the client keeps a project config.',
  },
  {
    q: 'Do I need the MCP server?',
    a: 'No. The CLI and the MCP server expose the same catalog, grammar and check. Use MCP where your client supports it and the CLI everywhere else, including CI.',
  },
  {
    q: 'What does the check actually catch?',
    a: '38 static rules: literal colours and lengths, unknown utilities, banned weights, nested cards, sibling margins, more than one primary action, unknown props, missing labels. Each finding prints the rule, the line and the fix.',
  },
  {
    q: 'Do I depend on your package forever?',
    a: 'No. Install the package, or copy component source into your repo with add. diff shows how your copies differ and update brings them forward without overwriting files you edited.',
  },
  {
    q: 'Is the core really free?',
    a: 'Yes. The components, tokens, icons, catalog and CLI are MIT licensed. The paid editions are a one-time purchase, with no subscription.',
  },
  {
    q: 'Does it fit an existing React and Tailwind app?',
    a: 'It targets React 19 and Tailwind v4. The theme replaces Tailwind’s default palette and scales with token utilities, and light and dark come from the same tokens with no dark: variants.',
  },
] as const;

export function Faq(): JSX.Element {
  return (
    <div className="cx-faq">
      {FAQ.map((item) => (
        <details key={item.q} className="cx-faq-item">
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
