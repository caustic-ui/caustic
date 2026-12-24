/// <reference types="vite/client" />
// Test harness for the component fixtures. Playwright drives it through window.harnessRenderFixture, which replaces the
// render in #root. The URL sets the theme (?theme=light|dark), the freeze switch (?freeze=0 lets animations run) and,
// for a quick look in a browser, one fixture (?c=<id>, optionally &ex=<example key>).
import { createRoot, type Root } from 'react-dom/client';
import { flushSync } from 'react-dom';
import type { ReactNode } from 'react';
import type { Fixture } from '../../src/lib/fixture.ts';
import { PortalContainerContext } from '../../src/lib/portal-container.ts';
import catalog from '../../../catalog/generated/bundles/docs-catalog.json';
import type { RecordedEvent, RenderOptions } from './protocol.ts';

type Json = Record<string, unknown>;

const query = new URLSearchParams(location.search);
const theme = query.get('theme');
if (theme) document.documentElement.dataset.theme = theme;
if (query.get('density') === 'compact') document.documentElement.dataset.density = 'compact';
if (query.get('freeze') !== '0') document.body.classList.add('freeze');
window.harnessEvents = [];

// Each fixture loads on its own: other components may be mid-edit by parallel authors.
const fixtureLoaders = import.meta.glob<{ fixture: Fixture }>(
  '../../src/components/*/*.fixture.tsx',
);

async function loadFixture(id: string): Promise<Fixture> {
  const load = fixtureLoaders[`../../src/components/${id}/${id}.fixture.tsx`];
  if (!load) throw new Error(`No fixture for "${id}"`);
  return (await load()).fixture;
}

const isRecord = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const catalogComponents: Json = catalog.components;

function catalogEntry(id: string): Json {
  const entry = catalogComponents[id];
  return isRecord(entry) ? entry : {};
}

/**
 * The catalog defaults for every variant axis and the size: the props a plain render uses. The catalog also lists boolean
 * props as variant axes with the values "true" and "false"; those get no default here, so the component's own default
 * applies. A string "false" would be truthy in JSX.
 */
function catalogDefaults(id: string): Json {
  const entry = catalogEntry(id);
  const props: Json = {};
  if (isRecord(entry.variants)) {
    for (const [axis, spec] of Object.entries(entry.variants)) {
      if (
        !isRecord(spec) ||
        spec.default === undefined ||
        spec.default === 'true' ||
        spec.default === 'false'
      )
        continue;
      // An axis a part owns would reach the DOM as an unknown attribute on the root.
      if (spec.owner !== 'root') continue;
      props[axis] = spec.default;
    }
  }
  if (isRecord(entry.sizes) && entry.sizes.default !== undefined) props.size = entry.sizes.default;
  return props;
}

/** The event names of the catalog entry, those the root owns or those its parts own. */
function catalogEvents(id: string, owner: 'root' | 'parts'): string[] {
  const events = catalogEntry(id).events;
  if (!isRecord(events)) return [];
  return Object.entries(events)
    .filter(([, spec]) => isRecord(spec) && (spec.owner === 'root') === (owner === 'root'))
    .map(([name]) => name);
}

// Event objects keep only their type; everything else goes through JSON, so recorded payloads compare as plain data.
function serialize(value: unknown): unknown {
  if (value === null || ['string', 'number', 'boolean', 'undefined'].includes(typeof value))
    return value;
  if (Array.isArray(value)) return value.map(serialize);
  if (isRecord(value) && 'nativeEvent' in value) return { type: value.type };
  if (value instanceof Event) return { type: value.type };
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return Object.prototype.toString.call(value);
  }
}

/** One recorder per event prop of the component or of its parts; each call lands in window.harnessEvents. */
function recorders(
  id: string,
  owner: 'root' | 'parts',
): Record<string, (...args: unknown[]) => void> {
  return Object.fromEntries(
    catalogEvents(id, owner).map((name) => [
      name,
      (...args: unknown[]) => {
        const event: RecordedEvent = { name, args: args.map(serialize) };
        window.harnessEvents.push(event);
      },
    ]),
  );
}

function defaultCase(id: string, fixture: Fixture, props: Json): ReactNode {
  const merged: Json = {
    ...recorders(id, 'root'),
    ...catalogDefaults(id),
    ...window.harnessProps,
    ...props,
  };
  const frame = fixture.frame ?? ((node: ReactNode) => node);
  return (
    <div className="cases">
      <div className="case" data-case="default">
        {frame(fixture.render(merged, recorders(id, 'parts')))}
      </div>
    </div>
  );
}

function exampleFrame(fixture: Fixture, key: string): ReactNode {
  const render = fixture.examples[key];
  if (!render) throw new Error(`No example "${key}"`);
  return (
    <div className="frame" data-example={key}>
      {render()}
    </div>
  );
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

async function settle(): Promise<void> {
  await document.fonts.ready;
  await nextFrame();
  await nextFrame();
}

let mounted: Root | null = null;

async function renderFixture(id: string, options: RenderOptions = {}): Promise<void> {
  const fixture = await loadFixture(id);
  const content =
    options.ex === undefined
      ? defaultCase(id, fixture, options.props ?? {})
      : exampleFrame(fixture, options.ex);
  if (options.update) {
    if (!mounted) throw new Error(`"${id}" is not rendered yet, so there is nothing to update`);
    const current = mounted;
    flushSync(() => current.render(content));
    await settle();
    if (window.harnessError !== undefined)
      throw new Error(`update of "${id}" failed: ${window.harnessError}`);
    return;
  }
  const root = document.getElementById('root');
  if (!root) throw new Error('#root is missing from index.html');
  mounted?.unmount();
  window.harnessEvents = [];
  // React reports an error that no boundary catches (often thrown in a ref or effect during commit) as a window error
  // event; a render that fails that way must fail here, not show up later as a missing slot.
  delete window.harnessError;
  const host = document.createElement('div');
  root.replaceChildren(host);
  let tree = content;
  if (options.portalContainer) {
    const portalHost = document.createElement('div');
    portalHost.dataset.portalContainer = '';
    root.append(portalHost);
    tree = <PortalContainerContext value={portalHost}>{content}</PortalContainerContext>;
  }
  const next = createRoot(host);
  mounted = next;
  flushSync(() => next.render(tree));
  await settle();
  const failure = window.harnessError;
  if (failure !== undefined) throw new Error(`render of "${id}" failed: ${String(failure)}`);
}

window.harnessRenderFixture = renderFixture;
window.harnessExamples = async (id) => Object.keys((await loadFixture(id)).examples);

addEventListener('error', (event) => {
  window.harnessError = event.message;
});

try {
  const id = query.get('c');
  const ex = query.get('ex');
  if (id) await renderFixture(id, ex ? { ex } : {});
} catch (error) {
  window.harnessError = error instanceof Error ? error.message : String(error);
}
await settle();
window.harnessReady = true;
