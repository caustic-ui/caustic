// The four units in words, for grammar.md and the documentation site.
import type { Unit } from '../generated/grammar/units/types.ts';

/** What each unit is, and the question that finds it. */
export const UNIT_TEXT: Readonly<Record<Unit, { meaning: string; question: string }>> = {
  component: {
    meaning: 'React code that cannot be split further, or whose parts work as one body.',
    question: 'Can it not be split further, or do its parts work as one body?',
  },
  frame: {
    meaning: 'Gives the whole window its places and says what scrolls.',
    question: 'Does it divide the whole window into places?',
  },
  section: {
    meaning: 'Finishes one purpose of a screen, on the page, in a pane or in an overlay.',
    question: 'If you take it away, is a purpose of the screen gone?',
  },
  module: {
    meaning: 'One item made of components and text in a set arrangement.',
    question: 'If you take it away, is there only one item less?',
  },
};
/** The order to ask in: the first yes names the unit. */
export const UNIT_QUESTION_ORDER: readonly Unit[] = ['component', 'frame', 'section', 'module'];
