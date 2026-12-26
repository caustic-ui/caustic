import { defineEntry, type CatalogEntryInput } from '../../schema/catalog.schema.ts';

export const entry: CatalogEntryInput = defineEntry({
  id: 'file-upload',
  intent:
    'Collect files through a drop zone and list each one with its upload progress, completion or failure.',
  keywords: [
    'dropzone',
    'drag and drop',
    'attachment',
    'uploader',
    'file picker',
    'attach files',
    'upload queue',
  ],
  pairs: ['field', 'dialog', 'button', 'progress'],
  consider: [{ id: 'composer', when: 'files are attached to a message for the agent' }],
  guidance: [
    'It reports the chosen files; the app uploads them and feeds back each row with its status and progress.',
    'Write the allowed formats and size limit inside the drop zone; a failed row says why and offers Remove.',
  ],
  category: 'form',
  jobs: ['add-file'],
  labelRequired: true,
  props: {
    gap: 'Space between the dropzone and the list: auto 16, none 0, xs 4, sm 8, md 12, lg 16, xl 24.',
    files:
      'Rows: { id, name, status: "uploading" | "done" | "warning" | "error", progress?: number (0–100), description?: ReactNode, icon?: ReactNode }.',
    label: 'Text before the accent "browse" word. Default: none.',
    browseLabel: 'The accent word, which says where to press. Defaults to "browse".',
    uploadingLabel:
      'Accessible name of the progress bar of a row: (name) => string. Defaults to "Uploading <name>".',
    cancelLabel:
      'Accessible name of the row action while the file uploads. Defaults to "Cancel upload".',
    removeLabel:
      'Row action of a finished or failed file: an accessible name, and the text of the button on a failed row. Defaults to "Remove".',
    hint: 'Allowed formats and maximum size, written inside the dropzone.',
    accept: 'Native accept list for the picker.',
    multiple: 'Allow several files.',
    disabled: 'Blocks the picker and drops; disabled fill, edge and text.',
    dragOver:
      'Forces the drag-over look. Set internally while a file is dragged over the zone; may be controlled for tests.',
  },
  events: {
    onFilesSelected: 'files are dropped on the zone or chosen in the picker',
    onRemove:
      'a row action is pressed; the payload is the row id (cancel while uploading, remove otherwise)',
  },
  variants: {
    status:
      'Row status, a ROW prop (FileUploadItem.status), never a container prop: each row takes its own (warning = uploaded with a caveat). The fixture renders one row of the chosen status.',
  },
  docs: {
    keyboard: {
      Enter: 'open the file picker (dropzone focused)',
      Space: 'open the file picker (dropzone focused)',
    },
    pointer: [
      'pressing the dropzone, or its "browse" word, opens the picker',
      'dragging files over the dropzone shows the drag-over look; dropping reports them through onFilesSelected',
      'pressing a row action reports its id through onRemove',
    ],
    a11yNotes: [
      'The dropzone is a button (role, tabindex 0, Enter and Space) backed by a visually hidden file input; dragging is an enhancement, never the only path.',
      'The progress bar carries aria-valuenow (Progress); the meta line carries the text equivalent.',
      'An error row names the reason in its meta line and keeps a Remove action; colour is not the only signal (file-x icon and text).',
    ],
  },
});
