import { type JSX } from 'react';
import {
  Badge,
  Button,
  CardMeta,
  CardSpacer,
  CardTitle,
  List,
  ListRow,
  Progress,
  WellCard,
  WellCardFooter,
  WellCardHeader,
  WellCardPanel,
} from '@caustic-ui/react';

/*
 * A real Caustic billing block: the current plan in a WellCard (what it costs,
 * how much of the quota is spent) over the recent invoices. Planned with
 * `caustic plan`, built from unmodified @caustic-ui/react components, and it
 * passes `caustic check`. The governance and adaptation vignettes both render
 * this file.
 */

type Invoice = { id: string; date: string; number: string; amount: string };

const INVOICES: Invoice[] = [
  { id: 'dec', date: 'Dec 1, 2026', number: 'INV-0412', amount: '$240.00' },
  { id: 'nov', date: 'Nov 1, 2026', number: 'INV-0388', amount: '$240.00' },
  { id: 'oct', date: 'Oct 1, 2026', number: 'INV-0361', amount: '$216.00' },
];

export function UsageSeatsScreen(): JSX.Element {
  return (
    <div className="flex w-full flex-col gap-16 font-ui">
      <WellCard>
        <WellCardHeader>
          <CardTitle>Team plan</CardTitle>
          <CardMeta>Renews Jan 1, 2027</CardMeta>
        </WellCardHeader>
        <WellCardPanel>
          <div className="flex items-end justify-between gap-16">
            <div className="flex flex-col gap-4">
              <span className="text-small font-medium text-text-secondary">Next invoice</span>
              <span className="text-stat font-normal tabular-nums text-text">
                $240.00 <span className="text-body text-text-tertiary">per month</span>
              </span>
            </div>
            <span className="text-small tabular-nums text-text-tertiary">10 seats at $24</span>
          </div>
          <div className="flex flex-col gap-8">
            <div className="flex items-baseline justify-between gap-8">
              <span className="text-small font-medium text-text-secondary">API requests</span>
              <span className="text-small tabular-nums text-text">
                420,450 <span className="text-text-tertiary">of 500,000</span>
              </span>
            </div>
            <Progress value={84} label="API requests used" tone="warning" size="sm" />
            <div className="flex items-center justify-between gap-8">
              <span className="text-small text-text-tertiary">Resets in 9 days</span>
              <Badge tone="warning" size="xs">
                84% used
              </Badge>
            </div>
          </div>
        </WellCardPanel>
        <WellCardFooter>
          <CardMeta>Visa ending 4242</CardMeta>
          <CardSpacer />
          <Button variant="ghost" size="sm">
            Update card
          </Button>
          <Button size="sm">Manage plan</Button>
        </WellCardFooter>
      </WellCard>

      <List aria-label="Recent invoices" heading="Recent invoices" rowSize="sm">
        {INVOICES.map((invoice) => (
          <ListRow
            key={invoice.id}
            title={invoice.date}
            description={invoice.number}
            end={
              <span className="flex items-center gap-12">
                <span className="text-small tabular-nums text-text">{invoice.amount}</span>
                <Badge tone="success" size="xs">
                  Paid
                </Badge>
              </span>
            }
          />
        ))}
      </List>
    </div>
  );
}
