# `@caustic-ui/icons`

330 dedicated MIT React icons crafted for calm, high-density SaaS interfaces — with built-in emphasis states (`muted` / `default` / `selected`) and zero runtime dependencies.

## Install

```sh
npm install @caustic-ui/icons
```

## Usage

```tsx
import { Check, IconEmphasisProvider, ShieldCheck } from '@caustic-ui/icons';

export function NavRow({ active }: { active: boolean }) {
  return (
    <IconEmphasisProvider value={active ? 'selected' : 'default'}>
      <ShieldCheck size={16} />
      <Check size={14} emphasis="muted" />
    </IconEmphasisProvider>
  );
}
```

## Subpaths

- `@caustic-ui/icons`: tree-shakeable React 19 icon components and `IconEmphasisProvider`.
- `@caustic-ui/icons/icons`: direct barrel of all 330 icon components (without context provider exports).
- `@caustic-ui/icons/meta`: icon catalog metadata (`iconMeta`, `ICON_CATEGORIES`, `ICON_DOMAINS`, `iconCount`).
- `@caustic-ui/icons/svg`: `renderIconSvg(name, { size, emphasis })` for static SVG export.

## License

MIT
