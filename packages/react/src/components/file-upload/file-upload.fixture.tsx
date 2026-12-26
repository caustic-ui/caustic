import { defined } from '../../lib/defined.ts';
import { defineFixture, labelFrom, type Fixture } from '../../lib/fixture.ts';
import { FileUpload, type FileUploadItem } from './file-upload.tsx';

const rows: Record<FileUploadItem['status'], FileUploadItem> = {
  uploading: {
    id: 'u1',
    name: 'hero-photo.avif',
    status: 'uploading',
    progress: 64,
    description: '2.6 of 4.1 MB, 4s left',
  },
  done: { id: 'd1', name: 'brand-guidelines.pdf', status: 'done', description: '1.2 MB, Uploaded' },
  warning: {
    id: 'w1',
    name: 'pitch-deck.pdf',
    status: 'warning',
    description: 'Uploaded, 2 fonts were replaced.',
  },
  error: {
    id: 'e1',
    name: 'export-final-final.fig',
    status: 'error',
    description: '72 MB is over the 50 MB limit.',
  },
};
const hint = 'PNG, SVG, PDF or Figma file, up to 50 MB';

export const fixture: Fixture = defineFixture({
  id: 'file-upload',
  render: (props: { status?: FileUploadItem['status'] } & Record<string, unknown>) => {
    // `status` is the row-status axis: the generated cases render one row of that status.
    const { status = 'done', uploadingLabel, ...rest } = props;
    return (
      <FileUpload
        hint={hint}
        files={[rows[status]]}
        {...rest}
        {...defined({ uploadingLabel: labelFrom(uploadingLabel) })}
      />
    );
  },
  examples: {
    'file-upload': () => (
      <div className="grid w-full max-w-[calc(var(--cs-size-dialog-md)+var(--spacing-control-xl))] gap-16">
        <FileUpload
          label="Drop files or"
          hint={hint}
          files={[rows.uploading, rows.done, rows.warning, rows.error]}
        />
      </div>
    ),
  },
});
