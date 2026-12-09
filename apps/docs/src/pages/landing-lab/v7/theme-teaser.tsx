import { useState, type JSX } from 'react';
import { ArrowRight } from '@caustic-ui/icons';
import { navigate } from '../../../router.ts';
import { LightField } from '../v4/light-field.tsx';
import { SettingsScreen } from '../v4/screens/settings.tsx';
import { BillingScreen } from '../v6/screens/billing.tsx';
import { V7_HREF } from './chrome.tsx';
import { ChipAxis, ThemedScreen, type ChipOption } from './theme-controls.tsx';
import { CORNER_DEFAULT, sameMode, withBothModes, type Mode, type ThemeState } from './theme-model.ts';
import { updateTheme, useTheme } from './theme-store.ts';

/*
 * Brand adaptation on the landing page: a taste of the theme tool. Three of
 * its inputs (the ink tint, the warmth of the paper, the corner) restyle one
 * real screen. The theme is kept in the shared store, so the tool opens on
 * what was picked here. The tool keeps tints per appearance; a chip here sets
 * the same tint for light and dark.
 */

type InkId = 'neutral' | 'blue' | 'forest' | 'oxblood' | 'aubergine';
type PaperId = 'neutral' | 'warm' | 'cool';
type CornerId = 'sharp' | 'soft' | 'round';

/** A modest chroma: every contrast pair that passes by default passes at any hue. */
const INK_CHROMA = 40;

const INKS: readonly (ChipOption<InkId> & { readonly hue: number; readonly chroma: number })[] = [
  { id: 'neutral', label: 'Neutral', hue: 0, chroma: 0 },
  { id: 'blue', label: 'Blue', hue: 258, chroma: INK_CHROMA },
  { id: 'forest', label: 'Forest', hue: 158, chroma: INK_CHROMA },
  { id: 'oxblood', label: 'Oxblood', hue: 20, chroma: INK_CHROMA },
  { id: 'aubergine', label: 'Aubergine', hue: 320, chroma: INK_CHROMA },
] as const;

const PAPERS: readonly (ChipOption<PaperId> & { readonly hue: number; readonly chroma: number })[] = [
  { id: 'neutral', label: 'Neutral', hue: 0, chroma: 0 },
  { id: 'warm', label: 'Warm', hue: 80, chroma: 10 },
  { id: 'cool', label: 'Cool', hue: 250, chroma: 8 },
] as const;

/** The corner as the tool keeps it: the px radius of a medium control. `radius` is the glyph's own corner. */
const CORNERS: readonly (ChipOption<CornerId> & { readonly px: number; readonly radius: number })[] = [
  { id: 'sharp', label: 'Sharp', px: 4, radius: 1 },
  { id: 'soft', label: 'Soft', px: CORNER_DEFAULT, radius: 5 },
  { id: 'round', label: 'Round', px: 20, radius: 10 },
] as const;

/** The chip that matches both appearances, if one does. */
function inkOf(state: ThemeState): InkId | undefined {
  const { light, dark } = state;
  if (light.inkChroma === 0 && dark.inkChroma === 0) return 'neutral';
  if (light.inkChroma !== dark.inkChroma || light.inkHue !== dark.inkHue) return undefined;
  return INKS.find((item) => item.chroma === light.inkChroma && item.hue === light.inkHue)?.id;
}

function paperOf(state: ThemeState): PaperId | undefined {
  const { light, dark } = state;
  if (light.paperChroma === 0 && dark.paperChroma === 0) return 'neutral';
  if (light.paperChroma !== dark.paperChroma || light.paperHue !== dark.paperHue) return undefined;
  return PAPERS.find((item) => item.chroma === light.paperChroma && item.hue === light.paperHue)?.id;
}

function swatch(lightness: number, chroma: number, hue: number): JSX.Element {
  return <span className="cx6-swatch" style={{ background: `oklch(${lightness} ${chroma / 1000} ${hue})` }} />;
}

type ScreenId = 'billing' | 'settings';

const SCREENS: readonly { readonly id: ScreenId; readonly label: string; readonly width: number }[] = [
  { id: 'billing', label: 'Billing', width: 1280 },
  { id: 'settings', label: 'Settings', width: 1180 },
] as const;

export function ThemeTeaser(): JSX.Element {
  const { state } = useTheme();
  const [screen, setScreen] = useState<ScreenId>('billing');
  const active = SCREENS.find((item) => item.id === screen) ?? SCREENS[0];
  const mode: Mode = state.appearance === 'dark' ? 'dark' : 'light';

  return (
    <div className="cx-stage cx7-tease">
      <LightField className="cx-stage-field" focus={[0.25, 0.8]} seed={2} gain={0.7} />
      <div className="cx7-tease-grid">
        <div className="cx7-tease-panel">
          <ChipAxis
            name="Ink"
            options={INKS}
            value={inkOf(state)}
            glyph={(id) => {
              const ink = INKS.find((item) => item.id === id);
              return swatch(0.5, ink ? ink.chroma * 3 : 0, ink ? ink.hue : 0);
            }}
            onPick={(id) => {
              const ink = INKS.find((item) => item.id === id);
              if (!ink) return;
              updateTheme(withBothModes(state, { inkHue: ink.hue, inkChroma: ink.chroma }));
            }}
          />
          <ChipAxis
            name="Paper"
            options={PAPERS}
            value={paperOf(state)}
            glyph={(id) => {
              const paper = PAPERS.find((item) => item.id === id);
              return swatch(0.92, paper ? paper.chroma * 3 : 0, paper ? paper.hue : 0);
            }}
            onPick={(id) => {
              const paper = PAPERS.find((item) => item.id === id);
              if (!paper) return;
              updateTheme(withBothModes(state, { paperHue: paper.hue, paperChroma: paper.chroma }));
            }}
          />
          <ChipAxis
            name="Corner"
            options={CORNERS}
            value={CORNERS.find((item) => item.px === state.corner)?.id}
            glyph={(id) => (
              <span
                className="cx6-corner"
                style={{ borderTopLeftRadius: CORNERS.find((item) => item.id === id)?.radius ?? 5 }}
              />
            )}
            onPick={(id) => {
              const corner = CORNERS.find((item) => item.id === id);
              if (corner) updateTheme({ ...state, corner: corner.px });
            }}
          />
          <div className="cx7-tease-more">
            <a
              className="cx-btn cx-btn-solid"
              href={V7_HREF.theme}
              onClick={(event) => {
                event.preventDefault();
                navigate(V7_HREF.theme);
              }}
            >
              Open the theme tool
              <ArrowRight size={14} />
            </a>
            <p>
              {sameMode(state.light, state.dark)
                ? 'It adds separate light and dark tints, fonts, type scale, depth and density, with a live contrast check and an export.'
                : 'Light and dark differ in this theme. The tool edits each one.'}
            </p>
          </div>
        </div>

        <div className="cx7-tease-stage">
          <div className="cx-seg cx7-seg" role="group" aria-label="Preview screen">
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
          <div
            className="cx6-cz-frame cx7-live"
            role="img"
            aria-label={`The ${active ? active.label : 'Billing'} screen in the chosen ink, paper and corner.`}
          >
            <div className="cx6-cz-layer">
              <ThemedScreen state={state} mode={mode} width={active ? active.width : 1280}>
                {screen === 'settings' ? <SettingsScreen /> : <BillingScreen />}
              </ThemedScreen>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
