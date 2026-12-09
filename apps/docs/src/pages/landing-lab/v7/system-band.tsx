import { type JSX } from 'react';
import { cssVars } from '../v6/tokens.ts';

/*
 * One system, as a half-height band. Four tick-marked rings mesh like gears,
 * each overlapping the next, around the one point where all four meet. A pulse
 * travels the loop through every overlap, and the label of the ring it is in
 * lights up: components feed the grammar, the grammar feeds discovery,
 * discovery is held by the check, and the check reads the same components.
 */

type Corner = 'tl' | 'tr' | 'br' | 'bl';

interface SystemPart {
  readonly corner: Corner;
  readonly name: string;
  readonly figure: string;
  readonly unit: string;
}

/** Clockwise from the top left: the order the pulse visits them. */
const PARTS: readonly SystemPart[] = [
  { corner: 'tl', name: 'Design system', figure: '111', unit: 'components' },
  { corner: 'tr', name: 'Design grammar', figure: '12', unit: 'archetypes' },
  { corner: 'br', name: 'Progressive discovery', figure: '6', unit: 'steps' },
  { corner: 'bl', name: 'Static checker', figure: '38', unit: 'rules' },
] as const;

const RADIUS = 52;
const OFFSET = 40;
const LOOP = 40;
const TICKS = 48;

const CENTRES: Record<Corner, readonly [number, number]> = {
  tl: [-OFFSET, -OFFSET],
  tr: [OFFSET, -OFFSET],
  br: [OFFSET, OFFSET],
  bl: [-OFFSET, OFFSET],
};

/** Half the height of the lens two neighbouring rings share. */
const LENS = Math.sqrt(RADIUS * RADIUS - OFFSET * OFFSET);
/** The lens between the two top rings. The other three are this one, turned. */
const LENS_PATH = `M0 ${(-OFFSET - LENS).toFixed(2)}A${RADIUS} ${RADIUS} 0 0 1 0 ${(-OFFSET + LENS).toFixed(2)}A${RADIUS} ${RADIUS} 0 0 1 0 ${(-OFFSET - LENS).toFixed(2)}Z`;

const TICK_PERIOD = (2 * Math.PI * RADIUS) / TICKS;
const LOOP_LENGTH = 2 * Math.PI * LOOP;

export function SystemBand(): JSX.Element {
  return (
    <section className="cx-wrap cx7-sys" id="system" aria-labelledby="cx7-sys-title">
      <div className="cx7-sys-frame">
        <div className="cx7-sys-copy">
          {/* The first section after the page title, so its heading is an h2. */}
          <h2 id="cx7-sys-title">
            Four parts. One system. <span>Each feeds the next.</span>
          </h2>
          <p>Components, a design grammar, step-by-step discovery and a static check, all reading from one catalog.</p>
        </div>

        <div className="cx7-sys-fig">
          <svg className="cx7-sys-art" viewBox="-100 -100 200 200" aria-hidden="true">
            {/* The overlaps: where one part hands over to the next. */}
            {[0, 1, 2, 3].map((turn) => (
              <path
                key={`lens-${turn}`}
                className="cx7-sys-lens"
                d={LENS_PATH}
                transform={`rotate(${turn * 90})`}
                style={cssVars({ '--i': turn })}
              />
            ))}

            {PARTS.map((part, i) => {
              const [cx, cy] = CENTRES[part.corner];
              return (
                <g key={part.corner} className="cx7-sys-ring" data-turn={i % 2 === 0 ? 'cw' : 'ccw'}>
                  <circle cx={cx} cy={cy} r={RADIUS} />
                  <circle
                    className="cx7-sys-ticks"
                    cx={cx}
                    cy={cy}
                    r={RADIUS}
                    strokeDasharray={`0.8 ${(TICK_PERIOD - 0.8).toFixed(3)}`}
                  />
                </g>
              );
            })}

            {/* The one loop through all four, and the pulse that travels it. */}
            <circle className="cx7-sys-loop" r={LOOP} />
            <circle
              className="cx7-sys-pulse"
              r={LOOP}
              transform="rotate(180)"
              strokeDasharray={`22 ${(LOOP_LENGTH - 22).toFixed(3)}`}
              style={cssVars({ '--cx7-loop': `${(-LOOP_LENGTH).toFixed(3)}px` })}
            />

            <path className="cx7-sys-cross" d="M-7 0H7M0 -7V7" />
            <circle className="cx7-sys-core" r="2.4" />
          </svg>

          <ol className="cx7-sys-parts">
            {PARTS.map((part, i) => (
              <li key={part.corner} className="cx7-sys-part" data-corner={part.corner} style={cssVars({ '--i': i })}>
                <span className="cx7-sys-name">{part.name}</span>
                <span className="cx7-sys-count">
                  <b>{part.figure}</b> {part.unit}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
