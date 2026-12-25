import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Info } from '../../icons/index.ts';
import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { LoadingIndicator } from '../loading-indicator/loading-indicator.tsx';
import { Progress } from '../progress/progress.tsx';
import { Skeleton } from '../skeleton/skeleton.tsx';
import { Alert } from './alert.tsx';

export const fixture: Fixture = defineFixture({
  id: 'alert',
  render: (props) => (
    <div className="w-384">
      <Alert dismissLabel="Dismiss" {...props}>
        <b>2 tokens fail AA in dark.</b> text/tertiary on surface is 3.9 to 1.
      </Alert>
    </div>
  ),
  examples: {
    // All four status tones in the default variant: surface, status edge, text ink, status icon.
    'alert-tones': () => (
      <>
        <Alert tone="info">Theme changes apply to all 3 themes.</Alert>
        <Alert tone="success">
          <b>Published v2.4.</b> 42 pairs still meet AA.
        </Alert>
        <Alert tone="warning">
          <b>2 tokens fail AA in dark.</b> text/tertiary on surface is 3.9 to 1.
        </Alert>
        <Alert tone="danger">
          <b>Export failed.</b> The token file could not be written.
        </Alert>
      </>
    ),
    // A notice: a bold lead-in, one sentence, an info button after it, actions and a dismiss. Alert covers what a separate notice card did.
    'alert-notice': () => (
      <>
        <Alert tone="info" dismissible dismissLabel="Dismiss" actions={[{ label: 'Open review' }]}>
          <b>2 plugins are waiting for review.</b> They do not run until you approve them.{' '}
          <IconButton size="xs" variant="ghost" label="Why do they wait?">
            <Info aria-hidden />
          </IconButton>
        </Alert>
        <Alert
          tone="warning"
          actions={[{ label: 'Try again' }, { label: 'Start in safe mode', primary: true }]}
        >
          <b>The app failed to start 3 times.</b> Start in safe mode to turn plugins off and find
          the cause.
        </Alert>
      </>
    ),
    // The actions do not fit beside the message, so they go under it. The dismiss button stays on the first line.
    narrow: () => (
      <div className="grid w-full max-w-popover-md gap-16">
        <Alert
          tone="warning"
          actions={[{ label: 'Try again' }, { label: 'Safe mode', primary: true }]}
        >
          <b>The app failed to start 3 times.</b> Safe mode turns plugins off.
        </Alert>
        <Alert tone="info" dismissible dismissLabel="Dismiss" actions={[{ label: 'Open review' }]}>
          <b>2 plugins are waiting.</b> They do not run until you approve them.
        </Alert>
      </div>
    ),
    // soft: matte tinted status wash without a border.
    'alert-soft': () => (
      <>
        <Alert variant="soft" tone="success">
          Saved to 3 devices.
        </Alert>
        <Alert variant="soft" tone="danger" actions={[{ label: 'Retry' }]}>
          Could not reach the computer.
        </Alert>
        <Alert variant="soft" tone="warning" size="sm">
          Key expires in 3 days.
        </Alert>
        <Alert variant="soft" tone="neutral" size="xs">
          Nothing to review yet.
        </Alert>
      </>
    ),
    // A soft button in the message is one step apart from the wash it lies on, as the buttons from actions are.
    'alert-soft-button': () => (
      <>
        {(['neutral', 'success', 'warning', 'danger', 'info'] as const).map((tone) => (
          <Alert key={tone} tone={tone}>
            <div className="grid justify-items-start gap-8">
              Three files were left out of the import.
              <Button variant="soft" size="xs">
                Show files
              </Button>
            </div>
          </Alert>
        ))}
      </>
    ),
    // Dismiss sits at the right, vertically centred on the whole alert, in every variant and size, with or without actions.
    'alert-dismissible': () => (
      <>
        <Alert tone="info" dismissible dismissLabel="Dismiss" actions={[{ label: 'Learn more' }]}>
          <b>New:</b> themes can now inherit from another theme.
        </Alert>
        <Alert
          tone="warning"
          variant="soft"
          dismissible
          dismissLabel="Dismiss"
          actions={[{ label: 'Compare plans' }, { label: 'Upgrade', primary: true }]}
        >
          Your trial ends in 3 days. Projects stay read-only after that.
        </Alert>
        <Alert tone="success" size="sm" dismissible dismissLabel="Dismiss">
          Published v2.4 to orbit-pay.caustic.app.
        </Alert>
        <Alert tone="danger" size="xs" dismissible dismissLabel="Dismiss">
          Anthropic is not responding.
        </Alert>
        <Alert tone="info" dismissible dismissLabel="Dismiss">
          <b>Themes can inherit.</b> A child theme overrides only the tokens it sets; everything
          else follows its parent, so a change to the parent reaches every child at once.
        </Alert>
      </>
    ),
    feedback: () => (
      <>
        <Alert
          tone="warning"
          action={
            <Button variant="ghost" size="xs">
              Fix
            </Button>
          }
        >
          <b>2 tokens fail AA in dark.</b> text/tertiary on surface is 3.9 to 1.
        </Alert>
        <Alert tone="info">Theme changes apply to all 3 themes.</Alert>
        <div className="flex flex-col gap-8">
          <Progress aria-label="Upload" value={64} />
          <LoadingIndicator label="Processing" />
          <Progress aria-label="Done" value={100} />
        </div>
        <div className="flex flex-nowrap items-center gap-10">
          <Skeleton width={32} height={32} radius="md" />
          <div className="flex flex-1 flex-col gap-6">
            <Skeleton height={10} width="70%" />
            <Skeleton height={10} width="45%" />
          </div>
        </div>
      </>
    ),
  },
});
