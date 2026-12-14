import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Badge } from '../badge/badge.tsx';
import { AspectFrame, AspectFrameOverlay } from './aspect-frame.tsx';

function PreviewArtwork() {
  return (
    <svg viewBox="0 0 640 360" aria-hidden className="bg-surface-muted text-border-strong">
      <rect x="48" y="48" width="224" height="144" rx="12" className="fill-surface" />
      <rect x="296" y="48" width="296" height="64" rx="12" className="fill-surface" />
      <rect x="296" y="128" width="296" height="184" rx="12" className="fill-surface" />
      <rect x="48" y="216" width="224" height="96" rx="12" className="fill-surface" />
    </svg>
  );
}

export const fixture: Fixture = defineFixture({
  id: 'aspect-frame',
  frame: (children) => <div className="w-full max-w-dialog-md">{children}</div>,
  render: (props) => {
    const ratioLabel =
      typeof props.ratio === 'string' && props.ratio.length > 0
        ? props.ratio.replace('/', ':')
        : '16:9';
    return (
      <AspectFrame {...props}>
        <PreviewArtwork />
        <AspectFrameOverlay placement="top-start">
          <Badge variant="soft">Preview</Badge>
        </AspectFrameOverlay>
        <AspectFrameOverlay placement="bottom-end">
          <Badge variant="outline">{ratioLabel}</Badge>
        </AspectFrameOverlay>
      </AspectFrame>
    );
  },
  examples: {
    framedAndRatios: () => (
      <div className="grid w-full grid-cols-1 gap-16 min-[640px]:grid-cols-2">
        <AspectFrame ratio="4/3" framed>
          <PreviewArtwork />
          <AspectFrameOverlay placement="top-start">
            <Badge variant="soft">4:3 framed</Badge>
          </AspectFrameOverlay>
        </AspectFrame>
        <AspectFrame ratio="1/1" fit="contain" radius="xl" framed>
          <PreviewArtwork />
          <AspectFrameOverlay placement="center">
            <Badge variant="outline">1:1 contain</Badge>
          </AspectFrameOverlay>
        </AspectFrame>
      </div>
    ),
  },
});
