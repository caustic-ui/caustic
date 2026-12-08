import { Calendar, MoveHorizontal, MoveVertical } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { PickerTrigger, PickerTriggerChevron, type PickerTriggerProps } from './picker-trigger.tsx';

export const fixture: Fixture = defineFixture({
  id: 'picker-trigger',
  render: (props: Partial<PickerTriggerProps>) => (
    <PickerTrigger
      aria-label="Theme"
      leading={<Calendar />}
      trailing={<PickerTriggerChevron />}
      placeholder="Choose a theme"
      {...props}
    >
      {'children' in props ? (
        props.children
      ) : (
        <>
          Oct 8 – Oct 14, 2026
          {/* Probe node: lets the rest case measure the placeholder slot color next to a value. */}
          <span data-slot="picker-trigger-placeholder" hidden className="text-text-tertiary">
            Choose a theme
          </span>
        </>
      )}
    </PickerTrigger>
  ),
  examples: {
    // Was InspectorSelect: the soft (inspector) appearance in a 192px inspector column, the chevron-down in the trailing slot.
    'inspector-select': () => (
      <div className="grid w-192 gap-8">
        <PickerTrigger
          variant="soft"
          trailing={<PickerTriggerChevron kind="dropdown" />}
          aria-label="Horizontal constraint, Left and right"
          leading={<MoveHorizontal />}
        >
          Left & right
        </PickerTrigger>
        <PickerTrigger
          variant="outline"
          trailing={<PickerTriggerChevron kind="dropdown" />}
          aria-label="Vertical constraint, Top"
          leading={<MoveVertical />}
        >
          Top
        </PickerTrigger>
        <PickerTrigger
          variant="ghost"
          trailing={<PickerTriggerChevron kind="dropdown" />}
          aria-label="Distribution, Packed"
        >
          Packed
        </PickerTrigger>
      </div>
    ),
  },
});
