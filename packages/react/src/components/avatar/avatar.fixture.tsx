import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Avatar } from './avatar.tsx';

export const fixture: Fixture = defineFixture({
  id: 'avatar',
  render: (props) => <Avatar name="Mina Kang" {...props} />,
  examples: {
    default: () => (
      <div className="flex items-center gap-8">
        <Avatar name="Mina Kang" />
        <Avatar name="Alex Park" tone="info" />
      </div>
    ),
  },
});
