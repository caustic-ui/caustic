import { defineFixture, without, type Fixture } from '../../lib/fixture.ts';
import { Progress } from './progress.tsx';

export const fixture: Fixture = defineFixture({
  id: 'progress',
  // A meter's tone follows its reading unless tone is set. The harness fills the catalog default (neutral) on every render,
  // which is not a choice, so a neutral tone on a meter is left unset here.
  render: (props) => {
    const leaveUnset = props.kind === 'meter' && props.tone === 'neutral';
    return (
      <div className="w-240">
        <Progress
          aria-label="Upload"
          value={64}
          {...(leaveUnset ? without(props, 'tone') : props)}
        />
      </div>
    );
  },
  examples: {
    // A bar coloured by what it measures: the category hue, not a status.
    category: () => (
      <div className="grid w-240 gap-12">
        <Progress label="Storage" value={64} tone="category" category="tool" />
        <Progress layout="ring" label="Storage" value={64} tone="category" category="tool" />
      </div>
    ),
    'progress-ring': () => (
      <div className="flex flex-wrap items-center gap-16">
        <Progress layout="ring" label="Upload" value={64} size="xs" />
        <Progress layout="ring" label="Upload" value={64} size="sm" />
        <Progress layout="ring" label="Upload" value={64} />
        <Progress layout="ring" label="Upload" value={64} size="lg" />
        <Progress layout="ring" label="Upload" value={64} tone="info" />
        <Progress layout="ring" label="Upload" value={90} tone="success" />
        <Progress layout="ring" label="Upload" value={64} tone="danger" />
      </div>
    ),
    // The former Meter: a measurement against a limit. The tone follows low and high.
    'progress-meter': () => (
      <div className="grid w-240 gap-16">
        <Progress
          kind="meter"
          label="Budget"
          value={30}
          high={50}
          valueText="30 of 100, within budget"
        />
        <Progress
          kind="meter"
          label="Budget"
          value={60}
          high={50}
          valueText="60 of 100, over half"
        />
        <Progress kind="meter" label="Budget" value={100} high={50} valueText="100 of 100, spent" />
        <Progress
          kind="meter"
          label="Quota"
          value={8}
          low={10}
          size="sm"
          valueText="8 left, running out"
        />
      </div>
    ),
  },
});
