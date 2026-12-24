import { Info, Plus } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Badge } from '../badge/badge.tsx';
import { Button } from '../button/button.tsx';
import { CardMeta, CardSpacer, CardTitle, CardTrailing } from '../card/card.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { cssVars } from '../../lib/css-vars.ts';
import {
  WellCard,
  WellCardFooter,
  WellCardHeader,
  WellCardPanel,
  type WellCardProps,
} from './well-card.tsx';

const gridTwo =
  'grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*320)),1fr))] items-start gap-14';

const bars = [30, 45, 38, 62, 54, 70, 88, 20];
const providers = [
  { id: 'a', initial: 'A', name: 'Anthropic', meta: 'Claude, default', live: true },
  { id: 'o', initial: 'O', name: 'OpenAI', meta: 'Not connected', live: false },
];

function Usage(props: WellCardProps) {
  return (
    <WellCard {...props}>
      <WellCardHeader>
        <CardTitle>Usage this month</CardTitle>
        <CardMeta>Oct 2026</CardMeta>
      </WellCardHeader>
      <WellCardPanel>
        <div className="grid gap-4">
          <span className="font-ui text-stat tabular-nums text-text">
            3,912{' '}
            <small className="text-body font-medium leading-[inherit] text-text-tertiary">
              rounds
            </small>
          </span>
        </div>
        <div className="flex h-44 items-end gap-4" aria-hidden>
          {bars.map((h, i) => (
            <i
              key={h}
              style={cssVars({ '--h': `${h}%` })}
              className={
                i === 6
                  ? 'h-(--h) flex-1 rounded-t-xs rounded-b-[2px] bg-category-blue'
                  : 'h-(--h) flex-1 rounded-t-xs rounded-b-[2px] bg-fill-pressed'
              }
            />
          ))}
        </div>
      </WellCardPanel>
      <WellCardFooter>
        <CardMeta>
          <Info />
          Resets Nov 1
        </CardMeta>
        <CardSpacer />
        <CardMeta href="#" className="text-text underline">
          Details
        </CardMeta>
      </WellCardFooter>
    </WellCard>
  );
}

export const fixture: Fixture = defineFixture({
  id: 'well-card',
  frame: (children) => <div className="w-320 max-w-full">{children}</div>,
  render: (props) => <Usage {...props} />,
  examples: {
    // An app's own focus stop on a box with a border: shadow-focus covers the border, so the focus is one line.
    'focus-shadow': () => (
      <div className={gridTwo}>
        <Usage tabIndex={0} className="outline-none focus-visible:shadow-focus" />
        <button
          type="button"
          className="rounded-md border border-border bg-surface p-12 text-start text-text focus-visible:shadow-focus focus-visible:outline-none"
        >
          Border
        </button>
        <button
          type="button"
          className="rounded-md bg-surface p-12 text-start text-text shadow-edge outline-none focus-visible:shadow-focus"
        >
          Inset edge
        </button>
        <button type="button" className="rounded-md border border-border p-12 text-start text-text">
          No focus class
        </button>
      </div>
    ),
    // The two nested shell variants: recessed bg-bg-sunken surface or transparent outline framing the matte inner panel.
    'well-card-variants': () => (
      <div className={gridTwo}>
        <Usage variant="surface" />
        <Usage variant="outline" />
      </div>
    ),
    // Each size steps the bezel, the paddings (the same on every side) and the type.
    'well-card-sizes': () => (
      <div className={gridTwo}>
        <Usage size="xs" />
        <Usage size="sm" />
        <Usage size="md" />
        <Usage size="lg" />
      </div>
    ),
    'well-card': () => (
      <div className={gridTwo}>
        <Usage />
        <WellCard>
          <WellCardHeader>
            <CardTitle>Connected providers</CardTitle>
            <CardTrailing>
              <IconButton size="xs" label="Add provider">
                <Plus />
              </IconButton>
            </CardTrailing>
          </WellCardHeader>
          <WellCardPanel flush>
            <div>
              {providers.map((p) => (
                <div
                  key={p.id}
                  className="relative flex min-h-52 items-center gap-12 px-12 py-8 [&+&]:before:absolute [&+&]:before:inset-x-0 [&+&]:before:left-56 [&+&]:before:top-0 [&+&]:before:h-px [&+&]:before:bg-border-subtle"
                >
                  <span
                    aria-hidden
                    className="grid size-32 flex-none place-items-center rounded-md bg-fill-pressed font-ui text-body font-medium text-text"
                  >
                    {p.initial}
                  </span>
                  <span className="grid min-w-0 flex-1 gap-px">
                    <b className="truncate font-ui text-body font-medium leading-19 text-text">
                      {p.name}
                    </b>
                    <span className="truncate text-small font-normal leading-19 text-text-tertiary">
                      {p.meta}
                    </span>
                  </span>
                  {p.live ? (
                    <Badge tone="success" dot>
                      Live
                    </Badge>
                  ) : (
                    <Button variant="soft" size="xs">
                      Connect
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </WellCardPanel>
        </WellCard>
      </div>
    ),
  },
});
