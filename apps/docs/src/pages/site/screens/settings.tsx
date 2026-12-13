import { type JSX } from 'react';
import {
  Badge,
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

/*
 * A real Caustic screen for the grammar vignette: the notification settings of
 * a workspace. Every part is an unmodified @caustic-ui/react component laid
 * out with theme utilities, and the file passes `caustic check`.
 */
export function SettingsScreen(): JSX.Element {
  return (
    <div className="flex h-full min-h-0 bg-bg font-ui text-text">
      <aside className="flex w-240 shrink-0 flex-col gap-16 border-e border-border-subtle p-16">
        <span className="px-8 text-body font-medium text-text">Acme Cloud</span>
        <NavList aria-label="Settings">
          <NavListGroup heading="Workspace">
            <NavListItem>General</NavListItem>
            <NavListItem count={12}>Members</NavListItem>
            <NavListItem current>Notifications</NavListItem>
            <NavListItem>Billing</NavListItem>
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
            <span className="text-small font-medium text-text-secondary">Workspace settings</span>
            <h2 className="text-display font-normal text-balance text-text">
              Notifications <span className="text-text-secondary">What reaches your team</span>
            </h2>
          </div>
          <Badge tone="warning" size="xs" dot>
            Unsaved changes
          </Badge>
        </header>

        <div className="flex flex-col">
          <SettingsList title="Releases" description="Sent to #releases and by email.">
            <SettingsRow
              label="Failed deploys"
              labelId="set-failed"
              description="Tell the channel the moment a release fails."
            >
              <Switch aria-labelledby="set-failed" size="sm" defaultChecked />
            </SettingsRow>
            <SettingsRow
              label="Deploy summary"
              labelId="set-summary"
              description="One message with every release of the period."
            >
              <Select aria-labelledby="set-summary" defaultValue="daily" size="sm">
                <SelectGroup>
                  <SelectOption value="daily">Daily</SelectOption>
                  <SelectOption value="weekly">Weekly</SelectOption>
                  <SelectOption value="never">Never</SelectOption>
                </SelectGroup>
              </Select>
            </SettingsRow>
            <SettingsRow
              label="Quota warnings"
              labelId="set-quota"
              description="When usage passes 80% of the plan."
            >
              <Switch aria-labelledby="set-quota" size="sm" defaultChecked />
            </SettingsRow>
          </SettingsList>
        </div>

        <div className="flex flex-col">
          <SettingsList title="Security" description="Sent to workspace owners only.">
            <SettingsRow
              label="New sign-in"
              labelId="set-signin"
              description="A member signs in from a new device."
            >
              <Switch aria-labelledby="set-signin" size="sm" defaultChecked />
            </SettingsRow>
            <SettingsRow
              label="API key created"
              labelId="set-key"
              description="Any key, including scoped tokens."
            >
              <Switch aria-labelledby="set-key" size="sm" />
            </SettingsRow>
          </SettingsList>
        </div>

        <footer className="flex items-center justify-between gap-16 border-t border-border-subtle pt-24">
          <span className="text-caption text-text-tertiary">
            Last changed by Mina Park, 3 days ago
          </span>
          <div className="flex items-center gap-8">
            <Button variant="ghost">Discard</Button>
            <Button>Save changes</Button>
          </div>
        </footer>
      </main>
    </div>
  );
}
