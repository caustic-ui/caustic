// Fixture: how the harness renders the cases and the documented examples.
import { ChevronDown, Plus, Share, Trash2 } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from './button.tsx';

export const fixture: Fixture = defineFixture({
  id: 'button',
  // Every spec axis (tone, variant, radius, size) and the boolean props pass through, so the Playground drives the component.
  render: (props) => (
    <Button iconStart={<Plus />} {...props}>
      Publish
    </Button>
  ),
  examples: {
    variants: () => (
      <div className="flex flex-wrap items-center gap-8">
        <Button>Publish</Button>
        <Button variant="soft">Duplicate</Button>
        <Button variant="outline">Export</Button>
        <Button variant="ghost">Cancel</Button>
        <Button tone="danger" iconStart={<Trash2 />}>
          Delete
        </Button>
        <Button tone="danger" variant="soft" iconStart={<Trash2 />}>
          Delete
        </Button>
      </div>
    ),
    sizes: () => (
      <>
        <div className="flex flex-wrap items-center gap-8">
          <Button size="xs">Run</Button>
          <Button size="sm">Run</Button>
          <Button>Run</Button>
          <Button size="lg">Run agent</Button>
        </div>
        <div className="flex flex-wrap items-center gap-8">
          <Button loading>Exporting</Button>
          <Button variant="soft" disabled>
            Disabled
          </Button>
          <Button iconStart={<Share />}>Share</Button>
          <Button variant="soft" radius="md" iconEnd={<ChevronDown />}>
            Squircle soft
          </Button>
        </div>
      </>
    ),
    // A ghost button has no face at rest, so its label takes the edge of the text above it (start) or of the row (end).
    inset: () => (
      <div className="grid w-320 gap-blocks rounded-md bg-surface p-card font-ui text-body text-text">
        <p className="text-pretty">Three people can edit this file.</p>
        <Button variant="ghost" inset="start" className="justify-self-start">
          Manage access
        </Button>
        <div className="flex items-center justify-between">
          <span>Version history</span>
          <Button variant="ghost" size="sm" inset="end">
            Show all
          </Button>
        </div>
      </div>
    ),
  },
});
