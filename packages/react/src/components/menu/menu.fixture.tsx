import { Check, Moon, Palette, Trash2, WandSparkles } from '../../icons/index.ts';
import { defined } from '../../lib/defined.ts';
import { defineFixture, withParts, type Fixture } from '../../lib/fixture.ts';
import { Badge } from '../badge/badge.tsx';
import { Button } from '../button/button.tsx';
import { Kbd } from '../kbd/kbd.tsx';
import { PickerTrigger, PickerTriggerChevron } from '../picker-trigger/picker-trigger.tsx';
import { Menu, MenuGroup, MenuHeading, MenuItem, MenuSeparator } from './menu.tsx';

/** The harness's recorder for an event prop: forwards the event it gets, or nothing when the harness injects no function. */
const recorder = (value: unknown) => {
  if (typeof value !== 'function') return undefined;
  const record = value;
  return (event: unknown) => {
    record(event);
  };
};

export const fixture: Fixture = defineFixture({
  id: 'menu',
  playgroundDefaults: { inline: true, open: true },
  // Item-level props (selected, danger, disabled, onSelect) apply to the first MenuItem.
  render: withParts(({ selected, danger, disabled, onSelect, icon: _i, end: _e, ...menu }) => (
    <Menu
      aria-label="Themes"
      inline
      defaultOpen
      {...(menu.inline === false
        ? {
            trigger: (
              <Button variant="soft" size="sm">
                Themes
              </Button>
            ),
          }
        : {})}
      {...menu}
    >
      <MenuGroup>
        <MenuHeading>Themes</MenuHeading>
        <MenuItem
          selected={selected === true}
          danger={danger === true}
          disabled={disabled === true}
          {...defined({ onSelect: recorder(onSelect) })}
          icon={<Check />}
          end="default"
        >
          Lagoon
        </MenuItem>
        <MenuItem icon={<Moon />}>Lagoon Dark</MenuItem>
        <MenuItem
          icon={<Palette />}
          end={
            <>
              <Kbd>⌘</Kbd>
              <Kbd>3</Kbd>
            </>
          }
        >
          Orbit Brand
        </MenuItem>
      </MenuGroup>
      <MenuSeparator />
      <MenuItem icon={<WandSparkles />}>Generate from prompt…</MenuItem>
      <MenuItem danger icon={<Trash2 />}>
        Delete theme
      </MenuItem>
    </Menu>
  )),
  examples: {
    // Radio and checkbox items draw their own trailing check; an unchosen item keeps an empty box.
    checkable: () => (
      <Menu aria-label="Sort" inline defaultOpen>
        <MenuGroup>
          <MenuHeading>Sort by</MenuHeading>
          <MenuItem role="menuitemradio" selected>
            Name
          </MenuItem>
          <MenuItem role="menuitemradio">Modified</MenuItem>
          <MenuItem role="menuitemcheckbox" selected end="⌘1">
            Show hidden
          </MenuItem>
        </MenuGroup>
      </Menu>
    ),
    'select-and-menu': () => (
      <>
        <PickerTrigger
          open
          aria-haspopup="menu"
          trailing={<PickerTriggerChevron />}
          leading={
            <Badge token size="sm" swatch="var(--cs-color-category-blue)">
              lagoon
            </Badge>
          }
        >
          Theme
        </PickerTrigger>
        <Menu aria-label="Themes" inline defaultOpen>
          <MenuGroup>
            <MenuHeading>Themes</MenuHeading>
            <MenuItem selected icon={<Check />} end="default">
              Lagoon
            </MenuItem>
            <MenuItem icon={<Moon />}>Lagoon Dark</MenuItem>
            <MenuItem
              data-highlighted=""
              icon={<Palette />}
              end={
                <>
                  <Kbd>⌘</Kbd>
                  <Kbd>3</Kbd>
                </>
              }
            >
              Orbit Brand
            </MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem icon={<WandSparkles />}>Generate from prompt…</MenuItem>
          <MenuItem danger icon={<Trash2 />}>
            Delete theme
          </MenuItem>
        </Menu>
      </>
    ),
    description: () => (
      <Menu aria-label="Permission mode" inline defaultOpen>
        <MenuItem selected icon={<Check />} description="Ask before each edit">
          Default
        </MenuItem>
        <MenuItem icon={<Moon />} description="Edits apply without asking">
          Accept edits
        </MenuItem>
      </Menu>
    ),
  },
});
