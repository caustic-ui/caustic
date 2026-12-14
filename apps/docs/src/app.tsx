import { useEffect, useState, useSyncExternalStore, type JSX } from 'react';
import { CausticMark } from './brand.tsx';
import { isChunkLoadError, triggerChunkReload } from './chunk-recovery.ts';
import { hrefFor, RouterProvider, useRoute, type Route } from './router.ts';
import {
  loadRoute,
  loadedRoute,
  locate,
  type LoadedRoute,
  type RouteEntry,
  type RouteParams,
} from './routes.tsx';
import { applyHeadMeta, metaForRoute } from './seo.ts';
import { SettingsProvider } from './settings.tsx';

/** A route with its loaded page: what is on screen. */
interface View {
  readonly route: Route;
  readonly entry: RouteEntry;
  readonly params: RouteParams;
  readonly loaded: LoadedRoute;
}

function viewOf(route: Route): View | null {
  const { entry, params } = locate(route);
  const loaded = loadedRoute(entry);
  return loaded ? { route, entry, params, loaded } : null;
}

/**
 * The page to show for a route. A page that is already loaded shows at once
 * (the server and the first client render resolve it beforehand). One that is
 * not keeps the previous page on screen until its chunk arrives.
 */
function useView(route: Route): View | null {
  const ready = viewOf(route);
  const [shown, setShown] = useState<View | null>(ready);
  const [, setLoads] = useState(0);
  if (ready && ready.route !== shown?.route) setShown(ready);

  const pending = ready === null;
  useEffect(() => {
    if (!pending) return undefined;
    let live = true;
    void loadRoute(locate(route).entry).then(
      () => {
        if (live) setLoads((count) => count + 1);
        return undefined;
      },
      (error: unknown) => {
        // A chunk that is gone means a new deploy: reload once to pick it up.
        if (!isChunkLoadError(error) || !triggerChunkReload()) throw error;
      },
    );
    return () => {
      live = false;
    };
  }, [route, pending]);

  return ready ?? shown;
}

const subscribeNever = (): (() => void) => () => {};

/** False on the server and while the server's HTML is being hydrated, true after. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

/**
 * What the server renders for a `tool` page. The tool reads window, storage,
 * fonts and observers, so it mounts on the client only; this static bar holds
 * its place and hydrates without a mismatch.
 */
function ToolShell({ name }: { name: string }): JSX.Element {
  return (
    <div
      className="flex h-dvh flex-col bg-bg font-ui text-body text-text"
      data-theme="dark"
      aria-busy="true"
    >
      <header className="flex h-shell-header-h flex-none items-center gap-8 border-b border-border-subtle px-12">
        <a
          href={hrefFor.site}
          className="inline-flex items-center gap-8 px-8 font-medium text-text no-underline"
        >
          <CausticMark size={16} />
          Caustic
        </a>
        <h1 className="m-0 px-8 text-body font-medium text-text">{name}</h1>
      </header>
      <p className="m-0 p-24 text-text-secondary">Loading {name}.</p>
    </div>
  );
}

function AppShell(): JSX.Element {
  const route = useRoute();
  const view = useView(route);
  const hydrated = useHydrated();

  useEffect(() => {
    if (view) applyHeadMeta(metaForRoute(view.route));
  }, [view]);

  const entry = view?.entry ?? locate(route).entry;
  const toolName = entry.nav?.label ?? entry.title;
  let body: JSX.Element | null = null;
  if (view && (entry.layout !== 'tool' || hydrated)) {
    const { Page, Layout } = view.loaded;
    const page = <Page params={view.params} />;
    body = Layout ? <Layout route={view.route}>{page}</Layout> : page;
  } else if (entry.layout === 'tool') {
    body = <ToolShell name={toolName} />;
  }
  return <SettingsProvider>{body}</SettingsProvider>;
}

export function App({ initialRoute }: { initialRoute?: Route | undefined } = {}): JSX.Element {
  return (
    <RouterProvider initialRoute={initialRoute}>
      <AppShell />
    </RouterProvider>
  );
}
