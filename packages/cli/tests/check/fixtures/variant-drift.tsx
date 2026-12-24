import { Alert, Button, Card, CardFooter, Dialog, Input } from '@caustic-ui/react';

export function Bad({ busy }: { busy: boolean }) {
  return (
    <div>
      <footer>
        <Button>Publish</Button>
        <Button variant="soft">Save draft</Button>
        <Button variant="ghost">Cancel</Button>
      </footer>
      <section>
        <Input aria-label="Name" />
        <Input variant="outline" aria-label="Path" />
        {busy && <Input variant="ghost" aria-label="Note" />}
      </section>
    </div>
  );
}

export function Good({ step, look, ready }: { step: 'a' | 'b'; look: 'soft'; ready: boolean }) {
  return (
    <div>
      <footer>
        <Button>Publish</Button>
        <Button variant="soft">Save draft</Button>
        <Button variant="soft">Duplicate</Button>
      </footer>
      <footer>
        <Button>Next</Button>
        {step === 'a' ? <Button variant="soft">Skip</Button> : <Button variant="ghost">Back</Button>}
      </footer>
      <footer>
        <Button>Next</Button>
        {ready && <Button variant="soft">Skip</Button>}
        {!ready && <Button variant="ghost">Wait</Button>}
      </footer>
      <footer>
        <Button>Next</Button>
        <Button variant="ghost">Back</Button>
        <Button variant={look}>decided at runtime</Button>
      </footer>
      <section>
        <Button>Publish</Button>
        <Button variant="soft">Save draft</Button>
        <Card>
          <CardFooter>
            <Button variant="ghost">a band of its own</Button>
          </CardFooter>
        </Card>
        <Alert variant="outline">another component</Alert>
      </section>
    </div>
  );
}

export function Rows({ picked }: { picked: boolean }) {
  return (
    <div>
      <Dialog open title="Copy" footer={<><Button variant="outline">Copy</Button><Button>Close</Button></>}>
        <Button variant="ghost">Show all, in the body and not in the footer</Button>
      </Dialog>
      <section className="grid gap-8">
        <div className="flex gap-4">
          <Button variant={picked ? 'soft' : 'ghost'}>a row of choices</Button>
        </div>
        <div className="flex gap-4">
          <Button>Send, a row of its own</Button>
        </div>
      </section>
      <section>
        <div className="rounded-lg border p-24">
          <Button>Start</Button>
          <Button variant="outline">Connect</Button>
        </div>
        <Alert action={<Button variant="soft">Retry</Button>}>outside the box</Alert>
      </section>
      <Dialog open title="Request" footer={<><Button variant="ghost">Later</Button><Button variant="soft">Deny</Button><Button>Approve</Button></>} />
      <footer className="flex justify-between">
        <div className="flex gap-8">
          <Button variant="soft">Check again</Button>
        </div>
        <div className="flex gap-8">
          <Button variant="ghost">Cancel</Button>
          <Button>Sign in</Button>
        </div>
      </footer>
      <section className="grid gap-8">
        <div><Input aria-label="Name" /></div>
        <div><Input variant="outline" aria-label="Path" /></div>
        <div><Input variant="ghost" aria-label="Fields keep one role over all rows" /></div>
      </section>
    </div>
  );
}
