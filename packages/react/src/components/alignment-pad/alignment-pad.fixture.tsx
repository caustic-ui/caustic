import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { AlignmentPad, type AlignmentPadProps } from './alignment-pad.tsx';

const cellLabels: AlignmentPadProps['cellLabels'] = {
  'top-left': 'Top left',
  'top-center': 'Top center',
  'top-right': 'Top right',
  'middle-left': 'Middle left',
  'middle-center': 'Middle center',
  'middle-right': 'Middle right',
  'bottom-left': 'Bottom left',
  'bottom-center': 'Bottom center',
  'bottom-right': 'Bottom right',
};

export const fixture: Fixture = defineFixture({
  id: 'alignment-pad',
  render: (props: Partial<AlignmentPadProps>) => (
    <AlignmentPad label="Alignment" cellLabels={cellLabels} {...props} />
  ),
  examples: {
    default: () => <AlignmentPad label="Alignment" cellLabels={cellLabels} />,
  },
});
