import { Alert, Button, Card, Dialog, IconButton, Input, SettingsList, Tabs } from '@caustic-ui/react';

export function Bad({ quiet }: { quiet: boolean }) {
  return (
    <Dialog open title="Backup">
      <Card variant="surface">a fill on a fill</Card>
      <SettingsList variant={quiet ? 'ghost' : 'surface'}>one side keeps its fill</SettingsList>
      <Input variant="outline" aria-label="Path" />
      <Alert variant="outline">Saved</Alert>
      <Button variant="outline">Cancel</Button>
    </Dialog>
  );
}

export function Good({ look, ...rest }: { look: 'surface' | 'outline' }) {
  return (
    <div>
      <Card variant="surface">on the page</Card>
      <Dialog open title="Backup">
        <Card>unset is ghost here</Card>
        <Card variant="ghost">the same</Card>
        <Card variant={look}>decided at runtime</Card>
        <Card {...rest}>spread</Card>
        <Input aria-label="Path" />
        <Input variant="ghost" aria-label="Inline" />
        <IconButton variant="solid" label="Send" />
        <Tabs variant="underline" />
      </Dialog>
    </div>
  );
}

export function Trigger() {
  return <Dialog trigger={<Card variant="surface">outside the layer</Card>} title="Backup" />;
}
