import { CircleCheck, Globe, Search } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Input } from '../input/input.tsx';
import { Select, SelectOption } from '../select/select.tsx';
import { Textarea } from '../textarea/textarea.tsx';
import { Field } from './field.tsx';

// The specimen's form column: 440px wide (dialog-md minus control-xl).
const col = 'grid w-full max-w-[calc(var(--cs-size-dialog-md)-var(--spacing-control-xl))] gap-16';

export const fixture: Fixture = defineFixture({
  id: 'field',
  render: (props) => (
    <Field label="Project name" hint="Shown in the share link and the browser tab." {...props}>
      <Input defaultValue="Quarterly plan" />
    </Field>
  ),
  examples: {
    anatomy: () => (
      <div className={col}>
        <Field
          label="Project name"
          necessity="required"
          count="9 / 40"
          hint="Shown in the share link and the browser tab."
        >
          <Input defaultValue="Quarterly plan" maxLength={40} />
        </Field>
        <Field label="Website" necessity="optional" optionalLabel="Optional">
          <Input prefix={<Globe className="size-icon-sm" />} placeholder="https://" />
        </Field>
        <Field label="Workspace URL" error="Use lowercase letters, numbers and dashes.">
          <Input defaultValue="quarterly plan" />
        </Field>
        <Field label="Workspace URL" warning="Uppercase letters are lowered in the link.">
          <Input defaultValue="Quarterly-Plan" />
        </Field>
        <Field label="Workspace URL" success="quarterly-plan is available.">
          <Input
            defaultValue="quarterly-plan"
            suffix={<CircleCheck className="size-icon-sm text-success-text" />}
          />
        </Field>
      </div>
    ),
    // The Field variant is the face of the control inside it; the hint under it stays the same.
    variants: () => (
      <div className={col}>
        {(['outline', 'soft', 'ghost'] as const).map((v) => (
          <Field key={v} variant={v} label={v} hint="The hint stays the same in every variant.">
            <Input defaultValue="Quarterly plan" />
          </Field>
        ))}
        <Field variant="outline" label="Description" hint="Textarea takes the Field variant too.">
          <Textarea defaultValue="A payments dashboard." rows={2} />
        </Field>
        <Field variant="outline" label="Plan" hint="So does Select.">
          <Select defaultValue="team">
            <SelectOption value="team">Team</SelectOption>
            <SelectOption value="free">Free</SelectOption>
          </Select>
        </Field>
      </div>
    ),
    // size steps the gap, the label type and the control inside it; the controls here set no size of their own.
    sizes: () => (
      <div className={col}>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Field
            key={size}
            size={size}
            label={`Size ${size}`}
            necessity="required"
            hint="The label, the gap and the control follow the Field size."
          >
            <Input prefix={<Search className="size-icon-sm" />} placeholder="Search" />
          </Field>
        ))}
        <Field size="sm" label="Plan">
          <Select defaultValue="team">
            <SelectOption value="team">Team</SelectOption>
            <SelectOption value="free">Free</SelectOption>
          </Select>
        </Field>
        <Field size="lg" label="Description">
          <Textarea defaultValue="A payments dashboard." rows={2} />
        </Field>
      </div>
    ),
  },
});
