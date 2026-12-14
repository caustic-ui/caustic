import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import {
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
} from '../card/card.tsx';
import {
  ResizableSplit,
  ResizableSplitPrimary,
  ResizableSplitSecondary,
  type ResizableSplitProps,
} from './resizable-split.tsx';

type Props = Partial<ResizableSplitProps>;

export const fixture: Fixture = defineFixture({
  id: 'resizable-split',
  render: (props: Props) => (
    <ResizableSplit
      defaultRatio={0.38}
      minRatio={0.22}
      maxRatio={0.75}
      stackBelow="sm"
      gap="sm"
      className={props.direction === 'vertical' ? 'h-[440px]' : undefined}
      {...props}
    >
      <ResizableSplitPrimary>
        <Card className="h-full overflow-y-auto">
          <CardHeader>
            <CardHeading>
              <CardTitle>Request outline</CardTitle>
              <CardDescription>Drag the divider or use arrow keys to adjust width.</CardDescription>
            </CardHeading>
          </CardHeader>
          <CardBody>
            <p className="text-body text-text-secondary">
              Double-click the handle at any time to restore the default proportion.
            </p>
          </CardBody>
        </Card>
      </ResizableSplitPrimary>
      <ResizableSplitSecondary>
        <Card className="h-full overflow-y-auto">
          <CardHeader>
            <CardHeading>
              <CardTitle>Response inspector</CardTitle>
              <CardDescription>Expands automatically to fill the remaining track.</CardDescription>
            </CardHeading>
          </CardHeader>
          <CardBody>
            <p className="text-body text-text-secondary">
              Secondary content stays fluid as the primary column grows, shrinks, or collapses.
            </p>
          </CardBody>
        </Card>
      </ResizableSplitSecondary>
    </ResizableSplit>
  ),
  examples: {
    vertical: () => (
      <div className="h-[360px] w-full">
        <ResizableSplit direction="vertical" defaultRatio={0.55} gap="sm" className="h-full">
          <ResizableSplitPrimary>
            <Card size="sm" className="h-full">
              <CardHeader>
                <CardHeading>
                  <CardTitle>Editor buffer</CardTitle>
                </CardHeading>
              </CardHeader>
              <CardBody>
                <p className="text-small text-text-secondary">Primary top pane sized by ratio.</p>
              </CardBody>
            </Card>
          </ResizableSplitPrimary>
          <ResizableSplitSecondary>
            <Card size="sm" className="h-full">
              <CardHeader>
                <CardHeading>
                  <CardTitle>Output console</CardTitle>
                </CardHeading>
              </CardHeader>
              <CardBody>
                <p className="text-small text-text-secondary">
                  Drag the horizontal handle upward to inspect more logs.
                </p>
              </CardBody>
            </Card>
          </ResizableSplitSecondary>
        </ResizableSplit>
      </div>
    ),
    collapsible: () => (
      <ResizableSplit defaultRatio={0.35} minRatio={0.2} collapsible stackBelow="sm" gap="sm">
        <ResizableSplitPrimary>
          <Card size="sm" className="h-full">
            <CardTitle>Collapsible sidebar</CardTitle>
            <CardDescription>Drag past half of minRatio or press Home to collapse.</CardDescription>
          </Card>
        </ResizableSplitPrimary>
        <ResizableSplitSecondary>
          <Card size="sm" className="h-full">
            <CardTitle>Primary canvas</CardTitle>
            <CardDescription>Claims the full width when the left panel collapses.</CardDescription>
          </Card>
        </ResizableSplitSecondary>
      </ResizableSplit>
    ),
  },
});
