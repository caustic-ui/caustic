import { defined } from '../../lib/defined.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Badge } from '../badge/badge.tsx';
import {
  ListDescription,
  ListDescriptionRow,
  type ListDescriptionProps,
  type ListDescriptionRowProps,
} from './list-description.tsx';

const theme = (
  <Badge token size="md" swatch="var(--cs-color-category-teal)">
    Lagoon
  </Badge>
);

export const fixture: Fixture = defineFixture({
  id: 'list-description',
  render: (
    raw: ListDescriptionProps &
      Partial<Pick<ListDescriptionRowProps, 'code' | 'copyValue' | 'onCopy' | 'term'>>,
  ) => {
    const { code, copyValue, onCopy, term: _term, ...rest } = raw;
    return (
      <ListDescription {...rest}>
        <ListDescriptionRow
          term="Workspace ID"
          {...defined({ code, onCopy })}
          copyValue={copyValue ?? 'ws_8f2a91c4'}
        >
          ws_8f2a91c4
        </ListDescriptionRow>
        <ListDescriptionRow term="Plan">Team, billed yearly</ListDescriptionRow>
        <ListDescriptionRow term="Default theme">{theme}</ListDescriptionRow>
        <ListDescriptionRow term="Created">Mar 14, 2026 by Mina Kang</ListDescriptionRow>
      </ListDescription>
    );
  },
  examples: {
    // The copy button ends on the edge of the list, which clips it: its focus band is inside its edge.
    'flush-copy': () => (
      <div className="w-[320px]">
        <ListDescription flush aria-label="Server">
          <ListDescriptionRow term="Address" copyValue="10.0.0.4" copyLabel="Copy address">
            10.0.0.4
          </ListDescriptionRow>
        </ListDescription>
      </div>
    ),
    'value-wrap': () => (
      <div className="w-[320px]">
        <ListDescription valueWrap termWidth="xs">
          <ListDescriptionRow term="Note">
            A longer value that wraps over several lines inside a narrow column instead of being cut
            off.
          </ListDescriptionRow>
          <ListDescriptionRow term="Path" code copyValue="/Users/mina/projects/shared/notes.md">
            /Users/mina/projects/shared/notes.md
          </ListDescriptionRow>
          <ListDescriptionRow term="Tags">
            <ul className="m-0 flex list-none flex-wrap gap-4 p-0">
              <li>alpha</li>
              <li>beta</li>
            </ul>
          </ListDescriptionRow>
        </ListDescription>
      </div>
    ),
    // copyLabel on the list names every copy button, for a page in another language.
    'copy-label': () => (
      <div className="mx-auto w-full max-w-[calc(var(--spacing)*480)]">
        <ListDescription
          copyLabel={(term) => (typeof term === 'string' ? `${term} kopieren` : 'Kopieren')}
        >
          <ListDescriptionRow term="Projekt" code copyValue="ws_8f2a91c4">
            ws_8f2a91c4
          </ListDescriptionRow>
          <ListDescriptionRow term="Schlüssel" code copyValue="key_27b0">
            key_27b0
          </ListDescriptionRow>
        </ListDescription>
      </div>
    ),
    'description-list': () => (
      <div className="mx-auto w-full max-w-[calc(var(--spacing)*480)] py-[1em] text-body">
        <ListDescription>
          <ListDescriptionRow term="Workspace ID" code copyValue="ws_8f2a91c4">
            ws_8f2a91c4
          </ListDescriptionRow>
          <ListDescriptionRow term="Plan">Team, billed yearly</ListDescriptionRow>
          <ListDescriptionRow term="Default theme">{theme}</ListDescriptionRow>
          <ListDescriptionRow term="Created">Mar 14, 2026 by Mina Kang</ListDescriptionRow>
        </ListDescription>
      </div>
    ),
  },
});
