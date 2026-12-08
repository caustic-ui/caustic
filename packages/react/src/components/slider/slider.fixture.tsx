import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { SegmentedControl, SegmentedControlItem } from '../segmented-control/segmented-control.tsx';
import { Slider } from './slider.tsx';

const levels = ['Low', 'Medium', 'High', 'Max'];

export const fixture: Fixture = defineFixture({
  id: 'slider',
  render: (props) => (
    <div className="flex w-240">
      <Slider aria-label="Value" defaultValue={50} {...props} />
    </div>
  ),
  examples: {
    // Labelled rows with a synced NumberField, then the bare sizes.
    'slider-field-variants': () => (
      <div className="grid gap-12">
        <Slider label="Opacity" field defaultValue={72} unit="%" />
        <Slider label="Blur" field defaultValue={24} unit="px" />
        <Slider label="Scale" field defaultValue={100} min={25} max={200} unit="%" />
        <div className="text-caption font-medium leading-18 text-text-tertiary">Sizes</div>
        <div className="flex">
          <Slider aria-label="Small" size="sm" defaultValue={30} />
        </div>
        <div className="flex">
          <Slider aria-label="Medium" defaultValue={50} />
        </div>
        <div className="flex">
          <Slider aria-label="Large" size="lg" defaultValue={75} />
        </div>
      </div>
    ),
    // The levels track and a segmented control.
    'step-slider-variants': () => (
      <>
        <Slider
          label="Reasoning effort"
          levels={levels}
          endLabels={['Faster', 'Deeper']}
          defaultValue={2}
        />
        <div className="flex">
          <SegmentedControl aria-label="Quality" defaultValue="3">
            {['1', '2', '3', '4', '5'].map((q) => (
              <SegmentedControlItem key={q} value={q}>
                {q}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
      </>
    ),
  },
});
