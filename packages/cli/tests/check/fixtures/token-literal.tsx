import { Card } from '@caustic-ui/react';
const style: React.CSSProperties & Record<`--${string}`, string> = { '--swatch': '#ff0000', '--offset': '12px' };
export function Bad() {
  return (
    <Card className="bg-[#ff0000] w-[37px] shadow-[0_1px_2px_rgba(0,0,0,0.2)] border-[1px] h-[var(--cs-control-lg)] translate-y-[-0.5px]">
      <div style={{ color: 'red', width: 12, borderWidth: 1, display: 'grid', padding: '1rem 0' }}>a</div>
      <div style={style}>b</div>
      <div className="[--gap:12px] content-['white'] bg-[linear-gradient(to_right,white,var(--cs-color-surface-inverse))]">c</div>
      <div className="text-[16px] rounded-[28px] max-w-[42rem]" style={{ fontSize: 13 }}>d</div>
      <div className="mask-[linear-gradient(#000,transparent)] [mask-image:linear-gradient(#000,transparent)]" style={{ WebkitMaskImage: 'linear-gradient(#000, transparent)' }}>e</div>
      <div className="bg-[linear-gradient(#000,transparent)]">f</div>
    </Card>
  );
}
