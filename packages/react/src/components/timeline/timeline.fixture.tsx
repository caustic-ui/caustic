import { Check, UploadCloud, UserPlus } from '../../icons/index.ts';
import { defined } from '../../lib/defined.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Avatar } from '../avatar/avatar.tsx';
import { Badge } from '../badge/badge.tsx';
import { Kbd } from '../kbd/kbd.tsx';
import {
  Timeline,
  TimelineItem,
  TimelineStrong as S,
  type TimelineItemProps,
  type TimelineProps,
} from './timeline.tsx';

type First = Pick<Partial<TimelineItemProps>, 'selected' | 'running'>;

/** A flag the harness injected: the boolean itself, or nothing. */
const flag = (value: unknown) => (typeof value === 'boolean' ? value : undefined);

/** Checkpoints (was CheckpointTimeline): node layout. The first entry runs unless a case says otherwise. */
const checkpoints = ({ selected, running = true }: First = {}) => (
  <>
    <TimelineItem
      {...defined({ selected, running })}
      title="Caustic: spacing and radius"
      detail="6 tokens, 3 layers"
      time="now"
    />
    <TimelineItem selected title="Mina: Pro card copy" detail="2 layers" time="2m" />
    <TimelineItem title="Caustic: contrast fixes" detail="2 tokens" time="14m" />
    <TimelineItem title="Published v2.3" detail="orbit-pay.caustic.app" time="1h" />
  </>
);

/** Revisions (was RevisionHistory): single choice. */
const Revisions = ({ selected, running, ...props }: Partial<TimelineProps> & First) => (
  <Timeline aria-label="Revisions" selectionMode="single" defaultValue="pro-card-copy" {...props}>
    <TimelineItem
      itemId="spacing-radius"
      {...defined({ selected, running })}
      title="Caustic: spacing and radius"
      detail="6 tokens, 3 layers"
      time="2:41"
    />
    <TimelineItem
      itemId="pro-card-copy"
      title="Mina: Pro card copy"
      detail="2 layers"
      time="2:36"
    />
    <TimelineItem
      itemId="contrast-fixes"
      title="Caustic: contrast fixes"
      detail="2 tokens"
      time="2:12"
    />
    <TimelineItem itemId="v2-3" title="Published v2.3" detail="orbit-pay.caustic.app" time="1:20" />
    <TimelineItem itemId="figma-import" title="Imported from Figma" detail="14 frames" time="Mon" />
  </Timeline>
);

/** Activity (was ListActivity): marker layout with avatars, icon discs and a quote. */
const Feed = (props: Partial<TimelineProps>) => (
  <Timeline aria-label="Activity" {...props}>
    <TimelineItem marker={<Avatar kind="agent" name="Caustic" size="md" />} time="2 minutes ago">
      <S>Caustic</S> applied 6 token changes to <S>Pricing / Desktop</S>
    </TimelineItem>
    <TimelineItem
      marker={<Avatar name="Mina" color="coral" size="md" />}
      quote="Total should be bold, not the label."
      time="14 minutes ago"
    >
      <S>Mina</S> commented on <S>Pro card</S>
    </TimelineItem>
    <TimelineItem icon={<UploadCloud />} time="1 hour ago">
      Published <S>v2.3</S> to orbit-pay.caustic.app
    </TimelineItem>
    <TimelineItem icon={<UserPlus />} time="Yesterday">
      <S>Jun</S> joined as an editor
    </TimelineItem>
  </Timeline>
);

/** The nine category hues. */
const CATEGORIES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const Plugins = () => (
  <span className="flex flex-wrap gap-4">
    {CATEGORIES.map((category) => (
      <Badge key={category} variant="outline" tone="category" category={category}>
        {`Plugin ${category}`}
      </Badge>
    ))}
  </span>
);

export const fixture: Fixture = defineFixture({
  id: 'timeline',
  frame: (children) => <div className="w-800">{children}</div>,
  // Cases: the checkpoints by default; selectionMode="single" renders the revisions; any marker value renders the activity
  // feed. Item-level props (selected, running) reach the FIRST entry.
  render: ({ selectionMode, marker, selected, running, ...props }) => {
    const first: First = defined({ selected: flag(selected), running: flag(running) });
    if (selectionMode === 'single') return <Revisions {...props} {...first} />;
    if (marker !== undefined && marker !== null) return <Feed {...props} />;
    return (
      <Timeline aria-label="Project history" {...props}>
        {checkpoints(first)}
      </Timeline>
    );
  },
  examples: {
    'checkpoint-timeline-timeline': () => (
      <Timeline aria-label="Project history">{checkpoints()}</Timeline>
    ),
    'revision-history-revisions': () => <Revisions />,
    // The chosen row inverts, and the soft badge and the key cap inside it invert with it. The status badges and
    // the category badges are filled there.
    'version-badges': () => (
      <Timeline aria-label="Versions" selectionMode="single" defaultValue="v2">
        <TimelineItem
          itemId="v2"
          title="Release 2.0"
          detail={
            <>
              Restore with <Kbd>R</Kbd>
            </>
          }
          time={
            <span className="flex gap-4">
              <Badge variant="outline" tone="success" icon={<Check />}>
                Passed
              </Badge>
              <Badge variant="outline" tone="warning">
                2 warnings
              </Badge>
              <Badge variant="outline" tone="danger">
                1 failed
              </Badge>
              <Badge variant="outline" tone="info">
                3 notes
              </Badge>
              <Badge variant="soft">Current</Badge>
            </span>
          }
        >
          <Plugins />
        </TimelineItem>
        <TimelineItem
          itemId="v1"
          title="Release 1.0"
          detail="First release"
          time={<Badge variant="soft">Archived</Badge>}
        >
          <Plugins />
        </TimelineItem>
      </Timeline>
    ),
    'list-activity-activity-feed': () => (
      <div className="mx-auto w-full max-w-[calc(var(--spacing)*480)]">
        <Feed />
      </div>
    ),
  },
});
