import { useEffect, useMemo, useRef, useState, type JSX, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Maximize2,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
} from '@caustic-ui/icons';
import {
  Badge,
  Button,
  Kbd,
  Select,
  SelectOption,
  SegmentedControl,
  SegmentedControlItem,
  Switch,
  Table,
  type TableColumn,
  type TableRow,
} from '@caustic-ui/react';
import type { Fixture } from '../../../../packages/react/src/lib/fixture.ts';
import { promptFor } from '../../../../packages/catalog/src/pipeline/emitters/component-to-prompt.emitter.ts';
import {
  catalog,
  components,
  groupOf,
  isAgentComponent,
  isLayoutComponent,
  isPublicComponent,
  loadFixture,
  loadSource,
  publicComponentOrder,
  type CatalogComponent,
  type CatalogProp,
  type CatalogSlot,
} from '../data.ts';
import { hrefFor } from '../router.ts';
import { useSettings, type Theme } from '../settings.tsx';
import {
  Boundary,
  Bullets,
  Chip,
  CopyButton,
  FullscreenOverlay,
  Mono,
  Page,
  PageHeader,
  Section,
  Specimen,
  TocRail,
  ViewportSwitcher,
  type TocItem,
  type ViewportPreset,
} from '../ui.tsx';

/** Examples are plain functions; calling them inside a component keeps any hooks they use valid. */
function Call({ fn }: { fn: () => ReactNode }) {
  return <>{fn()}</>;
}

const frameOf = (fx: Fixture) => fx.frame ?? ((n: ReactNode) => n);

/** The playground state "no value": the prop is left out, so the component's own default applies. */
const UNSET = '(unset)';

// ───────────────────────── Polar Code Block

/** Polar-style line-numbered Geist Mono 13px/24px code block. */
function CodeBlock({ code }: { code: string }) {
  const lines = code
    .replace(/\n$/, '')
    .split('\n')
    .map((text, index) => ({ lineNo: index + 1, text }));
  return (
    <div className="overflow-x-auto rounded-lg bg-surface p-24">
      <pre className="m-0 font-mono text-code tabular-nums text-text">
        <code>
          {lines.map((entry) => (
            <div key={entry.lineNo} className="flex gap-16">
              <span
                aria-hidden="true"
                className="w-20 flex-none select-none text-right text-text-disabled"
              >
                {entry.lineNo}
              </span>
              <span
                className={
                  entry.text.trimStart().startsWith('//') ? 'text-text-tertiary' : 'text-text'
                }
              >
                {entry.text.length > 0 ? entry.text : '\u00A0'}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

// ───────────────────────── Root props & Live JSX Generator

type Choice = { name: string; values: string[]; default: string };

const playable = (prop: CatalogProp) => prop.deprecated !== true;

function choicesOf(entry: CatalogComponent): Choice[] {
  return Object.entries(entry.props).flatMap(([name, p]) => {
    if (!p.values || !playable(p)) return [];
    const d = typeof p.default === 'string' && p.values.includes(p.default) ? p.default : undefined;
    return [
      { name, values: d === undefined ? [UNSET, ...p.values] : p.values, default: d ?? UNSET },
    ];
  });
}

function switchesOf(entry: CatalogComponent): { name: string; default: boolean }[] {
  return Object.entries(entry.props).flatMap(([name, p]) =>
    p.type.trim() === 'boolean' && name !== 'asChild' && playable(p)
      ? [{ name, default: p.default === true }]
      : [],
  );
}

function rootEventsOf(entry: CatalogComponent): string[] {
  return Object.entries(entry.events)
    .filter(([, e]) => e.owner === 'root')
    .map(([name]) => name);
}

function buildLiveSnippet(
  entry: CatalogComponent,
  choices: Choice[],
  switches: { name: string; default: boolean }[],
  values: Record<string, string>,
  flags: Record<string, boolean>,
): string {
  const attrs: string[] = [];
  for (const c of choices) {
    const val = values[c.name] ?? c.default;
    if (val !== UNSET && val !== c.default) {
      attrs.push(`${c.name}="${val}"`);
    }
  }
  for (const s of switches) {
    const val = flags[s.name] ?? s.default;
    if (val !== s.default) {
      attrs.push(val ? s.name : `${s.name}={false}`);
    }
  }
  const hasChildren = 'children' in entry.props;
  const openTag =
    attrs.length === 0
      ? hasChildren
        ? `<${entry.name}>${entry.name}</${entry.name}>`
        : `<${entry.name} />`
      : attrs.length <= 2
        ? hasChildren
          ? `<${entry.name} ${attrs.join(' ')}>${entry.name}</${entry.name}>`
          : `<${entry.name} ${attrs.join(' ')} />`
        : hasChildren
          ? `<${entry.name}\n  ${attrs.join('\n  ')}\n>\n  ${entry.name}\n</${entry.name}>`
          : `<${entry.name}\n  ${attrs.join('\n  ')}\n/>`;

  return `${entry.import}\n\nexport function Example() {\n  return (\n    ${openTag.replace(/\n/g, '\n    ')}\n  );\n}`;
}

function formatDefault(value: unknown): string {
  if (value === undefined) return '—';
  if (typeof value === 'string') return `"${value}"`;
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  try {
    return JSON.stringify(value) ?? '—';
  } catch {
    return '—';
  }
}

// ───────────────────────── Band 1: Install & Import Strip

function InstallStrip({ entry }: { entry: CatalogComponent }) {
  const [tab, setTab] = useState<'cli' | 'import'>('cli');
  const cliCmd = `npx @caustic-ui/cli add ${entry.id} --install`;
  const activeText = tab === 'cli' ? cliCmd : entry.import;

  return (
    <div className="rounded-lg border border-border-subtle bg-bg-sunken p-4">
      <div className="flex flex-wrap items-center justify-between gap-12 px-12 py-8">
        <SegmentedControl
          size="xs"
          aria-label="Install method"
          value={tab}
          onValueChange={(v) => {
            if (v === 'cli' || v === 'import') setTab(v);
          }}
        >
          <SegmentedControlItem value="cli">CLI</SegmentedControlItem>
          <SegmentedControlItem value="import">Import</SegmentedControlItem>
        </SegmentedControl>

        <div className="flex items-center gap-8">
          <CopyButton text={activeText} />
          <CopyPrompt id={entry.id} compact />
        </div>
      </div>

      <div className="overflow-x-auto rounded-md bg-surface px-16 py-12">
        <code className="font-mono text-code text-text">{activeText}</code>
      </div>
    </div>
  );
}

// ───────────────────────── Band 2: Interactive Double-Bezel Playground

function ChoiceControl({
  choice,
  value,
  onChange,
}: {
  choice: Choice;
  value: string;
  onChange: (v: string) => void;
}) {
  const long = choice.values.length > 4 || choice.values.join('').length > 34;
  return (
    <div className="grid min-w-0 content-start self-start gap-8">
      <span className="font-ui text-caption font-medium text-text-tertiary">{choice.name}</span>
      {long ? (
        <Select aria-label={choice.name} value={value} onValueChange={onChange}>
          {choice.values.map((v) => (
            <SelectOption key={v} value={v}>
              {v}
            </SelectOption>
          ))}
        </Select>
      ) : (
        <div className="relative max-w-full overflow-x-auto">
          <SegmentedControl
            size="xs"
            aria-label={choice.name}
            value={value}
            onValueChange={onChange}
          >
            {choice.values.map((v) => (
              <SegmentedControlItem key={v} value={v}>
                {v}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
      )}
    </div>
  );
}

const fallbackText = (v: unknown): string =>
  typeof v === 'function' || typeof v === 'symbol' || typeof v === 'bigint'
    ? String(v)
    : Object.prototype.toString.call(v);

const brief = (v: unknown): string => {
  if (v && typeof v === 'object' && 'nativeEvent' in v)
    return 'type' in v && typeof v.type === 'string' ? v.type : 'event';
  if (v === undefined) return '';
  if (typeof v === 'string') return `"${v}"`;
  try {
    return JSON.stringify(v)?.slice(0, 40) ?? fallbackText(v);
  } catch {
    return fallbackText(v);
  }
};

const REOPEN_OVERLAY_IDS = new Set(['dialog', 'menu', 'command-palette']);

function propNameFromChangeEvent(eventName: string): string | null {
  const match = /^on([A-Z].*)Change$/.exec(eventName);
  if (!match?.[1]) return null;
  const stem = match[1];
  return stem.charAt(0).toLowerCase() + stem.slice(1);
}

function Playground({ entry, fx }: { entry: CatalogComponent; fx: Fixture }) {
  const { theme: globalTheme } = useSettings();
  const [prevGlobalTheme, setPrevGlobalTheme] = useState<Theme>(globalTheme);
  const [stageTheme, setStageTheme] = useState<Theme>(globalTheme);
  if (globalTheme !== prevGlobalTheme) {
    setPrevGlobalTheme(globalTheme);
    setStageTheme(globalTheme);
  }
  const [mode, setMode] = useState<'preview' | 'code'>('preview');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewport, setViewport] = useState<ViewportPreset>('full');
  const [showControls, setShowControls] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const controlsPointerRef = useRef(false);
  const controlsPointerTimerRef = useRef<number | undefined>(undefined);
  const isLayout = isLayoutComponent(entry);

  const choices = useMemo(() => choicesOf(entry), [entry]);
  const switches = useMemo(() => switchesOf(entry), [entry]);
  const eventNames = useMemo(() => rootEventsOf(entry), [entry]);
  const switchNames = useMemo(() => new Set(switches.map((s) => s.name)), [switches]);
  const choiceMap = useMemo(() => new Map(choices.map((c) => [c.name, c])), [choices]);

  const initialValues = useMemo(
    () =>
      Object.fromEntries(
        choices.map((c) => {
          const override = fx.playgroundDefaults?.[c.name];
          const val =
            typeof override === 'string' && c.values.includes(override) ? override : c.default;
          return [c.name, val];
        }),
      ),
    [choices, fx.playgroundDefaults],
  );
  const initialFlags = useMemo(() => {
    const out: Record<string, boolean> = {};
    for (const s of switches) {
      const override = fx.playgroundDefaults?.[s.name];
      if (typeof override === 'boolean') out[s.name] = override;
    }
    return out;
  }, [switches, fx.playgroundDefaults]);

  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [flags, setFlags] = useState<Record<string, boolean>>(initialFlags);
  const [log, setLog] = useState<{ id: number; text: string }[]>([]);

  useEffect(
    () => () => {
      if (controlsPointerTimerRef.current !== undefined) {
        window.clearTimeout(controlsPointerTimerRef.current);
      }
    },
    [],
  );

  const markControlsPointer = () => {
    controlsPointerRef.current = true;
    if (controlsPointerTimerRef.current !== undefined) {
      window.clearTimeout(controlsPointerTimerRef.current);
    }
    controlsPointerTimerRef.current = window.setTimeout(() => {
      controlsPointerRef.current = false;
      controlsPointerTimerRef.current = undefined;
    }, 0);
  };

  const recorders = useMemo(
    () =>
      Object.fromEntries(
        eventNames.map((name) => {
          const syncedProp = propNameFromChangeEvent(name);
          const syncsBoolean = syncedProp !== null && switchNames.has(syncedProp);
          const syncedChoice = syncedProp !== null ? choiceMap.get(syncedProp) : undefined;
          const isOpenFlag =
            syncedProp !== null && (syncedProp === 'open' || syncedProp.endsWith('Open'));
          return [
            name,
            (...args: unknown[]) => {
              setLog((l) =>
                [
                  {
                    id: (l[0]?.id ?? 0) + 1,
                    text: `${name}(${args.map(brief).filter(Boolean).join(', ')})`,
                  },
                  ...l,
                ].slice(0, 6),
              );
              const next = args[0];
              if (syncsBoolean && syncedProp !== null && typeof next === 'boolean') {
                // Keep controlled open overlays mounted while the user interacts with Props panel controls
                // (e.g. changing Tooltip/Popover `side` without outside-pointer dismissal turning `open` off).
                if (!next && isOpenFlag && controlsPointerRef.current) return;
                setFlags((f) => (f[syncedProp] === next ? f : { ...f, [syncedProp]: next }));
              } else if (
                syncedChoice !== undefined &&
                syncedProp !== null &&
                typeof next === 'string' &&
                syncedChoice.values.includes(next)
              ) {
                setValues((v) => (v[syncedProp] === next ? v : { ...v, [syncedProp]: next }));
              }
            },
          ];
        }),
      ),
    [eventNames, switchNames, choiceMap],
  );

  const props: Record<string, unknown> = {
    ...recorders,
    ...Object.fromEntries(Object.entries(values).filter(([, v]) => v !== UNSET)),
    ...flags,
  };

  const liveCode = useMemo(
    () => buildLiveSnippet(entry, choices, switches, values, flags),
    [entry, choices, switches, values, flags],
  );

  const hasControls = choices.length > 0 || switches.length > 0 || eventNames.length > 0;

  const reset = () => {
    setValues(initialValues);
    setFlags(initialFlags);
    setLog([]);
    setResetKey((k) => k + 1);
  };

  // Remount only on explicit Reset or when a `default*` prop changes (which React reads only on mount),
  // preserving internal uncontrolled state (e.g. Select chosen value) across unrelated prop edits.
  const remountKey = useMemo(() => {
    const defaultEntries = [
      ...Object.entries(values).filter(([k]) => k.startsWith('default')),
      ...Object.entries(flags).filter(([k]) => k.startsWith('default')),
    ];
    return `${resetKey}:${JSON.stringify(defaultEntries)}`;
  }, [resetKey, values, flags]);

  const showReopenTrigger = REOPEN_OVERLAY_IDS.has(entry.id) && flags.open === false;

  const renderStageContent = () => (
    <Boundary key={remountKey} label={`${entry.id} playground`}>
      {frameOf(fx)(fx.render(props))}
      {showReopenTrigger ? (
        <Button size="sm" variant="soft" onClick={() => setFlags((f) => ({ ...f, open: true }))}>
          Open {entry.name}
        </Button>
      ) : null}
    </Boundary>
  );

  const controlsContent = hasControls ? (
    <>
      {choices.map((c) => (
        <ChoiceControl
          key={c.name}
          choice={c}
          value={values[c.name] ?? c.default}
          onChange={(v) => setValues((s) => ({ ...s, [c.name]: v }))}
        />
      ))}

      {switches.length > 0 ? (
        <div className="grid gap-12 border-t border-border-subtle pt-12">
          <span className="font-ui text-caption text-text-tertiary">Booleans</span>
          {switches.map((s) => (
            <label
              key={s.name}
              className="flex cursor-pointer items-center justify-between gap-12 font-ui text-body text-text"
            >
              <span className="font-ui text-small text-text-secondary">{s.name}</span>
              <Switch
                size="xs"
                aria-label={s.name}
                checked={flags[s.name] ?? s.default}
                onCheckedChange={(v) => setFlags((f) => ({ ...f, [s.name]: v }))}
              />
            </label>
          ))}
        </div>
      ) : null}

      {eventNames.length > 0 ? (
        <div className="grid gap-8 border-t border-border-subtle pt-12">
          <div className="flex items-center justify-between">
            <span className="font-ui text-caption text-text-tertiary">Events</span>
            {log.length > 0 ? (
              <Button size="xs" variant="ghost" onClick={() => setLog([])}>
                Clear
              </Button>
            ) : null}
          </div>
          <ol
            aria-live="polite"
            className="m-0 grid min-h-48 list-none gap-2 rounded-md bg-bg-sunken p-12 font-ui text-caption tabular-nums text-text-secondary"
          >
            {log.length === 0 ? (
              <li className="text-text-disabled">Interact to log events</li>
            ) : (
              log.map((item) => (
                <li key={item.id} className="break-all">
                  {item.text}
                </li>
              ))
            )}
          </ol>
        </div>
      ) : null}
    </>
  ) : null;

  const themeToggleBtn = (
    <Button
      size="xs"
      variant="soft"
      aria-label="Toggle preview stage theme"
      onClick={() => setStageTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
    >
      {stageTheme === 'dark' ? (
        <>
          <Sun />
          <span>Light stage</span>
        </>
      ) : (
        <>
          <Moon />
          <span>Dark stage</span>
        </>
      )}
    </Button>
  );

  const resetBtn = hasControls ? (
    <Button size="xs" variant="soft" onClick={reset}>
      <RotateCcw />
      <span>Reset</span>
    </Button>
  ) : null;

  const stageBg = stageTheme === 'light' ? 'bg-surface' : 'bg-bg';

  return (
    <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
      {/* Top double-bezel chrome bar */}
      <div className="flex flex-wrap items-center justify-between gap-12 px-16 py-8">
        <SegmentedControl
          size="xs"
          aria-label="Playground view"
          value={mode}
          onValueChange={(v) => {
            if (v === 'preview' || v === 'code') setMode(v);
          }}
        >
          <SegmentedControlItem value="preview">Preview</SegmentedControlItem>
          <SegmentedControlItem value="code">Code</SegmentedControlItem>
        </SegmentedControl>

        <div className="flex flex-wrap items-center gap-8">
          {mode === 'preview' ? themeToggleBtn : <CopyButton text={liveCode} />}
          {resetBtn}
          <Button
            size="xs"
            variant="soft"
            onClick={() => {
              setViewport('full');
              setIsFullscreen(true);
            }}
            aria-label="Open playground in fullscreen"
          >
            <Maximize2 />
            <span>Fullscreen</span>
          </Button>
        </div>
      </div>

      {mode === 'code' ? (
        <CodeBlock code={liveCode} />
      ) : (
        <div
          className={`grid min-w-0 gap-4 ${
            hasControls && !isLayout ? 'min-[1040px]:grid-cols-[minmax(0,1fr)_16rem]' : ''
          }`}
        >
          <div
            data-theme={stageTheme}
            data-testid="playground-stage"
            className={
              isLayout
                ? `relative flex min-h-220 min-w-0 items-stretch justify-start overflow-x-auto rounded-lg ${stageBg} p-12 text-text`
                : `relative flex min-h-220 min-w-0 items-center justify-center overflow-x-auto rounded-lg ${stageBg} p-32 text-text`
            }
          >
            {isFullscreen ? (
              <div className="flex min-h-220 w-full items-center justify-center p-24 font-ui text-small text-text-tertiary">
                Viewing in fullscreen
              </div>
            ) : (
              <div className={isLayout ? 'w-full min-w-0' : 'min-w-0 max-w-full'}>
                {renderStageContent()}
              </div>
            )}
          </div>

          {hasControls ? (
            <div
              onPointerDownCapture={markControlsPointer}
              className={
                isLayout
                  ? 'grid min-w-0 content-start items-start gap-16 rounded-lg bg-surface p-16 min-[900px]:grid-cols-2'
                  : 'grid min-w-0 content-start gap-16 rounded-lg bg-surface p-16'
              }
            >
              {controlsContent}
            </div>
          ) : null}
        </div>
      )}

      <FullscreenOverlay
        open={isFullscreen}
        onClose={() => setIsFullscreen(false)}
        title={entry.name}
        subtitle="Playground"
        toolbar={
          <>
            <SegmentedControl
              size="xs"
              aria-label="Fullscreen playground view"
              value={mode}
              onValueChange={(v) => {
                if (v === 'preview' || v === 'code') setMode(v);
              }}
            >
              <SegmentedControlItem value="preview">Preview</SegmentedControlItem>
              <SegmentedControlItem value="code">Code</SegmentedControlItem>
            </SegmentedControl>
            {mode === 'preview' ? (
              <>
                <div className="hidden min-[720px]:block">
                  <ViewportSwitcher value={viewport} onChange={setViewport} />
                </div>
                {themeToggleBtn}
                {hasControls ? (
                  <Button
                    size="xs"
                    variant={showControls ? 'solid' : 'soft'}
                    aria-pressed={showControls}
                    onClick={() => setShowControls((v) => !v)}
                  >
                    <SlidersHorizontal />
                    <span>Controls</span>
                  </Button>
                ) : null}
                {resetBtn}
              </>
            ) : (
              <CopyButton text={liveCode} />
            )}
          </>
        }
      >
        {mode === 'code' ? (
          <div className="min-h-0 flex-1 overflow-auto p-24">
            <div className="mx-auto max-w-page-lg">
              <CodeBlock code={liveCode} />
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 overflow-hidden">
            <div className="min-w-0 flex-1 overflow-hidden">
              {viewport === 'full' ? (
                <div
                  data-theme={stageTheme}
                  className={
                    isLayout
                      ? `docs-fullscreen-layout-stage h-full w-full overflow-auto ${stageBg} text-text`
                      : `flex h-full w-full items-center justify-center overflow-auto ${stageBg} p-32 text-text`
                  }
                >
                  {renderStageContent()}
                </div>
              ) : (
                <div className="flex h-full w-full justify-center overflow-auto bg-bg-sunken p-24">
                  <div
                    data-theme={stageTheme}
                    style={{ width: `${viewport}px`, maxWidth: '100%' }}
                    className={
                      isLayout
                        ? `docs-fullscreen-layout-stage h-full shrink-0 overflow-auto rounded-lg border border-border-subtle ${stageBg} text-text`
                        : `flex h-full shrink-0 items-center justify-center overflow-auto rounded-lg border border-border-subtle ${stageBg} p-32 text-text`
                    }
                  >
                    {renderStageContent()}
                  </div>
                </div>
              )}
            </div>
            {hasControls && showControls ? (
              <aside
                aria-label="Playground controls"
                onPointerDownCapture={markControlsPointer}
                className="hidden w-shell-list shrink-0 overflow-y-auto border-l border-border-subtle bg-surface p-16 min-[900px]:grid min-[900px]:content-start min-[900px]:gap-16"
              >
                {controlsContent}
              </aside>
            ) : null}
          </div>
        )}
      </FullscreenOverlay>
    </div>
  );
}

// ───────────────────────── Band 3: Examples (with Preview | Code toggle when code exists)

function ExampleCard({
  entryId,
  title,
  code,
  render,
  isLayout,
}: {
  entryId: string;
  title: string;
  code: string | undefined;
  render: () => ReactNode;
  isLayout: boolean;
}) {
  const [view, setView] = useState<'preview' | 'code'>('preview');
  return (
    <Specimen
      title={title}
      actions={
        code ? (
          <div className="flex items-center gap-8">
            <SegmentedControl
              size="xs"
              aria-label={`${title} view`}
              value={view}
              onValueChange={(v) => {
                if (v === 'preview' || v === 'code') setView(v);
              }}
            >
              <SegmentedControlItem value="preview">Preview</SegmentedControlItem>
              <SegmentedControlItem value="code">Code</SegmentedControlItem>
            </SegmentedControl>
            {view === 'code' ? <CopyButton text={code} /> : null}
          </div>
        ) : undefined
      }
      flush={(view === 'code' && Boolean(code)) || isLayout}
      fullscreenable={view === 'preview'}
      fullscreenLayout={isLayout}
    >
      {view === 'code' && code ? (
        <CodeBlock code={code} />
      ) : (
        <div className={isLayout ? 'min-w-0 w-full p-12' : 'min-w-0'}>
          <Boundary label={`${entryId} ${title}`}>
            <Call fn={render} />
          </Boundary>
        </div>
      )}
    </Specimen>
  );
}

function Examples({ entry, fx }: { entry: CatalogComponent; fx: Fixture }) {
  const list = Object.entries(fx.examples);
  const isLayout = isLayoutComponent(entry);
  return (
    <div className="grid min-w-0 gap-24">
      {list.map(([name, render]) => {
        const meta = entry.examples.find((e) => e.id === name);
        return (
          <ExampleCard
            key={name}
            entryId={entry.id}
            title={meta?.title ?? name}
            code={meta?.code}
            render={render}
            isLayout={isLayout}
          />
        );
      })}
    </div>
  );
}

// ───────────────────────── Band 5: API Reference (Props & Events)

const propColumns: TableColumn[] = [
  { key: 'prop', header: 'Prop' },
  { key: 'type', header: 'Type' },
  { key: 'default', header: 'Default' },
  { key: 'description', header: 'Description' },
];

const eventColumns: TableColumn[] = [
  { key: 'event', header: 'Event' },
  { key: 'payload', header: 'Payload' },
  { key: 'when', header: 'When' },
];

function ApiReference({ entry }: { entry: CatalogComponent }) {
  const [showDeprecated, setShowDeprecated] = useState(false);
  const allProps = Object.entries(entry.props);
  const activeProps = allProps.filter(([, p]) => p.deprecated !== true);
  const deprecatedCount = allProps.length - activeProps.length;
  const visibleProps = showDeprecated ? allProps : activeProps;
  const events = Object.entries(entry.events);

  const propMap = new Map(visibleProps);
  const propRows: TableRow[] = visibleProps.map(([name]) => ({ id: name }));
  const renderPropCell = (row: TableRow, column: TableColumn): ReactNode => {
    const prop = propMap.get(row.id);
    if (!prop) return null;
    switch (column.key) {
      case 'prop':
        return (
          <span className="inline-flex items-center gap-8 whitespace-nowrap font-ui text-small font-medium text-text">
            {row.id}
            {prop.required ? (
              <span title="Required" className="inline-block size-6 rounded-full bg-text" />
            ) : null}
            {prop.deprecated ? (
              <Badge size="xs" variant="soft">
                deprecated
              </Badge>
            ) : null}
          </span>
        );
      case 'type':
        return (
          <span className="break-words font-ui text-caption text-text-secondary">{prop.type}</span>
        );
      case 'default':
        return (
          <span className="whitespace-nowrap font-ui text-caption tabular-nums text-text-tertiary">
            {formatDefault(prop.default)}
          </span>
        );
      case 'description':
        return (
          <span className="block min-w-224 text-body text-text-secondary">
            {prop.description || '—'}
          </span>
        );
      default:
        return null;
    }
  };

  const eventMap = new Map(events);
  const eventRows: TableRow[] = events.map(([name]) => ({ id: name }));
  const renderEventCell = (row: TableRow, column: TableColumn): ReactNode => {
    const ev = eventMap.get(row.id);
    if (!ev) return null;
    switch (column.key) {
      case 'event':
        return (
          <span className="whitespace-nowrap font-ui text-small font-medium text-text">
            {row.id}
          </span>
        );
      case 'payload':
        return <span className="font-ui text-caption text-text-secondary">{ev.payload}</span>;
      case 'when':
        return <span className="block min-w-224 text-body text-text-secondary">{ev.when}</span>;
      default:
        return null;
    }
  };

  const subParts = Object.entries(entry.exportProps ?? {}).filter(
    ([exp, map]) => exp !== entry.name && Object.keys(map).length > 0,
  );
  const partMetaMap = new Map(entry.parts.map((pt) => [pt.name, pt]));

  return (
    <div className="grid min-w-0 gap-24">
      <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
        <div className="flex items-center justify-between gap-12 px-16 py-8">
          <span className="font-ui text-small text-text-secondary">
            {entry.name} props ({visibleProps.length})
          </span>
          {deprecatedCount > 0 ? (
            <Button size="xs" variant="ghost" onClick={() => setShowDeprecated((s) => !s)}>
              {showDeprecated ? 'Hide deprecated' : `Show ${deprecatedCount} deprecated`}
            </Button>
          ) : null}
        </div>
        <Table
          aria-label="Component props"
          radius="lg"
          columns={propColumns}
          rows={propRows}
          renderCell={renderPropCell}
        />
      </div>

      {subParts.map(([partName, partProps]) => {
        const partEntries = Object.entries(partProps);
        const visiblePartProps = showDeprecated
          ? partEntries
          : partEntries.filter(([, p]) => p.deprecated !== true);
        const partMap = new Map(visiblePartProps);
        const partRows: TableRow[] = visiblePartProps.map(([name]) => ({ id: name }));
        const meta = partMetaMap.get(partName);
        const renderPartCell = (row: TableRow, column: TableColumn): ReactNode => {
          const prop = partMap.get(row.id);
          if (!prop) return null;
          switch (column.key) {
            case 'prop':
              return (
                <span className="inline-flex items-center gap-8 whitespace-nowrap font-ui text-small font-medium text-text">
                  {row.id}
                  {prop.required ? (
                    <span title="Required" className="inline-block size-6 rounded-full bg-text" />
                  ) : null}
                  {prop.deprecated ? (
                    <Badge size="xs" variant="soft">
                      deprecated
                    </Badge>
                  ) : null}
                </span>
              );
            case 'type':
              return (
                <span className="break-words font-ui text-caption text-text-secondary">
                  {prop.type}
                </span>
              );
            case 'default':
              return (
                <span className="whitespace-nowrap font-ui text-caption tabular-nums text-text-tertiary">
                  {formatDefault(prop.default)}
                </span>
              );
            case 'description':
              return (
                <span className="block min-w-224 text-body text-text-secondary">
                  {prop.description || '—'}
                </span>
              );
            default:
              return null;
          }
        };
        return (
          <div key={partName} className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-8 px-16 py-8">
              <span className="inline-flex flex-wrap items-baseline gap-8 font-ui text-small font-medium tabular-nums text-text">
                <span>
                  {partName} ({visiblePartProps.length})
                </span>
                {meta?.parent ? (
                  <span className="font-ui text-caption font-normal text-text-tertiary">
                    inside {meta.parent}
                  </span>
                ) : null}
              </span>
              {meta?.description ? (
                <span className="font-ui text-caption text-text-secondary">{meta.description}</span>
              ) : null}
            </div>
            <Table
              aria-label={`${partName} props`}
              radius="lg"
              columns={propColumns}
              rows={partRows}
              renderCell={renderPartCell}
            />
          </div>
        );
      })}

      {events.length > 0 ? (
        <div className="rounded-xl border border-border-subtle bg-bg-sunken p-4">
          <div className="px-16 py-8">
            <span className="font-ui text-small text-text-secondary">Events ({events.length})</span>
          </div>
          <Table
            aria-label="Component events"
            radius="lg"
            columns={eventColumns}
            rows={eventRows}
            renderCell={renderEventCell}
          />
        </div>
      ) : null}
    </div>
  );
}

// ───────────────────────── Band 6: Anatomy & Composition

type SlotNode = { slot: CatalogSlot; children: SlotNode[] };

function slotTree(slots: CatalogSlot[]): SlotNode[] {
  const names = new Set(slots.map((s) => s.slot));
  const parentOf = (s: CatalogSlot) =>
    s.parent !== undefined && s.parent !== s.slot && names.has(s.parent) ? s.parent : 'root';
  const under = (parent: string): SlotNode[] =>
    slots
      .filter((s) => s.slot !== 'root' && parentOf(s) === parent)
      .map((s) => ({ slot: s, children: under(s.slot) }));
  const top = under('root');
  const root = slots.find((s) => s.slot === 'root');
  return root ? [{ slot: root, children: top }] : top;
}

function SlotList({ nodes, nested = false }: { nodes: SlotNode[]; nested?: boolean }) {
  return (
    <ul className={`m-0 grid list-none gap-8 p-0 ${nested ? 'border-l border-border pl-16' : ''}`}>
      {nodes.map(({ slot, children }) => (
        <li key={`${slot.slot}-${slot.dataSlot}`} className="grid gap-4">
          <div className="flex flex-wrap items-center gap-8">
            <Mono>data-slot="{slot.dataSlot}"</Mono>
            <Chip>{slot.el === 'any' ? 'any element' : `<${slot.el}>`}</Chip>
            {slot.optional ? (
              <Badge size="xs" variant="outline">
                optional
              </Badge>
            ) : null}
          </div>
          {children.length > 0 ? (
            <div className="pl-12">
              <SlotList nodes={children} nested />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

// ───────────────────────── Agent Prompt Helper

function CopyPrompt({ id, compact = false }: { id: string; compact?: boolean }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      const prompt = promptFor(catalog, id, { source: await loadSource(id) });
      if (!prompt) throw new Error(`no prompt for ${id}`);
      await navigator.clipboard.writeText(prompt.text);
      setState('copied');
    } catch {
      setState('failed');
    }
    window.setTimeout(() => setState('idle'), 2000);
  };

  if (compact) {
    return (
      <Button
        size="xs"
        variant="soft"
        onClick={() => {
          void copy();
        }}
      >
        {state === 'copied' ? <Check /> : <Copy />}
        <span>
          {state === 'copied' ? 'Prompt copied' : state === 'failed' ? 'Failed' : 'Copy prompt'}
        </span>
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-12">
      <Button
        variant="solid"
        size="sm"
        onClick={() => {
          void copy();
        }}
      >
        {state === 'copied' ? 'Copied prompt' : state === 'failed' ? 'Copy failed' : 'Copy prompt'}
      </Button>
    </div>
  );
}

// ───────────────────────── Main 8-Band Component Page

export function ComponentPage({ id }: { id: string }): JSX.Element {
  const entry = components[id];
  const [fx, setFx] = useState<Fixture | undefined | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    let live = true;
    const load = async () => {
      try {
        const fixture = await loadFixture(id);
        if (live) setFx(fixture);
      } catch (e) {
        if (live) {
          setLoadError(String(e));
          setFx(undefined);
        }
      }
    };
    void load();
    return () => {
      live = false;
      mountedRef.current = false;
    };
  }, [id]);

  const handleRetry = () => {
    setFx(null);
    setLoadError(null);
    void (async () => {
      try {
        const fixture = await loadFixture(id);
        if (mountedRef.current) setFx(fixture);
      } catch (e) {
        if (mountedRef.current) {
          setLoadError(String(e));
          setFx(undefined);
        }
      }
    })();
  };

  if (!entry) {
    return (
      <Page>
        <PageHeader title="Not found" lead={`There is no component “${id}”.`} />
      </Page>
    );
  }

  const hasKeyboard = Object.keys(entry.keyboard).length > 0;
  const hasPointer = entry.pointer.length > 0;
  const hasA11y = entry.a11y.notes.length > 0 || entry.a11y.labelRequired;
  const hasAccessibilityBand = hasKeyboard || hasPointer || hasA11y;
  const publicUsedBy = entry.usedBy.filter((u) => isPublicComponent(u));
  const publicPairs = entry.pairs.filter((pid) => isPublicComponent(pid));
  const publicConsider = entry.consider.filter((c) => isPublicComponent(c.id));
  const hasAnatomyBand =
    entry.slots.length > 0 || publicUsedBy.length > 0 || publicPairs.length > 0;
  const hasPropsOrEvents =
    Object.keys(entry.props).length > 0 ||
    Object.keys(entry.events).length > 0 ||
    Object.entries(entry.exportProps ?? {}).some(
      ([exp, map]) => exp !== entry.name && Object.keys(map).length > 0,
    );
  const hasExamples = Boolean(fx && Object.keys(fx.examples).length > 0);

  const tocItems: TocItem[] = [
    { id: 'playground', title: 'Playground' },
    ...(hasExamples ? [{ id: 'examples', title: 'Examples' }] : []),
    ...(hasPropsOrEvents ? [{ id: 'api', title: 'API Reference' }] : []),
    ...(hasAnatomyBand ? [{ id: 'anatomy', title: 'Anatomy' }] : []),
    ...(hasAccessibilityBand ? [{ id: 'accessibility', title: 'Accessibility' }] : []),
    { id: 'agents', title: 'For agents' },
  ];

  const keyboard = Object.entries(entry.keyboard);
  const tree = slotTree(entry.slots);
  const details = entry.detail
    ? entry.detail
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];
  const loading = fx === null;

  const orderIndex = publicComponentOrder.findIndex((c) => c.id === entry.id);
  const prevComp = orderIndex > 0 ? publicComponentOrder[orderIndex - 1] : undefined;
  const nextComp =
    orderIndex >= 0 && orderIndex < publicComponentOrder.length - 1
      ? publicComponentOrder[orderIndex + 1]
      : undefined;

  return (
    <Page
      aside={
        <TocRail
          items={tocItems}
          footer={
            <div className="grid gap-8">
              <span className="font-ui text-caption text-text-tertiary">Quick actions</span>
              <CopyPrompt id={id} compact />
            </div>
          }
        />
      }
    >
      {/* Band 1: Editorial Header + 1-Click Install/Import Bar */}
      <div className="grid gap-24">
        <PageHeader
          eyebrow={
            <>
              <a href={hrefFor.home} className="text-text-tertiary no-underline hover:text-text">
                Docs
              </a>
              <span aria-hidden>/</span>
              <span>{groupOf(entry)}</span>
              {isAgentComponent(entry) ? (
                <span className="rounded-full bg-surface-muted px-8 py-2 font-ui text-caption text-text-tertiary">
                  Preview
                </span>
              ) : null}
            </>
          }
          title={entry.name}
          lead={entry.intent}
        />

        <InstallStrip entry={entry} />
      </div>

      {/* Band 2: Interactive Double-Bezel Playground */}
      <Section id="playground" title="Playground">
        {loading ? (
          <div className="rounded-xl bg-bg-sunken p-4">
            <div className="flex min-h-220 items-center justify-center rounded-lg bg-surface text-body text-text-tertiary">
              Loading specimen…
            </div>
          </div>
        ) : fx ? (
          <Playground key={entry.id} entry={entry} fx={fx} />
        ) : loadError ? (
          <div role="alert" className="grid gap-12 rounded-lg bg-surface p-24">
            <div className="grid gap-4">
              <p className="m-0 font-ui text-body font-medium text-text">
                Failed to load specimen for {entry.name}.
              </p>
              <p className="m-0 font-ui text-small text-text-secondary">
                A newer version of the docs may have been deployed, or the network request was
                interrupted.
              </p>
              <p className="m-0 font-ui text-caption text-text-tertiary">{loadError}</p>
            </div>
            <div className="flex flex-wrap items-center gap-8">
              <Button
                variant="solid"
                size="sm"
                onClick={() => {
                  window.location.reload();
                }}
              >
                Reload page
              </Button>
              <Button variant="soft" size="sm" onClick={handleRetry}>
                Retry
              </Button>
            </div>
          </div>
        ) : (
          <p role="alert" className="m-0 font-ui text-body text-danger-text">
            No fixture found for {id}.
          </p>
        )}
      </Section>

      {/* Band 3: Examples */}
      {fx && Object.keys(fx.examples).length > 0 ? (
        <Section id="examples" title="Examples">
          <Examples entry={entry} fx={fx} />
        </Section>
      ) : null}

      {/* Band 5: API Reference (Props & Events) */}
      {hasPropsOrEvents ? (
        <Section
          id="api"
          title="API Reference"
          description="Root and compound sub-part props and events extracted from the component source."
        >
          <ApiReference entry={entry} />
        </Section>
      ) : null}

      {/* Band 6: Anatomy & Composition */}
      {hasAnatomyBand ? (
        <Section id="anatomy" title="Anatomy & composition">
          {entry.slots.length > 0 ? (
            <div className="rounded-lg bg-surface p-24">
              <SlotList nodes={tree} />
            </div>
          ) : null}

          {publicUsedBy.length > 0 ? (
            <div className="grid gap-12">
              <span className="font-ui text-small text-text-tertiary">Used by</span>
              <div className="flex flex-wrap gap-8">
                {publicUsedBy.map((uid) => {
                  const target = components[uid];
                  return (
                    <a
                      key={uid}
                      href={hrefFor.component(uid)}
                      className="rounded-full bg-surface px-12 py-4 font-ui text-small text-text-secondary no-underline transition-colors duration-quick hover:bg-surface-raised hover:text-text"
                    >
                      {target?.name ?? uid}
                    </a>
                  );
                })}
              </div>
            </div>
          ) : null}
          {publicPairs.length > 0 ? (
            <div className="grid gap-12">
              <span className="font-ui text-small text-text-tertiary">Commonly paired with</span>
              <div className="flex flex-wrap gap-8">
                {publicPairs.map((pid) => {
                  const target = components[pid];
                  return (
                    <a
                      key={pid}
                      href={hrefFor.component(pid)}
                      className="rounded-full bg-surface px-12 py-4 font-ui text-small text-text-secondary no-underline transition-colors duration-quick hover:bg-surface-raised hover:text-text"
                    >
                      {target?.name ?? pid}
                    </a>
                  );
                })}
              </div>
            </div>
          ) : null}
        </Section>
      ) : null}

      {/* Band 7: Accessibility & Keyboard */}
      {hasAccessibilityBand ? (
        <Section id="accessibility" title="Accessibility & keyboard">
          {hasKeyboard ? (
            <div className="rounded-lg bg-surface px-24 py-8">
              <dl className="m-0 grid">
                {keyboard.map(([k, action]) => (
                  <div
                    key={k}
                    className="grid items-center gap-x-16 gap-y-4 border-b border-border-subtle py-12 last:border-b-0 min-[700px]:grid-cols-[14rem_1fr]"
                  >
                    <dt className="flex flex-wrap items-center gap-4">
                      {k.split('+').map((part, i) => (
                        <span key={part.trim()} className="inline-flex items-center gap-4">
                          {i > 0 ? <span className="text-text-tertiary">+</span> : null}
                          <Kbd>{part.trim()}</Kbd>
                        </span>
                      ))}
                    </dt>
                    <dd className="m-0 font-ui text-body text-text-secondary">{action}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {hasPointer ? (
            <div className="grid gap-12">
              <span className="font-ui text-small text-text-tertiary">Pointer</span>
              <Bullets items={entry.pointer} />
            </div>
          ) : null}

          {hasA11y ? (
            <div className="grid gap-12">
              <div className="flex items-center gap-12">
                <span className="font-ui text-small text-text-tertiary">Accessibility</span>
                {entry.a11y.labelRequired ? (
                  <Badge size="xs" variant="outline">
                    label required
                  </Badge>
                ) : null}
              </div>
              {entry.a11y.notes.length > 0 ? <Bullets items={entry.a11y.notes} /> : null}
            </div>
          ) : null}
        </Section>
      ) : null}

      {/* Band 8: For Agents & Prev/Next Footer */}
      <Section
        id="agents"
        title="For agents"
        description="Usage guidance and context provided by the Caustic CLI."
      >
        <CopyPrompt id={id} />

        {entry.guidance.length > 0 ? (
          <Bullets items={entry.guidance} />
        ) : (
          <p className="m-0 font-ui text-body text-text-tertiary">No guidance yet.</p>
        )}

        {details.map((p) => (
          <p
            key={p}
            className="m-0 max-w-measure-prose font-ui text-body text-text-secondary text-pretty"
          >
            {p}
          </p>
        ))}

        {publicConsider.length > 0 ? (
          <div className="grid gap-12">
            <span className="font-ui text-small text-text-tertiary">
              When to consider another component
            </span>
            <ul className="m-0 grid gap-8 pl-20 font-ui text-body text-text-secondary">
              {publicConsider.map((alt) => (
                <li key={alt.id}>
                  Use{' '}
                  <a href={hrefFor.component(alt.id)} className="text-text underline">
                    {components[alt.id]?.name ?? alt.id}
                  </a>{' '}
                  when {alt.when.replace(/\.$/, '')}.
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {entry.keywords.length > 0 ? (
          <div className="grid gap-8 pt-4">
            <span className="font-ui text-small text-text-tertiary">Keywords</span>
            <div className="flex flex-wrap gap-8">
              {entry.keywords.map((k) => (
                <Chip key={k}>{k}</Chip>
              ))}
            </div>
          </div>
        ) : null}
      </Section>

      {prevComp || nextComp ? (
        <nav
          aria-label="Component pagination"
          className="grid grid-cols-1 gap-12 border-t border-border-subtle pt-28 min-[640px]:grid-cols-2"
        >
          {prevComp ? (
            <a
              href={hrefFor.component(prevComp.id)}
              className="group grid gap-8 rounded-lg bg-surface p-24 no-underline transition-colors duration-quick hover:bg-surface-raised"
            >
              <span className="inline-flex items-center gap-8 text-small text-text-tertiary">
                <ArrowLeft className="size-icon-xs" />
                <span>Previous</span>
              </span>
              <span className="text-title font-normal text-text">{prevComp.name}</span>
              <span className="text-small text-text-secondary">{groupOf(prevComp)}</span>
            </a>
          ) : (
            <div />
          )}

          {nextComp ? (
            <a
              href={hrefFor.component(nextComp.id)}
              className="group grid justify-items-end gap-8 rounded-lg bg-surface p-24 text-right no-underline transition-colors duration-quick hover:bg-surface-raised"
            >
              <span className="inline-flex items-center gap-8 text-small text-text-tertiary">
                <span>Next</span>
                <ArrowRight className="size-icon-xs" />
              </span>
              <span className="text-title font-normal text-text">{nextComp.name}</span>
              <span className="text-small text-text-secondary">{groupOf(nextComp)}</span>
            </a>
          ) : (
            <div />
          )}
        </nav>
      ) : null}
    </Page>
  );
}
