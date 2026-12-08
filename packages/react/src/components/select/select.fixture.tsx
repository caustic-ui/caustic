import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Field } from '../field/field.tsx';
import { Select, SelectGroup, SelectHeading, SelectOption, SelectSeparator } from './select.tsx';

const options = (selected: boolean) => (
  <>
    <SelectGroup>
      <SelectHeading>Roles</SelectHeading>
      <SelectOption value="editor" selected={selected}>
        Editor
      </SelectOption>
      <SelectOption value="viewer">Viewer</SelectOption>
    </SelectGroup>
    <SelectSeparator />
    <SelectOption value="admin">Admin</SelectOption>
  </>
);

export const fixture: Fixture = defineFixture({
  id: 'select',
  // Item-level props apply to the first option. The closed (portal) select is followed by an open inline
  // listbox so every slot is present; in inline cases the single inline select carries the props.
  render: ({ selected, inline, ...props }) =>
    inline ? (
      <Select aria-label="Role" placeholder="Select a role" {...props} inline>
        {options(Boolean(selected))}
      </Select>
    ) : (
      <div className="grid w-240 gap-8">
        <Select aria-label="Role" placeholder="Select a role" {...props}>
          {options(Boolean(selected))}
        </Select>
        <Select aria-label="Role (open)" placeholder="Select a role" inline defaultOpen>
          {options(Boolean(selected))}
        </Select>
      </div>
    ),
  examples: {
    // A chosen value in each variant, so the value text shows in the trigger.
    'chosen-value': () => (
      <div className="grid w-400 grid-cols-2 gap-12">
        {(['outline', 'soft', 'ghost'] as const).map((v) => (
          <Select key={v} variant={v} aria-label={v} defaultValue="editor">
            {options(false)}
          </Select>
        ))}
        <Field label="Role" variant="outline">
          <Select defaultValue="admin">{options(false)}</Select>
        </Field>
        <Field label="Role" variant="ghost" size="sm">
          <Select defaultValue="admin">{options(false)}</Select>
        </Field>
      </div>
    ),
  },
});
