// Unit tests for advisory grammar rules: multi-primary-competition (CG Emphasis Budget)
// and geometry-boundary-double (BL1 / GL3 Double Boundary Cue).
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it, type TestContext } from 'node:test';
import { check, run, type Finding } from '../src/check/index.ts';
import { testCatalog } from './check/cli.ts';

const catalog = testCatalog();

async function runSnippet(
  t: TestContext,
  code: string,
  opts: { rules?: string[]; advisory?: boolean } = {},
): Promise<{ findings: Finding[]; advisoryCount: number; exitCode: number }> {
  t.mock.method(process.stderr, 'write', () => true);
  const dir = mkdtempSync(join(tmpdir(), 'caustic-advisory-grammar-'));
  try {
    const file = join(dir, 'Screen.tsx');
    writeFileSync(file, code);
    const runOpts = {
      cwd: dir,
      advisory: opts.advisory ?? true,
      ...(opts.rules ? { rules: opts.rules } : {}),
    };
    const r = await run([file], runOpts, catalog);
    const exitCode = await check([file], runOpts, catalog);
    return { findings: r.findings, advisoryCount: r.summary.advisory, exitCode };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

void describe('advisory grammar checks', () => {
  void describe('multi-primary-competition (CG Emphasis Budget)', () => {
    void it('flags 2 simultaneous <Button variant="solid"> in the same component as advisory', async (t) => {
      const res = await runSnippet(
        t,
        [
          "import { Button } from '@caustic-ui/react';",
          'export function DualPrimary() {',
          '  return (',
          '    <div className="flex gap-8">',
          '      <Button variant="solid">Save</Button>',
          '      <Button variant="solid">Publish</Button>',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
        { rules: ['multi-primary-competition'] },
      );
      assert.equal(res.exitCode, 0);
      assert.equal(res.findings.length, 1);
      const f = res.findings[0];
      assert.ok(f);
      assert.equal(f.rule, 'multi-primary-competition');
      assert.equal(f.severity, 'advisory');
      assert.equal(f.line, 6);
      assert.match(f.message, /CG/i);
      assert.match(f.message, /Emphasis Budget/i);
      assert.match(f.message, /variant="outline"/);
      assert.match(f.message, /variant="soft"/);
      assert.match(f.message, /variant="ghost"/);
    });

    void it('flags <Button variant="solid"> + <IconButton variant="solid"> and competing destructive solid buttons', async (t) => {
      const res = await runSnippet(
        t,
        [
          "import { Button, IconButton } from '@caustic-ui/react';",
          'export function MixedSolid() {',
          '  return (',
          '    <div className="flex gap-8">',
          '      <Button variant="solid">Deploy</Button>',
          '      <IconButton variant="solid" label="Run">R</IconButton>',
          '      <Button variant="solid" tone="danger">Destroy</Button>',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
        { rules: ['multi-primary-competition'] },
      );
      assert.equal(res.findings.length, 2);
      assert.ok(res.findings.every((f) => f.severity === 'advisory'));
    });

    void it('treats default <Button> as solid while keeping default <IconButton> (ghost) non-competing', async (t) => {
      const okRes = await runSnippet(
        t,
        [
          "import { Button, IconButton } from '@caustic-ui/react';",
          'export function OneSolidAndGhostIcon() {',
          '  return (',
          '    <div className="flex gap-8">',
          '      <Button variant="solid">Save</Button>',
          '      <IconButton label="More">M</IconButton>',
          '      <Button variant="outline">Cancel</Button>',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
        { rules: ['multi-primary-competition'] },
      );
      assert.equal(okRes.findings.length, 0);

      const badRes = await runSnippet(
        t,
        [
          "import { Button } from '@caustic-ui/react';",
          'export function ImplicitSolids() {',
          '  return (',
          '    <div className="flex gap-8">',
          '      <Button>One</Button>',
          '      <Button>Two</Button>',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
        { rules: ['multi-primary-competition'] },
      );
      assert.equal(badRes.findings.length, 1);
      assert.equal(badRes.findings[0]?.severity, 'advisory');
    });

    void it('excludes solid buttons nested inside overlay/modal components (Dialog, AlertDialog, Drawer, Sheet, Popover, DropdownMenu, CommandDialog, Modal)', async (t) => {
      const res = await runSnippet(
        t,
        [
          "import { Button, Dialog, Popover, Sheet } from '@caustic-ui/react';",
          'declare const AlertDialog: (p: { children?: unknown }) => null;',
          'declare const Drawer: (p: { children?: unknown }) => null;',
          'declare const DropdownMenu: (p: { children?: unknown }) => null;',
          'declare const CommandDialog: (p: { children?: unknown }) => null;',
          'declare const Modal: (p: { children?: unknown; footer?: unknown }) => null;',
          'export function PageWithModals({ open }: { open: boolean }) {',
          '  return (',
          '    <div>',
          '      <Button variant="solid">Primary Page Action</Button>',
          '      <Dialog open={open} trigger={<Button variant="outline">Open</Button>} footer={<Button variant="solid">Confirm Dialog</Button>}>',
          '        <Button variant="solid">Inside Dialog</Button>',
          '      </Dialog>',
          '      <AlertDialog><Button variant="solid">Confirm Alert</Button></AlertDialog>',
          '      <Drawer><Button variant="solid">Apply Drawer</Button></Drawer>',
          '      <Sheet><Button variant="solid">Save Sheet</Button></Sheet>',
          '      <Popover trigger={<Button variant="ghost">Info</Button>}><Button variant="solid">Popover CTA</Button></Popover>',
          '      <DropdownMenu><Button variant="solid">Menu CTA</Button></DropdownMenu>',
          '      <CommandDialog><Button variant="solid">Run Command</Button></CommandDialog>',
          '      <Modal footer={<Button variant="solid">Modal Footer</Button>}><Button variant="solid">Modal Body</Button></Modal>',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
        { rules: ['multi-primary-competition'] },
      );
      assert.equal(res.findings.length, 0);
    });

    void it('still counts an overlay trigger prop on the outer page surface', async (t) => {
      const res = await runSnippet(
        t,
        [
          "import { Button, Dialog } from '@caustic-ui/react';",
          'export function CompetingTrigger() {',
          '  return (',
          '    <div>',
          '      <Button variant="solid">Save</Button>',
          '      <Dialog open trigger={<Button variant="solid">Open</Button>}>',
          '        <Button variant="solid">Confirm</Button>',
          '      </Dialog>',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
        { rules: ['multi-primary-competition'] },
      );
      assert.equal(res.findings.length, 1);
      assert.equal(res.findings[0]?.line, 6);
    });

    void it('does not double-count mutually exclusive ternary, early-return, or complementary && branches', async (t) => {
      const cleanRes = await runSnippet(
        t,
        [
          "import { Button } from '@caustic-ui/react';",
          'export function TernaryBand({ signedOut }: { signedOut: boolean }) {',
          '  return (',
          '    <div>',
          '      {signedOut ? <Button variant="solid">Sign in</Button> : <Button variant="solid">Sign out</Button>}',
          '    </div>',
          '  );',
          '}',
          'export function EarlyReturnBand({ loading }: { loading: boolean }) {',
          '  if (loading) {',
          '    return <Button variant="solid">Cancel load</Button>;',
          '  }',
          '  return <Button variant="solid">Submit</Button>;',
          '}',
          'export function ComplementaryAndBand({ signedOut, mode }: { signedOut: boolean; mode: "a" | "b" }) {',
          '  return (',
          '    <div>',
          '      {signedOut && <Button variant="solid">Sign in</Button>}',
          '      {!signedOut && <Button variant="solid">Continue</Button>}',
          '    </div>',
          '  );',
          '}',
          'export function DiscriminatedAndBand({ mode }: { mode: "a" | "b" }) {',
          '  return (',
          '    <div>',
          '      {mode === "a" && <Button variant="solid">Action A</Button>}',
          '      {mode === "b" && <Button variant="solid">Action B</Button>}',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
        { rules: ['multi-primary-competition'] },
      );
      assert.equal(cleanRes.findings.length, 0);

      const badBranchRes = await runSnippet(
        t,
        [
          "import { Button } from '@caustic-ui/react';",
          'export function BadBranch({ editing }: { editing: boolean }) {',
          '  return (',
          '    <div>',
          '      {editing ? (',
          '        <>',
          '          <Button variant="solid">Save</Button>',
          '          <Button variant="solid">Publish</Button>',
          '        </>',
          '      ) : (',
          '        <Button variant="solid">Edit</Button>',
          '      )}',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
        { rules: ['multi-primary-competition'] },
      );
      assert.equal(badBranchRes.findings.length, 1);
      assert.equal(badBranchRes.findings[0]?.line, 8);
    });

    void it('hides advisory findings when advisory is false', async (t) => {
      const hidden = await runSnippet(
        t,
        [
          "import { Button } from '@caustic-ui/react';",
          'export function TwoButtons() {',
          '  return <div><Button variant="solid">A</Button><Button variant="solid">B</Button></div>;',
          '}',
        ].join('\n'),
        { rules: ['multi-primary-competition'], advisory: false },
      );
      assert.equal(hidden.findings.length, 0);
      assert.equal(hidden.advisoryCount, 1);
      assert.equal(hidden.exitCode, 0);
    });
  });

  void describe('geometry-boundary-double (BL1 / GL3 Double Boundary Cue)', () => {
    void it('flags bg-danger-wash + border and bg-surface + border as advisory', async (t) => {
      const res = await runSnippet(
        t,
        [
          'export function BadContainers() {',
          '  return (',
          '    <div className="grid gap-16">',
          '      <div className="bg-danger-wash border border-danger-edge rounded-md p-16">Danger</div>',
          '      <div className="bg-surface border border-border-subtle rounded-md p-16">Surface</div>',
          '      <div className="bg-surface-muted border-1 rounded-md p-16">Muted</div>',
          '      <div className="bg-surface-raised border-2 rounded-md p-16">Raised</div>',
          '      <div className="bg-sunken border-[1px] rounded-md p-16">Sunken</div>',
          '      <div className="bg-warning-wash border border-warning-edge rounded-md p-16">Warn</div>',
          '      <div className="bg-success-wash border border-success-edge rounded-md p-16">Success</div>',
          '      <div className="bg-info-wash border border-info-edge rounded-md p-16">Info</div>',
          '      <div className="bg-accent-wash border rounded-md p-16">Wildcard wash</div>',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
        { rules: ['geometry-boundary-double'] },
      );
      assert.equal(res.exitCode, 0);
      assert.equal(res.findings.length, 9);
      for (const f of res.findings) {
        assert.equal(f.rule, 'geometry-boundary-double');
        assert.equal(f.severity, 'advisory');
        assert.match(f.message, /BL1/);
        assert.match(f.message, /GL3/);
      }
      assert.equal(res.findings[0]?.line, 4);
      assert.equal(res.findings[0]?.snippet, 'bg-danger-wash border');
      assert.equal(res.findings[1]?.line, 5);
      assert.equal(res.findings[1]?.snippet, 'bg-surface border');
    });

    void it('allows single-edge hairlines, border-0, border-none, and surface/wash fills with no border', async (t) => {
      const res = await runSnippet(
        t,
        [
          "import { cn } from '@caustic-ui/react';",
          'export function ValidContainers({ active }: { active?: boolean }) {',
          '  return (',
          '    <div className="grid gap-16">',
          '      <div className="bg-danger-wash border-t border-danger-edge pt-16">Top hairline</div>',
          '      <div className="bg-surface border-b border-border-subtle pb-16">Bottom hairline</div>',
          '      <div className="bg-surface border-l border-border-subtle">Left hairline</div>',
          '      <div className="bg-surface border-r border-border-subtle">Right hairline</div>',
          '      <div className="bg-surface border-s border-border-subtle">Start hairline</div>',
          '      <div className="bg-surface border-e border-border-subtle">End hairline</div>',
          '      <div className="bg-surface border-x border-border-subtle">X hairline</div>',
          '      <div className="bg-surface border-y border-border-subtle">Y hairline</div>',
          '      <div className="bg-surface border-0 rounded-md p-16">Reset 0</div>',
          '      <div className="bg-surface border-none rounded-md p-16">Reset none</div>',
          '      <div className="bg-danger-wash rounded-md p-16">Wash only</div>',
          '      <div className="bg-surface rounded-md p-16">Surface only</div>',
          '      <div className="bg-surface hover:border hover:border-border">Hover border ok</div>',
          "      <div className={cn(active ? 'bg-surface' : 'border border-border-subtle')}>Exclusive</div>",
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
        { rules: ['geometry-boundary-double'] },
      );
      assert.equal(res.findings.length, 0);
    });

    void it('detects indirect const/cn combinations and hides advisory unless requested', async (t) => {
      const code = [
        "import { cn } from '@caustic-ui/react';",
        "const surfaceBase = 'rounded-md bg-surface p-16';",
        'export function Indirect() {',
        "  return <div className={cn(surfaceBase, 'border border-border-subtle')}>Card</div>;",
        '}',
      ].join('\n');
      const shown = await runSnippet(t, code, {
        rules: ['geometry-boundary-double'],
        advisory: true,
      });
      assert.equal(shown.findings.length, 1);
      assert.equal(shown.findings[0]?.severity, 'advisory');
      assert.equal(shown.findings[0]?.line, 4);

      const hidden = await runSnippet(t, code, {
        rules: ['geometry-boundary-double'],
        advisory: false,
      });
      assert.equal(hidden.findings.length, 0);
      assert.equal(hidden.advisoryCount, 1);
      assert.equal(hidden.exitCode, 0);
    });
  });
});
