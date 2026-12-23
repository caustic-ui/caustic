import { Droplet, Lock, RotateCw, SquareDashed, X } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Avatar } from '../avatar/avatar.tsx';
import { Button } from '../button/button.tsx';
import { NumberField } from './number-field.tsx';

export const fixture: Fixture = defineFixture({
  id: 'number-field',
  // Nothing before or after the number by default; prefix and suffix are slots, so a unit, a percent or an icon is the caller's choice.
  render: (props) => (
    <div className="w-200">
      <NumberField aria-label="X" label="X" defaultValue={360} {...props} />
    </div>
  ),
  examples: {
    // The slots: a unit, a percent sign, a currency prefix, an icon on either side.
    'prefix-and-suffix': () => (
      <div className="grid w-240 gap-6">
        <NumberField aria-label="Width" defaultValue={320} suffix="px" />
        <NumberField aria-label="Opacity" defaultValue={64} min={0} max={100} suffix="%" />
        <NumberField aria-label="Price" defaultValue={12} prefix="$" />
        <NumberField aria-label="Fill" defaultValue={80} prefix={<Droplet />} suffix="%" />
        <NumberField aria-label="Rotation" label={<RotateCw />} defaultValue={0} suffix="°" />
        <NumberField aria-label="Gap" label={<SquareDashed />} defaultValue={12} suffix="px" />
      </div>
    ),
    states: () => (
      <>
        <div className="grid grid-cols-2 gap-6">
          <NumberField label="X" defaultValue={360} aria-label="X" />
          <NumberField label="Y" defaultValue={96} aria-label="Y" />
          <NumberField label="W" value={null} placeholder="Mixed" aria-label="Width" />
          <NumberField label="H" defaultValue={-8} invalid aria-label="Height" />
          <NumberField label="R" defaultValue={12} locked suffix={<Lock />} aria-label="Radius" />
          <NumberField label="LH" defaultValue={1.5} suffix={<X />} aria-label="Line height" />
        </div>
        <div className="flex items-center gap-6 text-caption text-text-secondary">
          <Avatar name="Mina Kang" size="xs" />
          Radius is being edited by Mina in another window.
          <Button variant="ghost" size="xs" className="ml-auto">
            Retry
          </Button>
        </div>
        <span className="text-caption text-danger-text">Height can’t be negative.</span>
      </>
    ),
  },
});
