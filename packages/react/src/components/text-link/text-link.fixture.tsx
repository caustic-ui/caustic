import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { TextLink } from './text-link.tsx';

export const fixture: Fixture = defineFixture({
  id: 'text-link',
  render: (props) => (
    <p className="max-w-prose text-small text-text">
      Thread: <TextLink {...props}>Refactor the parser</TextLink> was opened by a reviewer.
    </p>
  ),
  examples: {
    'as-anchor': () => (
      <p className="max-w-prose text-small text-text">
        See the{' '}
        <TextLink asChild>
          <a href="#changelog">changelog</a>
        </TextLink>{' '}
        for what changed.
      </p>
    ),
    quiet: () => (
      <p className="max-w-prose text-small text-text">
        Sent by <TextLink quiet>Dana</TextLink>, last edited today.
      </p>
    ),
  },
});
