import { Card } from '@caustic-ui/react';

export function Options({ leads }: { leads: boolean }) {
  return (
    <div className="grid gap-16">
      <Card variant={leads ? 'surface' : 'ghost'} className={leads ? undefined : 'p-card'}>Option on a tray</Card>
      <Card variant="ghost" className="p-card bg-surface-muted">Filled</Card>
      <Card className="p-card-sm">Padded</Card>
    </div>
  );
}
