import { useState } from 'react';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { ScrollArea, type ScrollAreaProps } from './scroll-area.tsx';

const rows = Array.from({ length: 20 }, (_, i) => `Layer ${i + 1}`);
const tokens = Array.from({ length: 30 }, (_, i) => `color.text.${(i + 1) * 10}`);

// Every prop passes through to the area, so the Playground changes orientation, scrollbar and fade.
function Frame(props: ScrollAreaProps) {
  const horizontal = props.orientation === 'horizontal';
  return (
    <div className="h-160 w-240 rounded-md bg-surface">
      <ScrollArea {...props}>
        {horizontal ? (
          <div className="flex items-center gap-8 whitespace-nowrap px-12 py-12 font-ui text-body font-medium text-text">
            {tokens.map((t) => (
              <span key={t} className="flex-none rounded-sm bg-surface-muted px-8 py-4">
                {t}
              </span>
            ))}
          </div>
        ) : (
          <div className="grid">
            {rows.map((r) => (
              <div key={r} className="px-12 py-6 font-ui text-body font-medium text-text">
                {r}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

// Rows that gain a control each at run time: the area is a tab stop only while the rows are plain text.
function EditableFrame(props: ScrollAreaProps) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="grid w-240 justify-items-start gap-blocks">
      <Button
        data-slot="scroll-area-demo-edit"
        size="xs"
        variant="soft"
        onClick={() => setEditing(!editing)}
      >
        {editing ? 'Done' : 'Edit layers'}
      </Button>
      <div className="h-160 w-full rounded-md bg-surface">
        <ScrollArea {...props}>
          <div className="grid">
            {rows.map((r) => (
              <div
                key={r}
                className="flex h-row-sm items-center justify-between px-16 font-ui text-body text-text"
              >
                {r}
                {editing ? (
                  <Button
                    data-slot="scroll-area-demo-rename"
                    aria-label={`Rename ${r}`}
                    size="xs"
                    variant="ghost"
                    inset="end"
                  >
                    Rename
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

export const fixture: Fixture = defineFixture({
  id: 'scroll-area',
  render: ({ editable, ...props }) =>
    editable === true ? <EditableFrame {...props} /> : <Frame {...props} />,
  examples: {
    vertical: () => <Frame scrollbar="always" fade label="Layers" />,
    controls: () => <EditableFrame scrollbar="always" label="Layers" />,
  },
});
