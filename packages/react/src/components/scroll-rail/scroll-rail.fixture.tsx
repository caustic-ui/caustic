import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import {
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
} from '../card/card.tsx';
import { ScrollRail, ScrollRailItem, type ScrollRailProps } from './scroll-rail.tsx';

type Props = Partial<ScrollRailProps>;

const RELEASES = [
  { name: 'Edge runtime', summary: 'Sub-millisecond cold starts across 32 regional nodes.' },
  { name: 'Vector index', summary: 'Hybrid keyword and semantic retrieval with instant sync.' },
  { name: 'Workflow runner', summary: 'Durable state machines with replayable execution logs.' },
  { name: 'Policy engine', summary: 'Evaluate fine-grained access rules before each request.' },
  { name: 'Secret vault', summary: 'Automatic key rotation with scoped environment bindings.' },
];

export const fixture: Fixture = defineFixture({
  id: 'scroll-rail',
  playgroundDefaults: { controls: true },
  render: (props: Props) => (
    <ScrollRail controls label="Featured modules" {...props}>
      {RELEASES.map((item) => (
        <ScrollRailItem key={item.name} itemWidth="sm">
          <Card size="sm">
            <CardHeader>
              <CardHeading>
                <CardTitle>{item.name}</CardTitle>
                <CardDescription>{item.summary}</CardDescription>
              </CardHeading>
            </CardHeader>
          </Card>
        </ScrollRailItem>
      ))}
    </ScrollRail>
  ),
  examples: {
    centered: () => (
      <ScrollRail snap="center" gap="xl" fadeEdges controls label="Centered templates">
        {RELEASES.map((item) => (
          <ScrollRailItem key={item.name} itemWidth="md">
            <Card size="sm">
              <CardHeader>
                <CardHeading>
                  <CardTitle>{item.name}</CardTitle>
                </CardHeading>
              </CardHeader>
              <CardBody>
                <p className="text-small text-text-secondary">{item.summary}</p>
              </CardBody>
            </Card>
          </ScrollRailItem>
        ))}
      </ScrollRail>
    ),
    plain: () => (
      <ScrollRail snap="none" gap="md" fadeEdges={false} label="Compact strip">
        {RELEASES.map((item) => (
          <ScrollRailItem key={item.name} itemWidth="auto">
            <Card size="sm">
              <CardTitle>{item.name}</CardTitle>
            </Card>
          </ScrollRailItem>
        ))}
      </ScrollRail>
    ),
  },
});
