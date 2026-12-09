import { useEffect, useRef, useState, type CSSProperties, type JSX } from 'react';
import { useFitZoom } from '../v4/hooks.ts';
import { LightField } from '../v4/light-field.tsx';
import { SettingsScreen } from '../v4/screens/settings.tsx';
import { UsageSeatsScreen } from '../v4/screens/usage-seats.tsx';

/*
 * Make it yours. The visitor picks a theme, a corner scale and a surface tone.
 * Each choice is nothing but a theme attribute and a few token overrides on the
 * wrapper of two real Caustic screens, and the readout prints exactly the
 * declarations that were applied. The component code and the layout never change.
 */

type Theme = 'light' | 'dark';

const THEMES: readonly { readonly id: Theme; readonly label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
] as const;

/** Corner steps, as multiples of the system's own corner scale. */
const CORNERS: readonly { readonly id: string; readonly label: string; readonly factor: number }[] = [
  { id: 'sharp', label: 'Sharp', factor: 0.3 },
  { id: 'crisp', label: 'Crisp', factor: 0.65 },
  { id: 'default', label: 'Default', factor: 1 },
  { id: 'soft', label: 'Soft', factor: 1.4 },
] as const;
const DEFAULT_CORNER = 2;

const SURFACE_TOKENS = [
  '--cs-color-bg',
  '--cs-color-surface',
  '--cs-color-bg-sunken',
  '--cs-color-border-subtle',
  '--cs-color-border',
] as const;

/** One value per surface token, in the order of SURFACE_TOKENS. */
type Surfaces = readonly [string, string, string, string, string];

interface Tone {
  readonly id: string;
  readonly label: string;
  /** The page and surface colours, shown on the swatch. */
  readonly swatch: Readonly<Record<Theme, readonly [string, string]>>;
  /** Token overrides per theme. The default tone overrides nothing. */
  readonly values: Readonly<Record<Theme, Surfaces>> | null;
}

const TONES: readonly Tone[] = [
  {
    id: 'neutral',
    label: 'Neutral',
    swatch: { light: ['#f8f8f8', '#ffffff'], dark: ['#0a0a0a', '#121212'] },
    values: null,
  },
  {
    id: 'slate',
    label: 'Slate',
    swatch: { light: ['#eef2f7', '#fbfcfe'], dark: ['#0c1016', '#121821'] },
    values: {
      light: ['#eef2f7', '#fbfcfe', '#e3e9f1', '#dfe6ee', '#cdd7e3'],
      dark: ['#0c1016', '#121821', '#080b10', '#1f2835', '#2a3545'],
    },
  },
  {
    id: 'sand',
    label: 'Sand',
    swatch: { light: ['#f3ecdf', '#fbf7ef'], dark: ['#14110d', '#1c1813'] },
    values: {
      light: ['#f3ecdf', '#fbf7ef', '#ebe2d2', '#e4d9c6', '#d6c8b0'],
      dark: ['#14110d', '#1c1813', '#0e0c09', '#2a241c', '#393126'],
    },
  },
  {
    id: 'moss',
    label: 'Moss',
    swatch: { light: ['#eef2ec', '#f9fbf8'], dark: ['#0d1210', '#141b18'] },
    values: {
      light: ['#eef2ec', '#f9fbf8', '#e3e9e0', '#dde5d9', '#cad5c5'],
      dark: ['#0d1210', '#141b18', '#090d0b', '#1f2a25', '#2b3932'],
    },
  },
  {
    id: 'plum',
    label: 'Plum',
    swatch: { light: ['#f3eff4', '#fcfafc'], dark: ['#120f14', '#1a161d'] },
    values: {
      light: ['#f3eff4', '#fcfafc', '#e9e3eb', '#e4dde6', '#d3c9d6'],
      dark: ['#120f14', '#1a161d', '#0c0a0e', '#29232d', '#38303d'],
    },
  },
] as const;

const SETTINGS_LOGICAL_WIDTH = 960;

type Declaration = readonly [name: string, value: string];

/** The system's own corner scale, read from the page so the steps stay relative to it. */
function useBaseCornerScale(): number {
  const [base, setBase] = useState(1);
  useEffect(() => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--cs-corner-scale');
    const parsed = Number.parseFloat(raw);
    if (Number.isFinite(parsed) && parsed > 0) setBase(parsed);
  }, []);
  return base;
}

/* The screens never change, so the same elements are reused on every render. */
const USAGE_SCREEN: JSX.Element = <UsageSeatsScreen />;
const SETTINGS_SCREEN: JSX.Element = <SettingsScreen />;

export function Customizer(): JSX.Element {
  const [theme, setTheme] = useState<Theme>('light');
  const [corner, setCorner] = useState(DEFAULT_CORNER);
  const [tone, setTone] = useState(0);
  const base = useBaseCornerScale();

  const blockRef = useRef<HTMLDivElement | null>(null);
  const screenRef = useRef<HTMLDivElement | null>(null);
  const zoom = useFitZoom(screenRef, SETTINGS_LOGICAL_WIDTH);

  const cornerStep = CORNERS[corner] ?? CORNERS[DEFAULT_CORNER];
  const toneStep = TONES[tone] ?? TONES[0];

  const declarations: Declaration[] = [];
  if (cornerStep && corner !== DEFAULT_CORNER) {
    declarations.push(['--cs-corner-scale', (base * cornerStep.factor).toFixed(2)]);
  }
  const surfaces = toneStep?.values ? toneStep.values[theme] : null;
  if (surfaces) {
    SURFACE_TOKENS.forEach((name, i) => {
      const value = surfaces[i];
      if (value) declarations.push([name, value]);
    });
  }
  const signature = declarations.map(([name, value]) => `${name}:${value}`).join(';');

  // Apply exactly what the readout prints, and nothing else, to both wrappers.
  useEffect(() => {
    const active = new Map<string, string>();
    for (const entry of signature.split(';')) {
      const cut = entry.indexOf(':');
      if (cut > 0) active.set(entry.slice(0, cut), entry.slice(cut + 1));
    }
    for (const el of [blockRef.current, screenRef.current]) {
      if (!el) continue;
      for (const name of ['--cs-corner-scale', ...SURFACE_TOKENS]) {
        const value = active.get(name);
        if (value) el.style.setProperty(name, value);
        else el.style.removeProperty(name);
      }
    }
  }, [signature]);

  return (
    <div className="cx-stage cx5-custom">
      <LightField className="cx-stage-field" focus={[0.75, 0.2]} seed={2} gain={0.8} />

      <div className="cx5-bench">
        <div className="cx-real cx-real-bare cx5-skin cx5-pane cx5-pane-block" data-theme={theme} ref={blockRef}>
          {USAGE_SCREEN}
        </div>
        <div className="cx5-pane-slot">
          <div className="cx-real cx-real-bare cx5-skin cx5-pane cx5-pane-screen" data-theme={theme} ref={screenRef}>
            <div
              className="cx-fit"
              style={{ width: SETTINGS_LOGICAL_WIDTH, height: `${100 / zoom}%`, zoom }}
              aria-hidden="true"
              inert
            >
              {SETTINGS_SCREEN}
            </div>
          </div>
        </div>
      </div>

      <div className="cx5-deck">
        <div className="cx5-knob" role="group" aria-label="Theme">
          <span className="cx5-knob-label">Theme</span>
          <div className="cx5-opts">
            {THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                className="cx5-opt"
                aria-pressed={item.id === theme}
                onClick={() => setTheme(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="cx5-knob" role="group" aria-label="Corner scale">
          <span className="cx5-knob-label">Corners</span>
          <div className="cx5-opts">
            {CORNERS.map((item, i) => {
              const glyph: CSSProperties = { borderTopLeftRadius: Math.round(2 + item.factor * 7) };
              return (
                <button
                  key={item.id}
                  type="button"
                  className="cx5-opt"
                  aria-pressed={i === corner}
                  onClick={() => setCorner(i)}
                >
                  <span className="cx5-opt-corner" style={glyph} aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="cx5-knob" role="group" aria-label="Surface tone">
          <span className="cx5-knob-label">Surface tone</span>
          <div className="cx5-opts">
            {TONES.map((item, i) => {
              const [page, surface] = item.swatch[theme];
              const swatch: CSSProperties = { background: `linear-gradient(135deg, ${page} 50%, ${surface} 50%)` };
              return (
                <button
                  key={item.id}
                  type="button"
                  className="cx5-opt"
                  aria-pressed={i === tone}
                  onClick={() => setTone(i)}
                >
                  <span className="cx5-opt-swatch" style={swatch} aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="cx5-readout">
          <span className="cx5-knob-label">What changed</span>
          <pre aria-live="polite">
            <code>
              <span className="cx5-readout-sel">{`[data-theme="${theme}"] {`}</span>
              {'\n'}
              {declarations.length === 0 ? (
                <span className="cx5-readout-none">{'  /* no overrides */\n'}</span>
              ) : (
                declarations.map(([name, value]) => (
                  <span key={name}>
                    {'  '}
                    <span className="cx5-readout-name">{name}</span>: {value};{'\n'}
                  </span>
                ))
              )}
              <span className="cx5-readout-sel">{'}'}</span>
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}
