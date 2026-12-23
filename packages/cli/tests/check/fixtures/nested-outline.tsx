import { BentoGrid, Card, Dialog, Input, Table, WellCard, WellCardPanel } from '@caustic-ui/react';

function Rows() {
  return <Table variant="outline" columns={[]} rows={[]} />;
}

export function Bad({ dense }: { dense: boolean }) {
  return (
    <div>
      <Card variant="outline">
        <Input variant="outline" aria-label="Path" />
        <Rows />
      </Card>
      <div className="rounded-md border border-border-subtle p-card">
        <p>One level</p>
        <div className={dense ? 'border p-popover' : 'inset-ring p-card'}>
          <p>Both branches draw a line</p>
        </div>
      </div>
      <BentoGrid>
        <Card variant="outline">line on the tray, line on the tile</Card>
      </BentoGrid>
    </div>
  );
}

export function Good({ look, open }: { look: 'outline' | 'soft'; open: boolean }) {
  return (
    <div>
      <Card variant="outline">
        <Input aria-label="Path" />
        <Input variant={look} aria-label="Runtime" />
        <Input variant={open ? 'outline' : 'soft'} aria-label="One side only" />
      </Card>
      <Card>
        <Input variant="outline" aria-label="Path" />
      </Card>
      <WellCard>
        <WellCardPanel>
          <Input variant="outline" aria-label="A fill sits between the two lines" />
        </WellCardPanel>
      </WellCard>
      <Card variant="outline">
        <Dialog open title="Backup">
          <Input variant="outline" aria-label="Another layer" />
        </Dialog>
      </Card>
      <div className="border p-card">
        <p>Text</p>
        <div className="border-t pt-divider">a rule, not a box</div>
      </div>
      <figure className="rounded-lg border">
        <div className="flex justify-center bg-bg-sunken p-card">
          <div className="rounded-md border p-card">
            <p>A filled stage</p>
            <p>separates the two lines</p>
          </div>
        </div>
      </figure>
    </div>
  );
}
