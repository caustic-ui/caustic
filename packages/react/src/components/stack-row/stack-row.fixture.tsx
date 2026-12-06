import { SquareStack } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { ColorWell } from '../color-well/color-well.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import { StackRow } from './stack-row.tsx';

/** The field column width steps with the field size (64, 68, 72 as the PaintWell alpha column). */
const fieldWidth = { xs: 'w-64', sm: 'w-68', md: 'w-72' } as const;
/** The NumberField size whose type fits each row; the column sets the height one step below the row (24, 24, 28, 32). */
const fieldSizeOf = (size: unknown) => (size === 'lg' ? 'sm' : 'xs');

export const fixture: Fixture = defineFixture({
  id: 'stack-row',
  render: ({ lead, leading: _leading, ...props }) => (
    <StackRow
      hideLabel="Hide"
      showLabel="Show"
      removeLabel="Remove"
      moveUpLabel="Move up"
      moveDownLabel="Move down"
      title="Linear"
      meta="2 stops"
      lead={lead === 'icon' ? 'icon' : 'swatch'}
      leading={
        lead === 'icon' ? (
          <SquareStack />
        ) : (
          <ColorWell size="sm" color="linear-gradient(90deg, #e2763f, #5f4994)" />
        )
      }
      control={
        lead === 'icon' ? undefined : (
          <NumberField
            aria-label="Opacity"
            suffix="%"
            variant="outline"
            size={fieldSizeOf(props.size)}
            defaultValue={100}
            containerClassName={fieldWidth[fieldSizeOf(props.size)]}
          />
        )
      }
      {...props}
    />
  ),
  examples: {
    default: () => (
      <StackRow
        hideLabel="Hide"
        showLabel="Show"
        removeLabel="Remove"
        moveUpLabel="Move up"
        moveDownLabel="Move down"
        title="Layer"
        meta="Group"
        lead="icon"
        leading={<SquareStack />}
      />
    ),
  },
});
