import { Check, Palette, Paperclip, Plus, Ruler, Type } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { SegmentedControl, SegmentedControlItem } from '../segmented-control/segmented-control.tsx';
import { Chip } from './chip.tsx';

const noop = () => {};

/** The harness's recorder for an event prop: forwards the event it gets, or nothing when the harness injects no function. */
const recorder = (value: unknown) => {
  if (typeof value !== 'function') return undefined;
  const record = value;
  return (event: unknown) => {
    record(event);
  };
};

/** The nine category hues. */
const CATEGORIES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const fixture: Fixture = defineFixture({
  id: 'chip',
  // A case chip is not interactive unless a toggle prop says so (the harness injects onClick for
  // every event), and carries a remove button so the remove slot can be measured.
  render: ({ onClick: _onClick, onRemove, ...props }) => (
    <Chip icon={<Paperclip />} onRemove={recorder(onRemove) ?? noop} {...props}>
      Button.tsx
    </Chip>
  ),
  examples: {
    'chips-and-segmented': () => (
      <>
        <div className="flex flex-wrap items-center gap-8">
          <Chip>Soft</Chip>
          <Chip variant="outline">Outline</Chip>
          <Chip variant="outline" icon={<Plus />}>
            Add tag
          </Chip>
        </div>
        <div className="flex flex-wrap items-center gap-8">
          <Chip tone="info" dot>
            Review
          </Chip>
          <Chip tone="success" icon={<Check />}>
            Passed
          </Chip>
          <Chip tone="warning">Draft</Chip>
          <Chip tone="danger">Broken ref</Chip>
          <Chip variant="outline" count="14">
            Frames
          </Chip>
        </div>
        <div className="flex flex-wrap items-center gap-8">
          <Chip size="xs">xs</Chip>
          <Chip>sm</Chip>
          <Chip variant="outline" defaultPressed>
            Toggle on
          </Chip>
          <Chip variant="outline" defaultPressed={false}>
            Toggle off
          </Chip>
        </div>
        <div className="flex flex-wrap items-start gap-12">
          <div className="grid gap-8">
            <SegmentedControl aria-label="Soft" variant="soft" defaultValue="a">
              <SegmentedControlItem value="a">Soft</SegmentedControlItem>
              <SegmentedControlItem value="b">B</SegmentedControlItem>
            </SegmentedControl>
            <SegmentedControl aria-label="Ghost" variant="ghost" defaultValue="a">
              <SegmentedControlItem value="a">Ghost</SegmentedControlItem>
              <SegmentedControlItem value="b">B</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <SegmentedControl aria-label="Library" orientation="vertical" defaultValue="color">
            <SegmentedControlItem value="color" icon={<Palette />}>
              Color
            </SegmentedControlItem>
            <SegmentedControlItem value="type" icon={<Type />}>
              Type
            </SegmentedControlItem>
            <SegmentedControlItem value="space" icon={<Ruler />} count="14">
              Space
            </SegmentedControlItem>
          </SegmentedControl>
        </div>
      </>
    ),
    // On, an outline category chip takes the pale face of its hue and the ink made for it, in both themes.
    'category-outline-toggles': () => (
      <div className="flex flex-wrap gap-8">
        {CATEGORIES.map((category) => (
          <Chip key={category} variant="outline" tone="category" category={category} defaultPressed>
            {`Plugin ${category}`}
          </Chip>
        ))}
        <Chip variant="outline" tone="category" category="hook" count={12} defaultPressed>
          With a count
        </Chip>
      </div>
    ),
    // A row of your own with the selected class inverts. An outline category chip inside it is filled with its hue.
    'selected-row': () => (
      <div className="grid gap-4">
        {['selected', ''].map((state) => (
          <div key={state} className={`grid gap-8 rounded-sm px-12 py-8 ${state}`}>
            <span>{state ? 'Chosen layer' : 'Other layer'}</span>
            <div className="flex flex-wrap gap-8">
              {CATEGORIES.map((category) => (
                <Chip key={category} variant="outline" tone="category" category={category}>
                  {`Plugin ${category}`}
                </Chip>
              ))}
            </div>
            {state ? (
              <div className="flex flex-wrap gap-8">
                <Chip variant="outline" tone="category" category="hook" count={12}>
                  With a count
                </Chip>
                <Chip
                  variant="outline"
                  tone="category"
                  category="hook"
                  radius="sm"
                  icon={<Paperclip />}
                  onRemove={noop}
                >
                  Removable
                </Chip>
                <Chip variant="outline" tone="category" category="hook" live>
                  Running
                </Chip>
                <Chip variant="outline" tone="category" category="drive" defaultPressed={false}>
                  Toggle off
                </Chip>
                <Chip variant="outline" tone="category" category="drive" defaultPressed>
                  Toggle on
                </Chip>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    ),
  },
});
