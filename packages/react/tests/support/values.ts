// Small guards for values read from JSON, dynamic imports and errors, and a helper for steps that must run in order.

export type Json = Record<string, unknown>;

/**
 * Calls `work` for each item in turn: the call for an item starts once the call for the item before has settled, so
 * effects on a shared page keep their order. Resolves to the results in item order; the first failure rejects.
 */
export async function mapInSequence<T, R>(
  items: readonly T[],
  work: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  await items.reduce(async (previous, item) => {
    await previous;
    results.push(await work(item));
  }, Promise.resolve());
  return results;
}

/**
 * Runs `work` across `items` using up to `concurrency` parallel workers while preserving `items` order.
 */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  concurrency: number,
  work: (item: T) => Promise<R>,
): Promise<R[]> {
  if (items.length === 0) return [];
  const limit = Math.max(1, Math.min(Math.floor(concurrency), items.length));
  const slots: ({ value: R } | undefined)[] = Array.from({ length: items.length }, () => undefined);
  let nextIndex = 0;

  async function worker(): Promise<void> {
    if (nextIndex >= items.length) return;
    const index = nextIndex;
    nextIndex += 1;
    const item = items[index];
    if (item !== undefined) {
      slots[index] = { value: await work(item) };
    }
    await worker();
  }

  await Promise.all(Array.from({ length: limit }, () => worker()));
  const out: R[] = [];
  for (const slot of slots) {
    if (slot) out.push(slot.value);
  }
  return out;
}

export function isRecord(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The string items of an array; anything else gives []. */
export function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

/** The first line of an error's message, for a compact report. */
export function errorLine(error: unknown): string {
  const text = error instanceof Error ? error.message : String(error);
  return text.split('\n')[0] ?? '';
}
