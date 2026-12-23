import {
  CATEGORY_KINDS,
  Eye,
  Grid3x3,
  Info,
  KindGlyph,
  Link,
  Lock,
  Ellipsis,
  Redo2,
  Scan,
  Undo2,
} from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Tooltip } from '../tooltip/tooltip.tsx';
import { IconButton } from './icon-button.tsx';

export const fixture: Fixture = defineFixture({
  id: 'icon-button',
  render: (props) => (
    <IconButton label="Undo" {...props}>
      <Undo2 />
    </IconButton>
  ),
  examples: {
    toolbar: () => (
      <div className="grid place-items-center gap-12 rounded-md bg-bg-sunken p-16 pt-40">
        <Tooltip content="Undo" shortcut="⌘Z" inline defaultOpen>
          <div className="relative mt-4 flex gap-2">
            <IconButton label="Undo">
              <Undo2 />
            </IconButton>
            <IconButton label="Redo">
              <Redo2 />
            </IconButton>
            <IconButton label="Grid" size="md" defaultPressed>
              <Grid3x3 />
            </IconButton>
            <IconButton label="Visibility">
              <Eye />
            </IconButton>
            <IconButton label="Lock">
              <Lock />
            </IconButton>
            <IconButton label="More">
              <Ellipsis />
            </IconButton>
          </div>
        </Tooltip>
      </div>
    ),
    // Toggles at their default size sm (28px): off (on the neutral well) and on (inverted), and a disabled pair. Inspector rows pass size="xs".
    'icon-toggle-states': () => (
      <div className="flex items-center gap-12">
        <IconButton label="Lock aspect ratio" pressed={false}>
          <Link />
        </IconButton>
        <IconButton label="Lock aspect ratio" pressed>
          <Link />
        </IconButton>
        <IconButton label="Independent corners" pressed={false}>
          <Scan />
        </IconButton>
        <IconButton label="Independent corners" pressed>
          <Scan />
        </IconButton>
        <IconButton label="Lock aspect ratio" pressed={false} disabled>
          <Link />
        </IconButton>
        <IconButton label="Lock aspect ratio" pressed disabled>
          <Link />
        </IconButton>
      </div>
    ),
    // An info IconButton beside a label. The Tooltip opens on hover and on keyboard focus and describes the button.
    'info-help': () => (
      <div className="grid justify-items-start gap-12 text-body text-text">
        <span className="inline-flex items-center gap-4">
          Auto-save
          <Tooltip content="Saves the draft every few seconds." inline defaultOpen side="right">
            <IconButton label="About auto-save" size="xs">
              <Info />
            </IconButton>
          </Tooltip>
        </span>
      </div>
    ),
    // The kind glyph on a soft, outline or solid face; the tone picks the colour.
    'kind-glyph-buttons': () => (
      <div className="grid gap-12">
        <div className="flex items-center gap-8">
          {CATEGORY_KINDS.map((kind) => (
            <IconButton key={kind} label={kind} variant="soft" size="sm">
              <KindGlyph kind={kind} size="md" colored={false} />
            </IconButton>
          ))}
        </div>
        <div className="flex items-center gap-8">
          {CATEGORY_KINDS.map((kind) => (
            <IconButton key={kind} label={kind} variant="outline" size="sm">
              <KindGlyph kind={kind} size="md" colored={false} />
            </IconButton>
          ))}
        </div>
        <div className="flex items-center gap-8">
          {CATEGORY_KINDS.map((kind) => (
            <IconButton key={kind} label={kind} variant="solid" tone="info" size="sm">
              <KindGlyph kind={kind} size="md" colored={false} />
            </IconButton>
          ))}
        </div>
      </div>
    ),
    // The glyph of a ghost icon button takes the edge of the panel: start before the title, end after it.
    inset: () => (
      <div className="grid w-320 gap-blocks rounded-md bg-surface p-card font-ui text-body text-text">
        <div className="flex items-center gap-header-items">
          <IconButton label="Undo" inset="start">
            <Undo2 />
          </IconButton>
          <span className="flex-1 font-medium">History</span>
          <IconButton label="More" inset="end">
            <Ellipsis />
          </IconButton>
        </div>
        <p className="text-pretty">Every change to this file, newest first.</p>
      </div>
    ),
  },
});
