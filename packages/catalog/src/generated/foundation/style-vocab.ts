// Generated from @caustic-ui/ir — do not edit by hand.
// Canonical Layer 0 vocabulary & React foundation specs consumed by emitters to generate
// packages/react/src/lib/*.generated.ts and machine-readable IR contracts.

export const TONES = ['neutral', 'success', 'warning', 'danger', 'info'] as const;
export type Tone = (typeof TONES)[number];

export const SHADOWS = ['none', 'sm', 'md', 'lg'] as const;
export type Shadow = (typeof SHADOWS)[number];

export const VARIANTS = ['solid', 'soft', 'outline', 'ghost'] as const;
export type Variant = (typeof VARIANTS)[number];

/** Variant values kept for one alpha: they render like the value on the right, and `prop-deprecated` advises it. */
export const DEPRECATED_VARIANTS: Readonly<Record<string, string>> = { subtle: 'soft' };

/* ── Emphasis law (EL1 to EL3) ─────────────────────────────────────
   Emphasis rises by fill: ghost has none, soft a quiet one, solid is inverse ink. `outline` is not a rung; it is the
   exception for a boundary on a surface of the same lightness. A role decides the rung, in every theme. This table is the
   only place that says so: it generates the component defaults (react/src/lib/emphasis.generated.ts), the catalog
   guidance and the verdicts of `caustic check`, and gate G-5 compares it with the shipped defaults. */
export const EMPHASIS_RUNGS = ['ghost', 'soft', 'solid'] as const;
export type EmphasisRung = (typeof EMPHASIS_RUNGS)[number];

export const EMPHASIS_ROLE_IDS = [
  'primary-action',
  'secondary-action',
  'tertiary-action',
  'field',
  'notice',
  'section-container',
  'nested-container',
  'inline-control',
] as const;
export type EmphasisRole = (typeof EMPHASIS_ROLE_IDS)[number];

export interface EmphasisRoleSpec {
  readonly rung: EmphasisRung;
  /** What plays the role, as the grammar prints it. */
  readonly use: string;
}

export const EMPHASIS_ROLES: Readonly<Record<EmphasisRole, EmphasisRoleSpec>> = {
  'primary-action': { rung: 'solid', use: 'The one action that commits or moves a band forward.' },
  'secondary-action': { rung: 'soft', use: 'An action beside the primary one.' },
  'tertiary-action': { rung: 'ghost', use: 'A quiet action: cancel, dismiss, toolbar icons.' },
  field: {
    rung: 'soft',
    use: 'A control that holds a value: inputs, selects, tracks, option cards.',
  },
  notice: { rung: 'soft', use: 'An inline message with a status.' },
  'section-container': { rung: 'soft', use: 'A surface that groups content on the page.' },
  'nested-container': { rung: 'ghost', use: 'A group inside another surface.' },
  'inline-control': { rung: 'ghost', use: 'A control inside a row, a cell or a line of text.' },
};

/** The role of one export that has a `variant` prop. */
export interface ComponentEmphasis {
  /** The first role is the one the component plays when nothing is set, so its rung is the default. */
  readonly roles: readonly [EmphasisRole, ...EmphasisRole[]];
  /** The variant value of a rung, where the component does not use the name of the rung. */
  readonly values?: Readonly<Partial<Record<EmphasisRung, string>>>;
  /** Inside another surface an unset variant takes the nested-container rung. */
  readonly nests?: true;
  /** The component has no default of its own: the control it forwards the variant to applies its default. */
  readonly forwards?: true;
}

const ACTION = ['primary-action', 'secondary-action', 'tertiary-action'] as const;
const QUIET_ACTION = ['tertiary-action', 'secondary-action', 'primary-action'] as const;
const FIELD = ['field', 'inline-control'] as const;
const CONTAINER = ['section-container', 'nested-container'] as const;
const FLOW_CONTAINER = ['nested-container', 'section-container'] as const;

export const COMPONENT_EMPHASIS: Readonly<Record<string, ComponentEmphasis>> = {
  // Actions.
  Button: { roles: ACTION },
  IconButton: { roles: QUIET_ACTION },
  AppShellAsideTrigger: { roles: QUIET_ACTION },
  AppShellMobileTrigger: { roles: QUIET_ACTION },
  AppShellSidebarTrigger: { roles: QUIET_ACTION },
  BreadcrumbEllipsis: { roles: QUIET_ACTION },
  Pagination: { roles: ['tertiary-action', 'secondary-action'] },
  ListRowButton: { roles: ['inline-control', 'secondary-action'] },
  // Fields.
  Input: { roles: FIELD },
  Textarea: { roles: FIELD },
  Select: { roles: FIELD },
  Combobox: { roles: FIELD },
  NumberField: { roles: FIELD },
  NumberStepper: { roles: FIELD },
  TagInput: { roles: FIELD },
  OtpInput: { roles: ['field'] },
  PickerTrigger: { roles: FIELD },
  DatePicker: { roles: FIELD, forwards: true },
  Field: { roles: FIELD, forwards: true },
  GradientEditor: { roles: FIELD },
  SegmentedControl: { roles: FIELD },
  ToggleGroup: { roles: FIELD },
  ButtonGroup: { roles: FIELD },
  ChannelSlider: { roles: FIELD },
  AngleDial: { roles: FIELD },
  AlignmentPad: { roles: FIELD },
  ConstraintsControl: { roles: FIELD },
  InspectorBindings: { roles: FIELD },
  CopyLine: { roles: FIELD },
  ChoiceGroup: { roles: ['field'], values: { soft: 'surface' } },
  ChoiceTiles: { roles: ['field'], values: { soft: 'surface' } },
  // Notices.
  Alert: { roles: ['notice'] },
  AgentRequest: { roles: ['notice', 'nested-container'] },
  // Containers.
  Card: { roles: CONTAINER, values: { soft: 'surface' }, nests: true },
  SettingsList: { roles: CONTAINER, values: { soft: 'surface' }, nests: true },
  List: { roles: CONTAINER, values: { soft: 'grouped' }, nests: true },
  ListDescription: { roles: CONTAINER, values: { soft: 'surface' }, nests: true },
  Table: { roles: CONTAINER, values: { soft: 'surface' }, nests: true },
  CodeDiff: { roles: CONTAINER, values: { soft: 'surface' }, nests: true },
  Terminal: { roles: CONTAINER, values: { soft: 'framed', ghost: 'bare' } },
  CodeBlock: { roles: CONTAINER },
  Message: { roles: CONTAINER },
  Accordion: { roles: FLOW_CONTAINER, values: { ghost: 'flush', soft: 'separated' } },
  NavList: { roles: FLOW_CONTAINER },
  Breadcrumb: { roles: FLOW_CONTAINER },
  ActivityTree: { roles: FLOW_CONTAINER },
  PropertyStack: { roles: FLOW_CONTAINER },
  StackRow: { roles: FLOW_CONTAINER },
  ReadingOrder: { roles: FLOW_CONTAINER },
  PaintWell: { roles: FLOW_CONTAINER },
  StrokeEditor: { roles: FLOW_CONTAINER },
  TextProperties: { roles: FLOW_CONTAINER },
};

/** Exports whose `variant` is not an emphasis rung, each with the reason. A new component goes in one of the two lists. */
export const EMPHASIS_EXEMPT: Readonly<Record<string, string>> = {
  AppShell:
    'The variant picks the frame layout of the app (flat, inset, connected), not an emphasis.',
  BentoGrid:
    'The variant picks a layout: the framed tray of surface mode M3, whose hairline BL2 sets, or a bare grid.',
  WellCard:
    'The double bezel is the framed tray of surface mode M3 around one panel; BL2 sets its hairline.',
  EmptyState: 'The dashed outline marks a drop target; plain has no face of its own.',
  Tabs: 'The underline marks the current tab, which is a selection signal and not an emphasis.',
  Toast:
    'A toast floats: solid is the opaque raised surface every floating layer has, not inverse ink.',
  ColorPicker:
    'The panel floats: solid is the opaque raised surface every floating layer has, not inverse ink.',
  ColorPickerPopover:
    'The panel floats: solid is the opaque raised surface every floating layer has.',
  ColorPickerPlane: 'The variant frames a colour sample, so its edge has to show on any colour.',
  ColorPickerSwatches:
    'The variant frames colour samples, so their edge has to show on any colour.',
  ColorWell: 'The variant frames a colour sample, so its edge has to show on any colour.',
  GradientEditorStrip: 'The variant frames a colour ramp, so its edge has to show on any colour.',
  ThemeGallery:
    'Each card is a picture of another theme, and the edge separates that picture from the page.',
  Badge: 'A badge is a mark, not an action, a field or a container; its tone carries the meaning.',
  Chip: 'A chip is a mark or a filter whose selected state carries the emphasis.',
  Avatar: 'An avatar is a mark of a person; the ring variant separates overlapping avatars.',
  Kbd: 'The outline draws the key cap; ghost is the bare shortcut in running text.',
  ChangeDetail: 'The variant styles the small tag that names the kind of change.',
  TokenDiff: 'The variant styles the before and after values, which are marks inside a row.',
  ContextAnalytics: 'The variant styles the columns of a chart, which are data.',
};

/** Exports that are a surface: an unset container inside one takes the nested-container rung. */
export const SURFACE_SCOPES: readonly string[] = [
  'Card',
  'WellCardPanel',
  'SettingsList',
  'Dialog',
  'AlertDialog',
  'Sheet',
  'Popover',
  'SidePanel',
  'FloatingPanel',
];

/** Framed trays (surface mode M3) outside the role table: they enclose their content, and the listed variants draw a line. */
export const FRAMED_TRAYS: Readonly<
  Record<string, { readonly default: string; readonly lined: readonly string[] }>
> = {
  BentoGrid: { default: 'tray', lined: ['tray'] },
  WellCard: { default: 'surface', lined: ['surface', 'outline'] },
};

/** The variant value a component uses for a rung. */
export function rungValue(spec: ComponentEmphasis, rung: EmphasisRung): string {
  return spec.values?.[rung] ?? rung;
}

/** The variant the role table gives a component when nothing is set. */
export function defaultVariantOf(spec: ComponentEmphasis): string {
  return rungValue(spec, EMPHASIS_ROLES[spec.roles[0]].rung);
}

/** The variant an unset component takes inside another surface; undefined when it does not change there. */
export function nestedVariantOf(spec: ComponentEmphasis): string | undefined {
  return spec.nests ? rungValue(spec, EMPHASIS_ROLES['nested-container'].rung) : undefined;
}

/** The rung a variant value stands for; undefined for `outline` and structural values such as `bare`. */
export function rungOfVariant(spec: ComponentEmphasis, value: string): EmphasisRung | undefined {
  return EMPHASIS_RUNGS.find((rung) => rungValue(spec, rung) === value);
}

/** One generated sentence on the variant prop of an export: its roles, their values, and when outline fits. */
export function emphasisGuidance(name: string, values: readonly string[]): string | undefined {
  const spec = COMPONENT_EMPHASIS[name];
  if (spec === undefined) return undefined;
  const roles = spec.roles
    .map((role) => [role, rungValue(spec, EMPHASIS_ROLES[role].rung)] as const)
    .filter(([, value]) => values.includes(value))
    .map(([role, value]) => `${role} = ${value}`);
  const outline = values.includes('outline')
    ? ' outline is for a boundary on a surface of the same lightness.'
    : '';
  return `Role: ${roles.join(', ')}.${outline}`;
}

/** The variant axis of one export, as the catalog reads it from the source. */
export interface VariantAxis {
  readonly values: readonly string[];
  readonly default?: string | undefined;
}

/**
 * G-5: every export with a variant axis is in the role table or exempt with a reason, never both, and its default is the
 * value of its role. A finding names the export and what to change.
 */
export function emphasisTableProblems(
  axes: Readonly<Record<string, VariantAxis>>,
  table: Readonly<Record<string, ComponentEmphasis>> = COMPONENT_EMPHASIS,
  exempt: Readonly<Record<string, string>> = EMPHASIS_EXEMPT,
): string[] {
  const problems: string[] = [];
  for (const [name, axis] of Object.entries(axes)) {
    const spec = table[name];
    if (spec === undefined) {
      if (exempt[name] === undefined)
        problems.push(
          `${name}: has a variant prop but no role in COMPONENT_EMPHASIS and no reason in EMPHASIS_EXEMPT`,
        );
      continue;
    }
    if (exempt[name] !== undefined) problems.push(`${name}: is in the role table and exempt`);
    const expected = defaultVariantOf(spec);
    if (!axis.values.includes(expected))
      problems.push(
        `${name}: the role ${spec.roles[0]} needs variant="${expected}", which it does not have`,
      );
    if (spec.forwards ? axis.default !== undefined : axis.default !== expected)
      problems.push(
        `${name}: default variant is ${axis.default ?? 'unset'}, the role ${spec.roles[0]} gives ${spec.forwards ? 'no default (it forwards the variant)' : expected}`,
      );
    const nested = nestedVariantOf(spec);
    if (nested !== undefined && !axis.values.includes(nested))
      problems.push(
        `${name}: the role nested-container needs variant="${nested}", which it does not have`,
      );
  }
  for (const name of [...Object.keys(table), ...Object.keys(exempt)])
    if (!(name in axes))
      problems.push(`${name}: listed, but no public export of that name has a variant prop`);
  for (const [name, reason] of Object.entries(exempt))
    if (reason.trim() === '') problems.push(`${name}: exempt without a reason`);
  return problems;
}

export const FIELD_VARIANTS = ['soft', 'outline', 'ghost'] as const;
export type FieldVariant = (typeof FIELD_VARIANTS)[number];

export const FIELD_SIZES = ['sm', 'md', 'lg'] as const;
export type FieldSize = (typeof FIELD_SIZES)[number];

export const SURFACE_VARIANTS = ['soft', 'outline', 'ghost'] as const;
export type SurfaceVariant = (typeof SURFACE_VARIANTS)[number];

export const CONCENTRIC_INNER_RADIUS: Readonly<Record<string, string>> = {
  none: 'none',
  xs: 'xs',
  sm: 'xs',
  md: 'sm',
  lg: 'md',
  xl: 'lg',
  full: 'full',
};

export interface IconStrokeSpec {
  readonly default: number;
  readonly muted: number;
  readonly selected: number;
  readonly nonScaling: boolean;
}

export const ICON_STROKE_SPEC = {
  default: 1.5,
  muted: 1.5,
  selected: 1.85,
  nonScaling: false,
} as const;

export const CONTROL_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export type ControlSize = (typeof CONTROL_SIZES)[number];

export const OPTION_ROW_SIZES = ['xs', 'sm', 'md', 'lg'] as const;
export type OptionRowSize = (typeof OPTION_ROW_SIZES)[number];

export const OPTION_ROW_CLASS: Readonly<Record<OptionRowSize, string>> = {
  xs: 'min-h-row-xs gap-8 px-12',
  sm: 'min-h-row-sm gap-8 px-12',
  md: 'min-h-row-md gap-8 px-12',
  lg: 'min-h-row-lg gap-12 px-16',
};

export const LIST_GAPS = ['auto', 'none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
export type ListGap = (typeof LIST_GAPS)[number];

export const CATEGORY_KINDS = ['inject', 'hook', 'drive', 'tool', 'block'] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export const KIND_KEY_MAP: Readonly<Record<CategoryKind, string>> = {
  inject: 'cobalt',
  hook: 'yellow',
  drive: 'purple',
  tool: 'green',
  block: 'block',
};

export interface MotionReactSpec {
  readonly ease: {
    readonly standard: readonly [number, number, number, number];
    readonly enter: readonly [number, number, number, number];
    readonly panel: readonly [number, number, number, number];
    readonly exit: readonly [number, number, number, number];
  };
  readonly dur: {
    readonly micro: number;
    readonly enter: number;
    readonly layout: number;
    readonly exit: number;
    readonly exitLayout: number;
  };
  readonly shift: {
    readonly block: number;
    readonly screen: number;
    readonly exit: number;
  };
  readonly enterBlur: number;
}

export const MOTION_REACT_SPEC: MotionReactSpec = {
  ease: {
    standard: [0.2, 0, 0, 1],
    enter: [0.22, 1, 0.36, 1],
    panel: [0.32, 0.72, 0, 1],
    exit: [0.4, 0, 1, 1],
  },
  dur: {
    micro: 0.12,
    enter: 0.2,
    layout: 0.28,
    exit: 0.12,
    exitLayout: 0.18,
  },
  shift: {
    block: 6,
    screen: 8,
    exit: 2,
  },
  enterBlur: 4,
};

/** Luminance delta threshold below parent background for sunken zone detection. */
export const LUMINANCE_SUNKEN_DELTA = -0.012;

/** DL1: a group of this many items or fewer is never folded. A count, so no theme changes it. */
export const FOLD_ITEM_LIMIT = 5;
/** DL1: a text of this many lines or fewer at the body measure is short, so it is not folded either. */
export const FOLD_LINE_LIMIT = 2;
/** DL3: decorative signals (dots, chips, badges) one group may carry. */
export const SIGNALS_PER_GROUP = 1;

/** TL3: text roles one region may show. A section title with its description over a data table, the richest pairing of two, needs four. */
export const TYPE_ROLES_PER_REGION = 4;
