// Thin delegation entrypoint keeping `node packages/tokens/src/build.mjs`, `pnpm tokens`, and G0 working
// while routing all foundation generation through Layer 0 (@caustic-ui/ir).
import { runTokenBuild } from '../../ir/src/emitters/token-engine.mjs';

const result = runTokenBuild({
  checkOnly: process.argv.includes('--check'),
  verbose: process.argv.includes('--verbose'),
});
if (!result.ok) {
  process.exit(1);
}
