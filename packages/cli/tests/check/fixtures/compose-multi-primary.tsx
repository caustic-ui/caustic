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

export function Branches({ step, ready, next }: { step: 'a' | 'b' | 'c'; ready: boolean; next: () => boolean }) {
  return (
    <Dialog open>
      <section>
        {step === 'a' && <Button>A</Button>}
        {step !== 'a' && <Button>B</Button>}
      </section>
      <section>
        {ready && <Button>Next</Button>}
        {!ready && <Button>Back</Button>}
      </section>
      <section>
        {ready ? <Button>Next</Button> : null}
        {ready ? null : <Button>Back</Button>}
      </section>
      <section>
        {!(step === 'a') ? null : <Button>Again</Button>}
        {step !== 'a' ? <Button>Other</Button> : null}
      </section>
      <section>
        {ready && step === 'a' && <Button>Go</Button>}
        {step === 'b' && <Button>Stop</Button>}
      </section>
      <section>
        {ready && <Button>One</Button>}
        {ready && <Button>Two</Button>}
      </section>
      <section>
        {step !== 'a' && <Button>Not a</Button>}
        {step !== 'b' && <Button>Not b</Button>}
      </section>
      <section>
        {step !== 'a' && <Button>Not a</Button>}
        {step === 'b' && <Button>Is b</Button>}
      </section>
      <section>
        {step === 'a' && <Button>First</Button>}
        {step === 'b' && <Button>Second</Button>}
        {step === 'a' && <Button>Third</Button>}
      </section>
      <section>
        {next() && <Button>Call</Button>}
        {!next() && <Button>Other</Button>}
      </section>
    </Dialog>
  );
}

export function Choices({ step, count }: { step: 'source' | 'previewing' | 'confirm'; count: number }) {
  return (
    <Dialog open>
      <section>
        {step === 'confirm' && <Button>Allow</Button>}
        {(step === 'source' || step === 'previewing') && <Button>Preview</Button>}
      </section>
      <section>
        {step === 'source' || step === 'previewing' ? null : <Button>Allow</Button>}
        {step === 'source' && <Button>Preview</Button>}
      </section>
      <section>
        {step === 'confirm' && <Button>Allow</Button>}
        {(step === 'source' || step === 'confirm') && <Button>Preview</Button>}
      </section>
      <section>
        {step === 'confirm' && <Button>Allow</Button>}
        {(step === 'source' || count > 0) && <Button>Preview</Button>}
      </section>
    </Dialog>
  );
}

export function Lists({ items }: { items: { id: string; main: boolean }[] }) {
  return (
    <Dialog open>
      <footer>{items.map((i) => (i.main ? <Button key={i.id}>Apply</Button> : <Button key={i.id} variant="soft">Skip</Button>))}</footer>
      <footer>{items.map((i) => (i.main ? <Button key={i.id}>Apply</Button> : <Button key={i.id}>Skip</Button>))}</footer>
    </Dialog>
  );
}
