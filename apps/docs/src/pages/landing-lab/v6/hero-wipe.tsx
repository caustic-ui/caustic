import { useRef, type JSX } from 'react';
import { useInView } from '../v4/hooks.ts';
import { ReleaseConsoleScreen } from '../v4/screens/release-console.tsx';
import { FitScreen } from './skin.tsx';

const LOGICAL_WIDTH = 1440;

/*
 * 01 Hero: one real screen in two themes. The Dark layer lies underneath, the
 * Paper layer is clipped to the left of a 1px band of light, and the band
 * crosses the frame on its own (`cx6-wipe` in landing.css). Nothing is dragged.
 * With reduced motion the band rests in the middle and both halves show.
 */
export function HeroWipe(): JSX.Element {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, '80px');
  return (
    <div className="cx6-wipe-wrap">
      <div className="cx6-wipe-caps cx-mono" aria-hidden="true">
        <span>
          Paper <span className="cx-dim">data-theme="light"</span>
        </span>
        <span className="cx-dim">one file, no dark: variants</span>
        <span>
          Dark <span className="cx-dim">data-theme="dark"</span>
        </span>
      </div>
      <div
        ref={ref}
        className="cx6-wipe"
        data-run={inView ? '' : undefined}
        role="img"
        aria-label="A Caustic release console, shown in the Paper light theme and in the Dark theme. Only the theme attribute differs."
      >
        <div className="cx6-wipe-layer">
          <FitScreen width={LOGICAL_WIDTH} theme="dark">
            <ReleaseConsoleScreen />
          </FitScreen>
        </div>
        <div className="cx6-wipe-layer cx6-wipe-paper">
          <FitScreen width={LOGICAL_WIDTH} theme="light">
            <ReleaseConsoleScreen />
          </FitScreen>
        </div>
        <span className="cx6-wipe-band" aria-hidden="true" />
      </div>
    </div>
  );
}
