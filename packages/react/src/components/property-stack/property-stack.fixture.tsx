import { Droplet, SquareStack } from '../../icons/index.ts';
import type { ReactNode } from 'react';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { NumberField } from '../number-field/index.ts';
import { PropertyStack, type PropertyItem, type PropertyStackLabels } from './property-stack.tsx';

const items: PropertyItem[] = [
  {
    id: 'linear',
    color: 'linear-gradient(90deg, #e2763f, #5f4994)',
    label: 'Linear',
    meta: '2 stops',
    opacity: 100,
  },
  {
    id: 'token',
    color: 'var(--cs-color-surface-inverse)',
    label: 'accent/solid',
    meta: 'token',
    opacity: 100,
  },
  { id: 'hidden', color: '#2b1d1480', label: '2B1D14', meta: 'hidden', opacity: 50, hidden: true },
];

const labels: PropertyStackLabels = {
  list: 'Fill layers',
  styles: 'Styles',
  add: 'Add fill',
  mixedPaints: 'Mixed paints',
  replaceAll: 'Replace all',
  hide: 'Hide',
  show: 'Show',
  remove: 'Remove',
  moveUp: 'Move up',
  moveDown: 'Move down',
  opacity: 'Opacity',
  mixed: 'Mixed',
};

// kind effect (the former EffectsStack): icon rows, actions always visible, label builders.
const effects: PropertyItem[] = [
  { id: 'shadow', icon: <SquareStack />, label: 'Drop shadow', meta: '24 px' },
  { id: 'blur', icon: <Droplet />, label: 'Background blur', meta: 'hidden', hidden: true },
];

const effectLabels: PropertyStackLabels = {
  list: 'Effects',
  hide: (n) => `Hide ${n}`,
  show: (n) => `Show ${n}`,
  remove: (n) => `Remove ${n}`,
  moveUp: (n) => `Move ${n} up`,
  moveDown: (n) => `Move ${n} down`,
};

// The editor of the shadow row: a plain grid of NumberFields.
const shadowEditor = (
  <div className="grid grid-cols-2 gap-8">
    <NumberField aria-label="Shadow X" label="X" defaultValue={0} suffix="px" />
    <NumberField aria-label="Shadow Y" label="Y" defaultValue={8} suffix="px" />
    <NumberField aria-label="Shadow blur" label="Blur" defaultValue={24} min={0} suffix="px" />
    <NumberField aria-label="Shadow spread" label="Spread" defaultValue={0} suffix="px" />
  </div>
);

/** A plain panel frame: the opaque surface that stacks sections. */
const panel = (children: ReactNode) => (
  <div
    role="region"
    aria-label="Inspector"
    className="w-full overflow-clip rounded-md bg-surface text-text shadow-md"
  >
    {children}
  </div>
);

export const fixture: Fixture = defineFixture({
  id: 'property-stack',
  // kind paint renders the Fill section; kind effect renders the bare effect list (no title), as the two stacks did.
  render: (props) =>
    props.kind === 'effect' ? (
      <PropertyStack kind="effect" items={effects} labels={effectLabels} {...props} />
    ) : (
      <PropertyStack title="Fill" labels={labels} items={items} {...props} />
    ),
  examples: {
    'fill-stack': () =>
      panel(
        <>
          <PropertyStack title="Fill" labels={labels} items={items} onStylesClick={() => {}} />
          <PropertyStack title="Fill (3 selected)" labels={labels} mixed />
        </>,
      ),
    // Bare paint stacks at every row size: the lead, the label, the opacity field and the actions share the row centre.
    'row-sizes': () => (
      <div className="grid gap-12">
        {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
          <PropertyStack key={size} size={size} labels={labels} items={items.slice(0, 2)} />
        ))}
      </div>
    ),
    // The paint being edited: the row inverts, and its opacity field and soft button invert with it. The label clips, so the
    // button draws its focus band inside its edge.
    'selected-paint': () => (
      <PropertyStack
        labels={labels}
        selected="token"
        items={[
          {
            id: 'token',
            color: 'var(--cs-color-surface-inverse)',
            label: 'accent/solid',
            meta: (
              <Button size="xs" variant="soft" className="focus-visible:-outline-offset-2">
                Detach
              </Button>
            ),
            opacity: 100,
          },
          { id: 'plain', color: '#e2763f', label: 'E2763F', opacity: 60 },
        ]}
      />
    ),
    // The effect being edited below the list is the selected row.
    'effects-stack-editing-effect': () => (
      <PropertyStack
        kind="effect"
        items={effects}
        labels={effectLabels}
        selected="shadow"
        onSelect={() => undefined}
      />
    ),
    'effect-section': () =>
      panel(
        <PropertyStack
          kind="effect"
          title="Effects"
          items={effects}
          labels={{ ...effectLabels, add: 'Add effect' }}
          defaultOpenItem="shadow"
          detail={(item) => (item.id === 'shadow' ? shadowEditor : null)}
        />,
      ),
  },
});
