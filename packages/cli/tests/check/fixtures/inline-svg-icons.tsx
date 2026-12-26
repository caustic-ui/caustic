import { Button } from '@caustic-ui/react';
import type { ComponentProps } from 'react';
import { GLYPHS } from './glyphs';

const STROKES = ['M4 12h16', 'M12 4v16'];
const TABLE = { up: 'M4 16l8-8 8 8', down: 'M4 8l8 8 8-8' };

export const Static = () => <svg viewBox="0 0 24 24"><path d="M4 12h16" /></svg>;
export const Sized = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M4 12h16" /></svg>
);
export const Named = ({ size = 24 }) => (
  <svg width={size} height={size} role="img" aria-label="Add"><path d="M4 12h16" /></svg>
);
export const FromList = ({ size }: { size: number }) => (
  <svg width={size} height={size} aria-hidden="true">{STROKES.map((d) => <path key={d} d={d} />)}</svg>
);
export const FromImport = ({ size, name }: { size: number; name: string }) => (
  <svg width={size} height={size}>{GLYPHS[name].map((d) => <path key={d} d={d} />)}</svg>
);
export const FromProps = ({ paths, ...props }: { paths: string[] }) => (
  <svg {...props}>{paths.map((d) => <path key={d} d={d} />)}</svg>
);
export const SpreadOnly = (props: ComponentProps<'svg'>) => <svg {...props} />;
export const SpreadPath = (props: ComponentProps<'svg'>) => <svg {...props}><path d="M4 12h16" /></svg>;
export const Lookup = ({ size, open }: { size: number; open: boolean }) => (
  <svg width={size} height={size}><path d={open ? TABLE.up : TABLE.down} /></svg>
);
export const LookupCall = ({ size, name }: { size: number; name: string }) => (
  <svg width={size} height={size}><path d={pathOf(name)} /></svg>
);
export const Ring = ({ size, weight }: { size: number; weight: number }) => (
  <svg width={size} height={size}>
    <circle cx={size / 2} cy={size / 2} r={(size - weight) / 2} strokeWidth={weight} strokeDasharray={size * 2} />
  </svg>
);
export const Dots = ({ size }: { size: number }) => (
  <svg width={size} height={size}>{[0, 1, 2].map((i) => <circle key={i} cx={4 + i * 8} cy={12} r={2} />)}</svg>
);
export const Spokes = () => (
  <svg viewBox="0 0 100 100">
    {Array.from({ length: 8 }, (_, i) => <line key={i} x1={50} y1={50} x2={50 + Math.cos(i) * 40} y2={50 + Math.sin(i) * 40} />)}
  </svg>
);
export const Signal = ({ levels }: { levels: number[] }) => (
  <svg viewBox="0 0 24 24">{levels.map((v, i) => <rect key={v} x={i * 6} y={24 - v} width={4} height={v} />)}</svg>
);
export const MarkedIcon = () => (
  <Button>
    <svg className="size-icon-body" role="graphics-document" aria-roledescription="chart" aria-label="Chart"><path d="M4 12h16" /></svg>
  </Button>
);
export const MarkedWithoutName = ({ size }: { size: number }) => (
  <svg width={size * 2} height={size} aria-roledescription="chart"><path d="M4 12h16" /></svg>
);
export const EmptyMark = ({ size }: { size: number }) => (
  <svg width={size * 2} height={size} aria-roledescription="" aria-label="Chart"><path d="M4 12h16" /></svg>
);
export const Illustration = () => (
  <svg viewBox="0 0 320 200" role="img" aria-label="An empty folder"><rect width="320" height="200" /></svg>
);
const RAYS = [{ y: 18, end: 40 }, { y: 48, end: 46 }];
export const FromTable = ({ size }: { size?: number }) => (
  <svg width={size ?? 96} height={size ?? 96} viewBox="0 0 96 96">{RAYS.map((r) => <path key={r.y} d={`M4 ${r.y}H${r.end}`} />)}</svg>
);
const GRID = 16;
export const Level = ({ size, level }: { size: number; level: number }) => (
  <svg width={size} height={size} viewBox={`0 0 ${GRID} ${GRID}`}><rect x={2} y={14 - level} width={4} height={level * 2} /></svg>
);
