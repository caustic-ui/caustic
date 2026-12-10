import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { PageIndicator } from './page-indicator.tsx';

const labels = ['Question 1', 'Question 2', 'Question 3'];

export const fixture: Fixture = defineFixture({
  id: 'page-indicator',
  render: (props) => (
    <PageIndicator
      count={3}
      labels={labels}
      done={(i) => i === 0 || i === 2}
      showControls
      previousLabel="Previous"
      nextLabel="Next"
      showCount
      {...props}
    />
  ),
  examples: {
    sizes: () => (
      <div className="grid justify-items-start gap-12">
        <PageIndicator count={4} size="xs" defaultValue={1} done={(i) => i === 0} />
        <PageIndicator count={4} size="sm" defaultValue={1} done={(i) => i === 0} />
      </div>
    ),
  },
});
