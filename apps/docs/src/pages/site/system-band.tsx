import { type JSX } from 'react';
import { SITE_META } from '../../site-meta.ts';
import { cssVars } from './tokens.ts';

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
  {
    corner: 'tl',
    name: 'Design system',
    figure: String(SITE_META.publicComponentCount),
    unit: 'components',
  },
  {
    corner: 'tr',
    name: 'Design grammar',
    figure: String(SITE_META.archetypeCount),
    unit: 'archetypes',
  },
  { corner: 'br', name: 'Progressive discovery', figure: '6', unit: 'steps' },
  { corner: 'bl', name: 'Static checker', figure: String(SITE_META.checkRuleCount), unit: 'rules' },
] as const;

const RADIUS = 52;
const OFFSET = 40;
const LOOP = 40;
const TICKS = 48;

const CENTERS: Record<Corner, readonly [number, number]> = {
  tl: [-OFFSET, -OFFSET],
  tr: [OFFSET, -OFFSET],
  br: [OFFSET, OFFSET],
  bl: [-OFFSET, OFFSET],
};

/** Half the height of the lens two neighboring rings share. */
const LENS = Math.sqrt(RADIUS * RADIUS - OFFSET * OFFSET);
/** The lens between the two top rings. The other three are this one, turned. */
const LENS_PATH = `M0 ${(-OFFSET - LENS).toFixed(2)}A${RADIUS} ${RADIUS} 0 0 1 0 ${(-OFFSET + LENS).toFixed(2)}A${RADIUS} ${RADIUS} 0 0 1 0 ${(-OFFSET - LENS).toFixed(2)}Z`;

const TICK_PERIOD = (2 * Math.PI * RADIUS) / TICKS;
const LOOP_LENGTH = 2 * Math.PI * LOOP;

export function SystemBand(): JSX.Element {
  return (
    <section className="cx-wrap cx-sys" id="system" aria-labelledby="cx-sys-title">
      <div className="cx-sys-frame">
        <div className="cx-sys-copy">
          {/* The first section after the page title, so its heading is an h2. */}
          <h2 id="cx-sys-title">
            Four parts. One system. <span>Each feeds the next.</span>
          </h2>
          <p>
            Components, a design grammar, step-by-step discovery and a static check, all reading
            from one catalog.
          </p>
        </div>

        <div className="cx-sys-fig">
          <svg className="cx-sys-art" viewBox="-100 -100 200 200" aria-hidden="true">
            {/* The overlaps: where one part hands over to the next. */}
            {[0, 1, 2, 3].map((turn) => (
              <path
                key={`lens-${turn}`}
                className="cx-sys-lens"
                d={LENS_PATH}
                transform={`rotate(${turn * 90})`}
                style={cssVars({ '--i': turn })}
              />
            ))}

            {PARTS.map((part, i) => {
              const [cx, cy] = CENTERS[part.corner];
              return (
                <g key={part.corner} className="cx-sys-ring" data-turn={i % 2 === 0 ? 'cw' : 'ccw'}>
                  <circle cx={cx} cy={cy} r={RADIUS} />
                  <circle
                    className="cx-sys-ticks"
                    cx={cx}
                    cy={cy}
                    r={RADIUS}
                    strokeDasharray={`0.8 ${(TICK_PERIOD - 0.8).toFixed(3)}`}
                  />
                </g>
              );
            })}

            {/* The one loop through all four, and the pulse that travels it. */}
            <circle className="cx-sys-loop" r={LOOP} />
            <circle
              className="cx-sys-pulse"
              r={LOOP}
              transform="rotate(180)"
              strokeDasharray={`22 ${(LOOP_LENGTH - 22).toFixed(3)}`}
              style={cssVars({ '--cx-loop': `${(-LOOP_LENGTH).toFixed(3)}px` })}
            />

            <path className="cx-sys-cross" d="M-7 0H7M0 -7V7" />
            <circle className="cx-sys-core" r="2.4" />
          </svg>

          <ol className="cx-sys-parts">
            {PARTS.map((part, i) => (
              <li
                key={part.corner}
                className="cx-sys-part"
                data-corner={part.corner}
                style={cssVars({ '--i': i })}
              >
                <span className="cx-sys-name">{part.name}</span>
                <span className="cx-sys-count">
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
