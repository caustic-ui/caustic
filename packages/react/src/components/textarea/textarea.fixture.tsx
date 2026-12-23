import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Field } from '../field/field.tsx';
import { Textarea } from './textarea.tsx';

export const fixture: Fixture = defineFixture({
  id: 'textarea',
  render: (props) => (
    <Textarea aria-label="Message" placeholder="Describe the component" {...props} />
  ),
  examples: {
    bare: () => (
      <div className="w-full max-w-320 rounded-md bg-surface p-12 shadow-edge focus-within:focus-field">
        <Textarea variant="bare" aria-label="Note" rows={2} placeholder="Add a note" />
      </div>
    ),
    textarea: () => (
      <div className="grid w-full max-w-[calc(var(--cs-size-dialog-md)-var(--spacing-control-xl))] gap-16">
        <Field
          label="Description"
          count="58 / 200"
          hint="Shown to the agent as guidance when it edits this component."
        >
          <Textarea
            maxLength={200}
            rows={3}
            defaultValue="Primary call to action. Use once per view, never stacked."
          />
        </Field>
      </div>
    ),
  },
});
