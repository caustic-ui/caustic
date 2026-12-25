import { FileText, Folder, Package, Settings, Trash2 } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Badge } from '../badge/badge.tsx';
import { ListRowButton } from './list-row-button.tsx';

export const fixture: Fixture = defineFixture({
  id: 'list-row-button',
  // Every spec axis and boolean prop passes through, so the Playground drives the row (danger, variant, size, radius, selected, disabled).
  render: (props) => (
    <ListRowButton icon={<Package />} meta="12 packages" chevron {...props}>
      Dependencies
    </ListRowButton>
  ),
  examples: {
    // The rows touch the sides of the scroll box, so their focus band is inside their edge.
    'in-scroll': () => (
      <div className="grid h-160 w-260 content-start overflow-y-auto">
        {['Downloads', 'Documents', 'Pictures', 'Projects', 'Website'].map((name) => (
          <ListRowButton key={name} icon={<Folder />}>
            {name}
          </ListRowButton>
        ))}
      </div>
    ),
    // A lead wider than an icon keeps the reading order: chip first, then the title.
    lead: () => (
      <div className="grid w-full max-w-[calc(var(--spacing)*320)] gap-4">
        <ListRowButton lead={<Badge>Draft</Badge>}>Release notes</ListRowButton>
      </div>
    ),
    'list-row-button': () => (
      <div className="grid w-full max-w-[calc(var(--spacing)*320)] gap-4">
        <ListRowButton icon={<Folder />}>Files</ListRowButton>
        <ListRowButton icon={<Package />} meta="12 packages" chevron>
          Dependencies
        </ListRowButton>
        <ListRowButton icon={<FileText />} value="v2.1">
          Changelog
        </ListRowButton>
        <ListRowButton icon={<Settings />} selected chevron>
          Plugins
        </ListRowButton>
      </div>
    ),
    // The title and the meta each stay on one line and truncate.
    'long-text': () => (
      <div className="grid w-full max-w-[calc(var(--spacing)*320)] gap-4">
        <ListRowButton icon={<FileText />}>
          Notes from the review of the import screen and its empty states
        </ListRowButton>
        <ListRowButton
          icon={<FileText />}
          meta="Edited in the workspace settings by three people"
          chevron
        >
          Import screen
        </ListRowButton>
      </div>
    ),
    'list-row-button-danger': () => (
      <div className="grid w-full max-w-[calc(var(--spacing)*320)] gap-4">
        <ListRowButton danger icon={<Trash2 />}>
          Delete workspace
        </ListRowButton>
        <ListRowButton danger variant="soft" icon={<Trash2 />}>
          Remove members
        </ListRowButton>
      </div>
    ),
  },
});
