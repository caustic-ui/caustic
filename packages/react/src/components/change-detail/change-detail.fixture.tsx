import { defined } from '../../lib/defined.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import {
  ChangeDetail,
  ChangeDetailItem,
  type ChangeDetailItemProps,
  type ChangeDetailProps,
} from './change-detail.tsx';

const Changes = ({
  kind,
  ...props
}: Partial<ChangeDetailProps> & Pick<Partial<ChangeDetailItemProps>, 'kind'>) => (
  <ChangeDetail
    aria-label="Changes in this revision"
    labels={{ mod: 'MOD', add: 'ADD', del: 'DEL' }}
    {...props}
  >
    <ChangeDetailItem
      {...defined({ kind })}
      path="Pro › fill"
      from="2B1D14"
      fromSwatch="#2b1d14"
      to="accent/solid"
      toSwatch="var(--cs-color-surface-inverse)"
    />
    <ChangeDetailItem path="Cards › radius" from="12" to="20" />
    <ChangeDetailItem kind="add" path="Pro › Badge" to="Popular" />
    <ChangeDetailItem kind="del" path="Team › Divider" from="Rectangle 14" />
  </ChangeDetail>
);

export const fixture: Fixture = defineFixture({
  id: 'change-detail',
  frame: (children) => <div className="w-800">{children}</div>,
  render: (props) => <Changes {...props} />,
  examples: {
    'change-detail': () => <Changes />,
    // Without labels the tag shows the mark of the kind: a pencil, a plus or a minus.
    'change-detail-marks': () => (
      <ChangeDetail aria-label="Changes in this revision">
        <ChangeDetailItem path="Cards › radius" from="12" to="20" />
        <ChangeDetailItem kind="add" path="Pro › Badge" to="Popular" />
        <ChangeDetailItem kind="del" path="Team › Divider" from="Rectangle 14" />
      </ChangeDetail>
    ),
  },
});
