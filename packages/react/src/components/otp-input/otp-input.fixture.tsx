import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Field } from '../field/field.tsx';
import { OtpInput } from './otp-input.tsx';

export const fixture: Fixture = defineFixture({
  id: 'otp-input',
  render: (props) => <OtpInput {...props} />,
  examples: {
    'otp-input': () => (
      <div className="grid w-full max-w-[calc(var(--cs-size-dialog-md)-var(--spacing-control-xl))] justify-items-start gap-16">
        <Field
          multiControl
          label="Verification code"
          hint={
            <>
              Sent to name@example.com.{' '}
              <a href="#" className="text-text">
                Resend in 0:42
              </a>
            </>
          }
        >
          <OtpInput defaultValue="42" separatorAfter={3} />
        </Field>
      </div>
    ),
  },
});
