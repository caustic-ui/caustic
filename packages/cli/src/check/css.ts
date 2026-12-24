// Lightweight static scanner for consumer .css files: detects hand-written multi-column grids,
// @media viewport layout breakpoints, literal colors outside custom-property token declarations, and rules that reach
// into Caustic component internals ([data-slot], .cs-* classes).
import { LITERAL_COLOR_RE } from '@caustic-ui/catalog';
import { isMaskProperty } from './classes.ts';
import { ruleById } from './rules.ts';
import type { RawFinding } from './analyze.ts';
import type { RuleId, Severity } from './rules.ts';
import { defined, oneLine } from './text.ts';

const MEDIA_BP_RE = /@media\b[^{]*\b(?:min-width|max-width|width)\s*:/i;
const DATA_SLOT_RE =
  /\[\s*data-slot\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]*)))?[^\]]*\]/g;

/** Whether `[data-slot<op>"<value>"]` can match the slot of a Caustic element. */
export type SlotTest = (value: string, op: string) => boolean;

/**
 * Slots are named `<component id>` or `<component id>-<part>`; anything else is the app's own slot. An exact value and the
 * start of one (`^=`, `|=`) name the component. An ending names no owner: `$="-orb"` matches
 * that part of any component, and `$="button"` the component itself. A piece (`*=`) counts when it is in a component id.
 */
export function slotTest(componentIds: readonly string[]): SlotTest {
  const names = (slot: string): boolean =>
    componentIds.some((id) => slot === id || slot.startsWith(`${id}-`));
  return (value, op) => {
    if (value === '') return false;
    if (names(value)) return true;
    if (op === '^=') return componentIds.some((id) => id.startsWith(value));
    if (op === '|=') return componentIds.some((id) => id.startsWith(`${value}-`));
    if (op === '$=') return value.startsWith('-') || componentIds.some((id) => id.endsWith(value));
    return op === '*=' && componentIds.some((id) => id.includes(value));
  };
}

/** Drops the arguments of :not() and :has(): they filter the element, they do not style what they name. */
function stripFilterArguments(selector: string): string {
  let out = '';
  for (let i = 0; i < selector.length; i++) {
    const m = /^:(?:not|has)\(/i.exec(selector.slice(i));
    if (!m) {
      out += selector.charAt(i);
      continue;
    }
    let depth = 1;
    let j = i + m[0].length;
    for (; j < selector.length && depth > 0; j++) {
      if (selector.charAt(j) === '(') depth++;
      else if (selector.charAt(j) === ')') depth--;
    }
    i = j - 1;
  }
  return out;
}

/** Splits a complex selector into its compound selectors at descendant, child and sibling combinators. */
function compoundsOf(selector: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of selector) {
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    if (depth === 0 && /[\s>+~]/.test(ch)) {
      if (current) parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current) parts.push(current);
  return parts;
}

/**
 * Whether a selector styles a Caustic element: the element it selects (or, when that is only a type or `*`, the nearest
 * enclosing compound with a hook) carries a Caustic data-slot or a `.cs-` class. A slot is Caustic when it is a
 * component id or starts with one (`nav-list-meta`); an app's own slots (`convo-group-meta`) pass. `self` is the text that
 * stands for the element that carries the selector (the `&` of a Tailwind variant), which is the app's to style.
 */
function targetsCausticInternals(prelude: string, isCausticSlot: SlotTest, self?: string): boolean {
  const hookOf = (compound: string): 'caustic' | 'app' | 'none' => {
    if (self !== undefined && compound.includes(self)) return 'app';
    let caustic = /\.cs-[a-zA-Z0-9_-]/.test(compound);
    const rest = compound.replace(DATA_SLOT_RE, (_m, op, dq, sq, bare) => {
      const value = dq ?? sq ?? bare;
      if (op && value !== undefined && isCausticSlot(value, op)) caustic = true;
      return op ? ' ' : '';
    });
    if (caustic) return 'caustic';
    return /[.#[]/.test(rest) || /\[\s*data-slot/.test(compound) ? 'app' : 'none';
  };
  return splitTopLevelCommas(stripFilterArguments(prelude)).some((part) => {
    const compounds = compoundsOf(part.trim());
    for (let i = compounds.length - 1; i >= 0; i--) {
      const hook = hookOf(compounds[i] ?? '');
      if (hook !== 'none') return hook === 'caustic';
    }
    return false;
  });
}

/** Which part of a desktop window moves it when dragged: window behaviour that no component prop covers, not a look. */
const APP_REGION_RE = /^(?:-webkit-)?app-region$/i;

/** The variants of a class that select a Caustic part inside the element (`[&_[data-slot=table-cell]]`, `*:data-[slot=card-header]`). */
export function internalVariant(
  variants: readonly string[],
  utility: string,
  isCausticSlot: SlotTest,
): string | undefined {
  if (/^\[(?:--|(?:-webkit-)?app-region:)/.test(utility)) return undefined;
  const children = variants.some((v) => v === '*' || v === '**');
  return variants.find((v) => {
    if (children && /^data-\[slot/.test(v))
      return targetsCausticInternals(`[data-${v.slice('data-['.length)}`, isCausticSlot);
    if (!v.startsWith('[') || !v.includes('&')) return false;
    return targetsCausticInternals(v.slice(1, -1).replaceAll('_', ' '), isCausticSlot, '&');
  });
}

/** One open block: whether its selector (or an enclosing one) targets Caustic internals, and what it declares. */
type BlockFrame = {
  internal: boolean;
  /** The block's own selector matched; otherwise it only sits inside one that did (a nested @media or &:hover). */
  own: boolean;
  offset: number;
  selector: string;
  restyles: boolean;
  important: boolean;
};

function splitTopLevelTracks(value: string): string[] {
  const tracks: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of value.trim()) {
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    if (depth === 0 && /\s/.test(ch)) {
      if (current) {
        tracks.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current) tracks.push(current);
  return tracks;
}

function findMultiColumnGridValue(rawValue: string): string | undefined {
  const withoutImportant = rawValue.replace(/\s*!important\s*$/i, '').trim();
  const withoutNamedLines = withoutImportant.replace(/\[[^\]]*\]/g, ' ').trim();
  if (!withoutNamedLines) return undefined;
  const tracks = splitTopLevelTracks(withoutNamedLines);
  let cols = 0;
  for (const track of tracks) {
    const rm = track.match(/^repeat\(\s*(\d+)\s*,([\s\S]*)\)$/i);
    if (rm) {
      const n = Number(rm[1]);
      const inner = (rm[2] ?? '').trim();
      const innerTracks = inner ? splitTopLevelTracks(inner) : [];
      cols += n * Math.max(1, innerTracks.length);
    } else {
      cols += 1;
    }
  }
  if (cols >= 3) return `grid-template-columns: ${oneLine(rawValue.trim())}`;
  return undefined;
}

function stripCommentsPreserveLines(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
}

function splitTopLevelCommas(text: string): string[] {
  const parts: string[] = [];
  let paren = 0;
  let bracket = 0;
  let quote: string | null = null;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i);
    if (quote) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '(') paren++;
    else if (ch === ')') paren = Math.max(0, paren - 1);
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket = Math.max(0, bracket - 1);
    else if (ch === ',' && paren === 0 && bracket === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}

const PURE_TOKEN_SELECTOR_RE =
  /^(?::root(?:\[data-theme(?:=[^\]]*)?\])?|\[data-theme(?:=[^\]]*)?\](?::root)?)$/i;

function isPureTokenSelector(prelude: string): boolean {
  const trimmed = prelude.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('@')) return /^@theme(?:\s|$)/i.test(trimmed);
  const parts = splitTopLevelCommas(trimmed)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length > 0 && parts.every((p) => PURE_TOKEN_SELECTOR_RE.test(p));
}

function stripUrlsAndCsVarsPreserveLength(val: string): string {
  return val
    .replace(/url\((?:[^()]*|\([^()]*\))*\)/gi, (m) => ' '.repeat(m.length))
    .replace(/var\(\s*--cs-[a-zA-Z0-9-]+\s*\)/g, (m) => ' '.repeat(m.length));
}

function buildLineStarts(text: string): number[] {
  const starts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text.charAt(i) === '\n') starts.push(i + 1);
  }
  return starts;
}

function posAt(starts: readonly number[], offset: number): { line: number; column: number } {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if ((starts[mid] ?? 0) <= offset) lo = mid;
    else hi = mid - 1;
  }
  const lineStart = starts[lo] ?? 0;
  return { line: lo + 1, column: offset - lineStart + 1 };
}

/** Any data-slot value counts as Caustic when the caller has no catalog to tell the app's own slots apart. */
const anySlot = (): boolean => true;

export function analyzeCssFile(
  fileName: string,
  text: string,
  enabled: Set<RuleId>,
  isCausticSlot: SlotTest = anySlot,
): RawFinding[] {
  // Generated or vendored Caustic token stylesheets are not consumer layout overrides.
  if (
    text.includes('Generated by @caustic-ui/ir') ||
    text.includes('Generated by @caustic-ui/tokens') ||
    text.includes('Generated; edit packages/tokens') ||
    text.includes('Generated; edit packages/ir') ||
    text.includes('Generated by packages/tokens/src/build.mjs') ||
    /generated by packages\/ir\/src\/emitters\/token-engine\.mjs/i.test(text) ||
    /^\s*\/\*!?\s*Caustic React\s+—\s+stylesheet entry\./.test(text) ||
    /(?:^|\/)packages\/(?:tokens|react|ir)\//.test(fileName)
  ) {
    return [];
  }

  const clean = stripCommentsPreserveLines(text);
  const lineStarts = buildLineStarts(clean);
  const findings: RawFinding[] = [];
  const report = (
    rule: RuleId,
    offset: number,
    snippet: string,
    message: string,
    fix: string,
    severity?: Severity,
  ) => {
    if (!enabled.has(rule)) return;
    const { line, column } = posAt(lineStarts, offset);
    findings.push({
      rule,
      severity: severity ?? defined(ruleById.get(rule), 'a known rule id').severity,
      line,
      column,
      snippet: oneLine(snippet),
      message,
      fix,
    });
  };

  let tokenBlockDepth: number | null = null;
  let blockDepth = 0;
  let parenDepth = 0;
  let quote: string | null = null;
  let stmtStart = 0;
  const frames: BlockFrame[] = [];

  const closeFrame = () => {
    const frame = frames.pop();
    if (!frame?.internal || (!frame.restyles && !frame.important)) return;
    const parent = frames.at(-1);
    if (!frame.own && parent?.internal) {
      parent.restyles ||= frame.restyles;
      parent.important ||= frame.important;
      return;
    }
    report(
      'css-component-override',
      frame.offset,
      frame.selector,
      `The selector "${oneLine(frame.selector)}" reaches into Caustic component internals${frame.important ? ' and uses !important' : ''}.`,
      'Use a component prop (variant, tone, size, radius) or a part className. To retheme, set only --cs-* custom properties, in this rule or in :root and [data-theme].',
    );
  };

  const inspectDeclaration = (start: number, end: number) => {
    if (blockDepth <= 0) return;
    let declOffset = start;
    while (declOffset < end && /\s/.test(clean.charAt(declOffset))) declOffset++;
    if (declOffset >= end) return;
    const seg = clean.slice(declOffset, end);
    if (seg.startsWith('@')) return;
    const dm = seg.match(/^(--?[a-zA-Z0-9-]+|[a-zA-Z-]+)\s*:\s*([\s\S]*)$/);
    if (!dm?.[1] || dm[2] === undefined) return;
    const prop = dm[1];
    const val = dm[2];
    const valOffset = declOffset + dm[0].length - val.length;

    const frame = frames.at(-1);
    if (frame?.internal) {
      // A custom property restyles nothing by itself; Caustic reads only --cs-*, its theme API.
      if (!prop.startsWith('--') && !APP_REGION_RE.test(prop)) frame.restyles = true;
      if (/!\s*important\s*$/i.test(val)) frame.important = true;
    }

    if (prop.toLowerCase() === 'grid-template-columns') {
      const gridSnippet = findMultiColumnGridValue(val);
      if (gridSnippet) {
        report(
          'css-custom-layout',
          declOffset,
          gridSnippet,
          `Custom multi-column CSS grid ("${gridSnippet}") bypasses Caustic layout primitives.`,
          'Replace hand-written CSS grid columns with <AutoGrid>, <BentoGrid>, or <SplitLayout> so columns adapt without card overflow.',
        );
      }
    }

    if (tokenBlockDepth === null && !prop.startsWith('--') && !isMaskProperty(prop)) {
      const scrubbed = stripUrlsAndCsVarsPreserveLength(val);
      const colorMatch = LITERAL_COLOR_RE.exec(scrubbed);
      if (colorMatch && colorMatch.index !== undefined) {
        report(
          'token-literal',
          valOffset + colorMatch.index,
          colorMatch[0],
          `CSS declaration hard-codes the colour ${colorMatch[0]}.`,
          'Use a Caustic semantic CSS custom property (var(--cs-color-*)) or Tailwind token utility.',
          'warning',
        );
      }
    }
  };

  for (let i = 0; i < clean.length; i++) {
    const ch = clean.charAt(i);
    if (quote) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(') {
      parenDepth++;
      continue;
    }
    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      continue;
    }
    if (parenDepth > 0) continue;

    if (ch === '{') {
      const rawHeader = clean.slice(stmtStart, i);
      let headerOffset = stmtStart;
      while (headerOffset < i && /\s/.test(clean.charAt(headerOffset))) headerOffset++;
      const headerTrimmed = rawHeader.trim();
      const mediaMatch = MEDIA_BP_RE.exec(`${headerTrimmed}{`);
      if (mediaMatch) {
        const mediaAt = clean.indexOf(mediaMatch[0].slice(0, -1), headerOffset);
        report(
          'css-custom-layout',
          mediaAt >= 0 ? mediaAt : headerOffset,
          headerTrimmed,
          'CSS file uses a @media viewport breakpoint.',
          'Use Caustic layout primitives (AutoGrid, BentoGrid, SplitLayout, Switcher, PageContainer) or container queries (@container) instead of viewport @media rules.',
        );
      }
      blockDepth++;
      const own =
        enabled.has('css-component-override') &&
        headerTrimmed !== '' &&
        !headerTrimmed.startsWith('@') &&
        targetsCausticInternals(headerTrimmed, isCausticSlot);
      frames.push({
        internal: own || Boolean(frames.at(-1)?.internal),
        own,
        offset: headerOffset,
        selector: headerTrimmed,
        restyles: false,
        important: false,
      });
      if (tokenBlockDepth === null && isPureTokenSelector(headerTrimmed)) {
        tokenBlockDepth = blockDepth;
      }
      stmtStart = i + 1;
    } else if (ch === ';') {
      inspectDeclaration(stmtStart, i);
      stmtStart = i + 1;
    } else if (ch === '}') {
      inspectDeclaration(stmtStart, i);
      if (tokenBlockDepth !== null && blockDepth === tokenBlockDepth) {
        tokenBlockDepth = null;
      }
      closeFrame();
      blockDepth = Math.max(0, blockDepth - 1);
      stmtStart = i + 1;
    }
  }

  while (frames.length) closeFrame();
  return findings;
}
