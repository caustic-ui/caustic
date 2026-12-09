import { FileText, Globe, SquarePen, Terminal } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Badge } from '../badge/badge.tsx';
import { Button } from '../button/button.tsx';
import { ToolCall, ToolCallOutput } from './tool-call.tsx';

const long = 'a'.repeat(160);

export const fixture: Fixture = defineFixture({
  id: 'tool-call',
  render: ({ withTags, ...props }) => (
    <div className="w-480 max-w-full">
      <ToolCall
        icon={<Terminal />}
        verb="Run"
        target="pnpm test:check"
        targetKind="command"
        meta="exit 0, 4.2s"
        defaultOpen
        {...(withTags === true
          ? {
              tags: (
                <Button data-slot="fixture-tag" size="xs" variant="ghost">
                  Blocked by hook
                </Button>
              ),
            }
          : {})}
        {...props}
      >
        <ToolCallOutput>{'ok  tokens:check\nok  catalog:check\n14 passed'}</ToolCallOutput>
      </ToolCall>
    </div>
  ),
  examples: {
    slots: () => (
      <div className="grid w-480 max-w-full gap-4">
        <ToolCall
          icon={<Terminal />}
          verb="Run"
          target="pnpm build"
          targetKind="command"
          badge={
            <Badge size="xs" variant="outline">
              Server A
            </Badge>
          }
          tags={
            <Button size="xs" variant="ghost">
              Rewritten by policy
            </Button>
          }
          below="built 148 items"
          status="running"
          statusLabel="12s"
        />
        <ToolCall icon={<FileText />} verb="memory_read" verbKind="name" quiet compact />
        <ToolCall
          icon={<FileText />}
          verb="Read"
          target="notes.md"
          targetKind="path"
          compact
          status="done"
        />
      </div>
    ),
    states: () => (
      <div className="grid w-480 max-w-full gap-4">
        <ToolCall
          icon={<FileText />}
          verb="Read"
          target="packages/react/src/components/composer/composer.tsx"
          targetKind="path"
        />
        <ToolCall
          icon={<SquarePen />}
          verb="Edit"
          target="tokens.mjs"
          targetKind="path"
          meta="+12 -3"
        >
          <ToolCallOutput>{'- radius: 12\n+ radius: 14'}</ToolCallOutput>
        </ToolCall>
        <ToolCall
          icon={<Terminal />}
          verb="Run"
          target="pnpm build"
          targetKind="command"
          status="running"
          statusLabel="12s"
        />
        <ToolCall
          icon={<Globe />}
          verb="Fetch"
          target="docs.example.com"
          status="waiting"
          statusLabel="Waiting"
        />
        <ToolCall
          icon={<Terminal />}
          verb="Run"
          target="rm -rf dist"
          targetKind="command"
          status="blocked"
          statusLabel="Denied"
        />
        <ToolCall
          icon={<Terminal />}
          verb="Run"
          target="pnpm test"
          targetKind="command"
          status="failed"
          statusLabel="Failed"
          defaultOpen
        >
          <ToolCallOutput failed>{'FAIL  composer.test\nExpected 84, received 96'}</ToolCallOutput>
        </ToolCall>
      </div>
    ),
    statuses: () => (
      <div className="grid w-480 max-w-full gap-4">
        <ToolCall icon={<Terminal />} verb="Run" target="running, no label" status="running" />
        <ToolCall icon={<Terminal />} verb="Run" target="waiting, no label" status="waiting" />
        <ToolCall icon={<Terminal />} verb="Run" target="done" status="done" />
        <ToolCall icon={<Terminal />} verb="Run" target="failed, no label" status="failed" />
        <ToolCall icon={<Terminal />} verb="Run" target="blocked, no label" status="blocked" />
      </div>
    ),
    overflow: () => (
      <div className="grid w-320 max-w-full gap-4">
        <ToolCall
          icon={<Terminal />}
          verb="Run"
          target={`pnpm ${long}`}
          targetKind="command"
          meta="exit 1, 4.2s and a long meta text"
          status="failed"
          statusLabel="Failed"
          defaultOpen
        >
          <ToolCallOutput failed>{`error: ${long}\n${long}`}</ToolCallOutput>
        </ToolCall>
        <ToolCall
          icon={<FileText />}
          verb="Read"
          target={`/Users/someone/${long}/file.ts`}
          targetKind="path"
          defaultOpen
        >
          <ToolCallOutput>{long}</ToolCallOutput>
        </ToolCall>
      </div>
    ),
  },
});
