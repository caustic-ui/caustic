import { useCallback, useEffect, useRef, useState, type CSSProperties, type JSX } from 'react';
import { useFitZoom, useInView, usePrefersReducedMotion } from '../v4/hooks.ts';
import { LightField } from '../v4/light-field.tsx';
import { SettingsDriftScreen } from '../v4/screens/settings.drift.tsx';
import { SettingsScreen } from '../v4/screens/settings.tsx';
import { cssVars } from '../v6/tokens.ts';

/*
 * Agent toolkit, v7. A revision of the v6 vignette: one brief, six steps,
 * one screen.
 *
 *   - The left column is only the plan, 01 to 06.
 *   - The right column is the brief and, under it, the screen being built.
 *   - The drawing is one sheet assembled in stages that never overlap: the
 *     plan's named zones, the archetypes picked from twelve, the composed
 *     rules and rhythm, the components as outlines, the tokens filling them in.
 *   - Step 06 swaps the drawing for the two real files. The drifted screen
 *     (settings.drift.tsx) shows the findings `caustic check` prints for it,
 *     a 1px beam descends, and the checked screen (settings.tsx) replaces it.
 *
 * The story plays on its own while the stage is on screen. Picking a step
 * jumps to it and the story goes on from there.
 */

interface StoryStep {
  readonly title: string;
  readonly note: string;
}

const STEPS: readonly StoryStep[] = [
  { title: 'Plan', note: 'The brief becomes a plan: which archetypes, components and tokens fit this screen.' },
  { title: 'Archetypes', note: 'It filters the 12 screen archetypes for the layout that fits, instead of guessing one.' },
  { title: 'Compose', note: 'Zones, rhythm and the seams between bands are laid down from the archetypes.' },
  { title: 'Components', note: 'It reads the real components and their props from the catalog. Nothing is invented.' },
  { title: 'Tokens', note: 'Spacing, type and colour are filled in from the utilities that exist.' },
  { title: 'Check', note: 'The file is checked against 38 rules. Each finding names its line and its fix.' },
] as const;

const CHECK = STEPS.length - 1;
const STEP_MS = 3400;
const DRIFT_MS = 1900;
const SCAN_MS = 1500;
const CLEAN_MS = 3200;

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

/** 01 Plan and 02 Archetypes: four regions that never touch. */
const ZONES: readonly Zone[] = [
  { x: 16, y: 16, w: 208, h: 668, plan: 'navigation', zone: 'navigation-pane' },
  { x: 288, y: 24, w: 844, h: 76, plan: 'heading', zone: 'work-stage' },
  { x: 288, y: 124, w: 844, h: 416, plan: 'sections', zone: 'section-band' },
  { x: 288, y: 572, w: 844, h: 80, plan: 'actions', zone: 'inline-row' },
];

/** 02 Archetypes: twelve layouts as thumbnails, two of them picked. */
interface Thumb {
  /** Vertical and horizontal dividers, as percentages of the thumbnail. */
  readonly v?: readonly number[];
  readonly h?: readonly number[];
  readonly picked?: boolean;
}

const THUMBS: readonly Thumb[] = [
  { v: [24], picked: true },
  { h: [24] },
  { v: [50] },
  { v: [36] },
  { v: [22, 72] },
  { h: [30, 50, 70], picked: true },
  { v: [50], h: [50] },
  { v: [34], h: [24] },
  { v: [30, 70] },
  { h: [76] },
  { h: [22, 78] },
  { v: [76] },
];

const THUMB = { x: 334, y: 228, w: 112, h: 72, gap: 16, cols: 6 } as const;

function thumbBox(index: number): Box {
  const col = index % THUMB.cols;
  const row = Math.floor(index / THUMB.cols);
  return { x: THUMB.x + col * (THUMB.w + THUMB.gap), y: THUMB.y + row * (THUMB.h + THUMB.gap), w: THUMB.w, h: THUMB.h };
}

/** 03 Compose: the layout as hairlines. One rail divider, then the ruled flow. */
interface Rule {
  readonly x: number;
  readonly y: number;
  readonly length: number;
  readonly axis: 'x' | 'y';
}

const RULES: readonly Rule[] = [
  { x: 240, y: 0, length: 700, axis: 'y' },
  { x: 288, y: 176, length: 844, axis: 'x' },
  { x: 288, y: 236, length: 844, axis: 'x' },
  { x: 288, y: 296, length: 844, axis: 'x' },
  { x: 288, y: 356, length: 844, axis: 'x' },
  { x: 288, y: 420, length: 844, axis: 'x' },
  { x: 288, y: 480, length: 844, axis: 'x' },
  { x: 288, y: 540, length: 844, axis: 'x' },
  { x: 288, y: 572, length: 844, axis: 'x' },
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

/** 04 Components and 05 Tokens: every part of the screen, on the composed rules. */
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
  { step: 2, text: 'tri-pane', x: 252, y: 656 },
  { step: 2, text: 'vertical-stack', x: 968, y: 136 },
  { step: 2, text: 'border-t', x: 1024, y: 580 },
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

export function ToolkitVignetteV7(): JSX.Element {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const driftRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(stageRef, '-15% 0px');
  const reduced = usePrefersReducedMotion();
  const zoom = useFitZoom(frameRef, LOGICAL.w);

  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>('drift');
  /** The visitor picked a step. With reduced motion the figure then shows that step. */
  const [picked, setPicked] = useState(false);
  /** Bumped to restart the running step: on a pick and each time the stage comes back on screen. */
  const [run, setRun] = useState(0);
  const [marks, setMarks] = useState<readonly Located[]>([]);

  // With reduced motion and no choice made, the figure rests on the checked screen.
  const shownStep = reduced && !picked ? CHECK : step;
  const shownPhase: Phase = reduced ? 'clean' : phase;
  const running = inView && !reduced;

  useEffect(() => {
    if (inView) setRun((value) => value + 1);
  }, [inView]);

  useEffect(() => {
    if (!running) return undefined;
    let wait = STEP_MS;
    let next = (): void => {
      setPhase('drift');
      setStep(step + 1);
    };
    if (step >= CHECK && phase === 'drift') {
      wait = DRIFT_MS;
      next = () => setPhase('scan');
    } else if (step >= CHECK && phase === 'scan') {
      wait = SCAN_MS;
      next = () => setPhase('clean');
    } else if (step >= CHECK) {
      wait = CLEAN_MS;
      next = () => {
        setPhase('drift');
        setStep(0);
      };
    }
    const timer = window.setTimeout(next, wait);
    return () => window.clearTimeout(timer);
  }, [running, step, phase, run]);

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
    setPicked(true);
    setPhase('drift');
    setStep(index);
    setRun((value) => value + 1);
  };

  const current = STEPS[shownStep] ?? STEPS[0];
  const state = verdict(shownStep, shownPhase);
  const fit: CSSProperties = { width: LOGICAL.w, height: LOGICAL.h, zoom, ...cssVars({ '--cx7-z': zoom }) };

  return (
    <div className="cx-stage cx7-kit" ref={stageRef} data-paused={running ? undefined : ''}>
      <LightField className="cx-stage-field" focus={[0.85, 0.2]} seed={4} gain={0.25} />
      <div className="cx7-kit-grid">
        <ol className="cx7-kit-steps">
          {STEPS.map((item, i) => (
            <li key={item.title}>
              <button
                type="button"
                className="cx7-kit-step"
                aria-pressed={i === shownStep}
                data-done={i < shownStep ? '' : undefined}
                onClick={() => pickStep(i)}
              >
                <span
                  key={i === shownStep ? `run-${run}` : 'rest'}
                  className="cx7-kit-rail"
                  data-state={i < shownStep ? 'done' : i === shownStep ? (running ? 'run' : 'done') : 'todo'}
                  style={cssVars({
                    '--cx7-dur': `${i === CHECK ? DRIFT_MS + SCAN_MS + CLEAN_MS : STEP_MS}ms`,
                  })}
                  aria-hidden="true"
                />
                <span className="cx7-kit-step-index">0{i + 1}</span>
                <span className="cx7-kit-step-text">
                  <span className="cx7-kit-step-name">{item.title}</span>
                  <span className="cx7-kit-step-more">
                    <span className="cx7-kit-step-note">{item.note}</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        <p className="cx7-kit-brief">“Add notification settings to the workspace.”</p>

        <div className="cx7-kit-main">
          <div className="cx7-build-head cx-mono">
            <span className="cx7-verdict" data-tone={state.tone} role="status">
              {state.text}
            </span>
          </div>
          <div
            className="cx7-build"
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
            <div className="cx7-build-fit" style={fit} aria-hidden="true" inert>
              <div className="cx-real cx-real-bare cx7-fill cx7-shot" ref={driftRef}>
                <SettingsDriftScreen />
                {marks.map((mark, i) => (
                  <span
                    key={mark.rule}
                    className="cx7-find"
                    data-rule={mark.rule}
                    style={{
                      left: `${mark.left}%`,
                      top: `${mark.top}%`,
                      width: `${mark.width}%`,
                      height: `${mark.height}%`,
                      ...cssVars({ '--i': i }),
                    }}
                  >
                    <span className="cx7-find-label">
                      line {mark.line} {mark.rule}
                    </span>
                  </span>
                ))}
              </div>
              <div className="cx-real cx-real-bare cx7-fill cx7-shot cx7-shot-clean">
                <SettingsScreen />
                <span className="cx7-grid" />
              </div>
              <span className="cx7-beam" />

              <div className="cx7-wire">
                {ZONES.map((zone, i) => (
                  <span key={zone.plan} className="cx7-zone" style={{ ...place(zone), ...cssVars({ '--i': i }) }}>
                    <span className="cx7-zone-label">
                      <span>{zone.plan}</span>
                      <span>{zone.zone}</span>
                    </span>
                  </span>
                ))}

                {THUMBS.map((thumb, i) => (
                  <span
                    key={`thumb-${i}`}
                    className="cx7-thumb"
                    data-picked={thumb.picked ? '' : undefined}
                    style={{ ...place(thumbBox(i)), ...cssVars({ '--i': i }) }}
                  >
                    {(thumb.v ?? []).map((at) => (
                      <i key={`v-${at}`} data-axis="y" style={{ left: `${at}%` }} />
                    ))}
                    {(thumb.h ?? []).map((at) => (
                      <i key={`h-${at}`} data-axis="x" style={{ top: `${at}%` }} />
                    ))}
                  </span>
                ))}
                <span className="cx7-thumb-cap" style={{ left: THUMB.x, top: THUMB.y + THUMB.h * 2 + THUMB.gap + 16 }}>
                  2 of 12 fit: contextual-product-shell, borderless-ruled-flow
                </span>

                {RULES.map((rule, i) => (
                  <span
                    key={`rule-${rule.axis}-${rule.x}-${rule.y}`}
                    className="cx7-rule"
                    data-axis={rule.axis}
                    style={{
                      left: rule.x,
                      top: rule.y,
                      ...(rule.axis === 'x' ? { width: rule.length } : { height: rule.length }),
                      ...cssVars({ '--i': i }),
                    }}
                  />
                ))}
                {GAPS.map((gap) => (
                  <span key={`gap-${gap.y}`} className="cx7-gap" style={place(gap)}>
                    <span>32</span>
                  </span>
                ))}
                {PARTS.map((part, i) => (
                  <span
                    key={`part-${part.x}-${part.y}`}
                    className="cx7-part"
                    style={{ ...place(part), borderRadius: part.r, ...cssVars({ '--a': part.a, '--i': i }) }}
                  />
                ))}
                {TAGS.map((tag) => (
                  <span key={tag.text} className="cx7-tag" data-for={tag.step} style={{ left: tag.x, top: tag.y }}>
                    {tag.text}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {/* Always laid out, so the frame above does not move when step 06 shows it. */}
          <span className="cx7-kit-foot cx-mono cx-dim" data-on={shownStep >= CHECK ? '' : undefined}>
            Both screens are real files. The findings are what caustic check prints.
          </span>
        </div>
      </div>
    </div>
  );
}
