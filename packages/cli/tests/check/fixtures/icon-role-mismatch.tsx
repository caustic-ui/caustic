import { Button, Card, cn } from '@caustic-ui/react';
import { Check, File, Folder, Plus, Search } from '@caustic-ui/react/icons';

export function Caught() {
  return (
    <Card>
      <p className="text-body text-text">
        <File className="size-icon-xs" /> On the icon
      </p>
      <div className="flex items-center gap-icon-text">
        <Folder className="size-16 shrink-0" />
        <span className="text-prose">Size as a number</span>
      </div>
      <div className="flex items-center gap-icon-text text-small">
        <Search size={20} />
        Size as a prop
      </div>
      <span className="inline-flex items-center gap-icon-text text-caption [&_svg]:size-icon-md">
        <Plus />
        Size on the row
      </span>
      <div className="flex items-start gap-icon-text">
        <span className="inline-flex h-lh items-center">
          <Check className="size-icon-lg" />
        </span>
        <div className="grid gap-title-desc">
          <span className="text-body">In a box one line high</span>
          <span className="text-small">Description</span>
        </div>
      </div>
      <button type="button" className="flex text-body">
        <Plus className="size-icon-only-body" />
        Label with the size of a button without one
      </button>
    </Card>
  );
}

export function Passes({ big, name }: { big: boolean; name: string }) {
  return (
    <Card>
      <p className="text-body">
        <File className="size-icon-body" /> By role
      </p>
      <p className="text-body">
        <File className="size-icon-md" /> The step the role takes
      </p>
      <div className="flex gap-icon-text">
        <Folder className="size-icon-body" />
        <span className="text-body">Label</span>
        <span className="text-caption">Meta</span>
      </div>
      <div className="flex gap-icon-text text-body">
        <Folder className={big ? 'size-icon-lg' : 'size-icon-xs'} />
        Conditional size
      </div>
      <div className={cn('flex gap-icon-text', big && 'text-prose')}>
        <Folder className="size-icon-xs" />
        Conditional role
      </div>
      <div className="flex gap-icon-text">
        <Folder className="size-icon-xs" />
        No role in this file
      </div>
      <div className="flex gap-icon-text text-body">
        <Folder className="size-icon-xs" />
        {name}
      </div>
      <div className="flex gap-icon-text text-body">
        <Folder className="size-icon-xs wide:size-icon-lg" />
        Size per breakpoint
      </div>
      <div className="flex gap-icon-text text-body">
        <Folder />
        No size
      </div>
      <Button>
        <Plus className="size-icon-xs" />
        In a component
      </Button>
      <div className="grid justify-items-center text-body">
        <Folder className="size-icon-xl" />
        Above the text
      </div>
      <div className="flex gap-media-text text-body">
        <span className="grid size-card-tile place-items-center rounded-md bg-surface-muted">
          <Folder className="size-card-glyph" />
        </span>
        The face of an object
      </div>
      <button type="button" aria-label="Search" className="text-body">
        <Search className="size-icon-only-body" />
      </button>
      <header className="flex items-start gap-media-text">
        <span className="inline-flex size-24 items-center justify-center">
          <Folder className="size-icon-xl" />
        </span>
        <div className="grid gap-title-desc">
          <h3 className="text-body">The media slot of a block</h3>
          <p className="text-small">Description</p>
        </div>
      </header>
    </Card>
  );
}

export function SlotBesideOneLine() {
  return (
    <div className="flex items-center gap-icon-text">
      <span className="inline-flex size-24 items-center justify-center">
        <Folder className="size-icon-xl" />
      </span>
      <span className="text-body">One line is a label</span>
    </div>
  );
}
