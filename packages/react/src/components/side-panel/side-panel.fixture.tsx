import { useId, useState, type ReactNode } from 'react';
import { PanelLeft, PanelRight, Plus } from '../../icons/index.ts';
import { useControllableState } from '../../hooks/use-controllable-state.ts';
import { defined } from '../../lib/defined.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { SidePanel, type SidePanelProps } from './side-panel.tsx';

type Props = Partial<SidePanelProps>;

const rowNames = ['Header', 'Navigation', 'Footer'];

function Rows({ label }: { label: string }) {
  return (
    <div className="grid py-4">
      {rowNames.map((r) => (
        <div
          key={r}
          className="px-inset-regular-x py-8 font-ui text-body font-medium text-text-secondary"
        >
          {label}: {r}
        </div>
      ))}
    </div>
  );
}

/** Gate cases share one page, and two landmarks with the same name fail axe; a case without a label gets one from its props. */
function caseLabel(p: Props) {
  const parts = Object.entries(p)
    .filter(([, v]) => typeof v !== 'function' && v !== undefined)
    .map(([k, v]) => `${k} ${String(v)}`);
  return parts.length ? `Layers ${parts.join(' ')}` : 'Layers';
}

function Frame({
  placement,
  attached,
  children,
}: {
  placement?: 'start' | 'end';
  attached: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex h-[480px] w-full bg-bg ${attached ? 'p-0' : 'p-10'} ${placement === 'end' ? 'justify-end' : 'justify-start'}`}
    >
      {children}
    </div>
  );
}

function Pair({ attached }: { attached: boolean }) {
  const layersId = useId();
  const inspectorId = useId();
  const [layersCollapsed, setLayersCollapsed] = useState(false);
  const [inspectorCollapsed, setInspectorCollapsed] = useState(false);
  return (
    <div className={`flex h-[480px] w-full justify-between bg-bg ${attached ? 'p-0' : 'p-10'}`}>
      <div className="flex items-start">
        <SidePanel
          id={layersId}
          label="Layers"
          title="Layers"
          attached={attached}
          resizable
          resizeLabel="Panel width"
          collapseLabel="Hide layers panel"
          collapsed={layersCollapsed}
          onCollapsedChange={setLayersCollapsed}
        >
          <Rows label="Layers" />
        </SidePanel>
        {layersCollapsed ? (
          <div className={attached ? 'p-10' : ''}>
            <Button
              size="xs"
              variant="soft"
              aria-controls={layersId}
              aria-expanded={false}
              onClick={() => setLayersCollapsed(false)}
            >
              <PanelLeft />
              <span>Layers</span>
            </Button>
          </div>
        ) : null}
      </div>
      <div className="flex items-start">
        {inspectorCollapsed ? (
          <div className={attached ? 'p-10' : ''}>
            <Button
              size="xs"
              variant="soft"
              aria-controls={inspectorId}
              aria-expanded={false}
              onClick={() => setInspectorCollapsed(false)}
            >
              <PanelRight />
              <span>Inspector</span>
            </Button>
          </div>
        ) : null}
        <SidePanel
          id={inspectorId}
          label="Inspector"
          title="Inspector"
          attached={attached}
          placement="end"
          defaultWidth={272}
          collapseLabel="Hide inspector panel"
          collapsed={inspectorCollapsed}
          onCollapsedChange={setInspectorCollapsed}
        >
          <Rows label="Inspector" />
        </SidePanel>
      </div>
    </div>
  );
}

function FrameExample() {
  const layersId = useId();
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="flex h-[480px] w-full bg-bg-sunken">
      <SidePanel
        id={layersId}
        label="Layers"
        title="Layers"
        frame
        dividers="header"
        collapseLabel="Hide layers panel"
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
      >
        <Rows label="Layers" />
      </SidePanel>
      <div className="m-8 flex flex-1 items-start rounded-lg bg-bg p-12">
        {collapsed ? (
          <Button
            size="xs"
            variant="soft"
            aria-controls={layersId}
            aria-expanded={false}
            onClick={() => setCollapsed(false)}
          >
            <PanelLeft />
            <span>Layers</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function SidePanelDemo(p: Props) {
  const generatedId = useId();
  const panelId = p.id ?? generatedId;
  const [isCollapsed, setCollapsed] = useControllableState({
    value: p.collapsed,
    defaultValue: p.defaultCollapsed ?? false,
    onChange: p.onCollapsedChange,
  });
  const edge = p.placement ?? 'start';
  return (
    <Frame {...defined({ placement: p.placement })} attached={p.attached === true}>
      {isCollapsed && edge === 'end' ? (
        <div className={p.attached === true ? 'p-10' : ''}>
          <Button
            size="xs"
            variant="soft"
            aria-controls={panelId}
            aria-expanded={false}
            onClick={() => setCollapsed(false)}
          >
            <PanelRight />
            <span>Show Layers</span>
          </Button>
        </div>
      ) : null}
      <SidePanel
        title="Layers"
        collapseLabel="Hide layers panel"
        actions={
          <IconButton size="xs" label="Add layer">
            <Plus />
          </IconButton>
        }
        footer={<span className="font-ui text-body font-medium text-text-tertiary">3 layers</span>}
        resizeLabel="Panel width"
        className="max-w-full"
        {...p}
        id={panelId}
        collapsed={isCollapsed}
        onCollapsedChange={setCollapsed}
        label={p.label ?? caseLabel(p)}
      >
        <Rows label="Layers" />
      </SidePanel>
      {isCollapsed && edge !== 'end' ? (
        <div className={p.attached === true ? 'p-10' : ''}>
          <Button
            size="xs"
            variant="soft"
            aria-controls={panelId}
            aria-expanded={false}
            onClick={() => setCollapsed(false)}
          >
            <PanelLeft />
            <span>Show Layers</span>
          </Button>
        </div>
      ) : null}
    </Frame>
  );
}

export const fixture: Fixture = defineFixture({
  id: 'side-panel',
  render: (p: Props) => <SidePanelDemo {...p} />,
  examples: {
    floating: () => <Pair attached={false} />,
    attached: () => <Pair attached />,
    frame: () => <FrameExample />,
  },
});
