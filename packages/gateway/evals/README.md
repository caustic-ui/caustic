# Agent-context evaluation

A fixed set of 20 briefs (requirement sentences) and a scorer. An agent builds a screen for each brief; `caustic check` and a few static checks score the result. Run it before and after you change what an agent reads (the skill, catalog text, grammar, prompts) and compare the two scores.

Nothing here calls a model. The optional runner only calls a command you provide.

## Layout

```text
evals/
  briefs.json        the 20 briefs
  lib.ts             brief loading and validation, the check runner
  score.ts           score a run directory
  compare.ts         compare two score files
  run.ts             optional: write prompts, run your agent command
  fixtures/sample-run/<brief-id>/Screen.tsx   three hand-written answers used by the tests
  tests/eval.test.ts
```

A run directory has one folder per brief:

```text
<run>/<brief-id>/**/*.tsx     the agent's files (any .ts, .tsx, .js, .jsx source counts)
<run>/<brief-id>/PROMPT.md    written by run.ts
<run>/score.json              written by score.ts
```

## A brief

```json
{
  "id": "settings-form",
  "requirement": "What the user asks for, as a sentence or two.",
  "expect": ["field", "input"],
  "forbidHandBuilt": ["button", "input"],
  "notes": "optional"
}
```

- `expect`: catalog component ids a good answer uses. A component counts as used when any of its exports appears in the code (comments are ignored).
- `forbidHandBuilt`: components that must not be rebuilt from raw markup. Each id maps to a pattern in `HAND_BUILT` in `lib.ts` (for example `button` to `<button`, `dialog` to `<dialog` or `role="dialog"`).

Briefs are validated on load: ids are unique kebab-case, every `expect` id exists in `packages/catalog/generated/bundles/catalog.json`, every `forbidHandBuilt` id has a pattern.

## Run an evaluation

```bash
# 1. Render the prompts (one PROMPT.md per brief). Use --only to pick briefs.
pnpm eval:run /tmp/run-a

# 2. Let your agent answer. Either do it by hand, or set EVAL_AGENT_CMD and run step 1 again.
EVAL_AGENT_CMD='<your agent command>' pnpm eval:run /tmp/run-a

# 3. Score.
pnpm eval:score /tmp/run-a
```

`EVAL_AGENT_CMD` is any shell command. It receives the prompt on standard input and runs with the brief directory (`<run>/<brief-id>`) as its working directory, and it should write its screen files there. The variable is read from the environment only; keep keys and tool names out of the repository. The runner never runs in CI.

The prompt is built from `caustic plan "<requirement>"`.

## Score formula

For each brief, out of 100:

```text
score = 100
      - 40 * (1 - expected used / expected)          coverage, up to 40
      - min(40, 8 * check errors)                    errors, up to 40
      - min(10, 2 * check warnings)                  warnings, up to 10
      - min(30, 10 * hand-built hits)                hand-built patterns, up to 30
score = max(score, 0);  score = 0 when no source file was found
```

- Errors and warnings come from `caustic check --json` (advisory findings are ignored). `compose-reinvented` warnings are not counted as warnings; they count as hand-built hits.
- Hand-built hits are the `forbidHandBuilt` pattern matches plus the `compose-reinvented` findings.
- The total is the mean of the brief scores. A brief without files scores 0 and is listed under `missing`.

`score.json` holds per brief: `score`, `filesParsed`, `errors`, `warnings`, `byRule`, `expectedUsed`, `expectedMissing`, `handBuilt`, `composeReinvented`.

## Compare

```bash
pnpm eval:compare /tmp/run-a/score.json /tmp/run-b/score.json [--threshold 2]
```

Prints the per-brief and total deltas. Exit 0 when the total did not drop by more than the threshold (default 2 points), 1 when it did, 2 when a file cannot be read.

## Tests

`pnpm -s test:check` includes `tests/eval.test.ts`. It validates the briefs, scores `fixtures/sample-run` (one clean answer, one with deliberate violations, one with a missing component and a warning) and asserts the numbers, and checks the exit codes of compare. Changing a check rule or the formula changes these numbers on purpose; update the test with it.

The sample answers are linted with the rest of the repository (`fixtures/tsconfig.json` lets lint resolve their imports) but left out of the root typecheck, so a deliberate mistake such as an unknown prop stays in for the eval to score. A deliberate mistake that lint rejects (an `as` cast, a `console` call) needs a lint exception on that line with the reason.
