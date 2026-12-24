import { Plus } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { SegmentedControl, SegmentedControlItem } from '../segmented-control/segmented-control.tsx';
import { SectionHeader, SectionHeaderLink } from './section-header.tsx';

export const fixture: Fixture = defineFixture({
  id: 'section-header',
  render: (props) => (
    <SectionHeader
      eyebrow="Recommended"
      title="Start from a theme"
      count="12"
      description="Prebuilt themes pass AA in light and dark."
      action={<SectionHeaderLink href="#">See all</SectionHeaderLink>}
      {...props}
    />
  ),
  examples: {
    sizes: () => (
      <div className="grid w-full gap-28">
        <SectionHeader
          size="lg"
          title="Projects"
          headingLevel={1}
          description="Everything your team is designing, newest first."
          action={
            <Button size="sm" iconStart={<Plus />}>
              New project
            </Button>
          }
        />
        <SectionHeader
          size="md"
          eyebrow="Recommended"
          title="Start from a theme"
          description="Prebuilt themes pass AA in light and dark."
          action={<SectionHeaderLink href="#">See all</SectionHeaderLink>}
        />
        <SectionHeader
          divided
          title="Recent sessions"
          headingLevel={3}
          description="Agent work from the last 7 days."
          action={
            <SegmentedControl size="xs" aria-label="Sessions" defaultValue="all">
              <SegmentedControlItem value="all">All</SegmentedControlItem>
              <SegmentedControlItem value="mine">Mine</SegmentedControlItem>
            </SegmentedControl>
          }
        />
      </div>
    ),
    narrow: () => (
      <div className="w-full max-w-popover-md">
        <SectionHeader
          size="md"
          title="Projects"
          description="Everything your team is designing, newest first."
          action={
            <Button size="sm" iconStart={<Plus />}>
              New project
            </Button>
          }
        />
      </div>
    ),
  },
});
