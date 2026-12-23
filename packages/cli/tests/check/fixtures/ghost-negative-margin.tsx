import { Button, IconButton } from '@caustic-ui/react';

const pulled = { marginInlineStart: -12 };

export function Caught({ wide }: { wide: boolean }) {
  return (
    <div className="grid gap-blocks">
      <Button variant="ghost" className="-ms-16 self-start">Manage</Button>
      <Button variant="ghost" size="xs" className={wide ? '-mr-12' : 'w-full'}>Show all</Button>
      <IconButton label="Back" className="-ml-10 compact:-ml-8" />
      <IconButton label="More" variant="ghost" className="-ms-4 -me-4" />
      <Button variant="ghost" className="ms-[-12px]">Edit</Button>
      <Button variant="ghost" style={{ marginLeft: '-1rem' }}>Rename</Button>
      <IconButton label="Close" style={pulled} />
    </div>
  );
}

export function Passes({ look, ...rest }: { look: 'ghost' | 'soft' }) {
  return (
    <div className="-mx-24 grid gap-blocks px-24">
      <Button variant="ghost" inset="start" className="self-start">Manage</Button>
      <IconButton label="More" inset="end" className="ms-auto -my-4" />
      <Button variant="ghost" className="-ms-0 -mt-4">Vertical</Button>
      <Button variant="soft" className="-ms-16">Soft</Button>
      <Button className="-ms-16">Solid by default</Button>
      <Button variant={look} className="-ms-16">Unknown look</Button>
      <IconButton label="Bold" defaultPressed className="-ms-8" />
      <IconButton label="Spread" {...rest} className="-ms-8" />
      <Button variant="ghost" style={{ marginLeft: 0, marginTop: -4 }}>Zero</Button>
    </div>
  );
}
