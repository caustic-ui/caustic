// Generated from @caustic-ui/ir — do not edit by hand.
// How the boxes of a layout stand inside each other, within one archetype and across the slot that holds another one.
import type { SpaceRoleOrNone } from '../grammar-values.ts';
import type { AnyFill, UnitArchetype, UnitBox, UnitLayout } from './types.ts';
import type { BoxRung } from './vocab.ts';

/** The rung of a box: the one it states, else ghost on the page background and soft on any other surface. */
export const boxRung = (b: UnitBox): BoxRung =>
  b.rung ?? (b.surface === undefined || b.surface === 'bg-bg' ? 'ghost' : 'soft');

/** The box paints a surface of its own. A ghost box only names the surface it rests on. */
export const hasOwnFill = (b: UnitBox): boolean =>
  b.surface !== undefined && b.surface !== 'bg-bg' && boxRung(b) === 'soft';
const isRecess = (b: UnitBox): boolean => hasOwnFill(b) && b.surface === 'bg-bg-sunken';
const isSheet = (b: UnitBox): boolean => hasOwnFill(b) && !isRecess(b);

/** A box of an archetype, for a message: `plan-card.price`, or `plan-card.stack` when the group has no id. */
interface BoxRef {
  owner: string;
  at: string;
}
/** What a box stands in, counting every box around it. */
export interface Around {
  /** The nearest filled box, at any distance. */
  sheet?: BoxRef;
  /** The nearest fill, when that fill is recessed. */
  recess?: BoxRef;
  scroll?: BoxRef;
  /** Directly in a concentric tray, with no other fill between. */
  tray: boolean;
  /** The gap of the nearest stack on the same surface. */
  gap?: SpaceRoleOrNone;
}
export const NOTHING_AROUND: Around = { tray: false };

export interface SeenBox {
  node: UnitLayout<AnyFill>;
  depth: number;
  around: Around;
}

const boxRef = (owner: string, node: UnitLayout<AnyFill>): BoxRef => ({
  owner,
  at: `${owner}.${node.id ?? node.kind}`,
});

function inside(around: Around, node: UnitLayout<AnyFill>, owner: string): Around {
  const self = boxRef(owner, node);
  const isTray = node.border === 'concentric-tray';
  const sheet = isSheet(node) ? self : around.sheet;
  const recess = isRecess(node) ? self : isSheet(node) ? undefined : around.recess;
  const scroll = node.ownScroll ? self : around.scroll;
  // Parts with no gap are set apart by a line or an inset, so the stack outside them still counts.
  const outerGap = hasOwnFill(node) || isTray ? undefined : around.gap;
  const gap = node.kind === 'stack' && node.gap !== 'none' ? node.gap : outerGap;
  return {
    ...(sheet && { sheet }),
    ...(recess && { recess }),
    ...(scroll && { scroll }),
    tray: isTray || (around.tray && !hasOwnFill(node)),
    ...(gap && { gap }),
  };
}

/** Every box of an archetype with what stands around it, the outermost first. */
export function boxesOf(a: UnitArchetype, around: Around = NOTHING_AROUND): SeenBox[] {
  const walk = (node: UnitLayout<AnyFill>, depth: number, outer: Around): SeenBox[] => [
    { node, depth, around: outer },
    ...(node.kind === 'slot'
      ? []
      : node.children.flatMap((c) => walk(c, depth + 1, inside(outer, node, a.id)))),
  ];
  return walk(a.layout, 0, around);
}

export type BoxClashCode =
  | 'compose-m2-in-m2'
  | 'compose-sunken-in-sunken'
  | 'compose-nested-scroll-panes';
export interface BoxClash {
  code: BoxClashCode;
  message: string;
  /** The archetype of the outer box, then the one of the inner box. */
  archetypes: [string, string];
}

/** What is wrong with a box where it stands. */
export function boxClashes(owner: string, { node, around }: SeenBox): BoxClash[] {
  const inner = boxRef(owner, node);
  const clash = (code: BoxClashCode, outer: BoxRef, what: string): BoxClash => ({
    code,
    message: `${inner.at} is ${what.replace('{outer}', outer.at)}`,
    archetypes: [outer.owner, owner],
  });
  return [
    ...(isSheet(node) && around.sheet
      ? [
          clash(
            'compose-m2-in-m2',
            around.sheet,
            'a filled box inside the filled box {outer}; drop surface from the inner box, or put the outer one on bg-bg with rung ghost',
          ),
        ]
      : []),
    ...(isRecess(node) && around.recess
      ? [
          clash(
            'compose-sunken-in-sunken',
            around.recess,
            'recessed inside the recessed box {outer}; drop surface from the inner box, or put the outer one on bg-bg with rung ghost',
          ),
        ]
      : []),
    ...(node.ownScroll && around.scroll
      ? [
          clash(
            'compose-nested-scroll-panes',
            around.scroll,
            'a scrolling box inside the scrolling box {outer}; drop ownScroll from one of them, and use sticky for a part that has to stay in view',
          ),
        ]
      : []),
  ];
}

/** One slot on the way from the outermost archetype to the one being placed. */
export interface PlacementStep {
  host: UnitArchetype;
  slot: string;
}

const holdsOnly = (node: UnitLayout<AnyFill>, slot: string): boolean =>
  node.kind === 'slot'
    ? node.id === slot
    : node.children.length === 1 && node.children.every((c) => holdsOnly(c, slot));

/**
 * A frame with scrolling panes divides the pane it stands in again, so that pane no longer scrolls and has no inset. Only a
 * pane with nothing else in it can give them up.
 */
export function givesUpScroll({ host, slot }: PlacementStep, child: UnitArchetype): boolean {
  return (
    child.unit === 'frame' &&
    boxesOf(child).some(({ node }) => node.ownScroll) &&
    boxesOf(host).some(({ node }) => node.ownScroll && holdsOnly(node, slot))
  );
}

/**
 * What goes wrong when `child` stands at the end of `path`, the outermost slot first. Every box around each slot counts,
 * so a module sees the pane of the frame that holds its section. Clashes inside `child` itself are left to unitProblems.
 */
export function placementProblems(
  path: readonly PlacementStep[],
  child: UnitArchetype,
): BoxClash[] {
  let around = NOTHING_AROUND;
  for (const [i, { host, slot }] of path.entries()) {
    const seen = boxesOf(host, around).find((b) => b.node.kind === 'slot' && b.node.id === slot);
    if (!seen)
      throw new Error(`"${host.id}" has no slot "${slot}"; use one of the slot ids in its layout`);
    const { scroll, ...rest } = inside(seen.around, seen.node, host.id);
    const yields = givesUpScroll({ host, slot }, path[i + 1]?.host ?? child);
    around = { ...rest, ...(scroll && !yields && { scroll }) };
  }
  return boxesOf(child, around)
    .flatMap((box) => boxClashes(child.id, box))
    .filter((c) => c.archetypes[0] !== child.id);
}
