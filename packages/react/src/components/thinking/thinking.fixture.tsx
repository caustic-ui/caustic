import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Thinking } from './thinking.tsx';

const thought =
  'Dark surfaces need a lighter accent step to hold contrast.\nMoving accent/solid from 600 to 400 keeps the hue and passes on surface.';

export const fixture: Fixture = defineFixture({
  id: 'thinking',
  render: (props) => (
    <div className="w-420 max-w-full">
      <Thinking defaultOpen {...props}>
        {thought}
      </Thinking>
    </div>
  ),
  examples: {
    states: () => (
      <div className="grid w-420 max-w-full gap-8">
        <Thinking status="thinking" label="Thinking" />
        <Thinking status="thinking" label="Thinking">
          {thought}
        </Thinking>
        <Thinking label="Thinking">{thought}</Thinking>
        <Thinking label="Thinking" defaultOpen>
          {thought}
        </Thinking>
      </div>
    ),
  },
});
