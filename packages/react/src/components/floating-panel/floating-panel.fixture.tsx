import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { SlidersHorizontal } from '../../icons/index.ts';
import { Button } from '../button/button.tsx';
import { Switch } from '../switch/switch.tsx';
import { FloatingPanel } from './floating-panel.tsx';

export const fixture: Fixture = defineFixture({
  id: 'floating-panel',
  render: (props) => (
    <FloatingPanel
      inline
      title="Layer inspector"
      description="Non-modal canvas controls"
      icon={<SlidersHorizontal />}
      collapsible
      footer={
        <Button size="sm" variant="ghost">
          Reset
        </Button>
      }
      {...props}
    >
      <div className="flex items-center justify-between gap-12">
        <span className="text-small text-text-secondary">Snap to grid</span>
        <Switch defaultChecked aria-label="Snap to grid" />
      </div>
    </FloatingPanel>
  ),
  examples: {
    collapsed: () => (
      <FloatingPanel inline title="Layer inspector" collapsible defaultCollapsed>
        <p className="text-small text-text-secondary">Hidden while collapsed.</p>
      </FloatingPanel>
    ),
    draggable: () => (
      <FloatingPanel
        inline
        title="Tool palette"
        draggable
        size="sm"
        description="Drag by the header when floating"
      >
        <p className="text-small text-text-secondary">Canvas stays interactive underneath.</p>
      </FloatingPanel>
    ),
  },
});
