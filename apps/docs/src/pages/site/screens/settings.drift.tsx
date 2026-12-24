import { type JSX } from 'react';
import {
  Button,
  Card,
  CardBody,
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
 * The settings screen as an agent might first write it: plausible, and off the
 * grammar in five places. This file fails `caustic check` on purpose. The
 * vignette shows the findings that command really prints for it, located by
 * the data-v attributes, next to the screen that passes (settings.tsx).
 */
export function SettingsDriftScreen(): JSX.Element {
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
            <h2
              data-v="typo-semibold-banned"
              className="text-display font-semibold text-balance text-text"
            >
              Notifications <span className="text-text-secondary">What reaches your team</span>
            </h2>
          </div>
          <span
            data-v="token-literal"
            className="rounded-full bg-[#7c5cff] px-8 py-2 text-caption text-text"
          >
            Unsaved changes
          </span>
        </header>

        <Card>
          <CardBody>
            <Card data-v="layout-card-in-card" size="xs">
              <CardBody>
                <SettingsList title="Releases" description="Sent to #releases and by email.">
                  <SettingsRow
                    label="Failed deploys"
                    labelId="drift-failed"
                    description="Tell the channel the moment a release fails."
                  >
                    <Switch aria-labelledby="drift-failed" size="sm" defaultChecked />
                  </SettingsRow>
                  <SettingsRow
                    label="Deploy summary"
                    labelId="drift-summary"
                    description="One message with every release of the period."
                  >
                    <Select aria-labelledby="drift-summary" defaultValue="daily" size="sm">
                      <SelectGroup>
                        <SelectOption value="daily">Daily</SelectOption>
                        <SelectOption value="weekly">Weekly</SelectOption>
                        <SelectOption value="never">Never</SelectOption>
                      </SelectGroup>
                    </Select>
                  </SettingsRow>
                  <SettingsRow
                    label="Quota warnings"
                    labelId="drift-quota"
                    description="When usage passes 80% of the plan."
                  >
                    <Switch aria-labelledby="drift-quota" size="sm" defaultChecked />
                  </SettingsRow>
                </SettingsList>
              </CardBody>
            </Card>
          </CardBody>
        </Card>

        <div data-v="layout-sibling-margin" className="mt-[19px] flex flex-col">
          <SettingsList title="Security" description="Sent to workspace owners only.">
            <SettingsRow
              label="New sign-in"
              labelId="drift-signin"
              description="A member signs in from a new device."
            >
              <Switch aria-labelledby="drift-signin" size="sm" defaultChecked />
            </SettingsRow>
            <SettingsRow
              label="API key created"
              labelId="drift-key"
              description="Any key, including scoped tokens."
            >
              <Switch aria-labelledby="drift-key" size="sm" />
            </SettingsRow>
          </SettingsList>
        </div>

        <footer className="flex items-center justify-between gap-16 border-t border-border-subtle pt-32">
          <span className="text-caption text-text-tertiary">
            Last changed by Mina Park, 3 days ago
          </span>
          <div data-v="compose-multi-primary" className="flex items-center gap-8">
            <Button>Discard</Button>
            <Button>Save changes</Button>
          </div>
        </footer>
      </main>
    </div>
  );
}
