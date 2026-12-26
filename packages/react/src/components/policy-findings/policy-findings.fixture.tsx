import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import {
  PolicyFindings,
  PolicyFindingsItem,
  PolicyFindingsList,
  PolicyFindingsSummary,
  type PolicyFindingsItemProps,
} from './policy-findings.tsx';

const counts = { errors: 1, warnings: 2, passes: 38 };
const countLabel = (severity: 'error' | 'warning' | 'pass', count: number) =>
  severity === 'pass' || count === 1 ? `${count} ${severity}` : `${count} ${severity}s`;

const isSeverity = (value: unknown): value is NonNullable<PolicyFindingsItemProps['severity']> =>
  value === 'error' || value === 'warning' || value === 'pass';

const findings = (severity?: PolicyFindingsItemProps['severity']) => (
  <>
    <PolicyFindingsItem
      severity={severity}
      title="Literal color in a component"
      location="Button / Ghost › hover › fill"
      action={
        <Button variant="soft" size="xs" aria-label="Fix: Literal color in a component">
          Fix
        </Button>
      }
    />
    <PolicyFindingsItem
      severity="warning"
      title="Radius not concentric"
      location="Card › Media, 16 inside 12"
      action={
        <Button tone="neutral" variant="soft" size="xs" aria-label="Show: Radius not concentric">
          Show
        </Button>
      }
    />
    <PolicyFindingsItem
      severity="warning"
      title="Deprecated token in use"
      location="color/brand/legacy × 4"
      action={
        <Button
          tone="neutral"
          variant="soft"
          size="xs"
          aria-label="Migrate: Deprecated token in use"
        >
          Migrate
        </Button>
      }
    />
    <PolicyFindingsItem severity="pass" title="All text meets AA" location="42 pairs, 3 themes" />
  </>
);

export const fixture: Fixture = defineFixture({
  id: 'policy-findings',
  render: (props) => {
    // Item-level props (severity) apply to the first finding; size applies to the list.
    const { severity: rawSeverity, ...rest } = props;
    const severity = isSeverity(rawSeverity) ? rawSeverity : undefined;
    return (
      <PolicyFindings>
        <PolicyFindingsSummary counts={counts} countLabel={countLabel} />
        <PolicyFindingsList aria-label="Policy findings" {...rest}>
          {findings(severity)}
        </PolicyFindingsList>
      </PolicyFindings>
    );
  },
  frame: (children) => <div className="w-440">{children}</div>,
  examples: {
    'policy-findings': () => (
      <PolicyFindings>
        <PolicyFindingsSummary counts={counts} countLabel={countLabel} />
        <PolicyFindingsList aria-label="Policy findings">{findings()}</PolicyFindingsList>
      </PolicyFindings>
    ),
    // Without countLabel a chip shows the mark of its severity and the number.
    'policy-findings-parts': () => (
      <div className="grid gap-24">
        <PolicyFindingsSummary counts={counts} />
        <PolicyFindingsList aria-label="Findings without the summary">
          {findings()}
        </PolicyFindingsList>
      </div>
    ),
  },
});
