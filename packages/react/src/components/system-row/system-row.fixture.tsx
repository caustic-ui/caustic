import { Compass } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { SystemRow } from './system-row.tsx';

export const fixture: Fixture = defineFixture({
  id: 'system-row',
  render: (props) => (
    <div className="w-400 max-w-full">
      <SystemRow icon={<Compass />} {...props}>
        Helm suggests a new group
      </SystemRow>
    </div>
  ),
  examples: {
    default: () => <SystemRow icon={<Compass />}>Agent grouped the selected layers.</SystemRow>,
  },
});
