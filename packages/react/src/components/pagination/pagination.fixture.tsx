import { useId } from 'react';
import { defined } from '../../lib/defined.ts';
import { defineFixture, labelFrom, type Fixture } from '../../lib/fixture.ts';
import { Pagination } from './pagination.tsx';

// Each generated case renders its own landmark, so the label is made unique to keep landmarks distinguishable.
function CaseNav({ pageLabel, ...props }: Record<string, unknown>) {
  const label = `Pagination ${useId()}`;
  return (
    <Pagination
      aria-label={label}
      pageCount={12}
      defaultValue={2}
      {...props}
      {...defined({ pageLabel: labelFrom(pageLabel) })}
    />
  );
}

export const fixture: Fixture = defineFixture({
  id: 'pagination',
  render: (props) => <CaseNav {...props} />,
  examples: {
    pagination: () => <Pagination pageCount={12} value={2} />,
    'pagination-icon-steps': () => (
      <>
        <Pagination
          aria-label="Pagination, text steps"
          pageCount={12}
          value={2}
          stepLabel="text"
          previousLabel="Previous"
          nextLabel="Next"
        />
        <Pagination aria-label="Pagination, icon steps" pageCount={12} value={2} stepLabel="icon" />
      </>
    ),
  },
});
