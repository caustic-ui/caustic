import { useCallback, useEffect, useRef, useState, type JSX } from 'react';
import { useInView, usePrefersReducedMotion } from './hooks.ts';
import { LightField } from './light-field.tsx';
import { SettingsDriftScreen } from './screens/settings.drift.tsx';
import { SettingsScreen } from './screens/settings.tsx';

/*
 * Grammar and check in one figure. Each principle is shown twice on a real
 * Caustic screen: first where a drifted version of the screen breaks it, with
 * the finding `caustic check` really prints for that file, then on the screen
 * that passes, with the rule measured from the rendered DOM. Nothing in the
 * overlay is typed in, so the figure cannot disagree with the screen.
 */

type RuleId = 'space' | 'edge' | 'type' | 'colour' | 'action';

interface Rule {
  readonly id: RuleId;
  readonly index: string;
  readonly label: string;
  readonly claim: string;
  readonly detail: string;
  readonly check: string;
  /** The finding `caustic check` prints for screens/settings.drift.tsx. */
  readonly line: number;
  readonly hit: string;
}

const RULES: readonly Rule[] = [
  {
    id: 'space',
    index: '01',
    label: 'Spacing',
    claim: 'Ten steps, nothing in between.',
    detail: '0  4  8  12  16  24  32  48  64  96',
    check: 'layout-sibling-margin',
    line: 87,
    hit: 'mt-[19px]',
  },
  {
    id: 'edge',
    index: '02',
    label: 'Boundaries',
    claim: 'Space first, then one hairline. Cards never nest.',
    detail: 'space → surface → 1px',
    check: 'layout-card-in-card',
    line: 58,
    hit: '<Card> in <Card>',
  },
  {
    id: 'type',
    index: '03',
    label: 'Type',
    claim: 'Two weights. Size and ink carry the hierarchy.',
    detail: '400 and 500, never below 12px',
    check: 'typo-semibold-banned',
    line: 47,
    hit: 'font-semibold',
  },
  {
    id: 'colour',
    index: '04',
    label: 'Colour',
    claim: 'Colour means status. Everything else is ink.',
    detail: 'tokens only, no literals',
    check: 'token-literal',
    line: 51,
    hit: 'bg-[#7c5cff]',
  },
  {
    id: 'action',
    index: '05',
    label: 'Action',
    claim: 'One solid action per band. The rest stay quiet.',
    detail: 'solid × 1',
    check: 'compose-multi-primary',
    line: 106,
    hit: '2 solid buttons',
  },
] as const;

const DWELL_MS = 7000;
const FOUND_MS = 2600;
const DRIFT_MARGIN = 19;

interface Mark {
  readonly key: string;
  readonly kind: 'gap' | 'box' | 'line';
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly label: string;
}

interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

function boxOf(root: HTMLElement, el: Element): Box {
  const base = root.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  return { x: rect.left - base.left, y: rect.top - base.top, w: rect.width, h: rect.height };
}

/** The band between two stacked boxes, labelled with its real height. */
function gapBelow(key: string, a: Box | null, b: Box | null, width: number): Mark | null {
  if (!a || !b) return null;
  const h = b.y - (a.y + a.h);
  if (h < 1) return null;
  return { key, kind: 'gap', x: a.x, y: a.y + a.h, w: Math.min(a.w, width), h, label: String(Math.round(h)) };
}

/** The band between two boxes side by side, labelled with its real width. */
function gapBeside(key: string, a: Box | null, b: Box | null): Mark | null {
  if (!a || !b) return null;
  const w = b.x - (a.x + a.w);
  if (w < 1) return null;
  return { key, kind: 'gap', x: a.x + a.w, y: a.y, w, h: a.h, label: String(Math.round(w)) };
}

function typeLabel(el: Element): string {
  const style = getComputedStyle(el);
  const size = Math.round(Number.parseFloat(style.fontSize));
  const line = Math.round(Number.parseFloat(style.lineHeight));
  return `${size}/${line} · ${style.fontWeight}`;
}

/** The keys used in a data-gv / data-gh attribute, each naming one pair of neighbours. */
function pairKeys(root: HTMLElement, attr: string): string[] {
  const keys = new Set<string>();
  root.querySelectorAll(`[${attr}]`).forEach((el) => {
    for (const key of (el.getAttribute(attr) ?? '').split(/\s+/)) if (key) keys.add(key);
  });
  return [...keys];
}

function pair(root: HTMLElement, attr: string, key: string): [Box | null, Box | null] {
  const els = root.querySelectorAll(`[${attr}~="${key}"]`);
  return [els[0] ? boxOf(root, els[0]) : null, els[1] ? boxOf(root, els[1]) : null];
}

function measure(root: HTMLElement, rule: RuleId): Mark[] {
  const marks: (Mark | null)[] = [];
  const limit = root.clientHeight - 28;

  if (rule === 'space') {
    for (const key of pairKeys(root, 'data-gv')) {
      const [a, b] = pair(root, 'data-gv', key);
      marks.push(gapBelow(`v-${key}`, a, b, 200));
    }
    for (const key of pairKeys(root, 'data-gh')) {
      const [a, b] = pair(root, 'data-gh', key);
      marks.push(gapBeside(`h-${key}`, a, b));
    }
  }

  if (rule === 'edge') {
    root.querySelectorAll('[data-line]').forEach((el, i) => {
      const box = boxOf(root, el);
      const side = el.getAttribute('data-line');
      if (side === 'end') {
        marks.push({ key: `l${i}`, kind: 'line', x: box.x + box.w - 1, y: box.y, w: 1, h: box.h, label: '1px hairline' });
      } else {
        const y = side === 'bottom' ? box.y + box.h - 1 : box.y;
        marks.push({ key: `l${i}`, kind: 'line', x: box.x, y, w: box.w, h: 1, label: '1px hairline' });
      }
    });
    for (const key of pairKeys(root, 'data-gh')) {
      const [a, b] = pair(root, 'data-gh', key);
      const gap = gapBeside(`s-${key}`, a, b);
      if (gap) marks.push({ ...gap, label: 'space, no card' });
    }
  }

  if (rule === 'type') {
    root.querySelectorAll('[data-t]').forEach((el) => {
      const role = el.getAttribute('data-t') ?? '';
      marks.push({ ...boxOf(root, el), key: role, kind: 'box', label: `${role}  ${typeLabel(el)}` });
    });
  }

  if (rule === 'colour') {
    root.querySelectorAll('[data-c]').forEach((el, i) => {
      marks.push({ ...boxOf(root, el), key: `c${i}`, kind: 'box', label: `status: ${el.getAttribute('data-c') ?? ''}` });
    });
  }

  if (rule === 'action') {
    root.querySelectorAll('[data-act]').forEach((el, i) => {
      const kind = el.getAttribute('data-act') ?? '';
      marks.push({ ...boxOf(root, el), key: `a${i}`, kind: 'box', label: kind === 'solid' ? 'solid × 1' : kind });
    });
  }

  return marks.filter((mark): mark is Mark => mark !== null && mark.y < limit);
}

/** Where the drifted screen breaks a rule, read from that screen as rendered. */
function locate(root: HTMLElement, check: string): Box | null {
  const el = root.querySelector(`[data-v="${check}"]`);
  if (!el) return null;
  const box = boxOf(root, el);
  if (check !== 'layout-sibling-margin') return box;
  return { x: box.x, y: box.y - DRIFT_MARGIN, w: box.w, h: DRIFT_MARGIN };
}

export function GrammarVignette(): JSX.Element {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const screenRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(stageRef, '-15% 0px');
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const driftRef = useRef<HTMLDivElement | null>(null);
  const [marks, setMarks] = useState<readonly Mark[]>([]);
  const [hit, setHit] = useState<Box | null>(null);
  const [fixed, setFixed] = useState(false);
  const rule = RULES[active] ?? RULES[0];
  const ruleId: RuleId = rule ? rule.id : 'space';

  const remeasure = useCallback((): void => {
    const root = screenRef.current;
    if (root) setMarks(measure(root, ruleId));
    const drift = driftRef.current;
    if (drift && rule) setHit(locate(drift, rule.check));
  }, [ruleId, rule]);

  // Each principle opens on the finding, then settles on the screen that passes.
  useEffect(() => {
    if (reduced) {
      setFixed(true);
      return undefined;
    }
    setFixed(false);
    const timer = window.setTimeout(() => setFixed(true), FOUND_MS);
    return () => window.clearTimeout(timer);
  }, [active, reduced]);

  useEffect(() => {
    remeasure();
    const root = screenRef.current;
    if (!root) return undefined;
    const observer = new ResizeObserver(remeasure);
    observer.observe(root);
    void document.fonts.ready.then(remeasure);
    return () => observer.disconnect();
  }, [remeasure]);

  useEffect(() => {
    if (!inView || reduced || held) return undefined;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % RULES.length), DWELL_MS);
    return () => window.clearInterval(timer);
  }, [inView, reduced, held]);

  return (
    <div className="cx-stage cx-gram" ref={stageRef}>
      <LightField className="cx-stage-field" focus={[0.2, 0.85]} seed={2} gain={0.9} />

      <div className="cx-gram-rules" role="tablist" aria-label="Design grammar">
        {RULES.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={i === active}
            className="cx-gram-rule"
            data-run={i === active && inView && !reduced && !held ? '' : undefined}
            onClick={() => {
              setActive(i);
              setHeld(true);
            }}
          >
            <span className="cx-gram-rule-index">{item.index}</span>
            <span className="cx-gram-rule-label">{item.label}</span>
          </button>
        ))}
      </div>

      {rule ? (
        <div className="cx-gram-claim" key={rule.id}>
          <p>{rule.claim}</p>
          <dl>
            <div>
              <dt>Rule</dt>
              <dd>{rule.detail}</dd>
            </div>
            <div className="cx-gram-verdict" data-fixed={fixed ? '' : undefined}>
              <dt>caustic check</dt>
              <dd>
                <span className="cx-gram-found">
                  line {rule.line}: [{rule.check}] {rule.hit}
                </span>
                <span className="cx-gram-pass">{rule.check} passes</span>
              </dd>
            </div>
          </dl>
        </div>
      ) : null}

      <div className="cx-real cx-gram-screen" ref={screenRef}>
        <SettingsScreen />
        <div className="cx-gram-drift" ref={driftRef} data-on={fixed ? undefined : ''} aria-hidden="true" inert>
          <SettingsDriftScreen />
          {hit && rule ? (
            <span
              className="cx-mark cx-finding"
              data-kind="box"
              data-shown=""
              key={rule.id}
              style={{ left: hit.x, top: hit.y, width: hit.w, height: hit.h }}
            >
              <span className="cx-mark-label">{rule.check}</span>
            </span>
          ) : null}
        </div>
        <div className="cx-gram-layer" aria-hidden="true" key={`${ruleId}-${fixed ? 'fixed' : 'found'}`}>
          {(fixed ? marks : []).map((mark, i) => (
            <span
              key={mark.key}
              className="cx-mark"
              data-kind={mark.kind}
              data-thin={mark.kind === 'gap' && Math.min(mark.w, mark.h) < 14 ? '' : undefined}
              style={{
                left: mark.x,
                top: mark.y,
                width: mark.w,
                height: mark.h,
                animationDelay: `${i * 70}ms`,
              }}
            >
              <span className="cx-mark-label">{mark.label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
