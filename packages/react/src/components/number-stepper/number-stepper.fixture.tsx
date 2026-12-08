import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Field } from '../field/field.tsx';
import { FloatingBar, FloatingBarItem, FloatingBarSeparator } from '../floating-bar/index.ts';
import { formatPercent, parsePercent } from './percent-format.ts';
import { Grid3x3, Magnet } from '../../icons/index.ts';
import { NumberStepper } from './number-stepper.tsx';

export const fixture: Fixture = defineFixture({
  id: 'number-stepper',
  render: (props) => <NumberStepper aria-label="Seats" defaultValue={8} {...props} />,
  examples: {
    // The form quantity field in each size, a bounded value at its limit, mixed, read-only, invalid and disabled.
    'sizes-and-states': () => (
      <div className="grid gap-16">
        <div className="flex flex-wrap items-end gap-16">
          <Field label="Seats">
            <NumberStepper defaultValue={8} />
          </Field>
          <Field label="Guests">
            <NumberStepper size="sm" min={1} max={12} defaultValue={1} />
          </Field>
          <Field label="Rows">
            <NumberStepper size="lg" defaultValue={24} />
          </Field>
        </div>
        <div className="flex flex-wrap items-end gap-16">
          <Field label="Retries" error="Use 5 or fewer.">
            <NumberStepper defaultValue={9} />
          </Field>
          <Field label="Rooms">
            <NumberStepper value={null} placeholder="Mixed" />
          </Field>
          <Field label="Locked">
            <NumberStepper readOnly defaultValue={3} />
          </Field>
          <Field label="Licenses">
            <NumberStepper disabled defaultValue={4} />
          </Field>
        </div>
      </div>
    ),
    // step sets what each press changes: whole steps, a tenth, a quarter; the result stays inside min and max.
    step: () => (
      <div className="flex flex-wrap items-end gap-16">
        <Field label="Pages (step 5)">
          <NumberStepper defaultValue={10} step={5} min={0} max={50} />
        </Field>
        <Field label="Scale (step 0.1)">
          <NumberStepper defaultValue={1} step={0.1} min={0.1} max={3} />
        </Field>
        <Field label="Ratio (step 0.25)">
          <NumberStepper defaultValue={1.5} step={0.25} min={0} max={4} />
        </Field>
      </div>
    ),
    // The zoom control: a percent stepper, alone and ghost inside a FloatingBar.
    percent: () => (
      <div className="flex flex-wrap items-center gap-16">
        <NumberStepper
          size="sm"
          variant="outline"
          defaultValue={100}
          min={10}
          max={800}
          step={10}
          parse={parsePercent}
          formatValue={formatPercent}
          aria-label="Zoom"
          decrementLabel="Zoom out"
          incrementLabel="Zoom in"
        />
        <FloatingBar label="Canvas options" size="md">
          <FloatingBarItem aria-label="Show grid" icon={<Grid3x3 />} pressed />
          <FloatingBarItem aria-label="Snap to grid" icon={<Magnet />} pressed={false} />
          <FloatingBarSeparator />
          <NumberStepper
            size="sm"
            variant="ghost"
            defaultValue={64}
            min={10}
            max={800}
            step={10}
            parse={parsePercent}
            formatValue={formatPercent}
            aria-label="Zoom"
            decrementLabel="Zoom out"
            incrementLabel="Zoom in"
          />
        </FloatingBar>
      </div>
    ),
  },
});
