import type { ReactNode } from 'react';
import { Plus } from '../../icons/index.ts';
import { defined } from '../../lib/defined.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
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
  return (
    <div className={`flex h-[480px] w-full justify-between bg-bg ${attached ? 'p-0' : 'p-10'}`}>
      <SidePanel
        label="Layers"
        title="Layers"
        attached={attached}
        resizable
        resizeLabel="Panel width"
        collapseLabel="Hide layers panel"
      >
        <Rows label="Layers" />
      </SidePanel>
      <SidePanel
        label="Inspector"
        title="Inspector"
        attached={attached}
        placement="end"
        defaultWidth={272}
        collapseLabel="Hide inspector panel"
      >
        <Rows label="Inspector" />
      </SidePanel>
    </div>
  );
}

export const fixture: Fixture = defineFixture({
  id: 'side-panel',
  render: (p: Props) => {
    return (
      <Frame {...defined({ placement: p.placement })} attached={p.attached === true}>
        <SidePanel
          title="Layers"
          collapseLabel="Hide layers panel"
          actions={
            <IconButton size="xs" label="Add layer">
              <Plus />
            </IconButton>
          }
          footer={
            <span className="font-ui text-body font-medium text-text-tertiary">3 layers</span>
          }
          resizeLabel="Panel width"
          className="max-w-full"
          {...p}
          label={p.label ?? caseLabel(p)}
        >
          <Rows label="Layers" />
        </SidePanel>
      </Frame>
    );
  },
  examples: {
    floating: () => <Pair attached={false} />,
    attached: () => <Pair attached />,
    frame: () => (
      <div className="flex h-[480px] w-full bg-bg-sunken">
        <SidePanel
          label="Layers"
          title="Layers"
          frame
          dividers="header"
          collapseLabel="Hide layers panel"
        >
          <Rows label="Layers" />
        </SidePanel>
        <div className="m-8 flex-1 rounded-lg bg-bg" />
      </div>
    ),
  },
});
