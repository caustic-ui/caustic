// The dialogs (alert, confirm, prompt) a page shows while the audit is connected to a person's browser. They are the
// person's to answer. Playwright cancels a dialog nobody listens for, and the browser cancels an open one when a debugging
// connection ends, so this listens and holds the connection until the answer is given.
import type { Browser, Page } from 'playwright';

const ANSWER_MS = 30_000;

export class Dialogs {
  private readonly open = new Map<Page, Promise<void>>();
  private readonly listeners = new Set<(page: Page) => void>();
  private readonly hurried = new AbortController();

  constructor(browser: Browser) {
    for (const context of browser.contexts())
      context.on('dialog', (dialog) => {
        const page = dialog.page();
        if (!page) return;
        this.open.set(page, this.closed(page));
        for (const listener of this.listeners) listener(page);
      });
  }

  /** A page runs nothing while its dialog is open: once it answers, or is gone, the dialog is too. */
  private async closed(page: Page): Promise<void> {
    await page.evaluate('0').catch(() => undefined);
    this.open.delete(page);
  }

  onOpen(listener: (page: Page) => void): void {
    this.listeners.add(listener);
  }

  /** Stops waiting for answers. */
  hurry(): void {
    this.hurried.abort();
  }

  /** Waits for the person. False when a dialog is still open after that. */
  async answered(): Promise<boolean> {
    if (!this.open.size) return true;
    if (this.hurried.signal.aborted) return false;
    let stop: (() => void) | undefined;
    const enough = new Promise<void>((resolve) => {
      stop = resolve;
      this.hurried.signal.addEventListener('abort', () => {
        resolve();
      });
    });
    const timer = setTimeout(() => stop?.(), ANSWER_MS);
    await Promise.race([Promise.all(this.open.values()), enough]);
    clearTimeout(timer);
    return this.open.size === 0;
  }
}
