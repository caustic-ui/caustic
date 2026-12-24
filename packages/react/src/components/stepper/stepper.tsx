'use client';
import { Check, Minus, X } from '../../icons/index.ts';
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type JSX,
} from 'react';
import { flushSync } from 'react-dom';
import { cn } from '../../lib/cn.ts';
import type { Gap, Size } from '../../lib/common-props.ts';
import { Particles } from './live-mark.tsx';
import {
  stepperCompactHideClass,
  stepperCountClass,
  stepperDescription,
  stepperGroove,
  stepperHeadClass,
  stepperHeaderClass,
  stepperItem,
  stepperLabel,
  stepperMajor,
  stepperMark,
  stepperPressClass,
  stepperRail,
  stepperSteps,
  stepperTextClass,
  stepperVariants,
} from './stepper.variants.ts';
import { cssVars } from '../../lib/css-vars.ts';

/** Status of one step. Unset falls back to the value index (before value done, at value now, after it todo). */
export type StepperStatus = 'done' | 'now' | 'todo' | 'failed' | 'skipped';

export interface StepperStep {
  /** Stable key; the index is used when absent. */
  id?: string;
  label: ReactNode;
  /** Text under the label. */
  description?: ReactNode;
  status?: StepperStatus;
  /** With onStepClick: false leaves this step unpressable (e.g. a step not reached yet). Default true. */
  clickable?: boolean;
  /** The current step is working: its live mark moves and a glint runs through its grooves toward the next step. */
  busy?: boolean;
}

/** Size of the steps: the rail, marks, spacing and the type of the names all step together (xs, sm, md, lg). */
export type StepperSize = Exclude<Size, 'xl'>;

export interface StepperProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  /** Current step, 1-based, for steps without a status. Earlier steps are done, later ones upcoming. 0 = none started. */
  value?: number;
  steps: StepperStep[];
  /** A row of equal columns, or a column with the rail down the start edge. */
  orientation?: 'horizontal' | 'vertical';
  /** Rail, marks, spacing and type of the steps: xs, sm, md (default), lg. */
  size?: StepperSize;
  /** The space between steps: none, xs 4, sm 8, md 12, lg 16, xl 24. auto (unset) keeps the size's own: a column steps 12 to 24 apart by size, a row has none. */
  stepGap?: Gap;
  /** Heading of the steps; renders StepperHeader with StepperTitle (and StepperCount when countLabel is set). */
  title?: ReactNode;
  /** Text of the count, e.g. (d, t) => `${d} of ${t}`. */
  countLabel?: (done: number, total: number) => string;
  /** Visually hidden status word read with each step. */
  statusLabels?: Partial<Record<StepperStatus, string>>;
  /** Makes steps pressable (reopen a finished step): called with the 0-based index and the step. Steps become buttons; set a step's clickable to false to leave it out. */
  onStepClick?: (index: number, step: StepperStep) => void;
  /** A custom header built from StepperHeader, StepperTitle and StepperCount (replaces the one title renders). */
  children?: ReactNode;
  /**
   * The live mark of the current step (a box as wide as the size's live mark, 12 to 20px), e.g. the app's own thinking orb. Called with whether the step is busy.
   * Unset: the default particles.
   */
  live?: (moving: boolean) => ReactNode;
}

type Internal = 'done' | 'current' | 'upcoming' | 'failed' | 'skipped';
const fromStatus: Record<StepperStatus, Internal> = {
  done: 'done',
  now: 'current',
  todo: 'upcoming',
  failed: 'failed',
  skipped: 'skipped',
};
const toStatus: Record<Internal, StepperStatus> = {
  done: 'done',
  current: 'now',
  upcoming: 'todo',
  failed: 'failed',
  skipped: 'skipped',
};
const fallbackWord: Partial<Record<Internal, string>> = {
  done: 'completed',
  failed: 'failed',
  skipped: 'skipped',
};

/** Lines a name may take in a row before the row counts as too narrow for it. */
const NAME_LINES = 2;

/** Whether a shown name is cut, or wraps past NAME_LINES. A name squeezed to no width at all is cut. */
function nameCut(name: HTMLElement): boolean {
  if (name.offsetParent === null) return false;
  const line = Number.parseFloat(getComputedStyle(name).lineHeight);
  return name.scrollWidth > name.clientWidth + 0.5 || name.clientHeight > line * NAME_LINES + 0.5;
}

/**
 * Narrow row (horizontal), two levels: 1 = only the current step keeps its name (its column takes its own width),
 * 2 = marks and rail only. A level starts when a shown name no longer fits its column; hidden names stay for screen
 * readers. The width at which a level gave way is kept, so a wider row tries that level again.
 */
function useCompact(enabled: boolean) {
  const ref = useRef<HTMLOListElement>(null);
  const [level, setLevel] = useState(0);
  const gaveWayAt = useRef<number[]>([]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el || typeof ResizeObserver === 'undefined') return undefined;
    const fit = () => {
      const shown =
        level === 0
          ? '[data-slot="stepper-label"]'
          : '[data-status="current"] [data-slot="stepper-label"]';
      if (level < 2 && [...el.querySelectorAll<HTMLElement>(shown)].some(nameCut)) {
        gaveWayAt.current[level] = el.clientWidth;
        setLevel(level + 1);
      } else if (level > 0 && el.clientWidth > (gaveWayAt.current[level - 1] ?? Infinity))
        setLevel(level - 1);
    };
    fit();
    // Synchronous, so a level that is tried and gives way again is never painted.
    const ro = new ResizeObserver(() => flushSync(fit));
    ro.observe(el);
    return () => ro.disconnect();
  }, [enabled, level]);
  return [ref, level] as const;
}

/**
 * Grooves of one step: about one per 7px of the column (6 to 20), and fewer in a rail so short that they would touch. The
 * closest pair, at the end of the run, keeps 3px from start to start (0.65 of the even spacing, see the run below).
 */
function grooveCount(columnWidth: number, railWidth: number) {
  const even = Math.max(6, Math.min(20, Math.round(columnWidth / 7)));
  return Math.max(0, Math.min(even, Math.floor(((railWidth - 12) * 0.65) / 3)));
}

/** The title row of the steps. */
export function StepperHeader({ className, ...props }: ComponentProps<'div'>): JSX.Element {
  return (
    <div data-slot="stepper-header" className={cn(stepperHeaderClass, className)} {...props} />
  );
}

/** The name of the steps; give it an id and point the Stepper's aria-labelledby at it. */
export function StepperTitle({ className, ...props }: ComponentProps<'span'>): JSX.Element {
  return <span data-slot="stepper-title" className={cn('text-balance', className)} {...props} />;
}

/** "3 of 6": done steps over all steps. */
export function StepperCount({ className, ...props }: ComponentProps<'span'>): JSX.Element {
  return <span data-slot="stepper-count" className={cn(stepperCountClass, className)} {...props} />;
}

/** Progress through a sequence of steps: a groove rail over (or beside) the step names. Read-only unless onStepClick is set. */
export function Stepper({
  value = 0,
  steps,
  orientation,
  title,
  countLabel,
  statusLabels,
  children,
  onStepClick,
  live,
  size = 'md',
  stepGap = 'auto',
  className,
  ...props
}: StepperProps): JSX.Element {
  const titleId = useId();
  const o = orientation === 'vertical' ? 'vertical' : 'horizontal';
  const vertical = o === 'vertical';
  const rows = steps.map((step, i): { step: StepperStep; i: number; s: Internal } => ({
    step,
    i,
    s: step.status
      ? fromStatus[step.status]
      : i + 1 < value
        ? 'done'
        : i + 1 === value
          ? 'current'
          : 'upcoming',
  }));
  const done = rows.filter((r) => r.s === 'done').length;
  const header =
    children ??
    (title !== null && title !== undefined && (
      <StepperHeader>
        <StepperTitle id={titleId}>{title}</StepperTitle>
        {countLabel && <StepperCount>{countLabel(done, steps.length)}</StepperCount>}
      </StepperHeader>
    ));
  const word = (s: Internal) => statusLabels?.[toStatus[s]];
  const [rowRef, compact] = useCompact(!vertical);
  const compactLevel = compact === 2 ? 'marks' : compact === 1 ? 'current' : undefined;
  const [railGrooves, setRailGrooves] = useState<readonly number[]>([]);
  useLayoutEffect(() => {
    const el = rowRef.current;
    if (vertical || !el || typeof ResizeObserver === 'undefined') return undefined;
    // Layout px (clientWidth), so the count does not follow the app zoom. Each rail is measured and watched: in a narrow
    // row the current column is wider than the others.
    const rails = [...el.querySelectorAll<HTMLElement>('[data-slot="stepper-rail"]')];
    const measure = () => {
      const count = Math.max(1, steps.length);
      const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
      const next = rails.map((rail) =>
        grooveCount(rail.clientWidth + (gap * (count - 1)) / count, rail.clientWidth),
      );
      setRailGrooves((was) =>
        was.length === next.length && was.every((n, i) => n === next[i]) ? was : next,
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    for (const rail of rails) ro.observe(rail);
    return () => ro.disconnect();
  }, [vertical, steps.length, rowRef]);
  const liveMark = (moving: boolean) => (live ? live(moving) : <Particles moving={moving} />);

  return (
    <div
      data-slot="stepper"
      data-orientation={o}
      data-size={size}
      role={header ? 'group' : undefined}
      aria-labelledby={
        title !== null && title !== undefined && (children === null || children === undefined)
          ? titleId
          : undefined
      }
      className={cn(stepperVariants({ size, stepGap }), className)}
      {...props}
    >
      {header || null}
      <ol
        ref={rowRef}
        data-slot="stepper-steps"
        data-compact={compactLevel}
        className={stepperSteps({ layout: o })}
      >
        {rows.map(({ step, i, s }) => {
          const busy = s === 'current' && step.busy === true;
          const press =
            onStepClick !== null && onStepClick !== undefined && step.clickable !== false;
          const hidden = compact === 2 || (compact === 1 && s !== 'current');
          // Vertical: six grooves per step (the steps are short; more would read as a solid bar).
          const grooves = vertical ? 6 : (railGrooves[i] ?? grooveCount(96, 96));
          const srWord = word(s) ?? fallbackWord[s];
          // Groove k of n sits at t(1.35 − 0.35t), t = k/n: spacing tightens about 2:1 toward the next step (a lens profile).
          // The last vertical step has no next step to run toward: its major groove alone.
          const run =
            vertical && i === steps.length - 1
              ? 0
              : s === 'skipped'
                ? Math.ceil(grooves / 2)
                : grooves;
          const failAt = Math.max(1, Math.round(run / 3));
          const activeAt = Math.max(1, Math.round(run / 2));
          const rail = (
            <span data-slot="stepper-rail" aria-hidden className={stepperRail({ orientation: o })}>
              <span
                data-slot="stepper-major"
                className={stepperMajor({
                  orientation: o,
                  lit: s !== 'upcoming' && s !== 'skipped',
                })}
              />
              {Array.from({ length: run }, (_, k) => {
                const t = (k + 1) / run;
                const p = t * (1.35 - 0.35 * t);
                const groove =
                  s === 'done'
                    ? 'lit'
                    : s === 'failed'
                      ? k < failAt
                        ? 'danger'
                        : 'rest'
                      : s === 'current'
                        ? busy
                          ? 'glint'
                          : k < activeAt
                            ? 'lit'
                            : 'rest'
                        : 'rest';
                const at = vertical
                  ? `calc(var(--stepper-line) + ${p.toFixed(4)} * (100% - var(--stepper-line) - 6px))`
                  : `calc(6px + ${p.toFixed(4)} * (100% - 12px))`;
                return (
                  <span
                    key={k}
                    data-slot="stepper-groove"
                    className={stepperGroove({
                      orientation: o,
                      light: groove,
                      skipped: s === 'skipped',
                    })}
                    // The glint runs toward the next step: each groove starts later by its place along the run.
                    style={cssVars({
                      '--at': at,
                      ...(busy ? { '--delay': `${(p * 0.9 - 1.6).toFixed(3)}s` } : {}),
                    })}
                  />
                );
              })}
            </span>
          );
          const mark = (
            <span
              data-slot="stepper-indicator"
              data-status={s}
              data-busy={busy || undefined}
              className={stepperMark({ status: s, size })}
            >
              {s === 'done' ? (
                <Check aria-hidden />
              ) : s === 'failed' ? (
                <X aria-hidden />
              ) : s === 'skipped' ? (
                <Minus aria-hidden />
              ) : s === 'current' ? (
                liveMark(busy)
              ) : (
                <span aria-hidden>{String(i + 1).padStart(2, '0')}</span>
              )}
              {srWord !== null && srWord !== undefined && <span className="sr-only">{srWord}</span>}
            </span>
          );
          const text = (
            <span className={cn(stepperTextClass, hidden && stepperCompactHideClass)}>
              <span
                data-slot="stepper-label"
                className={stepperLabel({ orientation: o, status: s, size })}
              >
                {step.label}
              </span>
              {step.description !== null && step.description !== undefined && (
                <span
                  data-slot="stepper-description"
                  className={stepperDescription({ orientation: o, size })}
                >
                  {step.description}
                </span>
              )}
            </span>
          );
          const Head = press ? 'button' : 'span';
          return (
            <li
              key={step.id ?? i}
              data-slot="stepper-item"
              data-status={s}
              aria-current={s === 'current' ? 'step' : undefined}
              aria-busy={busy || undefined}
              className={stepperItem({ orientation: o })}
            >
              {rail}
              <Head
                data-slot="stepper-head"
                data-pressable={press || undefined}
                {...(press ? { type: 'button' as const, onClick: () => onStepClick(i, step) } : {})}
                className={cn(stepperHeadClass, press && stepperPressClass)}
              >
                {mark}
                {text}
              </Head>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
