# `@caustic-ui/react`

Production-grade React 19 UI primitives, layout primitives, Electron-ready `AppShell`, and Agentic workflow components — engineered to stay visually consistent when built by both humans and coding agents.

## Install

```bash
npm install @caustic-ui/react@next
```

Requirements: React 19 (`^19`) and Tailwind CSS 4 (`^4`).

Import the stylesheet once in your Tailwind entry CSS (replacing `@import "tailwindcss";`):

```css
/* src/index.css */
@import "@caustic-ui/react/styles.css";
```

## Quick Start

```tsx
import { Button, Card, CardBody, CardHeader, CardTitle, Field, Input } from '@caustic-ui/react';
import { ShieldCheck } from '@caustic-ui/react/icons';

export function ProfileCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Workspace verification</CardTitle>
      </CardHeader>
      <CardBody className="grid gap-16">
        <Field label="Signing domain">
          <Input placeholder="ops.acme.dev" prefix={<ShieldCheck />} />
        </Field>
        <Button>Save configuration</Button>
      </CardBody>
    </Card>
  );
}
```

## Subpath Exports

| Import | Contents |
|---|---|
| `@caustic-ui/react` | All core primitives, 11 layout primitives, unified `AppShell`, and Agent UI |
| `@caustic-ui/react/styles.css` | Tailwind CSS 4 + tokens + component source scan |
| `@caustic-ui/react/icons` | Adapter re-exporting `@caustic-ui/icons` with `IconEmphasisProvider` and `DrawnCheck` / `KindGlyph` |
| `@caustic-ui/react/orbs` | Agent status orb indicators (`DotOrb`, `ProgressOrb`) |
| `@caustic-ui/react/AGENTS.md` | Agent orientation guide shipped inside the package |
| `@caustic-ui/react/ICONS-NOTICE.md` | Pure-MIT icon attribution notice |

## Prefer Owning Component Code?

Install components as editable source files into your repository instead:

```bash
npx @caustic-ui/cli@next init
npx @caustic-ui/cli@next add button card dialog app-shell --install
```

## License

MIT
