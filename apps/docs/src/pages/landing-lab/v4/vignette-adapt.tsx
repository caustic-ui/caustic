import { useEffect, useRef, useState, type JSX } from 'react';
import { useInView, usePrefersReducedMotion } from './hooks.ts';
import { LightField } from './light-field.tsx';
import { UsageSeatsScreen } from './screens/usage-seats.tsx';

/*
 * Vignette 04: one foundation, three companies. The block is a real Caustic
 * screen and each brand is a handful of token overrides on its wrapper (see
 * .cx-skin in landing.css). The block never re-lays out:
 * a pane of light crosses it and the same structure comes out the other side
 * in another company's tone, type and corner.
 */

interface Brand {
  readonly id: string;
  readonly name: string;
  readonly kind: string;
  readonly mode: 'light' | 'dark';
  readonly traits: readonly string[];
}

const BRANDS: readonly Brand[] = [
  {
    id: 'paper',
    name: 'Caustic Paper',
    kind: 'The default',
    mode: 'light',
    traits: ['data-theme="light"', 'no overrides'],
  },
  {
    id: 'slate',
    name: 'Slate Ops',
    kind: 'Infrastructure company',
    mode: 'dark',
    traits: ['data-theme="dark"', '--cs-corner-scale: 0.35', '--cs-color-bg'],
  },
  {
    id: 'editorial',
    name: 'Warm Editorial',
    kind: 'Publishing platform',
    mode: 'light',
    traits: ['data-theme="light"', '--cs-corner-scale: 1.35', '--cs-color-surface'],
  },
] as const;

const WIPE_MS = 1300;
const HOLD_MS = 3600;

export function AdaptVignette(): JSX.Element {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(stageRef, '-15% 0px');
  const reduced = usePrefersReducedMotion();
  const [current, setCurrent] = useState(0);
  const [previous, setPrevious] = useState(0);
  const [wipe, setWipe] = useState(0);
  const [touched, setTouched] = useState(false);

  const go = (next: number): void => {
    if (next === current) return;
    setPrevious(current);
    setCurrent(next);
    setWipe((value) => value + 1);
  };
  const goRef = useRef(go);
  goRef.current = go;
  const currentRef = useRef(current);
  currentRef.current = current;

  useEffect(() => {
    if (!inView || touched || reduced) return undefined;
    const timer = window.setInterval(() => {
      goRef.current((currentRef.current + 1) % BRANDS.length);
    }, HOLD_MS + WIPE_MS);
    return () => window.clearInterval(timer);
  }, [inView, touched, reduced]);

  const brand = BRANDS[current] ?? BRANDS[0];
  const before = BRANDS[previous] ?? BRANDS[0];

  return (
    <div className="cx-stage cx-adapt" ref={stageRef}>
      <LightField className="cx-stage-field" focus={[0.3, 0.75]} seed={2} gain={0.9} />

      <div className="cx-adapt-frame">
        <div className="cx-adapt-layer">
          <div className="cx-real cx-real-bare cx-skin" data-brand={before?.id} data-theme={before?.mode ?? 'light'}>
            <UsageSeatsScreen />
          </div>
        </div>
        <div className="cx-adapt-layer cx-adapt-in" key={wipe} data-still={wipe === 0 || reduced ? '' : undefined}>
          <div className="cx-real cx-real-bare cx-skin" data-brand={brand?.id} data-theme={brand?.mode ?? 'light'}>
            <UsageSeatsScreen />
          </div>
        </div>
        {wipe > 0 && !reduced ? <span className="cx-adapt-pane" key={`pane-${wipe}`} aria-hidden="true" /> : null}
      </div>

      <div className="cx-brands" role="group" aria-label="Brand adaptation">
        {BRANDS.map((item, index) => (
          <button
            type="button"
            key={item.id}
            className="cx-brand"
            aria-pressed={index === current}
            onClick={() => {
              setTouched(true);
              go(index);
            }}
          >
            <span className="cx-brand-swatch" data-brand={item.id} aria-hidden="true" />
            <span className="cx-brand-text">
              <span className="cx-brand-name">{item.name}</span>
              <span className="cx-brand-kind">{item.kind}</span>
            </span>
            <span className="cx-brand-traits">
              {item.traits.map((trait) => (
                <span key={trait}>{trait}</span>
              ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
