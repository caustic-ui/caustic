import { CircleX, Copy, Eye, Lock, Mail, Search } from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Field } from '../field/field.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { Kbd } from '../kbd/kbd.tsx';
import { NumberStepper } from '../number-stepper/number-stepper.tsx';
import { Textarea } from '../textarea/textarea.tsx';
import { hexInputClass, useHexInput } from '../../hooks/use-hex-input.ts';
import { Input } from './input.tsx';

// A hex colour field is an Input: the "#" or a swatch is the prefix; useHexInput holds the digits, the draft and the commit.
function HexField({
  prefix,
  defaultValue,
  ...rest
}: {
  prefix: 'hash' | 'swatch';
  defaultValue: string;
  'aria-label': string;
  invalid?: boolean;
  disabled?: boolean;
}) {
  const hex = useHexInput({ defaultValue, invalid: rest.invalid, disabled: rest.disabled });
  const lead =
    prefix === 'hash' ? (
      '#'
    ) : (
      <span
        aria-hidden
        className="size-icon-md rounded-sm shadow-[inset_0_0_0_1px_var(--cs-color-swatch-edge)]"
        style={{ background: `#${defaultValue}` }}
      />
    );
  return (
    <Input
      prefix={lead}
      className={hexInputClass}
      invalid={hex.invalid}
      {...rest}
      {...hex.inputProps}
    />
  );
}

// The specimen's form column: 440px wide (dialog-md minus control-xl).
const col = 'grid w-full max-w-[calc(var(--cs-size-dialog-md)-var(--spacing-control-xl))] gap-16';

export const fixture: Fixture = defineFixture({
  id: 'input',
  render: (props) =>
    props.addons ? (
      <Input
        aria-label="Custom domain"
        prefix="https://"
        suffix=".co"
        placeholder="design-team"
        {...props}
      />
    ) : (
      <Input
        aria-label="Search"
        prefix={<Search />}
        suffix={
          <IconButton label="Clear" size="xs">
            <CircleX />
          </IconButton>
        }
        placeholder="Search tokens"
        {...props}
      />
    ),
  examples: {
    'text-fields': () => (
      <div className="grid gap-10">
        <Field label="Project name">
          <Input defaultValue="Quarterly plan" />
        </Field>
        <Field label="Search">
          <Input
            prefix={<Search />}
            placeholder="Tokens, layers, components"
            suffix={<Kbd>⌘K</Kbd>}
          />
        </Field>
        <Field label="Token name" error="Use lowercase and slashes, like accent/solid.">
          <Input defaultValue="Accent Solid" />
        </Field>
      </div>
    ),
    'input-variants': () => (
      <div className={col}>
        <Field label="Email">
          <Input
            type="email"
            defaultValue="mina@example.com"
            prefix={<Mail className="size-icon-sm" />}
          />
        </Field>
        <Field label="Custom domain">
          <Input addons prefix="https://" suffix=".co" defaultValue="design-team" />
        </Field>
        <Field label="Password" success="Strong, 10 characters">
          <Input
            type="password"
            defaultValue="lagoon-205"
            prefix={<Lock className="size-icon-sm" />}
            suffix={
              <IconButton label="Show password" size="xs">
                <Eye />
              </IconButton>
            }
          />
        </Field>
        <Field label="Search">
          <Input
            defaultValue="button"
            prefix={<Search className="size-icon-sm" />}
            suffix={
              <>
                <IconButton label="Clear" size="xs">
                  <CircleX />
                </IconButton>
                <Kbd>⌘K</Kbd>
              </>
            }
          />
        </Field>
        <div className="grid grid-cols-[auto_1fr] items-end gap-16">
          <Field label="Seats">
            <NumberStepper defaultValue={8} />
          </Field>
          <Field label="Budget">
            <Input defaultValue="2,400" prefix="$" suffix="/ month" />
          </Field>
        </div>
        <div className="grid gap-16">
          <Field label="Read-only">
            <Input
              readOnly
              defaultValue="ws_8f2a91"
              aria-label="Workspace ID"
              suffix={
                <IconButton label="Copy" size="xs">
                  <Copy />
                </IconButton>
              }
            />
          </Field>
          <Field label="Disabled">
            <Input disabled defaultValue="Locked by admin" aria-label="Disabled field" />
          </Field>
        </div>
      </div>
    ),
    'hex-fields': () => (
      <div className="grid w-240 gap-6">
        <HexField prefix="hash" defaultValue="E2763F" aria-label="Fill" />
        <HexField prefix="swatch" defaultValue="5F4994" aria-label="Stroke" />
        <HexField prefix="hash" defaultValue="E2763" invalid aria-label="Border" />
        <HexField prefix="hash" defaultValue="5F4994" disabled aria-label="Disabled" />
      </div>
    ),
    'inspector-fields': () => (
      <>
        <div className="grid grid-cols-2 gap-6">
          <Input variant="outline" size="sm" prefix="X" defaultValue="360" aria-label="X" />
          <Input variant="outline" size="sm" prefix="Y" defaultValue="96" aria-label="Y" />
          <Input variant="outline" size="sm" prefix="W" defaultValue="640" aria-label="W" />
          <Input variant="outline" size="sm" prefix="H" defaultValue="Hug" aria-label="H" />
        </div>
        <Field label="Description">
          <Textarea size="sm" rows={3} defaultValue="Primary call to action. Use once per view." />
        </Field>
      </>
    ),
    // Was InputGroup: add-on segments in each size, an add-on that holds a button, and the invalid and disabled edges.
    'input-group-addons': () => (
      <div className={col}>
        <Field label="Custom domain">
          <Input addons prefix="https://" suffix=".co" defaultValue="design-team" />
        </Field>
        <Field label="URL">
          <Input addons prefix="example.com/" defaultValue="team" />
        </Field>
        <Field label="Link">
          <Input
            addons
            aria-label="Link"
            prefix="example.com/"
            defaultValue="team/pricing"
            suffix={
              <button
                type="button"
                className="inline-flex items-center gap-6 text-body font-medium text-text [&_svg]:size-icon-body"
              >
                <Copy />
                Copy
              </button>
            }
          />
        </Field>
        <Field label="Version" necessity="required" error="0.4.0 is already published.">
          <Input addons prefix="v" defaultValue="0.4.0" />
        </Field>
        <div className="grid grid-cols-2 gap-16">
          <Field label="Small">
            <Input addons size="sm" prefix="https://" defaultValue="design-team.co" />
          </Field>
          <Field label="Disabled">
            <Input addons disabled prefix="https://" suffix=".co" defaultValue="team" />
          </Field>
        </div>
      </div>
    ),
  },
});
