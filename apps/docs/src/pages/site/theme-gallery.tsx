import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
  type ReactNode,
  type RefObject,
} from 'react';
import { Search } from '@caustic-ui/icons';
import { AutoGrid, Badge, Caption, Input } from '@caustic-ui/react';
import { type Mode, type ThemeState } from '@caustic-ui/tokens/theme-input';
import { componentGroups, loadFixture, type CatalogComponent } from '../../data.ts';
import { Boundary } from '../../ui.tsx';
import { ThemeScope } from './theme-controls.tsx';

/*
 * The Components view of the theme tool: the public Caustic components a
 * theme changes, live, under the theme being made.
 *
 * The list and its grouping are the docs app's own (componentGroups in
 * data.ts, built from the catalog), less the components that only arrange
 * other content (LAYOUT_ONLY below). What a card renders is the first example
 * of the component's fixture (packages/react/src/components/<id>/<id>.fixture.tsx),
 * loaded with the docs app's loadFixture, which fetches all fixtures as one
 * lazy chunk. A card asks for its fixture and mounts its example only once it
 * comes near the visible part of the list, so the tab opens at once.
 *
 * The filter bar is the tool's own chrome (Caustic components in the neutral
 * dark root). The cards, their frames included, sit in one ThemeScope and so
 * show the theme. They are memoised apart from the theme, so
 * dragging a control restyles them through custom properties and renders
 * nothing again. Content a component portals to the document body (an open
 * menu or dialog) leaves the scope and shows the docs app's own theme.
 */

/*
 * Components left out of the gallery: their purpose is layout or page
 * structure, and what their example shows is the content placed in them, not
 * a surface, border, radius, shadow, text or control of their own. A theme
 * changes nothing in them that another card does not already show.
 *
 * Kept on purpose, though the catalog files them under structure: Separator
 * (a visible line), SectionHeader and Caption (text), SidePanel (a surface
 * with a header and a footer) and ResizeHandle (a control).
 */
const LAYOUT_ONLY: ReadonlySet<string> = new Set([
  // Page and workspace scaffolds.
  'app-shell',
  'page-container',
  // Splits.
  'split-layout',
  'resizable-split',
  // Grids.
  'auto-grid',
  'bento-grid',
  'masonry-grid',
  // Rows and stacks that only place their items.
  'switcher',
  'overflow-cluster',
  'scroll-rail',
  // Frames that only size or centre their content.
  'cover',
  'aspect-frame',
  // Scroll containers.
  'scroll-area',
]);

/** The docs app's groups without the layout-only components; a group left empty is dropped. */
const GALLERY_GROUPS = componentGroups
  .map((group) => ({
    id: group.id,
    title: group.title,
    items: group.items.filter((entry) => !LAYOUT_ONLY.has(entry.id)),
  }))
  .filter((group) => group.items.length > 0);

const TOTAL = GALLERY_GROUPS.reduce((sum, group) => sum + group.items.length, 0);

/** Examples are plain functions; calling them inside a component keeps any hooks they use valid. */
function Call({ fn }: { fn: () => ReactNode }): JSX.Element {
  return <>{fn()}</>;
}

/** True from the first time the element comes within a screen of the scroller's visible part. */
function useNear(ref: RefObject<Element | null>, root: RefObject<Element | null>): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || near) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { root: root.current, rootMargin: '480px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, root, near]);
  return near;
}

/** The fixture type, read off the docs app's loader so no private package path is imported. */
type Fixture = NonNullable<Awaited<ReturnType<typeof loadFixture>>>;
type Loaded =
  | { readonly status: 'wait' }
  | { readonly status: 'none' }
  | { readonly status: 'ready'; readonly fixture: Fixture };

function Card({
  entry,
  root,
}: {
  entry: CatalogComponent;
  root: RefObject<Element | null>;
}): JSX.Element {
  const ref = useRef<HTMLElement | null>(null);
  const near = useNear(ref, root);
  const [loaded, setLoaded] = useState<Loaded>({ status: 'wait' });

  useEffect(() => {
    if (!near) return undefined;
    let live = true;
    void (async () => {
      try {
        const fixture = await loadFixture(entry.id);
        if (live) setLoaded(fixture ? { status: 'ready', fixture } : { status: 'none' });
      } catch {
        if (live) setLoaded({ status: 'none' });
      }
    })();
    return () => {
      live = false;
    };
  }, [near, entry.id]);

  // A card keeps a floor before its example arrives, so the list does not collapse and then grow under the pointer.
  let body: ReactNode = (
    <span className="block h-96 rounded-sm bg-surface-muted" aria-hidden="true" />
  );
  if (loaded.status === 'none')
    body = <p className="m-0 text-small text-text-tertiary">No example.</p>;
  if (loaded.status === 'ready') {
    const { fixture } = loaded;
    const first = Object.values(fixture.examples)[0];
    const frame = fixture.frame ?? ((node: ReactNode): ReactNode => node);
    body = (
      <Boundary label={entry.name}>
        <Call fn={first ?? ((): ReactNode => frame(fixture.render({})))} />
      </Boundary>
    );
  }

  return (
    <article
      className="min-w-0 overflow-hidden rounded-lg bg-surface shadow-edge"
      ref={ref}
      aria-label={entry.name}
    >
      <header className="flex items-baseline justify-between gap-12 border-b border-border-subtle px-16 py-12">
        <h4 className="m-0 truncate text-small font-medium text-text">{entry.name}</h4>
        <code className="flex-none font-mono text-code-sm text-text-tertiary">{entry.id}</code>
      </header>
      <div className="max-h-dialog-md min-h-96 overflow-auto p-16" data-state={loaded.status}>
        {body}
      </div>
    </article>
  );
}

function matches(entry: CatalogComponent, needle: string): boolean {
  if (needle === '') return true;
  return (
    entry.name.toLowerCase().includes(needle) ||
    entry.id.includes(needle) ||
    entry.category.toLowerCase().includes(needle) ||
    entry.keywords.some((keyword) => keyword.toLowerCase().includes(needle))
  );
}

/** The groups and their cards. It takes no theme, so a theme change does not render it again. */
const Groups = memo(function Groups({
  needle,
  root,
}: {
  needle: string;
  root: RefObject<Element | null>;
}): JSX.Element {
  const groups = useMemo(
    () =>
      GALLERY_GROUPS.map((group) => ({
        id: group.id,
        title: group.title,
        items: group.items.filter((entry) => matches(entry, needle)),
      })).filter((group) => group.items.length > 0),
    [needle],
  );
  if (groups.length === 0)
    return <p className="m-0 text-body text-text-secondary">No component matches.</p>;
  return (
    <>
      {groups.map((group) => (
        <section
          className="flex min-w-0 flex-col gap-12"
          key={group.id}
          aria-labelledby={`cx-tt-g-${group.id}`}
        >
          <h3
            id={`cx-tt-g-${group.id}`}
            className="m-0 flex items-baseline gap-8 truncate text-title-sm font-medium text-text"
          >
            {group.title}
            <span className="text-caption font-normal tabular-nums text-text-tertiary">
              {group.items.length}
            </span>
          </h3>
          <AutoGrid minItemWidth="md" gap="md" align="start">
            {group.items.map((entry) => (
              <Card key={entry.id} entry={entry} root={root} />
            ))}
          </AutoGrid>
        </section>
      ))}
    </>
  );
});

export function Gallery({ state, mode }: { state: ThemeState; mode: Mode }): JSX.Element {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      GALLERY_GROUPS.reduce(
        (sum, group) => sum + group.items.filter((entry) => matches(entry, needle)).length,
        0,
      ),
    [needle],
  );

  return (
    <>
      <div className="flex flex-none items-center gap-12 border-b border-border-subtle px-12 py-8">
        <div className="min-w-0 flex-1">
          <Input
            aria-label="Filter components"
            size="sm"
            type="search"
            placeholder="Filter components"
            prefix={<Search />}
            value={query}
            onValueChange={setQuery}
          />
        </div>
        <Caption as="span" muted role="status">
          {needle === '' ? `${TOTAL} components` : `${shown} of ${TOTAL}`}
        </Caption>
        <Badge>{mode === 'light' ? 'Light' : 'Dark'}</Badge>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto" ref={rootRef}>
        <ThemeScope state={state} mode={mode} className="flex min-h-full flex-col gap-24 p-24">
          <Groups needle={needle} root={rootRef} />
        </ThemeScope>
      </div>
    </>
  );
}
