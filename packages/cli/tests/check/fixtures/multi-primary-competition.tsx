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
