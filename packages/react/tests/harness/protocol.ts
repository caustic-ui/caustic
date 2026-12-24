// Page-side contract between the harness (harness/main.tsx) and the tests (support/browser.ts).
// Types only: both sides import it with `import type`, so nothing here is loaded at run time.

/** One call of an event prop (onClick, onOpenChange…); the arguments are serialised for comparison. */
export interface RecordedEvent {
  name: string;
  args: unknown[];
}

/** One render. `ex` renders the fixture's example of that key; `props` are merged over the catalog defaults. */
export interface RenderOptions {
  ex?: string;
  props?: Record<string, unknown>;
  /** Provide PortalContainerContext with an element `[data-portal-container]` inside #root. */
  portalContainer?: boolean;
  /** Renders into the tree that is already there instead of a new one, so the components keep their state (a prop change). */
  update?: boolean;
}

/** The part of an axe-core result the tests read. */
export interface AxeViolation {
  id: string;
  help: string;
  impact?: string | null;
  nodes: { target: (string | string[])[] }[];
}

/** The part of the axe-core API the tests call (axe-core/axe.min.js, injected into the page). */
export interface AxeApi {
  run(context: string, options: Record<string, unknown>): Promise<{ violations: AxeViolation[] }>;
}

declare global {
  interface Window {
    /** Replaces the render in #root with the fixture's default case, or with one of its examples. */
    harnessRenderFixture: (id: string, options?: RenderOptions) => Promise<void>;
    /** Example keys of a fixture. */
    harnessExamples: (id: string) => Promise<string[]>;
    /** Event calls since the last render. */
    harnessEvents: RecordedEvent[];
    /** Props merged over the catalog defaults on every render of the page (set through newPage). */
    harnessProps?: Record<string, unknown>;
    harnessReady?: boolean;
    harnessError?: string;
    axe?: AxeApi;
  }
}
