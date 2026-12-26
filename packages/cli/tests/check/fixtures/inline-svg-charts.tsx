import { Card } from '@caustic-ui/react';
import { line } from 'd3-shape';
import { useRef } from 'react';
import { useChart } from './use-chart';
import { Marks } from './marks';

type Row = { id: string; label: string; value: number };
const MONTHS = [{ id: 'jan', value: 12 }, { id: 'feb', value: 30 }];

export const Bars = ({ rows, width }: { rows: Row[]; width: number }) => {
  const y = (v: number) => 120 - (v / rows.length) * 2;
  return (
    <svg role="img" aria-label="Orders" width={width} height={120}>
      {rows.map((r, i) => <rect key={r.id} x={i * 24} y={y(r.value)} width={16} height={120 - y(r.value)} />)}
    </svg>
  );
};
export const Placed = ({ rows, width, height }: { rows: { x: number; y: number }[]; width: number; height: number }) => (
  <svg width={width} height={height}>{rows.map((r) => <circle key={r.x} cx={r.x} cy={r.y} r={3} />)}</svg>
);
export const Line = ({ data, size }: { data: readonly number[]; size: number }) => {
  const path = line<number>().x((_, i) => i * 4)(data) ?? '';
  return <svg width={size} height={size}><path d={path} /></svg>;
};
export const Spark = ({ data }: { data: number[] }) => (
  <svg viewBox="0 0 64 16"><polyline points={data.map((v, i) => `${i * 4},${16 - v}`).join(' ')} /></svg>
);
export const Gauge = ({ value, size, weight }: { value: number; size: number; weight: number }) => {
  const circle = { cx: size / 2, cy: size / 2, r: (size - weight) / 2, pathLength: 100 };
  return (
    <svg width={size} height={size} aria-hidden="true">
      <circle {...circle} strokeWidth={weight} />
      <circle {...circle} strokeWidth={weight} strokeDasharray={`${value} ${100 - value}`} />
    </svg>
  );
};
const Bar = ({ row, index }: { row: Row; index: number }) => (
  <g><rect x={index * 24} y={0} width={16} height={row.value * 2} /></g>
);
export const InChildren = ({ rows, width }: { rows: Row[]; width: number }) => (
  <svg width={width} height={width}>{rows.map((r, i) => <Bar key={r.id} row={r} index={i} />)}</svg>
);
export const InHelper = ({ rows, width }: { rows: Row[]; width: number }) => {
  const bars = rows.map((r, i) => <g key={r.id} transform={`translate(${i * 24},0)`}><text>{r.label}</text></g>);
  const axis = () => <line x1={0} x2={width} />;
  return <svg width={width} height={width}>{axis()}{bars}</svg>;
};
export const FixedData = () => (
  <svg viewBox="0 0 320 120">{MONTHS.map((m, i) => <rect key={m.id} x={i * 40} y={120 - m.value} width={32} height={m.value} />)}</svg>
);
export const Pie = ({ slices }: { slices: { from: number; to: number }[] }) => (
  <svg viewBox="-1 -1 2 2">
    {slices.map((s) => <path key={s.from} d={`M0 0L${Math.cos(s.from)} ${Math.sin(s.from)}A1 1 0 0 1 ${Math.cos(s.to)} ${Math.sin(s.to)}Z`} />)}
  </svg>
);
export const FromHook = () => {
  const { points, width, height } = useChart();
  return <svg width={width} height={height}>{points.map((p) => <circle key={p.id} cx={p.x + 4} cy={p.y} r={2} />)}</svg>;
};
export const Marked = ({ rows, width }: { rows: Row[]; width: number }) => (
  <Card>
    <svg width={width} height={width} role="graphics-document" aria-label="Orders"><Marks rows={rows} /></svg>
  </Card>
);
export const DrawnByLibrary = ({ label }: { label: string }) => {
  const ref = useRef<SVGSVGElement>(null);
  return <svg ref={ref} className="h-240 w-full" aria-roledescription="line chart" aria-label={label} />;
};
const WIDTH = MONTHS.length * 20;
const HEIGHT = 64;
export const ConstantGrid = () => (
  <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-64 w-full">
    {MONTHS.map((m, i) => { const h = Math.round(m.value * 2); return <rect key={m.id} x={i * 20} y={HEIGHT - h} width={12} height={h} />; })}
  </svg>
);
export const Filled = ({ items }: { items: Iterable<{ value: number }> }) => {
  const values: number[] = [];
  for (const item of items) values.push(item.value);
  return <svg viewBox="0 0 100 24"><polyline points={toPoints(values)} /></svg>;
};
