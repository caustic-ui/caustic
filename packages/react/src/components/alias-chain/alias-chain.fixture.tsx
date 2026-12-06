import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { AliasChain } from './alias-chain.tsx';

export const fixture: Fixture = defineFixture({
  id: 'alias-chain',
  render: (props) => (
    <AliasChain
      aria-label="Alias chain for button/bg"
      items={['button/bg', 'accent/solid', 'lagoon/600']}
      {...props}
    />
  ),
  examples: {
    default: () => (
      <AliasChain aria-label="Alias chain" items={['button/bg', 'surface/inverse', 'gray/950']} />
    ),
  },
});
