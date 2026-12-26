import type { ReactNode } from 'react';
import type { RevealOn } from '../hooks/use-reveal.ts';

/**
 * A fixture tells the unit-test harness and the docs app how to render a component.
 * - render(props): one instance for generated cases (variant × size × state) and scenarios.
 *   Event props (onClick, onValueChange…) are injected by the harness to record calls.
 * - examples: one renderer per example, shown in the docs and rendered by the unit tests.
 */
export interface Fixture {
  id: string;
  /** `props` holds what the root takes; `parts` holds the event recorders of its parts (the catalog's non-root owners), for a fixture that routes them to one part. */
  render: (props: Record<string, unknown>, parts?: Record<string, unknown>) => ReactNode;
  examples: Record<string, () => ReactNode>;
  /** Optional wrapper for cases (e.g. a fixed-width column or an open overlay container). */
  frame?: (children: ReactNode) => ReactNode;
  /** Initial Docs Playground control values when the fixture overrides component defaults (e.g. inline, showClose, controls, contained). */
  playgroundDefaults?: Record<string, unknown>;
}

/** A render that also wants the part events: they are merged under the root props. */
export const withParts =
  (render: (props: Record<string, unknown>) => ReactNode): Fixture['render'] =>
  (props, parts = {}) =>
    render({ ...parts, ...props });

export const defineFixture = (f: Fixture): Fixture => f;

/** The props without the given keys, for a fixture that leaves one of the harness-injected props unset. */
export function without(
  props: Record<string, unknown>,
  ...keys: string[]
): Record<string, unknown> {
  return Object.fromEntries(Object.entries(props).filter(([key]) => !keys.includes(key)));
}

/** A label function as a scenario gives it: props are JSON there, so it arrives as a text where `{value}` stands for the argument. */
export const labelFrom = (text: unknown): ((value: string | number) => string) | undefined =>
  typeof text === 'string' ? (value) => text.replaceAll('{value}', String(value)) : undefined;

/** The revealOn prop as a fixture receives it, for a fixture that routes it to one part; anything else is no signal. */
export function revealOnOf(value: unknown): RevealOn | undefined {
  return value === 'attention' || value === 'navigate' ? value : undefined;
}
