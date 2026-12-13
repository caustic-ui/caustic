import { useRef, type CSSProperties, type JSX, type ReactNode } from 'react';
import { useFitZoom } from './hooks.ts';
import { skinStyle, surfaceMode, type TokenChoice } from './tokens.ts';

/*
 * A real Caustic screen laid out at a wide logical width and scaled to its
 * frame, inside a token scope. The scope is only `data-theme` plus `--cs-*`
 * overrides (see tokens.ts and `.cx-skin` in site.css).
 *
 * The screens are demonstrations, so they are inert: a visitor tabbing through
 * the page does not have to cross every control of every preview.
 */
export function FitScreen({
  width,
  theme,
  choice,
  className,
  children,
}: {
  /** The width the screen is laid out at before it is scaled down. */
  width: number;
  /** Used when no choice is given. */
  theme?: 'light' | 'dark';
  choice?: TokenChoice;
  className?: string;
  children: ReactNode;
}): JSX.Element {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const scale = useFitZoom(frameRef, width);
  const fit: CSSProperties =
    scale < 1
      ? {
          width,
          height: `${100 / scale}%`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }
      : { width: '100%', height: '100%' };
  return (
    <div
      ref={frameRef}
      className={`cx-real cx-real-bare cx-skin cx-fill${className ? ` ${className}` : ''}`}
      data-theme={choice ? surfaceMode(choice) : (theme ?? 'dark')}
      style={choice ? skinStyle(choice) : undefined}
      aria-hidden="true"
      inert
    >
      <div className="cx-fit" style={fit}>
        {children}
      </div>
    </div>
  );
}
