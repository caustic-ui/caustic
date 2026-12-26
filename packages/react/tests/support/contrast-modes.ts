// What a person who uses high contrast could not see, for the sweeps in geometry.test.ts. Both functions run in the page.

/** Marks each element that has a face or an edge of its own in the colours of the theme, for measureContrastMode. */
export function markFaces(): void {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const root = document.getElementById('root');
  if (!root || !context) return;
  const paints = (css: string): boolean => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = css;
    context.fillRect(0, 0, 1, 1);
    return (context.getImageData(0, 0, 1, 1).data[3] ?? 0) > 4;
  };
  const ground = (el: Element | null): string => {
    for (let up = el; up; up = up.parentElement) {
      const fill = getComputedStyle(up).backgroundColor;
      if (paints(fill)) return fill;
    }
    return '';
  };
  for (const el of root.querySelectorAll<HTMLElement>(
    '[data-slot], [data-slot] *:not(svg, svg *)',
  )) {
    const box = el.getBoundingClientRect();
    if (box.width < 4 || box.height < 1) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const style = getComputedStyle(el);
    // A gradient clipped to the letters is a text colour, not a face.
    if (style.backgroundClip === 'text') continue;
    const edges = ['top', 'right', 'bottom', 'left'].filter(
      (side) =>
        Number.parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 &&
        paints(style.getPropertyValue(`border-${side}-color`)),
    ).length;
    const filled =
      paints(style.backgroundColor) && style.backgroundColor !== ground(el.parentElement);
    const ring = style.boxShadow.split(/,(?![^(]*\))/).some((layer) => {
      const [x = 0, y = 0, blur = 0, spread = 0] = [
        ...layer.replace(/\w+\([^)]*\)/g, '').matchAll(/-?[\d.]+(?=px)/g),
      ].map((m) => Number(m[0]));
      const css = /\w+\([^)]*\)/.exec(layer)?.[0] ?? 'transparent';
      return x === 0 && y === 0 && blur === 0 && spread > 0 && paints(css);
    });
    if (filled || ring || edges === 4 || style.backgroundImage.includes('gradient'))
      el.dataset.testFace = '';
  }
}

/**
 * Judges what the browser paints by its contrast (3:1), and names what is lost:
 *   no boundary   an element with a face or an edge in the theme (markFaces) has neither
 *   no selection  a chosen, checked, pressed or current item looks like the one beside it that is not
 *   no focus      a tab stop looks the same with focus, or its mark is as dark as what it lies on
 *   no text       a text or an icon in the colour of what is behind it
 * `forced` runs all of them. `more` (increased contrast) keeps the theme, where a surface may be quiet, so it asks a boundary of
 * controls and chosen items only.
 */
export function measureContrastMode(mode: 'forced' | 'more'): string[] {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const root = document.getElementById('root');
  if (!root || !context) return ['#root or the canvas is missing'];
  type Rgb = readonly [number, number, number];
  const read = (css: string): readonly [Rgb, number] => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = css;
    context.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data;
    return [[r, g, b], a / 255];
  };
  const over = (css: string, under: Rgb): Rgb => {
    const [[r, g, b], a] = read(css);
    const mix = (top: number, below: number) => top * a + below * (1 - a);
    return [mix(r, under[0]), mix(g, under[1]), mix(b, under[2])];
  };
  const light = (rgb: Rgb): number => {
    const [r = 0, g = 0, b = 0] = rgb.map((v) =>
      v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const apart = (a: Rgb, b: Rgb): boolean => {
    const [x, y] = [light(a), light(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) >= 3;
  };
  const canvas = read('Canvas')[0];
  /** What is painted behind the content of an element. */
  const ground = (el: Element | null): Rgb =>
    el ? over(getComputedStyle(el).backgroundColor, ground(el.parentElement)) : canvas;

  interface Line {
    from: number;
    to: number;
    css: string;
  }
  /** The hard lines of a box: from and to in pixels outward from its edge, and the colour. */
  const lines = (el: Element, pseudo = ''): Line[] => {
    const style = getComputedStyle(el, pseudo || null);
    if (pseudo && (style.content === 'none' || style.display === 'none')) return [];
    const out: Line[] = [];
    const width = Number.parseFloat(style.outlineWidth) || 0;
    const offset = Number.parseFloat(style.outlineOffset) || 0;
    if (style.outlineStyle !== 'none' && width > 0)
      out.push({ from: offset, to: offset + width, css: style.outlineColor });
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const border = Number.parseFloat(style.getPropertyValue(`border-${side}-width`)) || 0;
      if (border > 0)
        out.push({ from: -border, to: 0, css: style.getPropertyValue(`border-${side}-color`) });
    }
    for (const layer of style.boxShadow.split(/,(?![^(]*\))/)) {
      const [x = 0, y = 0, blur = 0, spread = 0] = [
        ...layer.replace(/\w+\([^)]*\)/g, '').matchAll(/-?[\d.]+(?=px)/g),
      ].map((m) => Number(m[0]));
      const css = /\w+\([^)]*\)/.exec(layer)?.[0];
      const reach = spread + Math.max(Math.abs(x), Math.abs(y));
      if (css && blur === 0 && reach > 0)
        out.push(
          layer.includes('inset') ? { from: -reach, to: 0, css } : { from: 0, to: reach, css },
        );
    }
    return out.filter((line) => read(line.css)[1] > 0.02);
  };
  /** Pixels of a line that stand apart from what they lie on: the element inside its edge, its parent outside. */
  const seen = (el: Element, line: Line): number => {
    const [inside, outside] = [ground(el), ground(el.parentElement)];
    const inner = Math.min(line.to, 0) - Math.min(line.from, 0);
    const outer = Math.max(line.to, 0) - Math.max(line.from, 0);
    const within = over(line.css, inside);
    return (
      (apart(within, inside) || apart(within, outside) ? inner : 0) +
      (apart(over(line.css, outside), outside) ? outer : 0)
    );
  };
  const boxes = ['', '::before', '::after'];
  const bounded = (el: Element): boolean =>
    apart(ground(el), ground(el.parentElement)) ||
    boxes.some((pseudo) => lines(el, pseudo).some((line) => seen(el, line) >= 0.5));
  // Both functions of this file are sent to the page as text, so their helpers stay inside; these three need nothing else.
  const dom = {
    name(el: Element): string {
      const own = `${el.tagName.toLowerCase()}[${el.getAttribute('data-slot') ?? ''}]`;
      const slot = el.closest('[data-slot]');
      return slot === el || !slot ? own : `${own} in [${slot.getAttribute('data-slot') ?? ''}]`;
    },
    visible(el: Element): boolean {
      const box = el.getBoundingClientRect();
      return (
        box.width >= 1 &&
        box.height >= 1 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      );
    },
    sameBox(a: Element, b: Element): boolean {
      const [x, y] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
      return (['top', 'right', 'bottom', 'left'] as const).every(
        (side) => Math.abs(x[side] - y[side]) <= 2,
      );
    },
  };
  const ON =
    ':is([aria-selected="true"], [aria-checked="true"], [aria-pressed="true"], [aria-current]:not([aria-current="false"]), [data-state="checked"], [data-state="on"], [data-state="active"], [data-selected], [data-highlighted])';
  const OFF = ':disabled, [data-disabled], [aria-disabled="true"]';
  const problems = new Set<string>();

  for (const el of root.querySelectorAll('[data-test-face]')) {
    if (!dom.visible(el) || bounded(el)) continue;
    // A pressed look while the popup of the trigger is open: the popup says it.
    if (el.matches('[aria-expanded="true"]')) continue;
    // closest: a part of a disabled control (the thumb of a switch) is disabled with it.
    if (mode === 'more' && (el.closest(OFF) || !el.matches(`button, a, [role="button"], ${ON}`)))
      continue;
    const up = el.parentElement;
    const near = [...el.children, ...(up ? [up, ...up.children] : [])];
    if (near.some((other) => other !== el && dom.sameBox(el, other) && bounded(other))) continue;
    problems.add(`no boundary: ${dom.name(el)}`);
  }
  if (mode === 'more') return [...problems];

  for (const el of root.querySelectorAll('*:not(svg *)')) {
    if (!dom.visible(el)) continue;
    const icon = el.matches('svg');
    const written = [...el.childNodes].some(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
    );
    if (icon ? !el.outerHTML.includes('currentColor') : !written) continue;
    const style = getComputedStyle(el);
    // The browser lays a plate of the page colour behind forced text; an icon has none.
    const plate = !icon && style.getPropertyValue('forced-color-adjust') === 'auto';
    const behind = plate ? canvas : ground(el);
    if (!apart(over(style.color, behind), behind))
      problems.add(`no ${icon ? 'icon' : 'text'}: ${dom.name(el)}`);
  }

  const look = (el: Element): string =>
    [el, ...el.querySelectorAll('*:not(svg *)')]
      .filter((one) => dom.visible(one))
      .flatMap((one) =>
        boxes.map((pseudo) => {
          const style = getComputedStyle(one, pseudo || null);
          if (pseudo && style.content === 'none') return '';
          const fill = pseudo ? over(style.backgroundColor, ground(one)) : ground(one);
          return [
            apart(fill, canvas) ? 'ink' : 'paper',
            lines(one, pseudo)
              .map((line) => `${line.from}..${line.to} ${line.css}`)
              .join('+'),
            one.tagName === 'svg' ? 'svg' : '',
            style.translate,
          ].join('/');
        }),
      )
      .filter((part) => part !== '' && part !== 'paper///none')
      .join('|');
  const GROUP =
    '[role="radiogroup"], [role="group"], [role="tablist"], [role="listbox"], [role="menu"], [role="tree"], nav, ul, table';
  for (const el of root.querySelectorAll(ON)) {
    if (!dom.visible(el) || el.matches(OFF)) continue;
    if (el.parentElement?.closest(ON) && !el.matches('[role], button, a, input')) continue;
    const slot = el.getAttribute('data-slot');
    const off = slot
      ? [...(el.closest(GROUP) ?? root).querySelectorAll(`[data-slot="${slot}"]`)].find(
          (one) => !one.matches(ON) && !one.matches(OFF) && dom.visible(one),
        )
      : undefined;
    if (off && look(el) === look(off)) problems.add(`no selection: ${dom.name(el)}`);
  }

  const stops = [
    ...root.querySelectorAll<HTMLElement>(
      'a[href], button, input, select, textarea, summary, [tabindex]',
    ),
  ].filter((el) => el.tabIndex >= 0 && !el.matches(':disabled') && dom.visible(el));
  const asKeyboard = { preventScroll: true, focusVisible: true };
  for (const el of stops) {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const around: Element[] = [el, ...el.querySelectorAll('*:not(svg *)')];
    for (let up = el.parentElement; up && up !== root; up = up.parentElement) around.push(up);
    const state = () =>
      around.map((one) => ({
        one,
        fill: ground(one).join(','),
        lines: boxes.flatMap((pseudo) => lines(one, pseudo)),
        size: getComputedStyle(one).scale,
      }));
    const rest = state();
    el.focus(asKeyboard);
    if (document.activeElement !== el) continue;
    const marks = state().flatMap((now, k) => {
      const was = rest[k];
      const old = new Set(was?.lines.map((line) => JSON.stringify(line)));
      const fresh = now.lines.filter((line) => !old.has(JSON.stringify(line)));
      const moved = now.fill !== was?.fill || now.size !== was?.size;
      return fresh.map((line) => seen(now.one, line)).concat(moved ? 2 : 0);
    });
    if (Math.max(...marks) < 2) problems.add(`no focus: ${dom.name(el)}`);
  }
  return [...problems];
}
