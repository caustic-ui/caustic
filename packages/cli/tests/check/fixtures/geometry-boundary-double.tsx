import { cn } from '@caustic-ui/react';

export function Boundaries({ open }: { open?: boolean }) {
  return (
    <div className="grid gap-16">
      <div className="rounded-md border bg-surface p-16">surface + border</div>
      <div className="rounded-md border-2 bg-warning-wash p-16">wash + border</div>
      <div className={cn('rounded-md bg-surface-muted p-16', 'border')}>joined in cn</div>
      <div className="rounded-md border-t bg-surface pt-16">single edge ok</div>
      <div className="rounded-md bg-surface hover:border p-16">state-prefixed ok</div>
      <div className="rounded-md border p-16">border alone ok</div>
      <div className={cn('rounded-md bg-surface p-16', open && 'shadow-edge')}>edge ok</div>
      <div className="rounded-lg border border-tray-edge bg-bg-sunken p-tray">bento tray ok</div>
      <div className="rounded-lg border border-border bg-bg-sunken p-tray">another border on a tray</div>
    </div>
  );
}
