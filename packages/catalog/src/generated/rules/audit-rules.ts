// Generated from @caustic-ui/ir — do not edit by hand.
// Single source of truth for the `npx @caustic-ui/cli audit` rule set: what a running page shows and code does not.
// Rendered into skills/caustic/reference/check.md after the `check` rules. The severities are those of check-rules.ts.
import type { CheckSeverity } from './check-rules.ts';

export const AUDIT_RULE_IDS = [
  'audit-axis-drift',
  'audit-handle-offset',
  'audit-region-focus',
  'audit-nested-outline',
  'audit-hidden-nav',
  'audit-chroma-area',
] as const;

export type AuditRuleId = (typeof AUDIT_RULE_IDS)[number];

export type AuditRule = {
  id: AuditRuleId;
  severity: CheckSeverity;
  description: string;
  /** What the rule measures on the page. */
  measures: string;
  /** Intended differences, and cases the rule cannot decide: it says nothing there. */
  silent: string;
  why: string;
  fix: string;
};

export const AUDIT_RULES: readonly AuditRule[] = [
  {
    id: 'audit-axis-drift',
    severity: 'warning',
    description: 'One row of a list starts at another x, or has another height, than the rest.',
    measures:
      'stacked siblings of the same kind (same element, role, `data-slot` and mostly the same classes). At least three rows, and three quarters of the list, agree on the start of their content or on their height, and a row differs by more than a pixel. Heights are compared only between rows with the same parts and one line of text.',
    silent:
      'trees and rows with a level or an inline indent, an offset as large as an indent, centred or end-aligned rows, tables, grids, virtualised lists, open rows, rows that wrap or hold media, and lists where no clear majority agrees.',
    why: 'The eye follows the shared start edge and the even rhythm of a list. One row with its own padding reads as a different level or as a mistake.',
    fix: 'Give every row of the list the same inline and block padding, group headers included. Set the padding once, on the shared row class or component.',
  },
  {
    id: 'audit-handle-offset',
    severity: 'warning',
    description: 'A resize handle whose centre is not on the line it moves.',
    measures:
      'the centre of each resize handle (a focusable `role="separator"`, or a long thin element with a resize cursor) against the line drawn inside its box, or else the edge its two panes share. More than a pixel apart is a finding.',
    silent:
      'column handles inside tables, drag-to-change number labels, and handles with no visible line or shared edge to measure against.',
    why: 'People aim at the line. A handle beside it reacts next to the place they point at.',
    fix: 'Centre the hit area on the line: position the handle on the edge and move it back by half of its own thickness, or use `ResizableSplit`, which does this.',
  },
  {
    id: 'audit-region-focus',
    severity: 'error',
    description: 'A keyboard focus ring around a region instead of a control.',
    measures:
      'the element that shows a focus ring at each press of Tab. A finding is a ring on a container that holds controls of its own and covers more than a twentieth of the screen, or a ring that covers more than a quarter of the screen and does not belong to a control. On a page you have open (`--cdp`) it runs only when `--rules` names it, because Tab moves the focus there.',
    silent:
      'rings on real controls of any size (buttons, links, fields, editors, sliders, composite widgets), focusable rows and small cards, which may act on Enter themselves, and scroll areas with nothing to operate inside, which need focus to scroll by keyboard.',
    why: 'Keyboard focus says "this is what your next key acts on". A ring around a whole region points at nothing that can be operated.',
    fix: 'Remove `tabIndex={0}` from the container so focus goes to the controls inside. When a field sits in a larger box, draw the ring on the field box only.',
  },
  {
    id: 'audit-nested-outline',
    severity: 'warning',
    description: 'An outlined box directly inside another outlined box.',
    measures:
      'a visible line on all four sides (border or ring shadow) of a container and of the nearest box around it.',
    silent:
      'the frame of the app (`AppShell` and its regions), controls, fields, badges, media and table cells, floating layers, dashed guides and drop areas, a line that cannot be told from its background, and boxes with a filled surface between them.',
    why: 'Two outlines, one inside the other, draw the same boundary twice. The second one adds noise and no grouping.',
    fix: 'Keep one line per chain of boxes: keep the outer edge and separate the inner box with space or a fill (`bg-bg-sunken`, `bg-surface-muted`), or drop the outer edge.',
  },
  {
    id: 'audit-hidden-nav',
    severity: 'warning',
    description: 'On a desktop width, the main navigation or search is only behind a menu button.',
    measures:
      'a visible menu or navigation button while no navigation is visible, or a search that exists only in the closed menu that button opens. It runs only at a desktop width (1024 or wider), so not at `--viewport 390x844`.',
    silent:
      'pages with any visible navigation, sidebar, icon rail or tab row, pages without a menu button, and menus for one item or for the account. The button is never pressed, so a menu that is not in the page yet is judged by its button alone.',
    why: 'A desktop screen has room for the main destinations. Behind a button they take an extra step and nobody sees where they can go.',
    fix: 'Show the navigation at desktop widths (`AppShell` with `NavList`, or links in the header) and collapse it only on narrow screens. Keep search visible, at least as a button of its own.',
  },
  {
    id: 'audit-chroma-area',
    severity: 'advisory',
    description: 'Strong colour covers more than a tenth of the first screen.',
    measures:
      'the share of the first screen whose painted background has a high chroma, on a grid of sample points. It does not run on an open page (`--cdp`) that is scrolled.',
    silent: 'images, video, canvas, icons, gradients and pale tints.',
    why: 'Caustic is ink first: strong colour marks a state or a category. Over a large area it stops marking anything.',
    fix: 'Use a neutral surface for the area and keep the colour for the small element that carries the meaning (a badge, a dot, a line of text).',
  },
];

const auditRuleIdSet = new Set<string>(AUDIT_RULE_IDS);

/** Whether a string from the command line names an audit rule. */
export function isAuditRuleId(value: string): value is AuditRuleId {
  return auditRuleIdSet.has(value);
}

export const auditRuleById: ReadonlyMap<AuditRuleId, AuditRule> = new Map(
  AUDIT_RULES.map((r) => [r.id, r]),
);
