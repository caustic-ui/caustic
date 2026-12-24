import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTitle,
} from '../card/card.tsx';
import { Switcher } from './switcher.tsx';

export const fixture: Fixture = defineFixture({
  id: 'switcher',
  render: (props) => (
    <Switcher {...props}>
      <Card>
        <CardHeader>
          <CardHeading>
            <CardTitle>Primary region</CardTitle>
            <CardDescription>
              Sits side by side when the container reaches the threshold width.
            </CardDescription>
          </CardHeading>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardHeading>
            <CardTitle>Secondary region</CardTitle>
            <CardDescription>
              Collapses into a single vertical stack inside narrow panels or sidebars.
            </CardDescription>
          </CardHeading>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardHeading>
            <CardTitle>Tertiary region</CardTitle>
            <CardDescription>Maintains equal column width by default.</CardDescription>
          </CardHeading>
        </CardHeader>
      </Card>
    </Switcher>
  ),
  examples: {
    containerAware: () => (
      <div className="flex w-full flex-col gap-24">
        <div className="w-full max-w-dialog-lg rounded-lg border border-border-subtle bg-bg-sunken p-12">
          <Switcher threshold="sm" gap="md">
            <Card>
              <CardHeader>
                <CardHeading>
                  <CardTitle>Wide container</CardTitle>
                  <CardDescription>
                    Container exceeds 480px so items align in a row.
                  </CardDescription>
                </CardHeading>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardHeading>
                  <CardTitle>Companion pane</CardTitle>
                  <CardDescription>Shares width equally with its sibling.</CardDescription>
                </CardHeading>
              </CardHeader>
            </Card>
          </Switcher>
        </div>
        <div className="w-full max-w-popover-md rounded-lg border border-border-subtle bg-bg-sunken p-12">
          <Switcher threshold="sm" gap="md">
            <Card>
              <CardHeader>
                <CardHeading>
                  <CardTitle>Narrow container</CardTitle>
                  <CardDescription>Same Switcher stacks automatically below 480px.</CardDescription>
                </CardHeading>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardHeading>
                  <CardTitle>Stacked pane</CardTitle>
                  <CardDescription>No viewport media query required.</CardDescription>
                </CardHeading>
              </CardHeader>
            </Card>
          </Switcher>
        </div>
      </div>
    ),
    alignedParts: () => (
      <Switcher threshold="sm" alignParts>
        {[
          { name: 'Solo', about: 'For one person.', price: '$0', items: ['1 project'] },
          {
            name: 'Team',
            about: 'For a group that ships together and needs shared projects and roles.',
            price: '$12',
            items: ['20 projects', 'Shared roles', 'Logs kept for 30 days'],
          },
          {
            name: 'Company',
            about: 'For several teams under one account.',
            price: '$30',
            items: ['Any number of projects', 'Single sign-on'],
          },
        ].map((plan) => (
          <Card key={plan.name}>
            <CardHeader>
              <CardHeading>
                <CardTitle as="h3">{plan.name}</CardTitle>
                <CardDescription>{plan.about}</CardDescription>
              </CardHeading>
            </CardHeader>
            <p className="text-stat tabular-nums text-text">{plan.price}</p>
            <CardBody>
              <ul className="grid gap-text-rows">
                {plan.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </CardBody>
            <CardFooter footer="divided">
              <Button variant="soft">Choose {plan.name}</Button>
            </CardFooter>
          </Card>
        ))}
      </Switcher>
    ),
  },
});
