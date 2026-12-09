import { defined } from '../../lib/defined.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { CodeBlock, CopyLine } from './copy-line.tsx';

const COMMAND = 'npm run dev -- --host 192.168.0.12';

const CONFIG = `{
  "host": "192.168.0.12",
  "port": 7878,
  "providers": ["local"],
  "theme": "system"
}`;

export const fixture: Fixture = defineFixture({
  id: 'copy-line',
  render: (props) => {
    const { wrap, maxHeight, language, streaming, ...shared } = props;
    const wrapLines = typeof wrap === 'boolean' ? wrap : undefined;
    const maxPx = typeof maxHeight === 'number' ? maxHeight : undefined;
    return (
      <div className="grid w-full gap-12">
        <CopyLine {...shared} text={COMMAND} />
        <CodeBlock
          {...shared}
          text={CONFIG}
          {...defined({
            wrap: wrapLines,
            maxHeight: maxPx,
            language: typeof language === 'string' ? language : undefined,
            streaming: typeof streaming === 'boolean' ? streaming : undefined,
          })}
        />
      </div>
    );
  },
  examples: {
    headed: () => (
      <CodeBlock language="json" text={CONFIG}>
        <span className="text-text-secondary">{CONFIG}</span>
      </CodeBlock>
    ),
    default: () => (
      <div className="grid w-full gap-12">
        <CopyLine text={COMMAND} />
        <CodeBlock text={CONFIG} />
      </div>
    ),
  },
});
