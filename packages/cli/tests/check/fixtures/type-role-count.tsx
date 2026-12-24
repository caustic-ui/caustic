import { Card } from '@caustic-ui/react';

export function Caught() {
  return (
    <section>
      <h2 className="text-title-lg text-balance">Usage</h2>
      <p className="text-prose">This month</p>
      <p className="text-body">Requests</p>
      <div>
        <span className="text-small">Limit</span>
        <span className="text-caption">Updated now</span>
      </div>
    </section>
  );
}

export function Passes({ large, tone }: { large: boolean; tone: string }) {
  return (
    <section>
      <h2 className="text-title text-balance">Usage</h2>
      <p className="text-body">Requests</p>
      <p className="text-small">Limit</p>
      <span className="text-caption">Updated now</span>
      <code className="text-code">pnpm build</code>
      <p className="compact:text-prose">Wider</p>
      <p className={tone}>Runtime</p>
      <Card>
        <p className="text-stat tabular-nums">42</p>
        <p className="text-small">Requests</p>
      </Card>
      <article>
        <h3 className="text-title-sm text-balance">Other</h3>
        <p className="text-body">Text</p>
        <p className="text-small">Meta</p>
        {large ? <p className="text-prose">Large</p> : <p className="text-caption">Small</p>}
      </article>
    </section>
  );
}
