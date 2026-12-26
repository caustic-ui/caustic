import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Thinking } from '../thinking/thinking.tsx';
import { Message, MessageCode } from './message.tsx';

export const fixture: Fixture = defineFixture({
  id: 'message',
  render: (props) => {
    return (
      <div className="w-400 grid">
        <Message
          meta="Agent, 3 tool calls, 12s"
          onCopy={() => {}}
          onRetry={() => {}}
          copyLabel="Copy"
          retryLabel="Retry"
          {...props}
        >
          <p>
            I derived 14 tokens for dark. The fill moves from{' '}
            <MessageCode>surface-inverse</MessageCode> to <MessageCode>text-inverse</MessageCode>.
          </p>
          <p>Buttons stay recognizable and pass AA on every surface.</p>
        </Message>
      </div>
    );
  },
  examples: {
    ghost: () => (
      <Message variant="ghost">
        Here is the updated theme, with the buttons kept recognizable.
      </Message>
    ),
    'messages-and-thinking': () => (
      <div className="grid gap-16">
        <Message>Generate a dark variant of the theme. Keep the buttons recognizable.</Message>
        <Thinking label="Thinking" defaultOpen>
          Dark surfaces need the text colour to flip. Moving the fill from surface-inverse to
          text-inverse keeps the contrast on the surface.
        </Thinking>
        <Message
          meta="Agent, 3 tool calls, 12s"
          onCopy={() => {}}
          onRetry={() => {}}
          copyLabel="Copy"
          retryLabel="Retry"
        >
          <p>
            I derived 14 tokens for dark. The fill moves from{' '}
            <MessageCode>surface-inverse</MessageCode> to <MessageCode>text-inverse</MessageCode>,
            so buttons stay recognizable and pass AA on every surface.
          </p>
        </Message>
      </div>
    ),
  },
});
