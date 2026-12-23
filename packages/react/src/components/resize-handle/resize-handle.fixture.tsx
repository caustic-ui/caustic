import { useState, type CSSProperties } from 'react';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { ResizeHandle, type ResizeHandleProps } from './resize-handle.tsx';

type Props = Partial<Omit<ResizeHandleProps, 'formatValueText'>> & {
  formatValueText?: string | ResizeHandleProps['formatValueText'];
};

/** Scenario props are JSON, so a function prop arrives as a template where `{value}` stands for the number. */
const toFormatter = (f: Props['formatValueText']): ResizeHandleProps['formatValueText'] =>
  typeof f === 'string' ? (value: number) => f.replaceAll('{value}', String(value)) : f;

/** The panel edge follows the handle value, so a drag visibly resizes the panel. */
function Stage({ frameClass, ...p }: Props & { frameClass?: string }) {
  const horizontal = p.orientation === 'horizontal';
  const min = p.min ?? (horizontal ? 120 : 240);
  const max = p.max ?? (horizontal ? 400 : 480);
  const [size, setSize] = useState(p.value ?? p.defaultValue ?? min);
  const shown = Math.min(max, Math.max(min, p.value ?? size));
  const { formatValueText, className: handleClass, onValueChange, ...rest } = p;
  const reverse = p.reverse === true;
  const panel = horizontal
    ? `absolute inset-x-0 ${reverse ? 'bottom-0' : 'top-0'} bg-surface`
    : `absolute inset-y-0 ${reverse ? 'right-0' : 'left-0'} bg-surface`;
  const panelSize: CSSProperties = horizontal ? { height: shown } : { width: shown };
  const handleStyle: CSSProperties = horizontal
    ? {
        [reverse ? 'bottom' : 'top']: shown,
        marginTop: reverse ? 0 : -4,
        marginBottom: reverse ? -4 : 0,
      }
    : {
        [reverse ? 'right' : 'left']: shown,
        marginLeft: reverse ? 0 : -4,
        marginRight: reverse ? -4 : 0,
      };
  return (
    <div
      className={`relative overflow-hidden rounded-md bg-bg-sunken max-w-full ${horizontal ? 'h-224 w-320' : 'h-200 w-512'} ${frameClass ?? ''}`}
    >
      <div className={panel} style={panelSize} />
      <ResizeHandle
        min={min}
        max={max}
        label={horizontal ? 'Panel height' : 'Panel width'}
        {...rest}
        value={shown}
        onValueChange={(v) => {
          setSize(v);
          onValueChange?.(v);
        }}
        formatValueText={toFormatter(formatValueText)}
        className={`absolute ${horizontal ? 'inset-x-0' : 'inset-y-0'} ${handleClass ?? ''}`}
        style={handleStyle}
      />
    </div>
  );
}

export const fixture: Fixture = defineFixture({
  id: 'resize-handle',
  render: (props) => <Stage {...props} />,
  examples: {
    edges: () => (
      <div className="flex flex-wrap items-start gap-24">
        <Stage defaultValue={320} className="*:bg-surface-inverse" />
        <Stage
          orientation="horizontal"
          min={80}
          max={180}
          defaultValue={120}
          className="*:bg-focus-ring"
        />
      </div>
    ),
  },
});
