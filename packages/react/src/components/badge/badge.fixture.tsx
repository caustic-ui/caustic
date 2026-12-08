import { Check, FileCode, Frame } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Chip } from '../chip/chip.tsx';
import { Kbd } from '../kbd/kbd.tsx';
import { Badge } from './badge.tsx';

const noop = () => {};

export const fixture: Fixture = defineFixture({
  id: 'badge',
  render: (props) => (
    <Badge icon={<Check />} {...props}>
      Passed
    </Badge>
  ),
  examples: {
    'badges-chips-keys': () => (
      <>
        <div className="flex flex-wrap items-center gap-8">
          <Badge>Draft</Badge>
          <Badge variant="soft" dot>
            Live
          </Badge>
          <Badge tone="success" icon={<Check />}>
            Passed
          </Badge>
          <Badge tone="warning">3 warnings</Badge>
          <Badge tone="danger">Failed</Badge>
          <Badge tone="info">In review</Badge>
          <Badge variant="outline">v2.4</Badge>
          <Badge variant="outline" radius="xs">
            Instance
          </Badge>
          <Badge variant="soft">Agent edit</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-8">
          <Chip radius="sm" variant="outline" icon={<Frame />} onRemove={noop}>
            Pricing / Desktop
          </Chip>
          <Chip radius="sm" variant="outline" icon={<FileCode />} onRemove={noop}>
            Button.tsx
          </Chip>
        </div>
        <div className="flex flex-wrap items-center gap-8">
          <Kbd>⌘</Kbd>
          <Kbd>⇧</Kbd>
          <Kbd>P</Kbd>
          <span className="text-small text-text-tertiary">Command palette</span>
        </div>
      </>
    ),
    // Token name form: a long path truncates from the front (the end ".solid" stays) and a white swatch keeps its
    // border.default ring.
    'token-chip-long-path': () => (
      <div className="flex flex-col items-start gap-8">
        <Badge token size="md" swatch="oklch(0.62 0.16 250)">
          color.semantic.accent.interactive.solid
        </Badge>
        <Badge token size="md" swatch="oklch(1 0 0)">
          color.surface.paper
        </Badge>
        <Badge token swatch="oklch(0.98 0.01 90)">
          color.semantic.surface.paper.raised
        </Badge>
      </div>
    ),
    // Lead grade: pass, large-text-only and fail at md, then soft and outline emphasis.
    'contrast-chip-results': () => (
      <div className="flex flex-col items-start gap-8">
        <div className="flex flex-wrap items-center gap-8">
          <Badge size="md" tone="success" lead="AA">
            5.1 : 1
          </Badge>
          <Badge size="md" tone="warning" lead="AA">
            3.4 : 1, large text
          </Badge>
          <Badge size="md" tone="danger" lead="AA">
            2.9 : 1, fails
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-8">
          <Badge size="md" tone="success" variant="soft" lead="AAA">
            7.2 : 1
          </Badge>
          <Badge size="md" tone="success" variant="outline" lead="AA">
            5.1 : 1
          </Badge>
          <Badge size="md" tone="danger" variant="soft" lead="UI">
            2.1 : 1, fails
          </Badge>
        </div>
      </div>
    ),
  },
});
