import { Plus } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs/tabs.tsx';
import { Terminal, TerminalHeader, TerminalStatus, TerminalViewport } from './terminal.tsx';

function Sample(props: Record<string, unknown>) {
  return (
    <Tabs variant="soft" size="sm" defaultValue="zsh">
      <Terminal aria-label="zsh terminal" {...props}>
        <TerminalHeader
          actions={
            <IconButton size="xs" variant="ghost" label="New session">
              <Plus />
            </IconButton>
          }
        >
          <TabsList aria-label="Sessions">
            <TabsTrigger value="zsh">zsh — caustic</TabsTrigger>
            <TabsTrigger value="vitest">tests</TabsTrigger>
          </TabsList>
        </TerminalHeader>
        <TabsContent value="zsh">
          <TerminalViewport fill={false} rows={6}>
            <div>
              <span className="text-terminal-green">user@caustic</span>{' '}
              <span className="text-terminal-blue">~/projects/caustic</span> % pnpm test
            </div>
            <div className="text-terminal-bright-black">Running 238 checks…</div>
            <div className="text-terminal-bright-green">PASS 238/238 checks</div>
          </TerminalViewport>
        </TabsContent>
        <TabsContent value="vitest">
          <TerminalViewport fill={false} rows={6}>
            <div className="text-terminal-cyan">pnpm test:catalog</div>
            <div className="text-terminal-bright-green">PASS 238/238 checks</div>
          </TerminalViewport>
        </TabsContent>
        <TerminalStatus end="80×24">Connected, zsh</TerminalStatus>
      </Terminal>
    </Tabs>
  );
}

export const fixture: Fixture = defineFixture({
  id: 'terminal',
  render: (props) => <Sample {...props} />,
  examples: {
    terminal: () => <Sample />,
    'terminal-sm': () => <Sample size="sm" />,
    'terminal-disconnected': () => (
      <Terminal aria-label="Disconnected terminal" state="disconnected">
        <TerminalViewport fill={false} rows={4}>
          <div>Connection closed by remote host.</div>
        </TerminalViewport>
        <TerminalStatus
          end={
            <Button size="xs" variant="outline">
              Reconnect
            </Button>
          }
        >
          Disconnected
        </TerminalStatus>
      </Terminal>
    ),
    'terminal-connecting': () => (
      <Terminal aria-label="Connecting terminal" state="connecting">
        <TerminalViewport fill={false} rows={4} />
        <TerminalStatus>Starting shell…</TerminalStatus>
      </Terminal>
    ),
    'terminal-bare': () => (
      <Terminal aria-label="Output log" variant="bare" readOnly>
        <TerminalViewport fill={false} rows={4}>
          <div>$ caustic check --json</div>
          <div className="text-terminal-cyan">0 errors, 0 warnings</div>
        </TerminalViewport>
      </Terminal>
    ),
  },
});
