import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { AutoLayout, type AutoLayoutLabels } from './auto-layout.tsx';

const labels: AutoLayoutLabels = {
  flowGroup: 'Flow',
  flow: { free: 'Free', row: 'Horizontal', column: 'Vertical', grid: 'Grid' },
  pad: 'Alignment',
  padCells: {
    'top-left': 'Top left',
    'top-center': 'Top center',
    'top-right': 'Top right',
    'middle-left': 'Middle left',
    'middle-center': 'Middle center',
    'middle-right': 'Middle right',
    'bottom-left': 'Bottom left',
    'bottom-center': 'Bottom center',
    'bottom-right': 'Bottom right',
  },
  gap: 'Gap',
  distribution: 'Distribution',
  distributionOptions: { packed: 'Packed', 'space-between': 'Space between' },
  wrap: 'Wrap',
  paddingTitle: 'Padding',
  paddingModeGroup: 'Padding mode',
  paddingMode: { all: 'All', axes: 'Axes', sides: 'Sides' },
  paddingAll: 'Padding',
  paddingHorizontal: 'Horizontal padding',
  paddingVertical: 'Vertical padding',
  paddingTop: 'Top padding',
  paddingRight: 'Right padding',
  paddingBottom: 'Bottom padding',
  paddingLeft: 'Left padding',
  clip: 'Clip content',
  tracksHeading: 'Grid tracks',
  addTrack: 'Add column',
  track: (n) => `Track ${n}`,
  trackUnit: (n) => `Track ${n} unit`,
  trackRemove: (n) => `Remove track ${n}`,
  trackAuto: 'Auto',
  mixed: 'Mixed',
};

const germanSides = {
  paddingTopShort: 'O',
  paddingRightShort: 'R',
  paddingBottomShort: 'U',
  paddingLeftShort: 'L',
};

export const fixture: Fixture = defineFixture({
  id: 'auto-layout',
  // translated passes the side letters of another language.
  render: ({ translated, ...props }) => (
    <AutoLayout preview labels={translated ? { ...labels, ...germanSides } : labels} {...props} />
  ),
  examples: {
    'auto-layout': () => <AutoLayout preview labels={labels} />,
  },
});
