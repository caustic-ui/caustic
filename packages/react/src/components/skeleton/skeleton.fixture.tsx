import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Skeleton } from './skeleton.tsx';

export const fixture: Fixture = defineFixture({
  id: 'skeleton',
  // radius is the spec axis; the Playground drives it through props.
  render: (props) => (
    <div className="w-240">
      <Skeleton {...props} />
    </div>
  ),
  examples: {
    default: () => (
      <div className="flex w-240 flex-col gap-8">
        <Skeleton className="h-16 w-160" />
        <Skeleton className="h-12 w-full" />
      </div>
    ),
  },
});
