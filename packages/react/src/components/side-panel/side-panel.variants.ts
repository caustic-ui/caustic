import { cva } from 'class-variance-authority';
import { radiusClass, shadowClass, type Radius, type Shadow } from '../../lib/common-props.ts';
import type { VariantFn } from '../../lib/cva-types.ts';

/** Density of the header and footer. */
export type SidePanelSize = 'xs' | 'sm' | 'md' | 'lg';

/** The default width as the --side-panel-w token (studio.pane-w, 352). An explicit width (resized or given) overrides it inline. */
export const sidePanelWidthClass = '[--side-panel-w:var(--cs-studio-pane-w)]';

type SidePanelVariantAxes = {
  placement?: 'start' | 'end';
  attached?: boolean;
  frame?: boolean;
  radius?: Radius;
  shadow?: Shadow;
};

/**
 * The root surface (elevation, colour) and structural props:
 *   attached        false (default): the panel floats inset from the stage, radius md and shadow-edge when flat. true: the panel is flush
 *                   with the wall, no radius, no shadow, one 1px hairline (border) on the edge facing the stage.
 *   frame           true: the panel is part of an inset shell's frame: bg-sunken like the frame, flush with the wall, no radius, no
 *                   shadow and no hairline on the stage edge. The focus offset follows the sunken fill.
 *   shadow          none (default), sm, md or lg; an explicit value wins over the flat edge.
 * An explicit radius overrides the default: tailwind-merge in cn keeps the later class. The ring of an avatar presence
 * dot inside takes the panel fill (--cs-focus-offset).
 */
export const sidePanelVariants: VariantFn<SidePanelVariantAxes> = cva(
  [
    'relative flex min-h-0 flex-none flex-col self-stretch font-ui text-text',
    // The width eases on open and close only: a drag or a key step (data-resizing) moves it at once.
    'transition-[width,visibility,opacity] duration-base ease-standard data-[resizing]:transition-none',
  ],
  {
    variants: {
      placement: { start: '', end: '' },
      attached: { true: 'rounded-none', false: 'rounded-md' },
      frame: {
        true: 'bg-bg-sunken [--cs-focus-offset:var(--color-bg-sunken)]',
        false: 'bg-surface [--cs-focus-offset:var(--color-surface)]',
      },
      radius: radiusClass,
      shadow: shadowClass,
    },
    compoundVariants: [
      // Resting panel: whisper-quiet 1px inside hairline when flat (shadow none).
      { attached: false, frame: false, shadow: 'none', className: 'shadow-edge' },
      { frame: true, className: 'rounded-none' },
      // Attached: the hairline on the edge that faces the stage.
      {
        attached: true,
        frame: false,
        placement: 'start',
        className: 'border-r border-border-subtle',
      },
      {
        attached: true,
        frame: false,
        placement: 'end',
        className: 'border-l border-border-subtle',
      },
    ],
    defaultVariants: { placement: 'start', attached: false, frame: false, shadow: 'none' },
  },
);

type SidePanelHeaderVariantAxes = { dividers?: boolean; size?: 'xs' | 'sm' | 'md' | 'lg' };

/**
 * Header row. size steps its height and the title (md = control-2xl 48 / title-sm, the former default). The component passes
 * dividers only once the body has scrolled, so the hairline never doubles a first row's own line at rest.
 */
export const sidePanelHeaderVariants: VariantFn<SidePanelHeaderVariantAxes> = cva(
  'group/side-panel-header flex flex-none items-center gap-header-items border-b px-panel transition-colors duration-quick ease-standard',
  {
    variants: {
      dividers: { true: 'border-border-subtle', false: 'border-transparent' },
      size: {
        xs: 'min-h-control-lg py-step-8',
        sm: 'min-h-control-xl py-step-12',
        md: 'min-h-control-2xl py-step-16',
        lg: 'min-h-56 py-step-24',
      },
    },
    defaultVariants: { dividers: true, size: 'md' },
  },
);

type SidePanelTitleVariantAxes = { size?: 'xs' | 'sm' | 'md' | 'lg' };

export const sidePanelTitleVariants: VariantFn<SidePanelTitleVariantAxes> = cva(
  'min-w-0 flex-1 truncate font-ui text-balance text-text',
  {
    variants: {
      size: {
        xs: 'text-body font-medium',
        sm: 'text-body font-medium',
        md: 'text-title-sm font-medium',
        lg: 'text-title font-normal',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type SidePanelFooterVariantAxes = { dividers?: boolean; size?: 'xs' | 'sm' | 'md' | 'lg' };

/** Footer row under a hairline. md and lg keep the divider role (24) around the line; xs and sm are the dense steps. */
export const sidePanelFooterVariants: VariantFn<SidePanelFooterVariantAxes> = cva(
  'flex flex-none items-center gap-buttons border-t px-panel',
  {
    variants: {
      dividers: { true: 'border-border-subtle', false: 'border-transparent' },
      size: { xs: 'py-step-8', sm: 'py-step-12', md: 'py-divider', lg: 'py-divider' },
    },
    defaultVariants: { dividers: true, size: 'md' },
  },
);
