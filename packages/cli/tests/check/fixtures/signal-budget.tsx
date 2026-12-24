import { Badge, Chip, OverflowCluster } from '@caustic-ui/react';

export function Caught({ live }: { live: boolean }) {
  return (
    <div>
      <div className="flex gap-chips">
        <Badge>New</Badge>
        <Badge tone="success">Live</Badge>
        <Badge>Beta</Badge>
      </div>
      <header className="flex items-center gap-header-items">
        <span className="size-8 rounded-full bg-success" />
        <h2>Build</h2>
        <Chip>main</Chip>
        {live && <Badge>Live</Badge>}
      </header>
    </div>
  );
}

export function Passes({ state, tags }: { state: string; tags: string[] }) {
  return (
    <div>
      <div className="flex gap-chips">
        <Badge>New</Badge>
        <Badge>Beta</Badge>
      </div>
      <div className="flex gap-chips">
        {state === 'a' && <Badge>A</Badge>}
        {state === 'b' && <Badge>B</Badge>}
        {state === 'c' && <Badge>C</Badge>}
      </div>
      <div className="flex gap-chips">
        <Chip pressed>Open</Chip>
        <Chip pressed={false}>Closed</Chip>
        <Chip onRemove={() => {}}>Mine</Chip>
      </div>
      <div className="grid gap-chips">
        <Badge>One</Badge>
        <Badge>Two</Badge>
        <Badge>Three</Badge>
      </div>
      <div className="flex gap-chips">
        {tags.map((t) => (
          <Badge key={t}>{t}</Badge>
        ))}
      </div>
      <OverflowCluster items={[<Badge key="a">A</Badge>, <Badge key="b">B</Badge>, <Badge key="c">C</Badge>]} />
    </div>
  );
}
