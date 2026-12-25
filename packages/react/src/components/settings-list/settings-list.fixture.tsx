import { BLOCK_RADII, GAPS, SIZES } from '../../lib/common-props.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Badge } from '../badge/badge.tsx';
import { Button } from '../button/button.tsx';
import { Input } from '../input/input.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { Select, SelectOption } from '../select/select.tsx';
import { Switch } from '../switch/switch.tsx';
import { Table } from '../table/table.tsx';
import { RotateCcw } from '../../icons/index.ts';
import { SettingsList, SettingsNote, SettingsRow } from './settings-list.tsx';

const SETTINGS_VARIANTS = ['surface', 'ghost', 'bare'] as const;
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
        className={typeof props.className === 'string' ? props.className : undefined}
        end={
          <Button variant="ghost" size="sm">
            {typeof props.endLabel === 'string' ? props.endLabel : 'Reset'}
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
          {...(props.leadReveal === 'hover' || props.leadReveal === 'always'
            ? {
                leadReveal: props.leadReveal,
                lead: (
                  <IconButton size="xs" label="Reset tray setting">
                    <RotateCcw />
                  </IconButton>
                ),
              }
            : {})}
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
    // The box of an inset button ends on the edge of the surface, which clips it: its focus band is inside its edge.
    'inset-end': () => (
      <SettingsList title="Account" size="sm">
        <SettingsRow label="Password" description="Changed in May">
          <Button variant="ghost" size="sm" inset="end">
            Change
          </Button>
        </SettingsRow>
      </SettingsList>
    ),
    default: () => (
      <SettingsList title="Preferences" description="Application defaults.">
        <SettingsRow label="Auto-save" labelId="auto-save-ex">
          <Switch aria-labelledby="auto-save-ex" size="sm" defaultChecked />
        </SettingsRow>
      </SettingsList>
    ),
    // The end action does not fit beside the title, so it follows the description.
    narrow: () => (
      <div className="w-full max-w-popover-md">
        <SettingsList
          title="Connected accounts"
          description="Used to sign in and to import projects."
          end={
            <Button variant="ghost" size="sm">
              Add an account
            </Button>
          }
        >
          <SettingsRow label="Sync" labelId="narrow-sync-ex">
            <Switch aria-labelledby="narrow-sync-ex" size="sm" />
          </SettingsRow>
        </SettingsList>
      </div>
    ),
    readOnly: () => (
      <SettingsList title="Connection">
        <SettingsRow label="Status" description="Not available on this device" />
      </SettingsList>
    ),
    leadReveal: () => (
      <SettingsList title="Editor">
        <SettingsRow
          label="Font size"
          labelId="font-size-ex"
          leadReveal="hover"
          lead={
            <IconButton size="xs" label="Reset font size">
              <RotateCcw />
            </IconButton>
          }
        >
          <Select aria-labelledby="font-size-ex" size="sm" defaultValue="14">
            <SelectOption value="14">14</SelectOption>
            <SelectOption value="16">16</SelectOption>
          </Select>
        </SettingsRow>
      </SettingsList>
    ),
    bare: () => (
      <SettingsList variant="bare" title="Decisions" description="The table draws its own surface.">
        <Table
          size="sm"
          columns={[
            { key: 'tool', header: 'Tool' },
            { key: 'rule', header: 'Rule' },
          ]}
          rows={[{ id: '1', tool: 'Read', rule: 'Allow' }]}
        />
      </SettingsList>
    ),
  },
});
