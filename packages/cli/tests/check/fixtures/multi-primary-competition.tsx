import { Button, Dialog, IconButton } from '@caustic-ui/react';
import { Plus } from '@caustic-ui/react/icons';

export function Toolbar({ editing }: { editing: boolean }) {
  return (
    <div className="flex gap-8">
      <Button>Save</Button>
      <div className="flex gap-8">
        <IconButton variant="solid" aria-label="Add">
          <Plus />
        </IconButton>
      </div>
      {editing ? <Button>Done</Button> : <Button variant="ghost">Edit</Button>}
      <Button variant="soft">Share</Button>
      <Button tone="danger">Delete</Button>
      <Dialog open>
        <Button>Confirm</Button>
      </Dialog>
    </div>
  );
}

export function Single() {
  return (
    <div className="flex gap-8">
      <Button>Only primary</Button>
      <Button variant="ghost">Cancel</Button>
    </div>
  );
}

export function Steps({ step, ready }: { step: 'a' | 'b'; ready: boolean }) {
  return (
    <div className="flex gap-8">
      {step === 'a' && <Button>Next</Button>}
      {step !== 'a' && <Button>Confirm</Button>}
      {ready ? null : <Button variant="soft">Wait</Button>}
    </div>
  );
}

export function NotExclusive({ step }: { step: 'a' | 'b' | 'c' }) {
  return (
    <div className="flex gap-8">
      {step !== 'a' && <Button>Not a</Button>}
      {step !== 'b' && <Button>Not b</Button>}
    </div>
  );
}

export function PicksOne({ steps }: { steps: { id: string; main: boolean }[] }) {
  return (
    <div className="flex gap-8">
      {steps.map((step) => {
        if (!step.main) return <Button key={step.id} variant="soft">Remove</Button>;
        return <Button key={step.id}>Fix</Button>;
      })}
    </div>
  );
}

export function OnePerRow({ rows }: { rows: { id: string; open: boolean }[] }) {
  return (
    <ul>
      {rows.map((row) => {
        if (!row.open) return null;
        return <li key={row.id}><Button>Connect</Button></li>;
      })}
    </ul>
  );
}
