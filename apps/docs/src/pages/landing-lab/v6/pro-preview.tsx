import { useEffect, useRef, useState, type FormEvent, type JSX } from 'react';
import { ArrowRight, Check } from '@caustic-ui/icons';
import { useInView, usePrefersReducedMotion } from '../v4/hooks.ts';
import { ReleaseConsoleScreen } from '../v4/screens/release-console.tsx';
import { SettingsScreen } from '../v4/screens/settings.tsx';
import { scrollToId } from '../v4/chrome.tsx';
import { BillingScreen } from './screens/billing.tsx';
import { MembersScreen } from './screens/members.tsx';
import { FitScreen } from './skin.tsx';
import { choiceSummary, cssVars, type TokenChoice } from './tokens.ts';

/*
 * 04 Pro preview. Four archetypes are drawn as 1px blueprints, the tokens the
 * visitor set in the customizer are sent into them, and four finished screens
 * come out. The screens are real Caustic screens built from the free core
 * (each file passes `caustic check`) and are labelled as previews: the Pro
 * templates themselves are not released.
 */

type Shape =
  | readonly ['r', x: number, y: number, w: number, h: number]
  | readonly ['l', x1: number, y1: number, x2: number, y2: number];

interface Tile {
  readonly id: string;
  readonly name: string;
  readonly archetype: string;
  readonly zones: string;
  readonly shapes: readonly Shape[];
}

/** Blueprints on a 320 by 200 sheet. Each one starts with the navigation rail. */
const RAIL: Shape = ['l', 54, 0, 54, 200];

const TILES: readonly Tile[] = [
  {
    id: 'release',
    name: 'Release console',
    archetype: 'contextual-product-shell',
    zones: 'top-chrome, navigation-pane, work-stage',
    shapes: [
      RAIL,
      ['l', 54, 18, 320, 18],
      ['r', 66, 30, 150, 14],
      ['r', 66, 56, 50, 22],
      ['r', 128, 56, 50, 22],
      ['r', 190, 56, 50, 22],
      ['r', 252, 56, 50, 22],
      ['r', 66, 90, 242, 8],
      ['r', 66, 110, 160, 78],
      ['r', 238, 110, 70, 78],
    ],
  },
  {
    id: 'settings',
    name: 'Notification settings',
    archetype: 'borderless-ruled-flow',
    zones: 'section-band, inline-row',
    shapes: [
      RAIL,
      ['r', 70, 22, 120, 16],
      ['l', 70, 52, 304, 52],
      ['r', 70, 62, 234, 12],
      ['r', 70, 80, 234, 12],
      ['r', 70, 98, 234, 12],
      ['l', 70, 120, 304, 120],
      ['r', 70, 130, 234, 12],
      ['r', 70, 148, 234, 12],
      ['l', 70, 170, 304, 170],
      ['r', 250, 178, 24, 10],
      ['r', 278, 178, 26, 10],
    ],
  },
  {
    id: 'billing',
    name: 'Billing',
    archetype: 'sticky-rail-workspace',
    zones: 'primary-flow, sticky-rail',
    shapes: [
      RAIL,
      ['r', 70, 22, 120, 16],
      ['r', 70, 56, 130, 58],
      ['r', 70, 124, 130, 42],
      ['r', 212, 56, 92, 124],
      ['r', 220, 72, 76, 46],
      ['l', 220, 130, 296, 130],
      ['l', 220, 146, 296, 146],
      ['l', 220, 162, 296, 162],
    ],
  },
  {
    id: 'members',
    name: 'Members',
    archetype: 'filterable-collection-index',
    zones: 'header-toolbar, collection-grid, footer-bar',
    shapes: [
      RAIL,
      ['r', 70, 22, 120, 16],
      ['r', 262, 24, 42, 12],
      ['l', 70, 58, 304, 58],
      ['l', 70, 74, 304, 74],
      ['l', 70, 90, 304, 90],
      ['l', 70, 106, 304, 106],
      ['l', 70, 122, 304, 122],
      ['l', 70, 138, 304, 138],
      ['l', 70, 154, 304, 154],
      ['l', 70, 174, 304, 174],
      ['r', 70, 182, 90, 6],
    ],
  },
] as const;

function screenOf(id: string): JSX.Element {
  if (id === 'release') return <ReleaseConsoleScreen />;
  if (id === 'billing') return <BillingScreen />;
  if (id === 'members') return <MembersScreen />;
  return <SettingsScreen />;
}

function Blueprint({ shapes }: { shapes: readonly Shape[] }): JSX.Element {
  return (
    <div className="cx6-bp" aria-hidden="true">
      {shapes.map((shape, i) => {
        const [kind, a, b, c, d] = shape;
        const left = `${a / 3.2}%`;
        const top = `${b / 2}%`;
        const order = cssVars({ '--i': i });
        if (kind === 'r') {
          return (
            <span
              key={i}
              className="cx6-bp-r"
              style={{ left, top, width: `${c / 3.2}%`, height: `${d / 2}%`, ...order }}
            />
          );
        }
        // A line is either a rule across (same y) or a rail down (same x).
        return a === c ? (
          <span key={i} className="cx6-bp-v" style={{ left, top, height: `${(d - b) / 2}%`, ...order }} />
        ) : (
          <span key={i} className="cx6-bp-h" style={{ left, top, width: `${(c - a) / 3.2}%`, ...order }} />
        );
      })}
    </div>
  );
}

type Stage = 'idle' | 'blueprint' | 'inject' | 'screen';

const BLUEPRINT_MS = 2200;
const INJECT_MS = 2600;

export function ProPreview({ choice }: { choice: TokenChoice }): JSX.Element {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, '-20% 0px');
  const reduced = usePrefersReducedMotion();
  const [stage, setStage] = useState<Stage>('idle');
  /** The tokens that were last sent through the blueprints. */
  const injected = useRef<TokenChoice | null>(null);

  useEffect(() => {
    if (reduced) {
      setStage('screen');
      return undefined;
    }
    if (!inView) return undefined;
    if (stage === 'idle') {
      const timer = window.setTimeout(() => setStage('blueprint'), 80);
      return () => window.clearTimeout(timer);
    }
    if (stage === 'blueprint') {
      const timer = window.setTimeout(() => setStage('inject'), BLUEPRINT_MS);
      return () => window.clearTimeout(timer);
    }
    if (stage === 'inject') {
      injected.current = choice;
      const timer = window.setTimeout(() => setStage('screen'), INJECT_MS);
      return () => window.clearTimeout(timer);
    }
    // New tokens since the last run: play the injection again when it is seen.
    if (injected.current !== null && injected.current !== choice) setStage('idle');
    return undefined;
  }, [inView, reduced, stage, choice]);

  const summary = choiceSummary(choice);

  return (
    <div className="cx6-pro" ref={ref} data-stage={stage}>
      <div className="cx6-pro-strip">
        <span className="cx-mono cx-dim">Your tokens</span>
        <ul className="cx6-pro-chips">
          {summary.map((item, i) => (
            <li key={item.axis} className="cx6-pro-chip" style={cssVars({ '--i': i })}>
              <span className="cx-dim">{item.axis}</span>
              {item.value}
            </li>
          ))}
        </ul>
        <div className="cx6-pro-actions">
          <button type="button" className="cx-textlink" onClick={() => scrollToId('customizer')}>
            Change tokens
          </button>
          <button type="button" className="cx-textlink" onClick={() => setStage('idle')} disabled={reduced}>
            Replay
          </button>
        </div>
      </div>

      <div className="cx6-pro-grid">
        {TILES.map((tile, i) => (
          <figure key={tile.id} className="cx6-tile" style={cssVars({ '--i': i })}>
            <div
              className="cx6-tile-frame"
              role="img"
              aria-label={`${tile.name}: a preview screen on the ${tile.archetype} archetype, in the chosen tokens.`}
            >
              <Blueprint shapes={tile.shapes} />
              <span className="cx6-bp-name cx-mono" aria-hidden="true">
                <span>{tile.archetype}</span>
                <span className="cx-dim">{tile.zones}</span>
              </span>
              <div className="cx6-tile-screen">
                <FitScreen width={1280} choice={choice}>
                  {screenOf(tile.id)}
                </FitScreen>
              </div>
              <span className="cx6-tile-beam" aria-hidden="true" />
            </div>
            <figcaption>
              <span className="cx6-tile-name">{tile.name}</span>
              <span className="cx-mono cx-dim">{tile.archetype}</span>
              <span className="cx6-tag-preview cx-mono">Preview</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="cx6-pro-note">
        These four screens are previews, built today from the free core and your tokens. Pro archetypes and templates
        are in development and not yet for sale.
      </p>
    </div>
  );
}

/* ── Founding waitlist ───────────────────────────────────────────────────── */
const WANTS: readonly string[] = [
  'Dashboards and analytics',
  'Settings and billing',
  'Agent workspaces',
  'Auth and onboarding',
  'Tables and data views',
  'Marketing pages',
] as const;

export function Waitlist(): JSX.Element {
  const [email, setEmail] = useState('');
  const [wants, setWants] = useState<readonly string[]>([]);
  const [done, setDone] = useState(false);

  const toggle = (want: string): void => {
    setWants((current) => (current.includes(want) ? current.filter((item) => item !== want) : [...current, want]));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    // Design comp: the waitlist endpoint is not wired. Nothing leaves the page;
    // the email and the tags stay in component state and only the local
    // confirmation below is shown.
    setDone(true);
  };

  return (
    <div className="cx6-wait" id="waitlist">
      <div className="cx6-wait-copy">
        <span className="cx-mono cx-dim">Founding waitlist</span>
        <h3>
          Tell us which screens you want first. <span>Requests set the template order.</span>
        </h3>
        <p>One email when the paid editions open. No payment and no account today.</p>
      </div>

      {done ? (
        <div className="cx6-wait-done" role="status">
          <span className="cx6-wait-tick" aria-hidden="true">
            <Check size={14} />
          </span>
          <div>
            <p>Noted{wants.length > 0 ? `, with ${wants.length} ${wants.length === 1 ? 'request' : 'requests'}` : ''}.</p>
            <p className="cx6-wait-small">
              This page is a preview and the waitlist is not connected yet, so nothing was sent or stored.
            </p>
          </div>
          <button type="button" className="cx-textlink" onClick={() => setDone(false)}>
            Edit
          </button>
        </div>
      ) : (
        <form className="cx6-wait-form" onSubmit={onSubmit}>
          <fieldset className="cx6-wait-tags">
            <legend className="cx-mono cx-dim">Which designs do you want?</legend>
            <div>
              {WANTS.map((want) => (
                <button
                  key={want}
                  type="button"
                  className="cx6-want"
                  aria-pressed={wants.includes(want)}
                  onClick={() => toggle(want)}
                >
                  {want}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="cx6-wait-row">
            <label className="cx-sr" htmlFor="cx6-wait-email">
              Work email
            </label>
            <input
              id="cx6-wait-email"
              className="cx6-wait-input"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@company.com"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <button type="submit" className="cx-btn cx-btn-solid">
              Join Founding Waitlist
              <ArrowRight size={14} />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
