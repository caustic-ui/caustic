import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { ShimmerText } from './index.ts';

export const fixture: Fixture = defineFixture({
  id: 'shimmer-text',
  // active is the spec axis; the Playground passes it as a boolean or a string.
  render: (props) => (
    <div className="p-16 text-body">
      <ShimmerText active={props.active !== false && props.active !== 'false'}>
        Thinking
      </ShimmerText>
    </div>
  ),
  examples: {
    default: () => <ShimmerText active>Thinking</ShimmerText>,
  },
});
