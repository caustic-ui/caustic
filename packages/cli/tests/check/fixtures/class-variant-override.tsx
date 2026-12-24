import { Button, Card, CardBody, CardHeader, CardTitle, IconButton, Input, Textarea } from '@caustic-ui/react';

export function Overrides({ active }: { active: boolean }) {
  return (
    <div className="grid gap-16">
      <Button className="bg-accent-solid px-8 rounded-full">Save</Button>
      <Card className={active ? 'shadow-md' : 'border border-border-subtle'}>
        <CardHeader className="px-16 border-b">
          <CardTitle>Title</CardTitle>
        </CardHeader>
        <CardBody className="p-0">Body</CardBody>
      </Card>
      <Input aria-label="Name" className="hover:bg-surface-muted ring-2" />
      <Button variant="ghost" className="w-full min-w-0 max-w-sm flex-1 self-start col-span-2 row-start-1 order-2">Layout</Button>
      <Button variant="ghost" className="focus-visible:shadow-focus focus-visible:ring-2">Focus</Button>
      <IconButton label="Close" />
      <Card className="before:bg-surface-muted [&_svg]:rounded-sm">Pseudo and descendant</Card>
      <Button variant="ghost" className="border-dashed bg-cover">Style only</Button>
      <Textarea variant="bare" aria-label="Message" className="px-12 pt-12 min-h-48" />
      <Textarea variant="bare" aria-label="Filled" className="px-12 bg-surface-muted" />
      <Textarea aria-label="Padded" className="px-20" />
    </div>
  );
}
