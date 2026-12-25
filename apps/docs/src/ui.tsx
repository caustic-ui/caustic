import { Component, isValidElement, useEffect, useState, type JSX, type ReactNode } from 'react';
import {
  Check,
  ChevronRight,
  Copy,
  FileText,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
} from '@caustic-ui/icons';
import {
  Badge,
  Button,
  Dialog,
  DialogTitle,
  SegmentedControl,
  SegmentedControlItem,
} from '@caustic-ui/react';
import { assetHref } from './router.ts';
import { useSettings, type Theme } from './settings.tsx';

/** Catches a failing live example so one broken specimen never blanks the page. */
export class Boundary extends Component<
  { label: string; children: ReactNode },
  { error: Error | null }
> {
  override state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error): { error: Error } {
    return { error };
  }
  override render(): ReactNode {
    if (this.state.error) {
      return (
        <div
          role="alert"
          className="rounded-md bg-danger-wash p-12 font-ui text-small text-danger-text"
        >
          {this.props.label} failed to render: {this.state.error.message}
        </div>
      );
    }
    return this.props.children;
  }
}

export function Page({
  aside,
  wide = false,
  children,
}: {
  aside?: ReactNode;
  /** The whole page width, for drawings and grids of cards. */
  wide?: boolean;
  children: ReactNode;
}): JSX.Element {
  if (aside) {
    return (
      <div className="mx-auto grid w-full min-w-0 max-w-page-lg grid-cols-[minmax(0,1fr)] items-start gap-section px-24 py-36 min-[900px]:px-page min-[900px]:py-48 min-[1280px]:grid-cols-[minmax(0,var(--cs-page-narrow))_var(--cs-shell-toc)] min-[1280px]:justify-between">
        <article className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-section">
          {children}
        </article>
        <aside className="hidden min-[1280px]:sticky min-[1280px]:top-96 min-[1280px]:block">
          {aside}
        </aside>
      </div>
    );
  }
  return (
    <article
      className={`mx-auto grid w-full min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-section px-24 py-36 min-[900px]:px-page min-[900px]:py-48 ${wide ? 'max-w-page-lg' : 'max-w-page-narrow'}`}
    >
      {children}
    </article>
  );
}

export function PageHeader({
  eyebrow,
  title,
  lead,
  badges,
  actions,
}: {
  eyebrow?: ReactNode;
  title: string;
  lead?: ReactNode;
  badges?: ReactNode;
  actions?: ReactNode;
}): JSX.Element {
  return (
    <header className="grid gap-12">
      {eyebrow ? (
        <div className="flex flex-wrap items-center gap-8 text-small text-text-tertiary">
          {eyebrow}
        </div>
      ) : null}
      <div className="flex flex-wrap items-baseline justify-between gap-16">
        <h1 className="m-0 font-ui text-display font-normal text-text text-balance">{title}</h1>
        {actions ? <div className="flex flex-wrap items-center gap-8">{actions}</div> : null}
      </div>
      {lead ? (
        <p className="m-0 max-w-measure-prose font-ui text-prose text-text-secondary text-pretty">
          {lead}
        </p>
      ) : null}
      {badges ? <div className="flex flex-wrap items-center gap-8 pt-4">{badges}</div> : null}
    </header>
  );
}

export function Section({
  id,
  title,
  description,
  actions,
  children,
}: {
  id?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}): JSX.Element {
  return (
    <section
      id={id}
      data-section={id}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-24 pt-16"
    >
      <div className="flex flex-wrap items-end justify-between gap-12">
        <div className="grid gap-8">
          <h2 className="m-0 font-ui text-title-lg font-normal text-text text-balance">{title}</h2>
          {description ? (
            <p className="m-0 max-w-measure-body font-ui text-body text-text-secondary text-pretty">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? <div className="flex items-center gap-8">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

export type ViewportPreset = 'full' | '1280' | '900' | '390';

function isViewportPreset(v: string): v is ViewportPreset {
  return v === 'full' || v === '1280' || v === '900' || v === '390';
}

export function ViewportSwitcher({
  value,
  onChange,
}: {
  value: ViewportPreset;
  onChange: (value: ViewportPreset) => void;
}): JSX.Element {
  return (
    <SegmentedControl
      size="xs"
      aria-label="Preview viewport width"
      value={value}
      onValueChange={(v) => {
        if (isViewportPreset(v)) onChange(v);
      }}
    >
      <SegmentedControlItem value="full">Full</SegmentedControlItem>
      <SegmentedControlItem value="1280">1280</SegmentedControlItem>
      <SegmentedControlItem value="900">900</SegmentedControlItem>
      <SegmentedControlItem value="390">390</SegmentedControlItem>
    </SegmentedControl>
  );
}

/** Full-viewport preview dialog with ESC close and body scroll lock. */
export function FullscreenOverlay({
  open,
  onClose,
  title,
  subtitle,
  toolbar,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  toolbar?: ReactNode;
  children: ReactNode;
}): JSX.Element {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      radius="none"
      shadow="none"
      aria-label={`${title} fullscreen preview`}
      aria-describedby={undefined}
      className="inset-0 top-0 left-0 flex h-dvh max-h-none w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 border-0 bg-bg p-0 text-text"
    >
      <header className="flex h-shell-header-h shrink-0 items-center justify-between gap-12 border-b border-border-subtle bg-bg-sunken px-16">
        <div className="flex min-w-0 items-center gap-12">
          <DialogTitle asChild>
            <span className="truncate font-ui text-small font-medium text-text">{title}</span>
          </DialogTitle>
          {subtitle ? (
            <span className="hidden font-ui text-caption text-text-tertiary min-[640px]:inline">
              {subtitle}
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-8">
          {toolbar}
          <Button size="xs" variant="soft" onClick={onClose} aria-label="Exit fullscreen preview">
            <Minimize2 />
            <span>Esc</span>
          </Button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 overflow-hidden">{children}</div>
    </Dialog>
  );
}

/** Polar-style double-bezel live specimen: outer bezel with quiet hairline + bg-surface (light) / bg-bg (dark) canvas stage. */
export function Specimen({
  title,
  meta,
  actions,
  stageTheme,
  children,
  flush = false,
  fullscreenable = false,
  fullscreenLayout = false,
}: {
  title: string;
  meta?: ReactNode;
  actions?: ReactNode;
  stageTheme?: 'light' | 'dark';
  children: ReactNode;
  flush?: boolean;
  fullscreenable?: boolean;
  fullscreenLayout?: boolean;
}): JSX.Element {
  const { theme: globalTheme } = useSettings();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewport, setViewport] = useState<ViewportPreset>('full');
  const [fsTheme, setFsTheme] = useState<Theme>(stageTheme ?? globalTheme);

  const openFullscreen = () => {
    setFsTheme(stageTheme ?? globalTheme);
    setViewport('full');
    setIsFullscreen(true);
  };

  const effectiveTheme = stageTheme ?? globalTheme;
  const stageBg = effectiveTheme === 'light' ? 'bg-surface' : 'bg-bg';
  const fsStageBg = fsTheme === 'light' ? 'bg-surface' : 'bg-bg';

  const fsStageClass = fullscreenLayout
    ? `docs-fullscreen-layout-stage h-full w-full overflow-auto ${fsStageBg} text-text`
    : `flex h-full w-full items-center justify-center overflow-auto ${fsStageBg} p-32 text-text`;

  return (
    <figure className="m-0 min-w-0 rounded-xl border border-border-subtle bg-bg-sunken p-4">
      <figcaption className="flex flex-wrap items-center justify-between gap-12 px-16 py-8">
        <span className="font-ui text-small text-text-secondary">{title}</span>
        <div className="flex flex-wrap items-center gap-12">
          {meta ? (
            <span className="font-ui text-caption tabular-nums text-text-tertiary">{meta}</span>
          ) : null}
          {actions}
          {fullscreenable ? (
            <Button
              size="xs"
              variant="soft"
              onClick={openFullscreen}
              aria-label={`Open ${title} in fullscreen`}
            >
              <Maximize2 />
              <span>Fullscreen</span>
            </Button>
          ) : null}
        </div>
      </figcaption>
      <div
        data-theme={stageTheme}
        className={
          flush
            ? `relative min-w-0 overflow-x-auto rounded-lg ${stageBg} text-text`
            : `relative grid min-w-0 content-start gap-16 overflow-x-auto rounded-lg ${stageBg} px-24 py-28 text-text min-[900px]:px-28`
        }
      >
        {isFullscreen ? (
          <div className="flex min-h-220 items-center justify-center p-24 font-ui text-small text-text-tertiary">
            Viewing in fullscreen
          </div>
        ) : (
          children
        )}
      </div>
      {fullscreenable ? (
        <FullscreenOverlay
          open={isFullscreen}
          onClose={() => setIsFullscreen(false)}
          title={title}
          subtitle="Example"
          toolbar={
            <>
              <div className="hidden min-[720px]:block">
                <ViewportSwitcher value={viewport} onChange={setViewport} />
              </div>
              <Button
                size="xs"
                variant="soft"
                aria-label="Toggle fullscreen preview theme"
                onClick={() => setFsTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              >
                {fsTheme === 'dark' ? (
                  <>
                    <Sun />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon />
                    <span>Dark</span>
                  </>
                )}
              </Button>
            </>
          }
        >
          {viewport === 'full' ? (
            <div data-theme={fsTheme} className={fsStageClass}>
              {children}
            </div>
          ) : (
            <div className="flex h-full w-full justify-center overflow-auto bg-bg-sunken p-24">
              <div
                data-theme={fsTheme}
                style={{ width: `${viewport}px`, maxWidth: '100%' }}
                className={
                  fullscreenLayout
                    ? `docs-fullscreen-layout-stage h-full shrink-0 overflow-auto rounded-lg border border-border-subtle ${fsStageBg} text-text`
                    : `flex h-full shrink-0 items-center justify-center overflow-auto rounded-lg border border-border-subtle ${fsStageBg} p-32 text-text`
                }
              >
                {children}
              </div>
            </div>
          )}
        </FullscreenOverlay>
      ) : null}
    </figure>
  );
}

export interface TocItem {
  id: string;
  title: string;
}

/** Sticky right-side "On this page" table of contents with active scroll indicator. */
export function TocRail({
  items,
  footer,
}: {
  items: readonly TocItem[];
  footer?: ReactNode;
}): JSX.Element {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');
  const currentActive = items.some((item) => item.id === activeId)
    ? activeId
    : (items[0]?.id ?? '');

  useEffect(() => {
    if (items.length === 0 || typeof IntersectionObserver === 'undefined') return undefined;

    const elements = items
      .map((item) => document.querySelector(`[data-section="${item.id}"]`))
      .filter((el): el is Element => el !== null);
    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .toSorted((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const top = visible[0];
        if (top) {
          const id = top.target.getAttribute('data-section');
          if (id) setActiveId(id);
        }
      },
      { rootMargin: '-88px 0px -65% 0px', threshold: 0 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="On this page" className="grid gap-12">
      <span className="font-ui text-small text-text-tertiary">On this page</span>
      <ul className="m-0 grid list-none gap-2 border-l border-border-subtle p-0">
        {items.map((item) => {
          const active = item.id === currentActive;
          return (
            <li key={item.id}>
              <Button
                type="button"
                variant="ghost"
                radius="none"
                size="xs"
                onClick={() => {
                  setActiveId(item.id);
                  document
                    .querySelector(`[data-section="${item.id}"]`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`-ml-px h-auto w-full justify-start border-l py-4 pr-0 pl-12 text-left font-ui text-small whitespace-normal hover:bg-transparent active:bg-transparent ${
                  active
                    ? 'border-text text-text'
                    : 'border-transparent text-text-tertiary hover:text-text-secondary'
                }`}
              >
                {item.title}
              </Button>
            </li>
          );
        })}
      </ul>
      {footer ? <div className="border-t border-border-subtle pt-12">{footer}</div> : null}
    </nav>
  );
}

export function Mono({ children }: { children: ReactNode }): JSX.Element {
  return <code className="font-ui text-small font-medium tabular-nums text-text">{children}</code>;
}

export function Chip({ children }: { children: ReactNode }): JSX.Element {
  return (
    <Badge radius="xs" variant="soft" className="tabular-nums">
      {children}
    </Badge>
  );
}

/** A bullet's key: its text, or the React key of an element item. Items with neither get no key. */
function bulletKey(item: ReactNode): string | undefined {
  if (typeof item === 'string' || typeof item === 'number') return String(item);
  if (isValidElement(item) && item.key !== null) return item.key;
  return undefined;
}

export function Bullets({ items }: { items: ReactNode[] }): JSX.Element {
  return (
    <ul className="m-0 grid list-none gap-8 p-0">
      {items.map((t) => (
        <li
          key={bulletKey(t)}
          className="relative max-w-measure-prose pl-16 font-ui text-body text-text-secondary text-pretty before:absolute before:left-4 before:top-8 before:size-5 before:rounded-full before:bg-text-tertiary"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

export function CopyButton({
  text,
  label = 'Copy',
  copiedLabel = 'Copied',
  size = 'xs',
  variant = 'soft',
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  size?: 'xs' | 'sm';
  variant?: 'solid' | 'soft' | 'outline' | 'ghost';
}): JSX.Element {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <Button
      size={size}
      variant={variant}
      onClick={() => {
        void onCopy();
      }}
    >
      {copied ? <Check /> : <Copy />}
      <span>{copied ? copiedLabel : label}</span>
    </Button>
  );
}

export function SpecActions({
  mdPath,
  copyLabel = 'Copy spec',
  viewLabel = 'View .md',
}: {
  mdPath: string;
  copyLabel?: string;
  viewLabel?: string;
}): JSX.Element {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const href = assetHref(mdPath);

  const onCopy = async () => {
    try {
      const res = await fetch(href);
      if (!res.ok) throw new Error(String(res.status));
      const text = await res.text();
      await navigator.clipboard.writeText(text);
      setState('copied');
      window.setTimeout(() => setState('idle'), 1800);
    } catch {
      setState('failed');
      window.setTimeout(() => setState('idle'), 2000);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-8">
      <Button
        size="xs"
        variant="soft"
        onClick={() => {
          void onCopy();
        }}
      >
        {state === 'copied' ? <Check /> : <Copy />}
        <span>{state === 'copied' ? 'Copied' : state === 'failed' ? 'Failed' : copyLabel}</span>
      </Button>
      <a
        href={href}
        className="inline-flex h-control-xs items-center gap-8 rounded-full bg-surface px-12 font-ui text-caption text-text-secondary no-underline transition-colors duration-quick hover:bg-surface-raised hover:text-text"
      >
        <FileText className="size-icon-caption" />
        <span>{viewLabel}</span>
      </a>
    </div>
  );
}

/** Collapsible agent & governance specification rendered in static DOM for SEO/GEO/AEO while folded for humans. */
export function GovernanceSpec({
  title = 'Governance & agent spec',
  badge,
  summary,
  children,
}: {
  title?: string;
  badge?: string;
  summary?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <details
      id="governance-spec"
      data-section="governance-spec"
      className="group rounded-lg border border-border-subtle bg-bg-sunken p-4"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-12 rounded-md px-16 py-12 font-ui text-small font-medium text-text-secondary transition-colors duration-quick hover:bg-surface hover:text-text [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 items-center gap-8">
          <ChevronRight className="size-icon-sm flex-none text-text-tertiary transition-transform duration-quick group-open:rotate-90" />
          <span className="truncate">{title}</span>
          {badge ? (
            <Badge size="xs" variant="soft" className="tabular-nums">
              {badge}
            </Badge>
          ) : null}
        </span>
        {summary ? (
          <span className="hidden truncate font-ui text-caption font-normal text-text-tertiary min-[720px]:inline">
            {summary}
          </span>
        ) : null}
      </summary>
      <div className="pt-4">
        <div className="grid min-w-0 gap-24 rounded-md bg-surface p-24">{children}</div>
      </div>
    </details>
  );
}
