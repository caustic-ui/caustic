import { Info, SlidersHorizontal } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import { Popover, PopoverDescription } from './popover.tsx';

const inlineLayoutBySide: Record<string, string> = {
  top: 'flex flex-col-reverse items-start gap-10',
  bottom: 'flex flex-col items-start gap-10',
  left: 'flex flex-row-reverse items-start gap-10',
  right: 'flex flex-row items-start gap-10',
};

export const fixture: Fixture = defineFixture({
  id: 'popover',
  playgroundDefaults: { inline: true, showClose: true, open: true },
  render: (props) => {
    const side = typeof props.side === 'string' ? props.side : 'bottom';
    const layoutClass =
      props.inline === false
        ? 'grid justify-items-start gap-10'
        : (inlineLayoutBySide[side] ?? inlineLayoutBySide.bottom);
    return (
      <div className={layoutClass}>
        <Popover
          inline
          defaultOpen
          title="Spacing"
          showClose
          closeLabel="Close"
          anchor={
            <Button variant="soft" size="sm">
              Spacing
            </Button>
          }
          {...props}
        >
          <PopoverDescription>Gap and padding are bound to tokens.</PopoverDescription>
        </Popover>
      </div>
    );
  },
  examples: {
    // A help mark in the first line is taller than the line and reaches the edge of the scrolling body.
    help: () => (
      <Popover inline title="Sharing">
        <div className="flex items-center gap-4">
          Link access
          <span className="inline-flex h-lh items-center">
            <IconButton size="xs" radius="full" label="About link access">
              <Info />
            </IconButton>
          </span>
        </div>
      </Popover>
    ),
    // Help on an info button: it opens on press, so touch users can read it too.
    'info-button': () => (
      <div className="flex items-center gap-4 text-small text-text">
        Retention
        <Popover
          aria-label="About retention"
          side="top"
          anchor={
            <IconButton label="About retention" size="xs" radius="full">
              <Info />
            </IconButton>
          }
        >
          <PopoverDescription>Kept for 30 days.</PopoverDescription>
        </Popover>
      </div>
    ),
    anchored: () => (
      <div className="flex items-start gap-24">
        <div className="grid justify-items-start gap-10">
          <Popover
            inline
            title="Spacing"
            showClose
            closeLabel="Close"
            anchor={
              <Button variant="soft" size="sm">
                <SlidersHorizontal />
                Spacing
              </Button>
            }
          >
            <div className="grid grid-cols-2 gap-6">
              <NumberField label="Gap" defaultValue={12} aria-label="Gap" />
              <NumberField label="Pad" defaultValue={16} aria-label="Padding" />
            </div>
            <div className="flex items-center justify-between gap-8">
              <span className="text-body text-text-tertiary">Bound to space/3</span>
              <Button variant="ghost" size="xs">
                Detach
              </Button>
            </div>
          </Popover>
        </div>
      </div>
    ),
  },
});
