import { type JSX } from 'react';
import {
  Button,
  NavList,
  NavListGroup,
  NavListItem,
  Select,
  SelectGroup,
  SelectOption,
  SettingsList,
  SettingsRow,
  Switch,
} from '@caustic-ui/react';
import { UsageSeatsScreen } from './usage-seats.tsx';

/*
 * A real Caustic screen for the template preview: workspace billing as a
 * primary flow of settings beside a companion rail that holds the plan block
 * (the usage-seats screen, unchanged). Every part is an unmodified
 * @caustic-ui/react component laid out with theme utilities, and the file
 * passes `caustic check`.
 */
export function BillingScreen(): JSX.Element {
  return (
    <div className="flex h-full min-h-0 bg-bg font-ui text-text">
      <aside className="flex w-240 shrink-0 flex-col gap-16 border-e border-border-subtle p-16">
        <span className="px-8 text-body font-medium text-text">Acme Cloud</span>
        <NavList aria-label="Workspace">
          <NavListGroup heading="Workspace">
            <NavListItem>General</NavListItem>
            <NavListItem count={12}>Members</NavListItem>
            <NavListItem>Notifications</NavListItem>
            <NavListItem current>Billing</NavListItem>
          </NavListGroup>
          <NavListGroup heading="Developer">
            <NavListItem count={3}>API keys</NavListItem>
            <NavListItem>Webhooks</NavListItem>
            <NavListItem>Audit log</NavListItem>
          </NavListGroup>
        </NavList>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-32 px-48 py-32">
        <header className="flex items-end justify-between gap-24">
          <div className="flex min-w-0 flex-col gap-4">
            <span className="text-small font-medium text-text-secondary">Workspace</span>
            <h2 className="text-display font-normal text-balance text-text">
              Billing <span className="text-text-secondary">Plan, usage and invoices</span>
            </h2>
          </div>
          <Button variant="ghost">Download statement</Button>
        </header>

        <div className="grid grid-cols-[minmax(0,1fr)_420px] items-start gap-32">
          <div className="flex min-w-0 flex-col gap-32">
            <SettingsList title="Invoices" description="Sent on the first day of each month.">
              <SettingsRow
                label="Billing email"
                labelId="bill-email"
                description="Receives every invoice and receipt."
              >
                <span className="text-body text-text-secondary">finance@acme.cloud</span>
              </SettingsRow>
              <SettingsRow
                label="Invoice currency"
                labelId="bill-currency"
                description="Applies from the next invoice."
              >
                <Select aria-labelledby="bill-currency" defaultValue="usd" size="sm">
                  <SelectGroup>
                    <SelectOption value="usd">USD</SelectOption>
                    <SelectOption value="eur">EUR</SelectOption>
                    <SelectOption value="krw">KRW</SelectOption>
                  </SelectGroup>
                </Select>
              </SettingsRow>
              <SettingsRow
                label="Attach PDF"
                labelId="bill-pdf"
                description="Adds the invoice as a file to the email."
              >
                <Switch aria-labelledby="bill-pdf" size="sm" defaultChecked />
              </SettingsRow>
            </SettingsList>

            <SettingsList title="Limits" description="Applies to every member of the workspace.">
              <SettingsRow
                label="Spend alert"
                labelId="bill-alert"
                description="Email owners at 80% of the monthly quota."
              >
                <Switch aria-labelledby="bill-alert" size="sm" defaultChecked />
              </SettingsRow>
              <SettingsRow
                label="Hard cap"
                labelId="bill-cap"
                description="Stop API requests when the quota is spent."
              >
                <Switch aria-labelledby="bill-cap" size="sm" />
              </SettingsRow>
            </SettingsList>
          </div>

          <UsageSeatsScreen />
        </div>
      </main>
    </div>
  );
}
