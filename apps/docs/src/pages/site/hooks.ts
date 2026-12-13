import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

/** True when the visitor asked the system for reduced motion. False during SSR. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = (): void => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  return reduced;
}

/** Tracks whether an element is on screen, so motion only runs while it is visible. */
export function useInView(ref: RefObject<Element | null>, rootMargin: string = '0px'): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setInView(entry.isIntersecting);
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return inView;
}

export interface LoopClock {
  /** Milliseconds elapsed inside the current loop. */
  readonly ms: number;
  readonly seek: (ms: number) => void;
}

/**
 * A looping clock for choreographed vignettes. It advances only while `running`
 * is true, so a vignette pauses off screen and resumes where it stopped.
 */
export function useLoopClock(running: boolean, durationMs: number, restMs: number): LoopClock {
  const [ms, setMs] = useState(restMs);
  const elapsed = useRef(restMs);

  useEffect(() => {
    if (!running) return undefined;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number): void => {
      elapsed.current = (elapsed.current + Math.min(now - last, 64)) % durationMs;
      last = now;
      setMs(elapsed.current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, durationMs]);

  const seek = useCallback(
    (next: number): void => {
      elapsed.current = ((next % durationMs) + durationMs) % durationMs;
      setMs(elapsed.current);
    },
    [durationMs],
  );

  return { ms, seek };
}

/** Runs a draw callback on every animation frame while `running` is true. */
export function useFrame(running: boolean, draw: (seconds: number) => void): void {
  const drawRef = useRef(draw);
  useLayoutEffect(() => {
    drawRef.current = draw;
  });
  const seconds = useRef(0);
  useEffect(() => {
    if (!running) {
      drawRef.current(seconds.current);
      return undefined;
    }
    let frame = 0;
    let last = performance.now();
    const tick = (now: number): void => {
      seconds.current += Math.min(now - last, 64) / 1000;
      last = now;
      drawRef.current(seconds.current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);
}

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/** Progress of `ms` through the window [start, end], clamped to 0..1. */
export function span(ms: number, start: number, end: number): number {
  return clamp01((ms - start) / (end - start));
}

export function easeOut(t: number): number {
  const c = clamp01(t);
  return 1 - (1 - c) ** 3;
}

export function easeInOut(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2;
}

/**
 * The zoom that fits a screen laid out at `logicalWidth` into the element's
 * real width, so a product screen reads like a wide display scaled down.
 */
export function useFitZoom(ref: RefObject<Element | null>, logicalWidth: number): number {
  const [zoom, setZoom] = useState(0.8);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const fit = (): void => setZoom(Math.min(1, el.clientWidth / logicalWidth));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, logicalWidth]);

  return zoom;
}
