import { Card, cn } from '@caustic-ui/react';

export function Bad({ active }: { active: boolean }) {
  return (
    <Card className="bg-red-500 text-inverse card-title top-bar">
      <div className={cn('p-16', active && 'text-sm', { 'leading-tight': active })}>a</div>
      <div className="md:p-16 hover:bg-surface-muted">b</div>
      <div className={`flex ${active ? 'bg-surface-muted' : 'bg-surfase-muted'} gap-${active ? 2 : 4} rounded-md`}>c</div>
      <div className="pt-cell pb-cell ps-bar pe-bubble">d</div>
      <div className="pl-cell compact:pr-bar">e</div>
    </Card>
  );
}
