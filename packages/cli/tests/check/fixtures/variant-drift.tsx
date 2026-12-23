import { Alert, Button, Card, CardFooter, Input } from '@caustic-ui/react';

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
