// Shape of a behaviour scenario (tests/scenarios/<id>.scenarios.ts). The scenario test performs the steps in the browser
// and then checks the expectations.

/** One user action on a slot (or on the keyboard, for press and type), or `update`: the app passes other props to the
 *  mounted component. `dblclick` is one real double-click (two clicks
 *  and a dblclick event); two `click` steps are two separate clicks and do not make one. */
export interface Step {
  do: 'click' | 'dblclick' | 'press' | 'type' | 'focus' | 'hover' | 'drag' | 'blur' | 'update';
  /** Slot name; 'root' or omitted means the component root. */
  slot?: string;
  /** Which match of the slot, when several render. Default 0. */
  nth?: number;
  /** Key for press, e.g. 'Enter' or 'Control+A'. */
  key?: string;
  /** Text for type. */
  text?: string;
  /** Pointer offset for drag, in CSS pixels. */
  by?: { x: number; y: number };
  /** Props for update, merged over the props the component has at that point; null takes a prop away. */
  props?: Record<string, unknown>;
}

/** One check after the steps have run. Fields combine: every given field is checked. */
export interface Expectation {
  /** Name of an event prop (onClick, onOpenChange…). */
  event?: string;
  /** Payload of the last call, compared as JSON over the first args.length arguments. */
  args?: unknown[];
  /** Exact number of calls of the event. */
  calls?: number;
  /** Slot the attr and text checks read. Default root. */
  slot?: string;
  /** Attributes of the slot; null means the attribute must be absent. */
  attr?: Record<string, string | null>;
  /** Whole text of the slot, visually hidden text included. */
  text?: string;
  /** Accessible name (aria-label or label text) that some element must have, for a control whose slot is not the component's own. */
  named?: string;
  /** Slot that must hold focus (or contain the focused element). */
  focused?: string;
  /** Slot that must be visible. */
  visible?: string;
  /** Slot that must not be visible. */
  hidden?: string;
  /** Slot that must lie wholly inside the window and inside every box around it that clips or scrolls. */
  inView?: string;
  /** Which match of the inView slot, when several render. Default 0. */
  nth?: number;
  /** Slot that must have the position and height it had before the first step (DL2: a state never moves its element). */
  steady?: string;
}

export interface Scenario {
  name: string;
  /** Props merged over the catalog defaults for this scenario's render. */
  props?: Record<string, unknown>;
  steps: Step[];
  expect: Expectation[];
}
