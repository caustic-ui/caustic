// A page a person has open in their own browser. It is never navigated, reloaded or closed, and everything the audit does
// change (the size, the focus, the scroll positions) is put back, also on Ctrl-C.
import type { Browser, CDPSession, JSHandle, Page } from 'playwright';
import type { Dialogs } from './dialogs.ts';
import { forgetSnapshot } from './measure.ts';
import { parseUrl, sizeText, type Viewport } from './options.ts';
import { AuditError, type AuditTheme } from './types.ts';

/** How long the page may take to answer one question, and to be put back. */
const ANSWER_MS = 10_000;
const RESTORE_MS = 5_000;
const SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'] as const;
/** Pages of the browser itself. */
const INTERNAL =
  /^(?:about|blob|brave|chrome|chrome-error|chrome-extension|chrome-search|chrome-untrusted|data|devtools|edge|view-source):/;

const NO_ANSWER =
  'the open page does not answer. If the debugger has paused it, resume it; else bring the tab to the front, and run it again.';

const DIALOG_CANCELLED =
  'A dialog was still open when the audit disconnected, and the browser answered it with Cancel. The focus and the scroll position may have moved.';

/** Origin and path. The query and the hash stay out of every output: in a signed-in app they can carry a token. */
export function shownUrl(address: string): string {
  const url = parseUrl(address);
  return url ? `${url.protocol}//${url.host}${url.pathname}` : '(no address)';
}

/** The result, or an error when it takes too long. The work itself cannot be stopped. */
export async function within<T>(
  ms: number,
  work: Promise<T>,
  message: string = NO_ANSWER,
): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new AuditError(message));
    }, ms);
  });
  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}

const samePath = (a: URL, b: URL): boolean =>
  a.protocol === b.protocol &&
  a.host === b.host &&
  a.pathname.replace(/\/$/, '') === b.pathname.replace(/\/$/, '');

/** The tab with the address, or the only one. A query or hash counts only when the caller gives one. */
export function pickTab(browser: Browser, wanted: URL | undefined): Page {
  const tabs = browser
    .contexts()
    .flatMap((c) => c.pages())
    .filter((p) => p.url() !== '' && !INTERNAL.test(p.url()));
  const list = (pages: readonly Page[]): string =>
    pages.map((p) => `\n  ${shownUrl(p.url())}`).join('');
  if (!tabs.length)
    throw new AuditError('that browser has no page open. Open the app in it first.');
  const fits = tabs.filter((p) => {
    const url = parseUrl(p.url());
    return (
      !wanted ||
      (url !== undefined &&
        samePath(url, wanted) &&
        (!wanted.search || url.search === wanted.search) &&
        (!wanted.hash || url.hash === wanted.hash))
    );
  });
  const [tab] = fits;
  if (!tab)
    throw new AuditError(
      `no open tab shows ${wanted ? shownUrl(wanted.href) : 'a page'}. Open tabs:${list(tabs)}`,
    );
  if (fits.length > 1)
    throw new AuditError(
      `${fits.length} open tabs fit. Give the address of one of them, or close the others:${list(fits)}`,
    );
  return tab;
}

type Place = {
  readonly scrolls: readonly (readonly [el: Element, left: number, top: number])[];
  readonly active: Element | null;
  readonly ring: boolean;
};

/** Runs in the page: where it is scrolled to, also inside its parts, and what has focus. */
function readPlace(): Place {
  const scrolls: [Element, number, number][] = [];
  const visit = (root: Document | ShadowRoot): void => {
    for (const el of root.querySelectorAll('*')) {
      if (el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth)
        scrolls.push([el, el.scrollLeft, el.scrollTop]);
      if (el.shadowRoot) visit(el.shadowRoot);
    }
  };
  visit(document);
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return { scrolls, active, ring: active?.matches(':focus-visible') ?? false };
}

/** Runs in the page with what readPlace returned. It touches only what is different. */
function restorePlace({ scrolls, active, ring }: Place): void {
  let now = document.activeElement;
  while (now?.shadowRoot?.activeElement) now = now.shadowRoot.activeElement;
  if (now !== active) {
    if (now instanceof HTMLElement || now instanceof SVGElement) now.blur();
    const how = { preventScroll: true, focusVisible: ring };
    if (active !== document.body && (active instanceof HTMLElement || active instanceof SVGElement))
      active.focus(how);
  }
  for (const [el, left, top] of scrolls)
    if (el.scrollLeft !== left || el.scrollTop !== top)
      el.scrollTo({ left, top, behavior: 'instant' });
}

const readSize = (page: Page): Promise<Viewport> =>
  page.evaluate<Viewport>('({ width: window.innerWidth, height: window.innerHeight })');

/** The size once it is the wanted one, or the last one seen: a resize reaches the page a moment later. */
async function sizeAfter(page: Page, wanted: Viewport, tries = 20): Promise<Viewport> {
  const now = await readSize(page);
  if (sizeText(now) === sizeText(wanted) || tries <= 1) return now;
  await new Promise((done) => {
    setTimeout(done, 100);
  });
  return sizeAfter(page, wanted, tries - 1);
}

type Seen = { before: Viewport; theme: AuditTheme; place: JSHandle<Place> };

export class OpenTab {
  readonly page: Page;
  readonly theme: AuditTheme;
  private readonly browser: Browser;
  private readonly dialogs: Dialogs;
  private readonly session: CDPSession;
  private readonly before: Viewport;
  private readonly place: JSHandle<Place>;
  /** Rejects when the page shows a dialog, which stops everything in it. */
  private readonly interrupted: Promise<never>;
  private resized = false;
  private focused = false;
  private leaving: Promise<string[]> | undefined;
  private stopping = false;
  private readonly onSignal = (signal: NodeJS.Signals): void => {
    // A second Ctrl-C does not cut this short; it takes a few seconds at most.
    if (this.stopping) return;
    this.stopping = true;
    this.dialogs.hurry();
    void this.leave().finally(() => process.kill(process.pid, signal));
  };

  private constructor(
    browser: Browser,
    dialogs: Dialogs,
    page: Page,
    session: CDPSession,
    seen: Seen,
  ) {
    this.browser = browser;
    this.dialogs = dialogs;
    this.page = page;
    this.session = session;
    this.before = seen.before;
    this.theme = seen.theme;
    this.place = seen.place;
    this.interrupted = new Promise<never>((_resolve, reject) => {
      dialogs.onOpen((where) => {
        if (where === page)
          reject(
            new AuditError(
              'the open page showed a dialog while it was measured. Answer it and run it again.',
            ),
          );
      });
    });
    // Nobody may be waiting for it when a dialog opens.
    this.interrupted.catch(() => undefined);
    for (const signal of SIGNALS) process.on(signal, this.onSignal);
  }

  static attach(browser: Browser, dialogs: Dialogs, wanted: URL | undefined): Promise<OpenTab> {
    const page = pickTab(browser, wanted);
    const read = async (): Promise<OpenTab> => {
      const session = await page.context().newCDPSession(page);
      const before = await readSize(page);
      const theme = await page.evaluate<AuditTheme>(`(() => {
        const set = document.documentElement.getAttribute('data-theme');
        if (set === 'light' || set === 'dark') return set;
        return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      })()`);
      // `__name`: see inPage.
      const place = await page.evaluateHandle<Place>(
        `((__name) => (${readPlace.toString()})())((f) => f)`,
      );
      return new OpenTab(browser, dialogs, page, session, { before, theme, place });
    };
    return within(ANSWER_MS, read());
  }

  /** Work in the page, until it takes too long or the page shows a dialog. */
  run<T>(ms: number, work: Promise<T>): Promise<T> {
    return within(ms, Promise.race([work, this.interrupted]));
  }

  async resize(size: Viewport): Promise<void> {
    if (this.leaving) return;
    this.resized = true;
    const change = async (): Promise<Viewport> => {
      // Only the page changes its size, not the window. 0 keeps the pixel density of the screen.
      await this.session.send('Emulation.setDeviceMetricsOverride', {
        ...size,
        deviceScaleFactor: 0,
        mobile: false,
      });
      return sizeAfter(this.page, size);
    };
    const now = await this.run(ANSWER_MS, change());
    if (sizeText(now) !== sizeText(size))
      throw new AuditError(
        `the open page did not take the size ${sizeText(size)}; it is ${sizeText(now)}. Set the zoom of the tab to 100% and run it again.`,
      );
  }

  /** A page in a window behind others draws no focus ring, so it is told that it has the focus. */
  async holdFocus(): Promise<void> {
    if (this.leaving) return;
    this.focused = true;
    await this.run(
      ANSWER_MS,
      this.session.send('Emulation.setFocusEmulationEnabled', { enabled: true }),
    );
  }

  /** Puts the page back and disconnects. Returns what the person has to know. */
  leave(): Promise<string[]> {
    this.leaving ??= this.putBack();
    return this.leaving;
  }

  private async putBack(): Promise<string[]> {
    const notices: string[] = [];
    // Each step on its own: one that fails, because the tab was closed or hangs, does not keep the next from running.
    const step = async (work: () => Promise<unknown>, failed?: string): Promise<void> => {
      try {
        await within(RESTORE_MS, work());
      } catch {
        if (failed !== undefined && !this.page.isClosed()) notices.push(failed);
      }
    };
    const size = sizeText(this.before);
    // Sent first. While a dialog is open the browser keeps it, and applies it once the dialog is gone.
    const cleared = this.resized
      ? this.session.send('Emulation.clearDeviceMetricsOverride')
      : Promise.resolve();
    cleared.catch(() => undefined);
    if (await this.dialogs.answered()) {
      if (this.resized)
        await step(async () => {
          await cleared;
          const now = await sizeAfter(this.page, this.before);
          if (sizeText(now) !== size)
            notices.push(
              `The open page was ${size} before and is ${sizeText(now)} now. If you did not resize the window yourself, close the tab and open it again.`,
            );
        }, `The size of the open page (${size} before) could not be checked. If it is wrong, close the tab and open it again.`);
      await step(() => this.place.evaluate(restorePlace));
      await step(() => forgetSnapshot(this.page));
      if (this.focused)
        await step(() =>
          this.session.send('Emulation.setFocusEmulationEnabled', { enabled: false }),
        );
    } else notices.push(DIALOG_CANCELLED);
    // On a connection to a running browser this ends the connection and nothing else.
    await step(() => this.browser.close());
    for (const signal of SIGNALS) process.off(signal, this.onSignal);
    return notices;
  }
}
