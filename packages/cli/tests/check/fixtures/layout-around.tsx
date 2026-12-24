import { Button, IconButton, Input, NavList, NavListItem, ScrollArea, Select } from '@caustic-ui/react';
import { File, Search } from '@caustic-ui/react/icons';

export function RaisedRow({ active }: { active: boolean }) {
  return (
    <nav aria-label="Main">
      <a href="#a" className="rounded-sm aria-[current=page]:bg-surface">A</a>
      <a href="#b" aria-current={active ? 'page' : undefined} className={`rounded-sm ${active ? 'bg-surface-raised' : ''}`}>B</a>
      <a href="#c" aria-current="page" className="rounded-sm bg-surface">C</a>
      <a href="#d" aria-current="page" className="rounded-sm bg-fill-selected">D</a>
      <a href="#e" aria-current={active ? 'page' : undefined} className={active ? 'bg-fill-selected' : 'bg-surface'}>E</a>
      <div role="tablist"><button type="button" role="tab" aria-selected className="bg-surface">Tab</button></div>
      <NavList aria-label="More"><NavListItem current>F</NavListItem></NavList>
    </nav>
  );
}

export function Hairline() {
  return (
    <div>
      <div className="flex flex-col gap-divider">
        <p>Above</p>
        <div className="border-t border-border-subtle pt-divider">Even</div>
        <div className="border-t border-border-subtle pt-8">Uneven role</div>
      </div>
      <div className="grid gap-24">
        <div className="border-t border-border-subtle pt-8">First child</div>
        <div className="border-t border-border-subtle py-12">Uneven step</div>
        <div className="border-t border-border-subtle pt-body-footer">Unknown inset</div>
      </div>
      <ul className="grid">
        <li>One</li>
        <li className="border-t border-border-subtle py-12">Rows without a gap</li>
      </ul>
    </div>
  );
}

export function TierJump() {
  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col gap-12"><p>A</p><p>B</p></div>
      <div className="flex flex-col gap-8"><p>A</p><p>B</p></div>
      <div className="flex items-start gap-12"><p>A row</p><p>B</p></div>
      <div className="flex flex-col gap-12 rounded-md bg-surface p-16"><p>A box</p><p>B</p></div>
      <div className="flex flex-col gap-blocks"><p>A role</p><p>B</p></div>
      <div className="flex flex-col gap-12"><p>Alone</p></div>
    </div>
  );
}

export function TierJumpPasses() {
  return (
    <div className="grid gap-16">
      <div className="grid gap-16">
        <p>Same rhythm</p>
        <p>B</p>
      </div>
      <div className="grid gap-12 medium:grid-cols-2">
        <p>Columns on a wide screen</p>
        <p>B</p>
      </div>
    </div>
  );
}

export function ControlSizes({ size, edit }: { size: 'sm' | 'md'; edit: boolean }) {
  return (
    <div>
      <div className="flex gap-buttons"><Input aria-label="Name" /><Button size="sm">Save</Button></div>
      <div className="flex gap-buttons"><Select aria-label="Kind" size="sm" /><IconButton size="sm" label="Search"><Search /></IconButton></div>
      <div className="flex gap-buttons"><Input aria-label="Name" size={size} /><Button size="sm">Save</Button></div>
      <div className="flex gap-buttons">{edit ? <Input aria-label="Name" /> : <Button size="sm">Edit</Button>}</div>
      <div className="flex flex-col gap-blocks"><Input aria-label="Name" /><Button size="sm">Save</Button></div>
    </div>
  );
}

export function Centred({ text }: { text: string }) {
  return (
    <div>
      <div className="flex items-center gap-icon-text"><File /><span className="text-body text-pretty">{text}</span></div>
      <div className="flex items-start gap-icon-text"><File /><span className="text-body text-pretty">{text}</span></div>
      <div className="flex items-center gap-icon-text"><File /><span className="truncate text-body">{text}</span></div>
      <div className="flex items-center gap-icon-text"><File /><span className="text-body">{text}</span></div>
      <div className="flex items-center gap-media-text"><span className="rounded-sm bg-surface-muted"><File /></span><span className="text-body text-pretty">{text}</span></div>
    </div>
  );
}

export function Mono({ path }: { path: string }) {
  return (
    <div>
      <span className="font-mono">Total revenue</span>
      <p className="font-mono text-stat tabular-nums">{path}</p>
      <span className="font-mono">pnpm build</span>
      <span className="font-mono">{path}</span>
      <code className="font-mono">Hello world</code>
    </div>
  );
}

export function NestedRadius() {
  return (
    <div>
      <div className="rounded-lg bg-bg-sunken p-tray"><div className="rounded-lg bg-surface">Same</div></div>
      <div className="rounded-lg bg-bg-sunken p-tray"><div className="rounded-md bg-surface">Step down</div></div>
      <div className="rounded-md bg-surface p-card"><div className="rounded-md">No face</div></div>
      <div className="rounded-lg bg-bg-sunken"><div className="rounded-lg bg-surface">No padding</div></div>
      <div className="rounded-md bg-surface p-card"><Button radius="md">Control</Button></div>
    </div>
  );
}

export function NestedScroll() {
  return (
    <div>
      <main className="h-full overflow-y-auto"><div className="h-full overflow-auto">Two bars</div></main>
      <ScrollArea><div className="h-full overflow-auto">Behind a component</div></ScrollArea>
      <main className="h-full overflow-y-auto"><div className="max-h-256 overflow-auto">Own height</div></main>
      <main className="h-full overflow-y-auto"><div className="h-full overflow-x-auto">Sideways</div></main>
      <main className="flex min-h-0 flex-col"><div className="min-h-0 flex-1 overflow-y-auto">One owner</div></main>
    </div>
  );
}
