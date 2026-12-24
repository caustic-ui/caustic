import { Card } from '@caustic-ui/react';

export function Caught({ title }: { title: string }) {
  return (
    <Card>
      <h2 className="text-title-sm">{title}</h2>
      <p className="text-title">{title}</p>
      <h3><span className="text-title-sm">{title}</span></h3>
      <span className="text-title">Two words</span>
      <span className="block text-title">{title}</span>
    </Card>
  );
}

export function Passes({ total, code }: { total: string; code: string }) {
  return (
    <Card>
      <span className="text-title">{total}</span>
      <code className="text-title-lg">{code}</code>
      <span className="grid size-56 place-items-center text-title-lg">AB</span>
      <h2 className="text-title text-balance">{total}</h2>
    </Card>
  );
}
