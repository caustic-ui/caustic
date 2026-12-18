import { Card } from '@caustic-ui/react';

export function Layers({ open }: { open: boolean }) {
  return (
    <Card>
      <div className="fixed z-[999]" style={{ zIndex: 50 }}>a</div>
      <div className="-z-[5]" style={{ zIndex: '200' }}>b</div>
      <div className="z-(--cs-z-popover) z-[var(--cs-z-dialog)] z-[1] z-[0] -z-[1] z-10" style={{ zIndex: open ? 1 : 0 }}>c</div>
      <div style={{ zIndex: -1 }}>d</div>
      <div style={{ zIndex: 'var(--cs-z-toast)' }}>e</div>
    </Card>
  );
}
