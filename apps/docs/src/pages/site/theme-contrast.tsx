import { useMemo, useState, type JSX } from 'react';
import { TriangleAlert } from '@caustic-ui/icons';
import { Button, Popover, PopoverDescription } from '@caustic-ui/react';
import {
  evaluateThemeContrast,
  MODES,
  type ContrastFailure,
  type Mode,
  type ThemeState,
} from '@caustic-ui/tokens/theme-input';

/*
 * The live contrast check of the theme editor.
 *
 * Uses the pure floating-point OKLCH -> sRGB / WCAG 2.1 evaluator from
 * @caustic-ui/tokens/theme-input (matching token-engine.mjs), compositing
 * translucent layers over each appearance's actual `bg` token (never white).
 *
 * Both appearances are always measured, whatever the preview shows: the export
 * carries both. While every checked pair passes, nothing is shown. When pairs
 * fail, the top bar gets one compact warning: the count, and a popover that
 * lists the failing pairs by appearance.
 */

const MODE_LABEL: Readonly<Record<Mode, string>> = { light: 'Light', dark: 'Dark' };

function pairLabel(bgExpr: string): string {
  const parts = bgExpr.split('@');
  if (parts.length <= 1) return bgExpr;
  return parts.join(' over ');
}

/**
 * The contrast warning of the top bar. Shows a control only while pairs fail.
 */
export function ContrastWarning({ state }: { state: ThemeState }): JSX.Element {
  const [open, setOpen] = useState(false);

  const fails: readonly ContrastFailure[] = useMemo(() => evaluateThemeContrast(state), [state]);
  const count = fails.length;
  const isOpen = count > 0 && open;
  const summary = `${count} contrast ${count === 1 ? 'pair' : 'pairs'} below minimum`;

  return (
    <div className="relative flex flex-none items-center">
      {count > 0 ? (
        <Popover
          open={isOpen}
          onOpenChange={setOpen}
          align="end"
          title="Contrast"
          showClose
          closeLabel="Close"
          anchor={
            <Button variant="outline" size="sm" iconStart={<TriangleAlert />} aria-label={summary}>
              {count}
            </Button>
          }
        >
          <PopoverDescription>
            These pairs pass at the defaults and fall below their minimum with the current tints.
            Lower the strength for that appearance.
          </PopoverDescription>
          <div className="flex max-h-listbox-max flex-col gap-12 overflow-y-auto">
            {MODES.map((mode) => {
              const rows = fails.filter((fail) => fail.mode === mode);
              if (rows.length === 0) return null;
              return (
                <div key={mode} className="flex flex-col gap-4">
                  <span className="text-caption font-medium text-text-secondary">
                    {MODE_LABEL[mode]}
                  </span>
                  <ul className="m-0 flex list-none flex-col gap-4 p-0">
                    {rows.map((fail) => (
                      <li
                        key={`${fail.fg}-${fail.bg}`}
                        className="flex items-baseline justify-between gap-12 text-caption"
                      >
                        <span className="min-w-0 break-words text-text">
                          {fail.fg} on {pairLabel(fail.bg)}
                        </span>
                        <span className="flex-none tabular-nums text-text-secondary">
                          {fail.ratio.toFixed(2)}, min {fail.min}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Popover>
      ) : null}
      <span className="sr-only" role="status">
        {count > 0 ? summary : ''}
      </span>
    </div>
  );
}
