// Evaluation harness: briefs validate against the catalog, the sample run scores to known numbers, compare gates on the total.
//   pnpm -s test:check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { compareScores, main as compareMain } from '../compare.ts';
import { loadBriefs } from '../lib.ts';
import { scoreRun, stripComments, type ScoreFile } from '../score.ts';

const here = dirname(fileURLToPath(import.meta.url));
const sample = join(here, '../fixtures/sample-run');
const ids = new Set(['settings-form', 'approval-in-chat', 'data-table-filters']);

void describe('eval briefs', () => {
  void it('validates: 20 unique briefs whose components exist in the catalog', () => {
    const briefs = loadBriefs();
    assert.equal(briefs.length, 20);
    assert.ok(briefs.every((b) => Array.isArray(b.forbidHandBuilt)));
    assert.ok(briefs.every((b) => b.expect.length >= 4 && b.requirement.length > 40));
  });
});

void describe('eval score', () => {
  const briefs = loadBriefs().filter((b) => ids.has(b.id));
  const score = scoreRun(sample, briefs);
  const by = (id: string) => {
    const r = score.results.find((x) => x.id === id);
    assert.ok(r);
    return r;
  };

  void it('scores the sample run', () => {
    assert.deepEqual(
      score.results.map((r) => [r.id, r.score]),
      [
        ['settings-form', 100],
        ['approval-in-chat', 22],
        ['data-table-filters', 90],
      ],
    );
    assert.equal(score.total, 70.7);
    assert.deepEqual(score.missing, []);
  });

  void it('reports the good answer as clean', () => {
    const r = by('settings-form');
    assert.deepEqual(
      [r.filesParsed, r.errors, r.warnings, r.expectedMissing, r.handBuilt],
      [1, 0, 0, [], []],
    );
  });

  void it('reports violations by rule and hand-built patterns', () => {
    const r = by('approval-in-chat');
    assert.equal(r.errors, 3);
    assert.deepEqual(r.byRule, {
      'token-dark-variant': 1,
      'token-unknown-class': 1,
      'prop-unknown': 1,
      'compose-reinvented': 1,
      'layout-polar-ladder': 1,
    });
    assert.deepEqual(r.handBuilt, [{ component: 'button', hits: 1 }]);
    assert.equal(r.composeReinvented, 1);
    assert.deepEqual(r.expectedMissing, ['agent-request', 'tool-call', 'message', 'composer']);
  });

  void it('reports a missing component and a literal-length warning', () => {
    const r = by('data-table-filters');
    assert.deepEqual([r.errors, r.warnings, r.expectedMissing], [0, 1, ['pagination']]);
  });

  void it('scores a brief without files as 0', () => {
    const empty = scoreRun(
      sample,
      loadBriefs().filter((b) => b.id === 'otp-verification'),
    );
    assert.deepEqual([empty.total, empty.missing], [0, ['otp-verification']]);
  });

  void it('ignores patterns in comments', () => {
    assert.equal(stripComments('// <button>\nconst a = 1; /* <table> */').trim(), 'const a = 1;');
  });
});

const base = (total: number, a: number, b: number): ScoreFile => ({
  version: 1,
  total,
  briefs: 2,
  missing: [],
  results: [
    ['x', a],
    ['y', b],
  ].flatMap(([id, score]) =>
    typeof id === 'string' && typeof score === 'number'
      ? [
          {
            id,
            score,
            filesParsed: 1,
            errors: 0,
            warnings: 0,
            byRule: {},
            expectedUsed: [],
            expectedMissing: [],
            handBuilt: [],
            composeReinvented: 0,
          },
        ]
      : [],
  ),
});

void describe('eval compare', () => {
  void it('computes per-brief and total deltas', () => {
    const c = compareScores(base(80, 90, 70), base(75, 90, 60));
    assert.deepEqual(
      c.briefs.map((d) => d.delta),
      [0, -10],
    );
    assert.equal(c.total.delta, -5);
    assert.equal(c.regressed, true);
    assert.equal(compareScores(base(80, 90, 70), base(79, 90, 68)).regressed, false);
    assert.equal(compareScores(base(80, 90, 70), base(75, 90, 60), 10).regressed, false);
  });

  void it('exits 1 only when the total gets worse by more than the threshold', () => {
    const dir = mkdtempSync(join(tmpdir(), 'eval-compare-'));
    try {
      const write = (name: string, s: ScoreFile) => {
        const f = join(dir, name);
        writeFileSync(f, JSON.stringify(s));
        return f;
      };
      const a = write('a.json', base(80, 90, 70));
      const worse = write('b.json', base(70, 80, 60));
      const same = write('c.json', base(79, 90, 68));
      assert.equal(compareMain([a, worse]), 1);
      assert.equal(compareMain([a, same]), 0);
      assert.equal(compareMain([a, worse, '--threshold', '15']), 0);
      assert.equal(compareMain([a, join(dir, 'missing.json')]), 2);
      const spawned = spawnSync(
        process.execPath,
        ['--import', 'tsx', join(here, '../compare.ts'), a, worse],
        { encoding: 'utf8' },
      );
      assert.equal(spawned.status, 1);
      assert.match(spawned.stdout, /total 80\.0 -> 70\.0/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
