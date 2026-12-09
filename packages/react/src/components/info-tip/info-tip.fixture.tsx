import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { InfoTip } from './info-tip.tsx';

export const fixture: Fixture = defineFixture({
  id: 'info-tip',
  render: (props) => (
    <div className="flex items-center gap-4 text-small text-text">
      Retention
      <InfoTip label="About retention" {...props}>
        Runs are kept for 30 days, then deleted.
      </InfoTip>
    </div>
  ),
  examples: {
    open: () => (
      <div className="flex min-h-[120px] items-end gap-4 text-small text-text">
        Retention
        <InfoTip label="About retention" defaultOpen inline>
          Runs are kept for 30 days, then deleted.
        </InfoTip>
      </div>
    ),
  },
});
