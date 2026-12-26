import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Field } from '../field/field.tsx';
import { TagInput } from './tag-input.tsx';

const german = {
  removeLabel: 'Entfernen:',
  addedLabel: (tags: string[]) => `Hinzugefügt: ${tags.join(', ')}`,
  removedLabel: (tag: string) => `Entfernt: ${tag}`,
};

export const fixture: Fixture = defineFixture({
  id: 'tag-input',
  // Wide enough that the centre of the container is the control, not a tag.
  // translated passes the texts of another language.
  render: ({ translated, ...props }) => (
    <div className="w-dialog-md">
      <TagInput
        aria-label="Keywords"
        placeholder="Add keyword"
        {...(translated ? german : {})}
        {...props}
      />
    </div>
  ),
  examples: {
    'tag-input': () => (
      <div className="grid w-full max-w-[calc(var(--cs-size-dialog-md)-var(--spacing-control-xl))] gap-16">
        <Field label="Keywords" hint="The agent uses keywords to find related frames.">
          <TagInput defaultValue={['pricing', 'checkout', 'dark mode']} placeholder="Add keyword" />
        </Field>
      </div>
    ),
  },
});
