// Typed reads of the token values (@caustic-ui/tokens/tokens) that the theme input model needs.
import tokens from '@caustic-ui/tokens/tokens';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const values: unknown = tokens;

function group(name: string): Record<string, unknown> {
  const found = isRecord(values) ? values[name] : undefined;
  return isRecord(found) ? found : {};
}

function numberRecord(value: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isRecord(value)) return out;
  for (const [key, item] of Object.entries(value)) if (typeof item === 'number') out[key] = item;
  return out;
}

/** A text role of the tokens: font family, size and line height in px, weight. */
export type TypeRole = readonly [family: 'ui' | 'mono', size: number, line: number, weight: number];

/** `radius.<name>` in px. */
export function tokenRadius(name: string): number | undefined {
  const value = group('radius')[name];
  return typeof value === 'number' ? value : undefined;
}

/** `font.<name>`: a font-family stack. */
export function tokenFont(name: string): string | undefined {
  const value = group('font')[name];
  return typeof value === 'string' ? value : undefined;
}

/** `size.<group>`: step to px. */
export function tokenSizes(name: string): Record<string, number> | undefined {
  const value = group('size')[name];
  return isRecord(value) ? numberRecord(value) : undefined;
}

/** Every `type.<role>` in token order. */
export function tokenTypeRoles(): readonly (readonly [role: string, spec: TypeRole])[] {
  const out: (readonly [string, TypeRole])[] = [];
  for (const [role, spec] of Object.entries(group('type'))) {
    if (!Array.isArray(spec)) continue;
    const items: readonly unknown[] = spec;
    const [family, size, line, weight] = items;
    if (
      (family === 'ui' || family === 'mono') &&
      typeof size === 'number' &&
      typeof line === 'number' &&
      typeof weight === 'number'
    ) {
      out.push([role, [family, size, line, weight]]);
    }
  }
  return out;
}
