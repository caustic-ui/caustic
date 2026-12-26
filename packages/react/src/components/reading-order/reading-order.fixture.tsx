import { defined } from '../../lib/defined.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import {
  ReadingOrder,
  ReadingOrderItem,
  type ReadingOrderAnnouncement,
  type ReadingOrderProps,
} from './reading-order.tsx';

const verbs = {
  picked: 'Aufgenommen',
  moved: 'Verschoben',
  dropped: 'Abgelegt',
  cancelled: 'Abgebrochen',
};
const german = {
  instructions: 'Leertaste nimmt auf und legt ab, Pfeiltasten verschieben, Escape bricht ab.',
  announce: (e: ReadingOrderAnnouncement) =>
    `${verbs[e.type]}: ${e.title}, Position ${e.position} von ${e.size}`,
};

export const fixture: Fixture = defineFixture({
  id: 'reading-order',
  render: (
    props: Partial<ReadingOrderProps> & {
      warning?: boolean;
      dragging?: boolean;
      translated?: boolean;
    },
  ) => {
    // Item-level state props apply to the first item. translated passes the texts of another language.
    const { warning, dragging, translated, ...rest } = props;
    return (
      <ReadingOrder aria-label="Screen reader order" {...(translated ? german : {})} {...rest}>
        <ReadingOrderItem
          itemId="plan"
          {...defined({ warning, note: warning ? 'Reads after price' : undefined, dragging })}
        >
          Plan name, Pro
        </ReadingOrderItem>
        <ReadingOrderItem itemId="price">Price, $24 / month</ReadingOrderItem>
        <ReadingOrderItem itemId="badge" warning note="Reads after price">
          Popular badge
        </ReadingOrderItem>
        <ReadingOrderItem itemId="features">Feature list, 3 items</ReadingOrderItem>
        <ReadingOrderItem itemId="cta">Upgrade to Pro</ReadingOrderItem>
      </ReadingOrder>
    );
  },
  frame: (children) => <div className="w-440">{children}</div>,
  examples: {
    'reading-order': () => (
      <ReadingOrder aria-label="Screen reader order">
        <ReadingOrderItem itemId="plan">Plan name, Pro</ReadingOrderItem>
        <ReadingOrderItem itemId="price">Price, $24 / month</ReadingOrderItem>
        <ReadingOrderItem itemId="badge" warning note="Reads after price">
          Popular badge
        </ReadingOrderItem>
        <ReadingOrderItem itemId="features">Feature list, 3 items</ReadingOrderItem>
        <ReadingOrderItem itemId="cta">Upgrade to Pro</ReadingOrderItem>
      </ReadingOrder>
    ),
  },
});
