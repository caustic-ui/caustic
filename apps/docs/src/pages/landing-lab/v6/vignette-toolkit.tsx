import { useCallback, useEffect, useRef, useState, type CSSProperties, type JSX } from 'react';
import { useFitZoom, useInView, usePrefersReducedMotion } from '../v4/hooks.ts';
import { LightField } from '../v4/light-field.tsx';
import { SettingsDriftScreen } from '../v4/screens/settings.drift.tsx';
import { SettingsScreen } from '../v4/screens/settings.tsx';
import { cssVars } from './tokens.ts';

/*
 * 02 Agent toolkit, v6. A copy of the v4 story (one brief, six calls, one
 * screen) rebuilt in the DOM so every mark is crisp:
 *
 *   - "What Caustic answers" is the real shape of each command's response,
 *     shortened from the CLI's own output, set as key and value rows.
 *   - "What the agent builds" assembles the screen in steps: named zones, the
 *     archetype's bands, the bands settling onto the rhythm, components
 *     arriving as outlines, tokens filling them in.
 *   - Step 06 swaps the drawing for the two real files. The drifted screen
 *     (settings.drift.tsx) shows the findings `caustic check` prints for it,
 *     a 1px beam descends, and the checked screen (settings.tsx) replaces it.
 *     The Before / After toggle holds either state.
 */

interface StoryStep {
  readonly title: string;
  readonly note: string;
  readonly cli: string;
  readonly mcp: string;
  readonly command: string;
  readonly rows: readonly (readonly [string, string])[];
}

const STEPS: readonly StoryStep[] = [
  {
    title: 'Plan',
    note: 'The brief becomes a plan: which archetypes, components and tokens fit this screen.',
    cli: 'caustic plan',
    mcp: 'plan',
    command: 'caustic plan "notification settings for a workspace"',
    rows: [
      ['archetypes', 'borderless-ruled-flow 9.8, master-detail-split 7.7'],
      ['components', 'settings-list, nav-list, list, toast'],
      ['install', 'npm install @caustic-ui/react@next'],
    ],
  },
  {
    title: 'Archetypes',
    note: 'It filters the 12 screen archetypes for the layout that fits, instead of guessing one.',
    cli: 'caustic archetypes',
    mcp: 'list_archetypes',
    command: 'caustic archetypes',
    rows: [
      ['contextual-product-shell', 'app-frame, navigation-frame, tri-pane'],
      ['borderless-ruled-flow', 'section, configuration, vertical-stack'],
      ['zones', 'section-band + inline-row'],
    ],
  },
  {
    title: 'Compose',
    note: 'Zones, rhythm and the seams between bands are laid down from the archetypes.',
    cli: 'caustic compose',
    mcp: 'compose_archetypes',
    command: 'caustic compose contextual-product-shell borderless-ruled-flow',
    rows: [
      ['root frame', 'tri-pane [248px minmax(0, 1fr) 320px]'],
      ['slot work-stage', 'vertical-stack, section=gap-48, block=gap-24'],
      ['divider', 'gap-24 + border-t border-border-subtle pt-24'],
    ],
  },
  {
    title: 'Components',
    note: 'It reads the real components and their props from the catalog. Nothing is invented.',
    cli: 'caustic show',
    mcp: 'component_info',
    command: 'caustic show settings-list',
    rows: [
      ['SettingsList', 'list, scope: core'],
      ['import', '{ SettingsList, SettingsRow, SettingsNote }'],
      ['next', 'caustic show settings-list --depth api'],
    ],
  },
  {
    title: 'Tokens',
    note: 'Spacing, type and colour are filled in from the utilities that exist.',
    cli: 'caustic tokens',
    mcp: 'tokens',
    command: 'caustic tokens',
    rows: [
      ['spacing', '0, 4, 8, 12, 16, 24, 32, 48, 64, 96'],
      ['text', 'caption, small, body, prose, title-sm, title'],
      ['font', 'ui, mono, normal (400), medium (500)'],
    ],
  },
  {
    title: 'Check',
    note: 'The file is checked against 38 rules. Each finding names its line and its fix.',
    cli: 'caustic check',
    mcp: 'check',
    command: 'caustic check settings.tsx',
    rows: [
      ['line 47', 'typo-semibold-banned'],
      ['line 58', 'layout-card-in-card'],
      ['line 106', 'compose-multi-primary'],
    ],
  },
] as const;

const CHECK = STEPS.length - 1;
const STEP_MS = 4400;
const DRIFT_MS = 2400;
const SCAN_MS = 1700;
const CLEAN_MS = 4200;

type Phase = 'drift' | 'scan' | 'clean';

/* ── The drawing: one settings screen, in the logical pixels of the real one ─ */
const LOGICAL = { w: 1180, h: 700 } as const;

interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

function place(box: Box): CSSProperties {
  return { left: box.x, top: box.y, width: box.w, height: box.h };
}

interface Zone extends Box {
  readonly plan: string;
  readonly zone: string;
}

const ZONES: readonly Zone[] = [
  { x: 16, y: 16, w: 208, h: 668, plan: 'navigation', zone: 'navigation-pane' },
  { x: 288, y: 24, w: 844, h: 76, plan: 'heading', zone: 'work-stage' },
  { x: 288, y: 124, w: 844, h: 416, plan: 'sections', zone: 'section-band' },
  { x: 288, y: 572, w: 844, h: 80, plan: 'actions', zone: 'inline-row' },
];

interface Band extends Box {
  readonly dx: number;
  readonly dy: number;
  readonly turn: number;
  readonly kind: 'rail' | 'sheet' | 'rule';
}

const BANDS: readonly Band[] = [
  { x: 0, y: 0, w: 240, h: 700, dx: -18, dy: 0, turn: 0, kind: 'rail' },
  { x: 288, y: 176, w: 844, h: 180, dx: 22, dy: -14, turn: -0.7, kind: 'sheet' },
  { x: 288, y: 420, w: 844, h: 120, dx: -16, dy: 18, turn: 0.6, kind: 'sheet' },
  { x: 288, y: 572, w: 844, h: 2, dx: 0, dy: 26, turn: 0, kind: 'rule' },
];

/** The measured seams of the rhythm: section=gap-32 on this screen. */
const GAPS: readonly Box[] = [
  { x: 270, y: 100, w: 8, h: 32 },
  { x: 270, y: 356, w: 8, h: 32 },
  { x: 270, y: 540, w: 8, h: 32 },
];

interface Part extends Box {
  readonly r: number;
  /** Ink alpha once tokens have filled the part in. */
  readonly a: number;
}

function settingRow(top: number, control: 'switch' | 'select'): readonly Part[] {
  return [
    { x: 312, y: top + 16, w: 132, h: 11, r: 5, a: 0.86 },
    { x: 312, y: top + 35, w: 272, h: 9, r: 4, a: 0.3 },
    control === 'switch'
      ? { x: 1072, y: top + 20, w: 36, h: 20, r: 10, a: 0.86 }
      : { x: 1024, y: top + 14, w: 84, h: 32, r: 8, a: 0.16 },
  ];
}

function navItem(top: number, current: boolean): Part {
  return { x: 16, y: top, w: 208, h: 28, r: 8, a: current ? 0.16 : 0.06 };
}

const PARTS: readonly Part[] = [
  { x: 24, y: 24, w: 96, h: 12, r: 5, a: 0.86 },
  { x: 24, y: 62, w: 64, h: 8, r: 4, a: 0.3 },
  navItem(80, false),
  navItem(112, false),
  navItem(144, true),
  navItem(176, false),
  { x: 24, y: 232, w: 64, h: 8, r: 4, a: 0.3 },
  navItem(250, false),
  navItem(282, false),
  navItem(314, false),
  { x: 288, y: 34, w: 128, h: 10, r: 5, a: 0.46 },
  { x: 288, y: 56, w: 236, h: 32, r: 6, a: 0.9 },
  { x: 536, y: 56, w: 356, h: 32, r: 6, a: 0.36 },
  { x: 1004, y: 68, w: 128, h: 22, r: 11, a: 0.2 },
  { x: 288, y: 132, w: 76, h: 12, r: 5, a: 0.86 },
  { x: 288, y: 153, w: 224, h: 9, r: 4, a: 0.3 },
  ...settingRow(176, 'switch'),
  ...settingRow(236, 'select'),
  ...settingRow(296, 'switch'),
  { x: 288, y: 388, w: 68, h: 12, r: 5, a: 0.86 },
  { x: 288, y: 409, w: 208, h: 9, r: 4, a: 0.3 },
  ...settingRow(420, 'switch'),
  ...settingRow(480, 'switch'),
  { x: 288, y: 604, w: 244, h: 9, r: 4, a: 0.3 },
  { x: 944, y: 592, w: 76, h: 32, r: 8, a: 0.1 },
  { x: 1028, y: 592, w: 104, h: 32, r: 8, a: 0.92 },
];

interface Tag {
  readonly step: number;
  readonly text: string;
  readonly x: number;
  readonly y: number;
}

const TAGS: readonly Tag[] = [
  { step: 3, text: 'NavList', x: 128, y: 44 },
  { step: 3, text: 'Badge', x: 924, y: 66 },
  { step: 3, text: 'SettingsList', x: 540, y: 138 },
  { step: 3, text: 'Switch', x: 980, y: 193 },
  { step: 3, text: 'Select', x: 932, y: 253 },
  { step: 3, text: 'Button', x: 852, y: 595 },
  { step: 4, text: 'text-display', x: 288, y: 96 },
  { step: 4, text: 'border-e', x: 126, y: 560 },
  { step: 4, text: 'gap-32', x: 1050, y: 359 },
  { step: 4, text: 'text-caption', x: 548, y: 596 },
];

/* ── The findings, located on the drifted screen as it is rendered ───────── */
interface Finding {
  readonly rule: string;
  readonly line: number;
}

/** What `caustic check` prints for v4/screens/settings.drift.tsx: 2 errors, 4 warnings. */
const FINDINGS: readonly Finding[] = [
  { rule: 'typo-semibold-banned', line: 47 },
  { rule: 'token-literal', line: 51 },
  { rule: 'layout-card-in-card', line: 58 },
  { rule: 'layout-sibling-margin', line: 87 },
  { rule: 'compose-multi-primary', line: 106 },
];

const DRIFT_MARGIN = 19;

interface Located extends Finding {
  /** Percentages of the screen, so the marks hold at any zoom. */
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

function locate(root: HTMLElement): Located[] {
  const base = root.getBoundingClientRect();
  if (base.width <= 0 || base.height <= 0) return [];
  const scale = base.width / LOGICAL.w;
  const found: Located[] = [];
  for (const finding of FINDINGS) {
    const el = root.querySelector(`[data-v="${finding.rule}"]`);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    // The sibling margin is the band above the element, not the element.
    const band = finding.rule === 'layout-sibling-margin' ? DRIFT_MARGIN * scale : 0;
    const top = band > 0 ? rect.top - band : rect.top;
    const height = band > 0 ? band : rect.height;
    found.push({
      ...finding,
      left: ((rect.left - base.left) / base.width) * 100,
      top: ((top - base.top) / base.height) * 100,
      width: (rect.width / base.width) * 100,
      height: (height / base.height) * 100,
    });
  }
  return found;
}

function verdict(step: number, phase: Phase): { readonly text: string; readonly tone: 'idle' | 'found' | 'run' | 'pass' } {
  if (step < CHECK) return { text: 'not checked yet', tone: 'idle' };
  if (phase === 'drift') return { text: '2 errors, 4 warnings in 1 file', tone: 'found' };
  if (phase === 'scan') return { text: 'checking 38 rules', tone: 'run' };
  return { text: '0 errors, 0 warnings in 1 file', tone: 'pass' };
}

export function ToolkitVignetteV6(): JSX.Element {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const driftRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(stageRef, '-15% 0px');
  const reduced = usePrefersReducedMotion();
  const zoom = useFitZoom(frameRef, LOGICAL.w);

  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>('drift');
  /** The visitor picked a step: the story stops looping. */
  const [held, setHeld] = useState(false);
  /** The visitor used Before / After: the check stops advancing on its own. */
  const [pinned, setPinned] = useState(false);
  const [marks, setMarks] = useState<readonly Located[]>([]);

  // With reduced motion and no choice made, the figure rests on the checked screen.
  const still = reduced && !held;
  const shownStep = still ? CHECK : step;
  const shownPhase: Phase = still ? 'clean' : phase;

  useEffect(() => {
    if (!inView || reduced) return undefined;
    let wait = 0;
    let next: () => void = () => undefined;
    if (step < CHECK) {
      if (held) return undefined;
      wait = STEP_MS;
      next = () => {
        setPhase('drift');
        setStep(step + 1);
      };
    } else if (pinned) {
      return undefined;
    } else if (phase === 'drift') {
      wait = DRIFT_MS;
      next = () => setPhase('scan');
    } else if (phase === 'scan') {
      wait = SCAN_MS;
      next = () => setPhase('clean');
    } else {
      if (held) return undefined;
      wait = CLEAN_MS;
      next = () => {
        setPhase('drift');
        setStep(0);
      };
    }
    const timer = window.setTimeout(next, wait);
    return () => window.clearTimeout(timer);
  }, [inView, reduced, held, pinned, step, phase]);

  const remeasure = useCallback((): void => {
    const root = driftRef.current;
    if (root) setMarks(locate(root));
  }, []);

  useEffect(() => {
    remeasure();
    const root = driftRef.current;
    if (!root) return undefined;
    const observer = new ResizeObserver(remeasure);
    observer.observe(root);
    void document.fonts.ready.then(remeasure);
    return () => observer.disconnect();
  }, [remeasure]);

  const pickStep = (index: number): void => {
    setHeld(true);
    setPinned(false);
    setPhase('drift');
    setStep(index);
  };

  const after = shownStep === CHECK && shownPhase !== 'drift';
  const toggle = (): void => {
    setHeld(true);
    setPinned(true);
    setStep(CHECK);
    setPhase(after ? 'drift' : 'clean');
  };

  const current = STEPS[shownStep] ?? STEPS[0];
  const state = verdict(shownStep, shownPhase);
  const running = inView && !reduced && !held;
  const fit: CSSProperties = { width: LOGICAL.w, height: LOGICAL.h, zoom, ...cssVars({ '--cx6-z': zoom }) };
  const passed = shownStep === CHECK && shownPhase === 'clean';

  return (
    <div className="cx-stage cx6-kit" ref={stageRef}>
      <LightField className="cx-stage-field" focus={[0.85, 0.2]} seed={4} gain={0.4} />
      <div className="cx6-kit-grid">
        <div className="cx-kit-side">
          <div className="cx-kit-brief">
            <span className="cx-mono cx-dim">One brief</span>
            <p>“Add notification settings to the workspace.”</p>
          </div>
          <ol className="cx-kit-steps cx6-kit-steps">
            {STEPS.map((item, i) => (
              <li key={item.title}>
                <button
                  type="button"
                  className="cx-kit-step"
                  aria-pressed={i === shownStep}
                  data-done={i < shownStep ? '' : undefined}
                  onClick={() => pickStep(i)}
                >
                  <span
                    className="cx-kit-rail cx6-kit-rail"
                    data-state={i < shownStep ? 'done' : i === shownStep ? (running ? 'run' : 'done') : 'todo'}
                    aria-hidden="true"
                  />
                  <span className="cx-kit-step-index">0{i + 1}</span>
                  <span className="cx-kit-step-text">
                    <span className="cx-kit-step-name">{item.title}</span>
                    <span className="cx-kit-step-more">
                      <span className="cx-kit-step-note">{item.note}</span>
                      <span className="cx-kit-step-cmds">
                        <code>{item.cli}</code>
                        <code>mcp {item.mcp}</code>
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="cx6-kit-main">
          {/* What Caustic answers */}
          <div className="cx6-resp">
            <div className="cx6-resp-bar cx-mono">
              <span className="cx-dim">What Caustic answers</span>
              <span className="cx6-resp-via">
                <span>CLI</span>
                <span>MCP</span>
              </span>
            </div>
            {current ? (
              <div className="cx6-resp-body" key={`${shownStep}-${passed ? 'pass' : 'open'}`}>
                <div className="cx6-resp-cmd">
                  <span className="cx-dim" aria-hidden="true">
                    $
                  </span>
                  <code>{current.command}</code>
                </div>
                {passed ? (
                  <dl className="cx6-resp-rows" data-tone="pass">
                    <div style={cssVars({ '--i': 0 })}>
                      <dt>result</dt>
                      <dd>0 errors, 0 warnings in 1 file</dd>
                    </div>
                    <div style={cssVars({ '--i': 1 })}>
                      <dt>rules</dt>
                      <dd>38 checked, nothing to fix</dd>
                    </div>
                    <div style={cssVars({ '--i': 2 })}>
                      <dt>exit</dt>
                      <dd>0</dd>
                    </div>
                  </dl>
                ) : (
                  <dl className="cx6-resp-rows" data-tone={shownStep === CHECK ? 'found' : undefined}>
                    {current.rows.map(([key, value], i) => (
                      <div key={key} style={cssVars({ '--i': i })}>
                        <dt>{key}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            ) : null}
          </div>

          {/* What the agent builds */}
          <div className="cx6-build-head cx-mono">
            <span className="cx-dim">What the agent builds</span>
            <span className="cx6-verdict" data-tone={state.tone} role="status">
              {state.text}
            </span>
          </div>
          <div
            className="cx6-build"
            ref={frameRef}
            data-step={shownStep}
            data-arch={shownStep >= 1 ? '' : undefined}
            data-comp={shownStep >= 2 ? '' : undefined}
            data-parts={shownStep >= 3 ? '' : undefined}
            data-tok={shownStep >= 4 ? '' : undefined}
            data-check={shownStep >= CHECK ? '' : undefined}
            data-phase={shownPhase}
            role="img"
            aria-label={current ? `Step ${shownStep + 1}, ${current.title}. ${current.note}` : undefined}
          >
            <div className="cx6-build-fit" style={fit} aria-hidden="true" inert>
              <div className="cx-real cx-real-bare cx6-fill cx6-shot" ref={driftRef}>
                <SettingsDriftScreen />
                {marks.map((mark, i) => (
                  <span
                    key={mark.rule}
                    className="cx6-find"
                    data-rule={mark.rule}
                    style={{
                      left: `${mark.left}%`,
                      top: `${mark.top}%`,
                      width: `${mark.width}%`,
                      height: `${mark.height}%`,
                      ...cssVars({ '--i': i }),
                    }}
                  >
                    <span className="cx6-find-label">
                      line {mark.line} {mark.rule}
                    </span>
                  </span>
                ))}
              </div>
              <div className="cx-real cx-real-bare cx6-fill cx6-shot cx6-shot-clean">
                <SettingsScreen />
                <span className="cx6-grid" />
              </div>
              <span className="cx6-beam" />

              <div className="cx6-wire">
                {ZONES.map((zone, i) => (
                  <span key={zone.plan} className="cx6-zone" style={{ ...place(zone), ...cssVars({ '--i': i }) }}>
                    <span className="cx6-zone-label">
                      <span>{zone.plan}</span>
                      <span>{zone.zone}</span>
                    </span>
                  </span>
                ))}
                {BANDS.map((band, i) => (
                  <span
                    key={`band-${band.y}-${band.x}`}
                    className="cx6-band"
                    data-kind={band.kind}
                    style={{
                      ...place(band),
                      ...cssVars({ '--dx': `${band.dx}px`, '--dy': `${band.dy}px`, '--turn': `${band.turn}deg`, '--i': i }),
                    }}
                  />
                ))}
                {GAPS.map((gap) => (
                  <span key={`gap-${gap.y}`} className="cx6-gap" style={place(gap)}>
                    <span>32</span>
                  </span>
                ))}
                {PARTS.map((part, i) => (
                  <span
                    key={`part-${part.x}-${part.y}`}
                    className="cx6-part"
                    style={{ ...place(part), borderRadius: part.r, ...cssVars({ '--a': part.a, '--i': i }) }}
                  />
                ))}
                {TAGS.map((tag) => (
                  <span key={tag.text} className="cx6-tag" data-for={tag.step} style={{ left: tag.x, top: tag.y }}>
                    {tag.text}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="cx6-kit-foot">
            <button
              type="button"
              className="cx6-toggle"
              aria-pressed={after}
              aria-label="Show the screen after the check"
              onClick={toggle}
            >
              <span data-on={after ? undefined : ''}>Before</span>
              <span data-on={after ? '' : undefined}>After</span>
            </button>
            <span className="cx-mono cx-dim">Both screens are real files. The findings are what caustic check prints.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
