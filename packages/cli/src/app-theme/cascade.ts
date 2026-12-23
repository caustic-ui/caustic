// Reads `--cs-*` declarations from stylesheets and works out which one holds on the root element. Only what an app theme
// uses is understood: `:root`, `html` and `[data-theme]` / `[data-density]` selectors, @import, @layer, @media with a
// colour scheme and @supports. Every other rule is left out.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

export type Theme = 'light' | 'dark';
export type Density = 'compact' | 'default' | 'spacious';
/** The attributes of the root element a value is read for. */
export type RootState = { readonly theme: Theme; readonly density: Density };

type Condition = (state: RootState) => boolean;
type Declaration = {
  readonly name: string;
  readonly value: string;
  readonly important: boolean;
  readonly layer: string | undefined;
  readonly selector: string;
  readonly when: readonly Condition[];
};

/** Splits at a separator outside brackets and strings. */
function splitTop(text: string, separator: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let quote = '';
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charAt(i);
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === separator && depth === 0) {
      out.push(text.slice(from, i));
      from = i + 1;
    }
  }
  out.push(text.slice(from));
  return out.map((s) => s.trim()).filter(Boolean);
}

type Statement = { readonly head: string; readonly body: string | undefined };

/** The statements of a stylesheet or a block: `head { body }`, or `head;`. */
function statements(css: string): Statement[] {
  const out: Statement[] = [];
  let quote = '';
  let parens = 0;
  let depth = 0;
  let from = 0;
  let open = 0;
  for (let i = 0; i < css.length; i++) {
    const c = css.charAt(i);
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(') parens++;
    else if (c === ')') parens--;
    else if (parens > 0) continue;
    else if (c === '{') {
      if (depth === 0) open = i;
      depth++;
    } else if (c === '}') {
      depth--;
      if (depth === 0) {
        out.push({ head: css.slice(from, open).trim(), body: css.slice(open + 1, i) });
        from = i + 1;
      }
      if (depth < 0) break;
    } else if (c === ';' && depth === 0) {
      out.push({ head: css.slice(from, i).trim(), body: undefined });
      from = i + 1;
    }
  }
  const rest = depth === 0 ? css.slice(from).trim() : '';
  if (rest) out.push({ head: rest, body: undefined });
  return out;
}

const COMMENT = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\/\*[\s\S]*?\*\//g;
const stripComments = (css: string): string =>
  css.replace(COMMENT, (_m, text: string | undefined) => text ?? ' ');

/** Specificity of a selector that matches the root element in this state; undefined when it does not match. */
function matchRoot(selector: string, state: RootState): number | undefined {
  let rest = selector.trim();
  let weight = 0;
  let named = false;
  const attributes: Record<string, string | undefined> = {
    'data-theme': state.theme,
    'data-density': state.density === 'default' ? undefined : state.density,
  };
  while (rest) {
    const simple = /^(?::root|html)(?![\w-])/i.exec(rest)?.[0];
    if (simple) {
      weight += simple.startsWith(':') ? 10 : 1;
      named = true;
      rest = rest.slice(simple.length);
      continue;
    }
    const attr = /^\[\s*([\w-]+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([\w-]+))\s*)?\]/.exec(rest);
    if (attr) {
      const has = attributes[attr[1] ?? ''];
      const wanted = attr[2] ?? attr[3] ?? attr[4];
      if (has === undefined || (wanted !== undefined && wanted !== has)) return undefined;
      weight += 10;
      named ||= attr[1] === 'data-theme';
      rest = rest.slice(attr[0].length);
      continue;
    }
    const group = /^:(where|is|not)\(/.exec(rest);
    if (!group) return undefined;
    let depth = 1;
    let end = group[0].length;
    for (; end < rest.length && depth > 0; end++) {
      if (rest.charAt(end) === '(') depth++;
      else if (rest.charAt(end) === ')') depth--;
    }
    const inner = splitTop(rest.slice(group[0].length, end - 1), ',');
    const hits = inner.flatMap((s) => matchRoot(s, state) ?? []);
    if (group[1] === 'not') {
      if (hits.length) return undefined;
      weight += inner.some((s) => s.includes('[')) ? 10 : 0;
    } else {
      if (!hits.length) return undefined;
      if (group[1] === 'is') weight += Math.max(...hits);
      named = true;
    }
    rest = rest.slice(end);
  }
  return named ? weight : undefined;
}

/** A media query as a condition; undefined when it depends on something the root state does not say (a width, print). */
function mediaCondition(query: string): Condition | undefined {
  const scheme =
    /^(?:(?:screen|all)\s+and\s+)?\(\s*prefers-color-scheme\s*:\s*(light|dark)\s*\)$/i.exec(
      query.trim(),
    )?.[1];
  return scheme ? (state) => state.theme === scheme.toLowerCase() : undefined;
}

/** Whether a feature query holds. Values are read without squircle corners, where a radius is its plain length. */
const supports = (query: string): boolean => {
  const negated = /^not\b/i.test(query.trim());
  return /corner-shape/i.test(query) ? negated : !negated;
};

export type ImportScope = 'local' | 'all';

/** The declarations of one stylesheet and of what it imports, in cascade order. */
export class Sheet {
  readonly declarations: Declaration[] = [];
  readonly files: string[] = [];
  readonly layers: string[] = ['theme', 'base', 'components', 'utilities'];

  /** Reads a file. `local` follows imports by path only; `all` follows packages too, except Tailwind itself. */
  read(file: string, follow: ImportScope, layer?: string, when: readonly Condition[] = []): void {
    if (this.files.includes(file) || !existsSync(file)) return;
    this.files.push(file);
    this.block(stripComments(readFileSync(file, 'utf8')), { file, follow, layer, when });
  }

  private block(
    css: string,
    at: {
      file: string;
      follow: ImportScope;
      layer: string | undefined;
      when: readonly Condition[];
      selector?: string;
    },
  ): void {
    for (const { head, body } of statements(css)) {
      const rule = /^@([\w-]+)\s*([\s\S]*)$/.exec(head);
      const name = rule?.[1]?.toLowerCase();
      const rest = (rule?.[2] ?? '').trim();
      if (name === 'import') this.follow(rest, at);
      else if (name === 'layer') {
        const names = splitTop(rest, ',').map((n) => (at.layer ? `${at.layer}.${n}` : n));
        for (const n of names) if (!this.layers.includes(n)) this.layers.push(n);
        if (body !== undefined) this.block(body, { ...at, layer: names[0] ?? at.layer });
      } else if (name === 'media' && body !== undefined) {
        const condition = mediaCondition(rest);
        if (condition) this.block(body, { ...at, when: [...at.when, condition] });
      } else if (name === 'supports' && body !== undefined) {
        if (supports(rest)) this.block(body, at);
      } else if (name !== undefined) continue;
      else if (body !== undefined) {
        const selector = at.selector === undefined ? head : head.replaceAll('&', at.selector);
        if (at.selector === undefined || head.includes('&')) this.block(body, { ...at, selector });
      } else if (at.selector !== undefined) this.declare(head, at.selector, at);
    }
  }

  private follow(
    rest: string,
    at: {
      file: string;
      follow: ImportScope;
      layer: string | undefined;
      when: readonly Condition[];
    },
  ): void {
    const m = /^(?:url\(\s*)?["']?([^"')\s]+)["']?\s*\)?\s*([\s\S]*)$/.exec(rest);
    const target = m?.[1];
    if (target === undefined || /^(?:https?:)?\/\//.test(target)) return;
    let tail = m?.[2] ?? '';
    const layerName = /^layer\(\s*([^)]*)\)/.exec(tail)?.[1]?.trim();
    const layer = layerName ? (at.layer ? `${at.layer}.${layerName}` : layerName) : at.layer;
    if (layer !== undefined && !this.layers.includes(layer)) this.layers.push(layer);
    tail = tail
      .replace(/^layer(?:\([^)]*\))?\s*/, '')
      .replace(/^source\([^)]*\)\s*/, '')
      .trim();
    const condition = tail ? mediaCondition(tail) : undefined;
    if (tail && !condition) return;
    const when = condition ? [...at.when, condition] : at.when;
    const local =
      target.startsWith('.') ||
      (!target.startsWith('@') &&
        target.endsWith('.css') &&
        existsSync(resolve(dirname(at.file), target)));
    if (local) this.read(resolve(dirname(at.file), target), at.follow, layer, when);
    else if (at.follow === 'all' && !target.startsWith('tailwindcss')) {
      try {
        this.read(createRequire(at.file).resolve(target), at.follow, layer, when);
      } catch {
        /* a package that is not installed declares nothing */
      }
    }
  }

  private declare(
    text: string,
    selector: string,
    at: { layer: string | undefined; when: readonly Condition[] },
  ): void {
    const m = /^(--cs-[\w-]+)\s*:\s*([\s\S]*?)\s*(!important)?$/.exec(text);
    if (!m?.[1]) return;
    this.declarations.push({
      name: m[1],
      value: (m[2] ?? '').replace(/\s+/g, ' ').trim(),
      important: m[3] !== undefined,
      layer: at.layer,
      selector,
      when: at.when,
    });
  }
}

/** The values the root element has in one state. */
export class RootValues {
  private readonly raw = new Map<string, string>();

  constructor(sheets: readonly Sheet[], state: RootState) {
    const layers = [...new Set(sheets.flatMap((s) => s.layers))];
    // Unlayered rules win over every layer. !important turns the order around, which a theme does not rely on.
    const rank = (d: Declaration): number =>
      (d.important ? 10_000 : 0) +
      (d.layer === undefined ? layers.length : layers.indexOf(d.layer));
    const won = new Map<string, { rank: number; weight: number }>();
    for (const d of sheets.flatMap((s) => s.declarations)) {
      if (!d.when.every((c) => c(state))) continue;
      const weights = splitTop(d.selector, ',').flatMap((s) => matchRoot(s, state) ?? []);
      if (!weights.length) continue;
      const next = { rank: rank(d), weight: Math.max(...weights) };
      const now = won.get(d.name);
      if (now && (now.rank > next.rank || (now.rank === next.rank && now.weight > next.weight)))
        continue;
      won.set(d.name, next);
      this.raw.set(d.name, d.value);
    }
  }

  /** A property with every var() replaced; undefined when it, or something it needs, is not declared. */
  get(name: string, depth = 0): string | undefined {
    const value = this.raw.get(name);
    return value === undefined || depth > 24 ? undefined : this.replaceVars(value, depth);
  }

  private replaceVars(value: string, depth: number): string | undefined {
    let out = value;
    for (;;) {
      const start = out.search(/var\(/);
      if (start < 0) return out;
      let open = 1;
      let end = start + 4;
      for (; end < out.length && open > 0; end++) {
        if (out.charAt(end) === '(') open++;
        else if (out.charAt(end) === ')') open--;
      }
      const [name = '', ...fallback] = splitTop(out.slice(start + 4, end - 1), ',');
      const found =
        this.get(name, depth + 1) ??
        (fallback.length ? this.replaceVars(fallback.join(', '), depth + 1) : undefined);
      if (found === undefined) return undefined;
      out = `${out.slice(0, start)}${found}${out.slice(end)}`;
    }
  }
}
