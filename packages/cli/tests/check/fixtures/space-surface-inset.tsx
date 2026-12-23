import { Card } from '@caustic-ui/react';

export function Surfaces() {
  return (
    <div className="grid gap-cards">
      <div className="surface-inset-24 grid gap-blocks rounded-md bg-surface p-surface" />
      <div className="surface-inset-24 grid gap-blocks rounded-md bg-surface p-card" />
      <div className="surface-inset-24 grid rounded-md bg-surface p-px" />
      <div className="surface-inset-24 grid gap-blocks rounded-md bg-surface p-24" />
      <div className="surface-inset-24 grid gap-blocks rounded-md bg-surface p-card-sm" />
      <Card className="gap-blocks" />
    </div>
  );
}
