import { Card } from '@caustic-ui/react';

export function Retired({ active }: { active: boolean }) {
  return (
    <Card className="text-text-primary border-border-default card-title top-bar text-block">
      <span className={`p-8 ${active ? 'bg-neutral-selected' : ''}`}>a</span>
    </Card>
  );
}
