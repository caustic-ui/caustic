// Generated from @caustic-ui/ir — do not edit by hand.
// What can stand in a slot, and the other way round: every slot a module, a section or a component can stand in.
import { placementProblems, type BoxClash } from './boxes.ts';
import { slotCandidates, slotsOf, type UnitLibrary } from './rules.ts';
import type { AnyFill, UnitArchetype } from './types.ts';

/** One thing that can stand in one slot. */
export interface SlotFit {
  host: string;
  slot: string;
  /** The archetype or component id, or `text:<job>`. */
  id: string;
  take: AnyFill['take'];
  /** 1 is the best fit of the slot. */
  rank: number;
  /** The slot asks for this archetype by id, not by family or job. */
  named: boolean;
  /** Boxes that clash when it stands here. Empty when it fits as it is. */
  clashes: BoxClash[];
}

function fitsOf(lib: UnitLibrary, host: UnitArchetype, only?: string): SlotFit[] {
  const byId = new Map(lib.archetypes.map((a) => [a.id, a]));
  return slotsOf(host.layout).flatMap(({ slot }) => {
    const found = new Map<string, AnyFill>();
    for (const fill of slot.takes)
      for (const id of slotCandidates(lib, fill, host)) if (!found.has(id)) found.set(id, fill);
    return [...found].flatMap(([id, fill], i): SlotFit[] => {
      if (only !== undefined && id !== only) return [];
      const isArchetype = fill.take === 'module' || fill.take === 'section';
      const child = isArchetype ? byId.get(id) : undefined;
      return [
        {
          host: host.id,
          slot: slot.id,
          id,
          take: fill.take,
          rank: i + 1,
          named: isArchetype && fill.id === id,
          clashes: child ? placementProblems([{ host, slot: slot.id }], child) : [],
        },
      ];
    });
  });
}

/** Everything that can stand in the slots of an archetype, slot by slot, the best fit first. */
export const slotFits = (lib: UnitLibrary, host: UnitArchetype): SlotFit[] => fitsOf(lib, host);

/** Every slot the module, section or component with this id can stand in. A frame stands in none. */
export const placesFor = (lib: UnitLibrary, id: string): SlotFit[] =>
  lib.archetypes.flatMap((host) => fitsOf(lib, host, id));
