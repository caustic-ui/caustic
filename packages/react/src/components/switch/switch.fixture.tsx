import type { ReactNode } from 'react';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Checkbox } from '../checkbox/checkbox.tsx';
import { RadioGroup, RadioGroupItem } from '../radio-group/radio-group.tsx';
import { Switch } from './switch.tsx';

const Row = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-28 items-center gap-10">{children}</div>
);

export const fixture: Fixture = defineFixture({
  id: 'switch',
  render: (props) => <Switch aria-label="Snap to pixel grid" {...props} />,
  examples: {
    toggles: () => (
      <div className="grid gap-10">
        <Row>
          <span className="min-w-0 flex-1">Snap to pixel grid</span>
          <Switch defaultChecked aria-label="Snap to pixel grid" />
        </Row>
        <Row>
          <span className="min-w-0 flex-1">Let agent edit shared components</span>
          <Switch aria-label="Let agent edit shared components" />
        </Row>
        <Row>
          <Checkbox defaultChecked aria-label="Light" />
          <span className="min-w-0 flex-1">Light theme</span>
        </Row>
        <Row>
          <Checkbox defaultChecked="indeterminate" aria-label="All themes" />
          <span className="min-w-0 flex-1">
            All themes <span className="text-text-tertiary">2 of 3</span>
          </span>
        </Row>
        <Row>
          <Checkbox aria-label="High contrast" />
          <span className="min-w-0 flex-1">High contrast</span>
        </Row>
        <RadioGroup defaultValue="hug" orientation="horizontal" className="min-h-28 gap-[22px]">
          <RadioGroupItem value="hug" aria-label="Hug">
            Hug
          </RadioGroupItem>
          <RadioGroupItem value="fill" aria-label="Fill">
            Fill
          </RadioGroupItem>
          <RadioGroupItem value="fixed" aria-label="Fixed">
            Fixed
          </RadioGroupItem>
        </RadioGroup>
      </div>
    ),
    // A row of your own with the selected class inverts, and the switches inside it invert with it. A status tone keeps its
    // colour there and takes a line.
    'selected-row': () => (
      <div className="grid gap-4">
        {['selected', ''].map((state) => (
          <div key={state} className={`flex items-center gap-12 rounded-sm px-12 py-8 ${state}`}>
            <span className="min-w-0 flex-1">{state ? 'Chosen layer' : 'Other layer'}</span>
            <Switch defaultChecked aria-label={`Visible ${state}`} />
            <Switch aria-label={`Locked ${state}`} />
            <Switch defaultChecked disabled aria-label={`Inherited ${state}`} />
            <Switch disabled aria-label={`Shared ${state}`} />
            {state
              ? (['success', 'warning', 'danger', 'info'] as const).map((tone) => (
                  <Switch key={tone} defaultChecked tone={tone} aria-label={`${tone} ${state}`} />
                ))
              : null}
          </div>
        ))}
      </div>
    ),
  },
});
