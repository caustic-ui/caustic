import { BLOCK_RADII, GAPS, SIZES } from '../../lib/common-props.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Badge } from '../badge/badge.tsx';
import { Button } from '../button/button.tsx';
import { Input } from '../input/input.tsx';
import { Select, SelectOption } from '../select/select.tsx';
import { Switch } from '../switch/switch.tsx';
import { SettingsList, SettingsNote, SettingsRow } from './settings-list.tsx';

const SETTINGS_VARIANTS = ['surface', 'ghost'] as const;
const LAYOUTS = ['inline', 'stacked'] as const;

/** The candidate equal to value, else the fallback. Narrows the untyped harness props without a cast. */
const pick = <T extends string>(value: unknown, candidates: readonly T[], fallback: T): T =>
  candidates.find((candidate) => candidate === value) ?? fallback;

export const fixture: Fixture = defineFixture({
  id: 'settings-list',
  render: (props) => {
    const disabled = props.disabled === true;
    const layout = pick(props.layout, LAYOUTS, 'inline');
    // The list has no xl size; the shared list does.
    const size = pick(props.size, SIZES, 'md');
    const rowSize = size === 'xl' ? 'lg' : size;
    const wide = layout === 'stacked' ? 'w-full' : undefined;
    return (
      <SettingsList
        title="General"
        description="Window, theme and motion for this app."
        end={
          <Button variant="ghost" size="sm">
            Reset
          </Button>
        }
        variant={pick(props.variant, SETTINGS_VARIANTS, 'surface')}
        radius={pick(props.radius, BLOCK_RADII, 'md')}
        gap={pick(props.gap, GAPS, 'auto')}
        size={rowSize}
      >
        <SettingsRow
          label="Keep running in the tray"
          labelId="settings-list-tray"
          description="Closing the window leaves the app in the menu bar."
          disabled={disabled}
        >
          <Switch
            aria-labelledby="settings-list-tray"
            size="sm"
            defaultChecked
            disabled={disabled}
          />
        </SettingsRow>
        <SettingsRow
          label="Theme"
          labelId="settings-list-theme"
          badges={
            <Badge size="xs" variant="outline">
              Default
            </Badge>
          }
          layout={layout}
          disabled={disabled}
        >
          <Select
            aria-labelledby="settings-list-theme"
            size="sm"
            defaultValue="system"
            disabled={disabled}
            className={wide}
          >
            <SelectOption value="system">System</SelectOption>
            <SelectOption value="light">Light</SelectOption>
            <SelectOption value="dark">Dark</SelectOption>
          </Select>
        </SettingsRow>
        <SettingsRow
          label="Extra protected paths"
          labelId="settings-list-paths"
          description="Folders the agent may read while the sandbox is on."
          layout="stacked"
          disabled={disabled}
        >
          <Input
            aria-labelledby="settings-list-paths"
            size="sm"
            placeholder="~/projects/shared"
            containerClassName="w-full"
            disabled={disabled}
          />
        </SettingsRow>
        <SettingsRow
          label="Sandbox"
          labelId="settings-list-sandbox"
          disabled={disabled}
          notes={
            <SettingsNote
              actions={
                <Button size="xs" variant="soft">
                  Restart now
                </Button>
              }
            >
              Changes apply after the app restarts.
            </SettingsNote>
          }
        >
          <Switch aria-labelledby="settings-list-sandbox" size="sm" disabled={disabled} />
        </SettingsRow>
      </SettingsList>
    );
  },
  examples: {
    default: () => (
      <SettingsList title="Preferences" description="Application defaults.">
        <SettingsRow label="Auto-save" labelId="auto-save-ex">
          <Switch aria-labelledby="auto-save-ex" size="sm" defaultChecked />
        </SettingsRow>
      </SettingsList>
    ),
  },
});
