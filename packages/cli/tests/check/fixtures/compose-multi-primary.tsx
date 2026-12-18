import { Button, Card, CardFooter, Dialog, DialogFooter } from '@caustic-ui/react';

export function Emphasis({ editing }: { editing: boolean }) {
  return (
    <div className="grid gap-16">
      <Card>
        <CardFooter>
          <Button>Save</Button>
          <Button>Publish</Button>
        </CardFooter>
      </Card>
      <Dialog open>
        <DialogFooter>
          <Button variant="solid">Confirm</Button>
          <Button variant="solid" tone="info">Notify</Button>
        </DialogFooter>
      </Dialog>
      <header>
        <Button>New</Button>
        <Button variant="solid">Import</Button>
      </header>
      <section>
        <Button>Primary</Button>
        {editing ? <Button>Save</Button> : <Button>Edit</Button>}
      </section>
      <footer>
        {editing ? (
          <>
            <Button>Save</Button>
            <Button>Ship</Button>
          </>
        ) : (
          <Button>Edit</Button>
        )}
      </footer>
      <Card>
        <CardFooter>
          {editing ? <Button>Save</Button> : <Button>Edit</Button>}
        </CardFooter>
      </Card>
      <Dialog open>
        <DialogFooter>
          <Button variant="ghost">Cancel</Button>
          <Button tone="danger" variant="solid">Delete</Button>
          <Button variant="solid">Archive</Button>
        </DialogFooter>
      </Dialog>
      <section>
        <header>
          <Button>Header Primary</Button>
        </header>
        <Card>
          <CardFooter>
            <Button>Footer Primary</Button>
          </CardFooter>
        </Card>
      </section>
    </div>
  );
}

export function Wizard({ step, phase }: { step: 'a' | 'b' | 'c'; phase: { kind: 'input' | 'done' } }) {
  return (
    <Dialog open>
      <DialogFooter>
        {step === 'a' ? <Button>Next</Button> : null}
        {step === 'b' ? <Button>Review</Button> : null}
        {'c' === step && <Button>Finish</Button>}
      </DialogFooter>
      <footer>
        {phase.kind === 'input' && <Button>Submit</Button>}
        {phase.kind === 'done' && <Button>Close</Button>}
      </footer>
      <header>
        {step === 'a' ? <Button>One</Button> : null}
        {step === 'a' ? <Button>Two</Button> : null}
      </header>
      <section>
        {step === 'a' ? <Button>Left</Button> : null}
        {phase.kind === 'done' ? <Button>Right</Button> : null}
      </section>
    </Dialog>
  );
}
