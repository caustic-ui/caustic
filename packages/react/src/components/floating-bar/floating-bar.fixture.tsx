import {
  Frame,
  Grid3x3,
  Hand,
  Magnet,
  MessageCircle,
  MousePointer2,
  PenTool,
  Square,
  Type,
  WandSparkles,
} from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { NumberStepper } from '../number-stepper/index.ts';
import { formatPercent, parsePercent } from '../number-stepper/percent-format.ts';
import {
  FloatingBar,
  FloatingBarGroup,
  FloatingBarItem,
  FloatingBarSeparator,
  type FloatingBarItemProps,
  type FloatingBarProps,
} from './floating-bar.tsx';

const stage =
  'canvas-grid flex flex-col items-center gap-14 rounded-md py-28 [background-size:var(--cs-space-16)_var(--cs-space-16)]';

export const fixture: Fixture = defineFixture({
  id: 'floating-bar',
  render: (props: Partial<FloatingBarProps> & FloatingBarItemProps) => {
    const { size, label, orientation, radius, shadow, children: _children, ...item } = props;
    return (
      <FloatingBar
        label={label ?? 'Canvas tools'}
        size={size}
        orientation={orientation}
        radius={radius}
        shadow={shadow}
      >
        <FloatingBarGroup>
          <FloatingBarItem aria-label="Move V" icon={<MousePointer2 />} shortcut="V" {...item} />
          <FloatingBarItem aria-label="Hand H" icon={<Hand />} shortcut="H" />
        </FloatingBarGroup>
        <FloatingBarSeparator />
        <FloatingBarGroup>
          <FloatingBarItem aria-label="Frame F" icon={<Frame />} shortcut="F" />
        </FloatingBarGroup>
      </FloatingBar>
    );
  },
  examples: {
    'tool-capsule': () => (
      <div className={stage}>
        <FloatingBar label="Canvas tools">
          <FloatingBarGroup>
            <FloatingBarItem aria-label="Move V" icon={<MousePointer2 />} shortcut="V" active />
            <FloatingBarItem aria-label="Hand H" icon={<Hand />} shortcut="H" />
          </FloatingBarGroup>
          <FloatingBarSeparator />
          <FloatingBarGroup>
            <FloatingBarItem aria-label="Frame F" icon={<Frame />} shortcut="F" />
            <FloatingBarItem aria-label="Rectangle R" icon={<Square />} shortcut="R" />
            <FloatingBarItem aria-label="Text T" icon={<Type />} shortcut="T" />
            <FloatingBarItem aria-label="Pen P" icon={<PenTool />} shortcut="P" />
          </FloatingBarGroup>
          <FloatingBarSeparator />
          <FloatingBarGroup>
            <FloatingBarItem aria-label="Comment C, 3 open" icon={<MessageCircle />} badge="3" />
            <FloatingBarItem aria-label="Ask agent" icon={<WandSparkles />} />
          </FloatingBarGroup>
        </FloatingBar>
        <FloatingBar label="Canvas options" size="md">
          <FloatingBarItem aria-label="Show grid" icon={<Grid3x3 />} pressed />
          <FloatingBarItem aria-label="Snap to grid" icon={<Magnet />} pressed={false} />
          <FloatingBarSeparator />
          <NumberStepper
            variant="ghost"
            size="sm"
            defaultValue={64}
            min={10}
            max={800}
            step={10}
            parse={parsePercent}
            formatValue={formatPercent}
            aria-label="Zoom"
            decrementLabel="Zoom out"
            incrementLabel="Zoom in"
          />
        </FloatingBar>
      </div>
    ),
    'vertical-dock': () => (
      <div className={stage}>
        <FloatingBar label="Canvas tools" orientation="vertical">
          <FloatingBarGroup>
            <FloatingBarItem aria-label="Move V" icon={<MousePointer2 />} shortcut="V" active />
            <FloatingBarItem aria-label="Hand H" icon={<Hand />} shortcut="H" />
          </FloatingBarGroup>
          <FloatingBarSeparator />
          <FloatingBarGroup>
            <FloatingBarItem aria-label="Frame F" icon={<Frame />} shortcut="F" />
            <FloatingBarItem aria-label="Rectangle R" icon={<Square />} shortcut="R" />
            <FloatingBarItem aria-label="Text T" icon={<Type />} shortcut="T" />
            <FloatingBarItem aria-label="Pen P" icon={<PenTool />} shortcut="P" />
          </FloatingBarGroup>
          <FloatingBarSeparator />
          <FloatingBarGroup>
            <FloatingBarItem aria-label="Comment C, 3 open" icon={<MessageCircle />} badge="3" />
            <FloatingBarItem aria-label="Ask agent" icon={<WandSparkles />} />
          </FloatingBarGroup>
        </FloatingBar>
      </div>
    ),
    capsule: () => (
      <div className="canvas-grid flex min-h-120 items-center justify-center rounded-md p-16 [background-size:var(--cs-space-16)_var(--cs-space-16)]">
        <FloatingBar label="Canvas tools">
          <FloatingBarItem aria-label="Move" icon={<MousePointer2 />} active />
          <FloatingBarItem aria-label="Hand" icon={<Hand />} />
          <FloatingBarItem aria-label="Frame" icon={<Frame />} />
          <FloatingBarItem aria-label="Text" icon={<Type />} />
          <FloatingBarSeparator />
          <FloatingBarItem aria-label="Ask agent" icon={<WandSparkles />} />
        </FloatingBar>
      </div>
    ),
  },
});
