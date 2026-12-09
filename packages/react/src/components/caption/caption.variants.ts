import { cva } from 'class-variance-authority';
import type { VariantFn } from '../../lib/cva-types.ts';

type CaptionVariantAxes = { size?: 'sm' | 'md'; muted?: boolean; maxWidth?: boolean };

// The description paragraph (FOUNDATION 글자, 설명은 text-secondary, 메타는 text-tertiary). A caption has no margin of its own:
// the parent spaces it with gap. size sm is 13 / 18 (small), md is 14 / 20 (body). maxWidth caps the line at measure-body (60ch),
// the measure SectionHeader uses for its description.
export const captionVariants: VariantFn<CaptionVariantAxes> = cva('m-0 font-ui text-pretty', {
  variants: {
    size: { sm: 'text-small', md: 'text-body' },
    muted: { true: 'text-text-tertiary', false: 'text-text-secondary' },
    maxWidth: { true: 'max-w-measure-body', false: '' },
  },
  defaultVariants: { size: 'md', muted: false, maxWidth: false },
});
