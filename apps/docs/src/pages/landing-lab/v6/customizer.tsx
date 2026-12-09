import { useEffect, useMemo, useRef, useState, type JSX, type ReactNode } from 'react';
import { Check, Copy } from '@caustic-ui/icons';
import { usePrefersReducedMotion } from '../v4/hooks.ts';
import { LightField } from '../v4/light-field.tsx';
import { ReleaseConsoleScreen } from '../v4/screens/release-console.tsx';
import { SettingsScreen } from '../v4/screens/settings.tsx';
import { BillingScreen } from './screens/billing.tsx';
import { FitScreen } from './skin.tsx';
import {
  ACCENTS,
  CORNERS,
  DENSITIES,
  SURFACES,
  TYPES,
  tokensCss,
  type TokenChoice,
} from './tokens.ts';

/*
 * 03 Token and foundation customizer. Five axes, each a handful of `--cs-*`
 * overrides, applied to real screens as the visitor picks. A change does not
 * re-lay the screen out: a pane of light crosses it and the same structure
 * comes out the other side in the new tokens. The generated overrides are
 * shown as they are and can be copied as tokens.css.
 */

type ScreenId = 'settings' | 'billing' | 'release';

const SCREENS: readonly { readonly id: ScreenId; readonly label: string; readonly width: number }[] = [
  { id: 'settings', label: 'Settings', width: 1180 },
  { id: 'billing', label: 'Billing', width: 1280 },
  { id: 'release', label: 'Release', width: 1440 },
] as const;

function screenOf(id: ScreenId): JSX.Element {
  if (id === 'billing') return <BillingScreen />;
  if (id === 'release') return <ReleaseConsoleScreen />;
  return <SettingsScreen />;
}

interface AxisOption<Id extends string> {
  readonly id: Id;
  readonly label: string;
}

function Axis<Id extends string>({
  index,
  name,
  token,
  options,
  value,
  glyph,
  onPick,
}: {
  index: string;
  name: string;
  token: string;
  options: readonly AxisOption<Id>[];
  value: Id;
  glyph: (id: Id) => ReactNode;
  onPick: (id: Id) => void;
}): JSX.Element {
  return (
    <div className="cx6-axis" role="group" aria-label={name}>
      <div className="cx6-axis-head">
        <span className="cx6-axis-name">
          <span className="cx-mono cx-dim">{index}</span>
          {name}
        </span>
        <code className="cx6-axis-token">{token}</code>
      </div>
      <div className="cx6-opts">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="cx6-opt"
            aria-pressed={option.id === value}
            onClick={() => onPick(option.id)}
          >
            <span className="cx6-opt-glyph" aria-hidden="true">
              {glyph(option.id)}
            </span>
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function swatchOf(options: readonly { readonly id: string; readonly swatch?: string }[], id: string): ReactNode {
  const swatch = options.find((option) => option.id === id)?.swatch;
  return <span className="cx6-swatch" style={swatch ? { background: swatch } : undefined} />;
}

const CORNER_RADIUS: Readonly<Record<string, number>> = { sharp: 1, soft: 5, round: 10 };

export function Customizer({
  choice,
  onChange,
}: {
  choice: TokenChoice;
  onChange: (next: TokenChoice) => void;
}): JSX.Element {
  const reduced = usePrefersReducedMotion();
  const [screen, setScreen] = useState<ScreenId>('settings');
  /** The tokens the screen is leaving, kept underneath while the pane crosses. */
  const [before, setBefore] = useState<TokenChoice>(choice);
  const [wipe, setWipe] = useState(0);
  const [copied, setCopied] = useState(false);
  const css = useMemo(() => tokensCss(choice), [choice]);
  const choiceRef = useRef(choice);
  choiceRef.current = choice;

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const apply = (next: TokenChoice): void => {
    setBefore(choiceRef.current);
    setWipe((value) => value + 1);
    setCopied(false);
    onChange(next);
  };

  const active = SCREENS.find((item) => item.id === screen) ?? SCREENS[0];
  const width = active ? active.width : 1180;

  return (
    <div className="cx-stage cx6-cz">
      <LightField className="cx-stage-field" focus={[0.25, 0.8]} seed={2} gain={0.7} />
      <div className="cx6-cz-grid">
        <div className="cx6-cz-panel">
          <Axis
            index="01"
            name="Surface"
            token="--cs-color-bg"
            options={SURFACES}
            value={choice.surface}
            glyph={(id) => swatchOf(SURFACES, id)}
            onPick={(surface) => apply({ ...choice, surface })}
          />
          <Axis
            index="02"
            name="Accent"
            token="--cs-color-surface-inverse"
            options={ACCENTS}
            value={choice.accent}
            glyph={(id) =>
              id === 'ink' ? <span className="cx6-swatch" data-ink="" /> : swatchOf(ACCENTS, id)
            }
            onPick={(accent) => apply({ ...choice, accent })}
          />
          <Axis
            index="03"
            name="Corner"
            token="--cs-corner-scale"
            options={CORNERS}
            value={choice.corner}
            glyph={(id) => <span className="cx6-corner" style={{ borderTopLeftRadius: CORNER_RADIUS[id] ?? 5 }} />}
            onPick={(corner) => apply({ ...choice, corner })}
          />
          <Axis
            index="04"
            name="Type"
            token="--cs-font-ui"
            options={TYPES}
            value={choice.type}
            glyph={(id) => (
              <span className="cx6-ag" data-face={id}>
                Ag
              </span>
            )}
            onPick={(type) => apply({ ...choice, type })}
          />
          <Axis
            index="05"
            name="Density"
            token="--cs-control-md"
            options={DENSITIES}
            value={choice.density}
            glyph={(id) => <span className="cx6-rows" data-density={id} />}
            onPick={(density) => apply({ ...choice, density })}
          />
        </div>

        <div className="cx6-cz-stage">
          <div className="cx6-cz-bar">
            <span className="cx-mono cx-dim">Real screens, live tokens</span>
            <div className="cx-seg" role="group" aria-label="Screen">
              {SCREENS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="cx-seg-item"
                  aria-pressed={item.id === screen}
                  onClick={() => setScreen(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div
            className="cx6-cz-frame"
            role="img"
            aria-label={`The ${active ? active.label : 'Settings'} screen rendered with the chosen tokens.`}
          >
            <div className="cx6-cz-layer">
              <FitScreen width={width} choice={before}>
                {screenOf(screen)}
              </FitScreen>
            </div>
            <div className="cx6-cz-layer cx6-cz-in" key={wipe} data-still={wipe === 0 || reduced ? '' : undefined}>
              <FitScreen width={width} choice={choice}>
                {screenOf(screen)}
              </FitScreen>
            </div>
            {wipe > 0 && !reduced ? <span className="cx6-cz-pane" key={`pane-${wipe}`} aria-hidden="true" /> : null}
          </div>
        </div>

        <div className="cx6-cz-code">
          <div className="cx6-cz-code-bar">
            <span className="cx-mono">tokens.css</span>
            <button
              type="button"
              className="cx-btn cx-btn-quiet cx-btn-sm"
              onClick={() => {
                void navigator.clipboard.writeText(css).then(
                  () => setCopied(true),
                  () => setCopied(false),
                );
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              Copy tokens.css
            </button>
            <span className="cx-sr" role="status">
              {copied ? 'tokens.css copied' : ''}
            </span>
          </div>
          <pre className="cx6-cz-pre" tabIndex={0} aria-label="Generated token overrides">
            <code>{css}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}

/** Two ways to take Caustic into a project, as the CLI and the package offer them. */
export function OwnIt(): JSX.Element {
  return (
    <div className="cx6-own">
      <div className="cx6-own-cell">
        <span className="cx-mono cx-dim">Install the package</span>
        <code>npm install @caustic-ui/react@next</code>
        <p>Import the components and take updates with your package manager.</p>
      </div>
      <div className="cx6-own-cell">
        <span className="cx-mono cx-dim">Or copy the source</span>
        <code>npx @caustic-ui/cli add settings-list</code>
        <p>
          The files become yours. <code>diff</code> shows how they differ and <code>update</code> keeps your edits.
        </p>
      </div>
    </div>
  );
}
