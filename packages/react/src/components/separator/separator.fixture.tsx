import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { LoadingIndicator } from '../loading-indicator/loading-indicator.tsx';
import { Separator } from './separator.tsx';

export const fixture: Fixture = defineFixture({
  id: 'separator',
  render: (props) => (
    <div className="flex h-control-md w-240 items-center">
      <Separator decorative={false} {...props} />
    </div>
  ),
  examples: {
    'sentence-label': () => (
      <div className="grid w-320 max-w-full">
        <Separator label="Model changed to Sonnet" labelStyle="text" />
      </div>
    ),
    spacing: () => (
      <div className="grid w-240 max-w-full rounded-md bg-surface p-12 text-small">
        <span>Above</span>
        <Separator spacing="md" />
        <span>Between, md spacing</span>
        <Separator spacing="xl" />
        <span>Below, xl spacing</span>
      </div>
    ),
    'separator-and-spinner': () => (
      <div className="grid gap-14">
        <Separator />
        <Separator label="or continue with" />
        <div className="flex h-control-md flex-wrap items-center gap-12">
          <span className="text-small">Draft</span>
          <Separator orientation="vertical" />
          <span className="text-small">3 frames</span>
          <Separator orientation="vertical" />
          <span className="text-small">Edited 2m ago</span>
        </div>
        <div className="flex flex-wrap items-center gap-16">
          <LoadingIndicator layout="ring" size="sm" />
          <LoadingIndicator layout="ring" />
          <LoadingIndicator layout="ring" size="lg" />
          <LoadingIndicator layout="ring" />
          <Button variant="soft" size="sm" loading>
            Saving
          </Button>
        </div>
      </div>
    ),
  },
});
