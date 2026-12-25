// Generated from @caustic-ui/ir — do not edit by hand.
// Every archetype this repository ships, frames first, then the sections that stand in them and the modules in those.
import { FRAME_ARCHETYPES } from './frames/index.ts';
import { MODULE_ARCHETYPES } from './modules/index.ts';
import { SECTION_ARCHETYPES } from './sections/index.ts';
import type { UnitArchetype } from './types.ts';

export const UNIT_ARCHETYPES: readonly UnitArchetype[] = [
  ...FRAME_ARCHETYPES,
  ...SECTION_ARCHETYPES,
  ...MODULE_ARCHETYPES,
];
