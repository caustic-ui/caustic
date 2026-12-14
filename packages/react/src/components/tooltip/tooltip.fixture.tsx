import { Undo2 } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Tooltip, type TooltipProps } from './tooltip.tsx';

export const fixture: Fixture = defineFixture({
  id: 'tooltip',
  playgroundDefaults: { inline: true, open: true },
  // Cases render the bubble open so anatomy and styles can be measured; behavior scenarios
  // (delayDuration 0) start from the props they set.
  render: ({ shortcut = '⌘Z', ...props }: Partial<TooltipProps>) => (
    <div className="grid h-96 w-192 place-items-end justify-center">
      <Tooltip
        content="Undo"
        shortcut={shortcut}
        inline
        {...props}
        defaultOpen={
          props.delayDuration === 0 ? props.defaultOpen === true : (props.defaultOpen ?? true)
        }
      >
        <button
          type="button"
          aria-label="Undo"
          className="inline-grid size-control-lg place-items-center rounded-sm text-text-secondary [&_svg]:size-icon-md"
        >
          <Undo2 />
        </button>
      </Tooltip>
    </div>
  ),
  examples: {
    default: () => (
      <Tooltip content="Undo last edit" shortcut="⌘Z">
        <button
          type="button"
          aria-label="Undo"
          className="inline-grid size-control-md place-items-center rounded-sm text-text-secondary [&_svg]:size-icon-md"
        >
          <Undo2 />
        </button>
      </Tooltip>
    ),
  },
});
