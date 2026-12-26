import {
  Archive,
  Bell,
  Component,
  Copy,
  Diamond,
  Download,
  Ellipsis,
  Flag,
  Frame,
  KeyRound,
  Trash2,
  User,
  WandSparkles,
} from '../../icons/index.ts';
import { defined } from '../../lib/defined.ts';
import { defineFixture, withParts, type Fixture } from '../../lib/fixture.ts';
import { Avatar } from '../avatar/avatar.tsx';
import { Badge } from '../badge/badge.tsx';
import { Button } from '../button/button.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { SectionHeader, SectionHeaderLink } from '../section-header/section-header.tsx';
import { Switch } from '../switch/switch.tsx';
import {
  List,
  ListAddRow,
  ListGroup,
  ListGroupFooter,
  ListGroupHeading,
  ListRow,
  type ListProps,
  type ListRowProps,
} from './list.tsx';
import type { ListReorderAnnouncement } from './use-list-reorder.ts';
import type { ListRowAction } from './use-row-actions.ts';

const ThumbA = () => (
  <span className="block size-full bg-linear-to-br from-category-green to-text-tertiary" />
);
const ThumbB = () => (
  <span className="block size-full bg-linear-to-br from-category-yellow to-category-blue" />
);
const ThumbC = () => (
  <span className="block size-full bg-linear-to-r from-category-green to-text-tertiary" />
);

// Reorder labels (the former ListReorder fixture): no built-in English, the consumer supplies them.
const announce = (e: ListReorderAnnouncement) => {
  const at = `position ${e.position} of ${e.size}`;
  switch (e.type) {
    case 'picked':
      return `Picked up ${e.title}, ${at}`;
    case 'moved':
      return `Moved to ${at}`;
    case 'dropped':
      return `Dropped at ${at}`;
    case 'cancelled':
    default:
      return `Cancelled, back at ${at}`;
  }
};
const labels = {
  handleLabel: (t: string) => `Reorder ${t}`,
  instructions: 'Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.',
  announce,
};

// Row actions (the former ListActions fixture): the tray actions are neutral.
const tray = (): ListRowAction[] => [
  { id: 'archive', label: 'Archive', icon: <Archive /> },
  { id: 'flag', label: 'Flag', icon: <Flag /> },
  { id: 'delete', label: 'Delete', icon: <Trash2 /> },
];
const tools: ListRowAction[] = [
  { id: 'copy', label: 'Copy', icon: <Copy /> },
  { id: 'download', label: 'Download', icon: <Download /> },
  { id: 'delete', label: 'Delete', icon: <Trash2 /> },
];

// Opaque collection rows (the former AppendList fixture).
const axes = (
  <>
    <ListRow
      icon={<Diamond />}
      title="Size"
      description="sm, md, lg"
      end={<Badge radius="xs">3</Badge>}
    />
    <ListRow
      icon={<Diamond />}
      title="Radius"
      description="sm, md, lg"
      end={<Badge radius="xs">3</Badge>}
    />
    <ListRow
      icon={<Diamond />}
      title="State"
      description="rest, hover, press, off"
      end={<Badge radius="xs">1 missing</Badge>}
    />
  </>
);
const options = (
  <IconButton size="xs" label="Options">
    <Ellipsis />
  </IconButton>
);

type Props = Record<string, unknown> & {
  selectionMode?: 'none' | 'single' | 'multiple';
  reorderable?: boolean;
  addRow?: boolean;
  rowActions?: 'none' | 'hover' | 'swipe';
  tint?: ListRowProps['tint'];
  dragging?: boolean;
  defaultValue?: string | string[] | null;
  defaultOpen?: boolean;
  onClick?: ListRowProps['onClick'];
  onAction?: ListRowProps['onAction'];
  onOpenChange?: ListRowProps['onOpenChange'];
  onAdd?: () => void;
  onValueChange?: ListProps['onValueChange'];
  onReorder?: ListProps['onReorder'];
};

export const fixture: Fixture = defineFixture({
  id: 'list',
  render: withParts((props: Props) => {
    const {
      selectionMode = 'none',
      reorderable = false,
      addRow = false,
      rowActions = 'none',
      tint,
      dragging,
      defaultValue,
      defaultOpen,
      onClick,
      onAction,
      onOpenChange,
      onAdd,
      onValueChange,
      onReorder,
      ...rest
    } = props;
    if (selectionMode !== 'none') {
      const multiple = selectionMode === 'multiple';
      // The checked state passes defaultValue "first"; multiple mode promotes it to a one-item array.
      const value = multiple
        ? typeof defaultValue === 'string'
          ? [defaultValue]
          : (defaultValue ?? [])
        : defaultValue === undefined
          ? 'second'
          : defaultValue;
      return multiple ? (
        <List
          heading="Notify me about"
          {...rest}
          selectionMode="multiple"
          defaultValue={value}
          {...defined({ onValueChange })}
        >
          <ListRow itemValue="first" title="Mentions" />
          <ListRow itemValue="second" title="Agent asks for approval" />
          <ListRow
            itemValue="third"
            title="Every publish"
            description="Can be noisy on large teams"
          />
        </List>
      ) : (
        <List
          heading="Appearance"
          {...rest}
          selectionMode="single"
          defaultValue={value}
          {...defined({ onValueChange })}
        >
          <ListRow itemValue="first" title="Light" />
          <ListRow itemValue="second" title="Dark" />
          <ListRow itemValue="third" title="Match system" description="Follows your OS setting" />
        </List>
      );
    }
    if (reorderable) {
      return (
        <List
          {...labels}
          heading="Theme priority"
          numbered
          {...rest}
          reorderable
          {...defined({ onReorder })}
        >
          <ListRow
            itemValue="lagoon"
            title="Lagoon"
            description="Default"
            {...defined({ dragging })}
          />
          <ListRow itemValue="lagoon-dark" title="Lagoon Dark" description="Inherits Lagoon" />
          <ListRow itemValue="orbit-brand" title="Orbit Brand" description="Imported" />
          <ListRow
            itemValue="high-contrast"
            title="High contrast"
            description="Draft"
            end={<Badge>Draft</Badge>}
          />
        </List>
      );
    }
    if (rowActions !== 'none') {
      return (
        <List aria-label="Files" {...rest} rowActions={rowActions}>
          {rowActions === 'swipe' ? (
            <ListRow
              leading={<Avatar name="Mina Kang" color="coral" size="lg" />}
              title="Mina commented"
              description="Total should be bold, not the label."
              end="2m"
              actions={tray()}
              {...defined({ defaultOpen, onAction, onOpenChange })}
            />
          ) : (
            <ListRow
              title="tokens.css"
              description="112 lines"
              actions={tools}
              {...defined({ onAction })}
            />
          )}
        </List>
      );
    }
    if (addRow) {
      return (
        <List heading="Variant axes" headingEnd={options} {...rest}>
          {axes}
          <ListAddRow {...defined({ onAdd })}>Add axis</ListAddRow>
        </List>
      );
    }
    return (
      <ListGroup>
        <ListGroupHeading>Settings</ListGroupHeading>
        <List heading="Workspace" headingEnd="3" {...rest}>
          <ListRow
            icon={<User />}
            {...defined({ tint })}
            title="Account"
            description="mina@example.com"
            value="Mentions only"
            end="2m"
            navigates
            onClick={onClick ?? (() => {})}
          />
          <ListRow
            thumb={<ThumbA />}
            duration="0:12"
            title="Checkout prototype"
            description="Recording, Jun, 1h ago"
          />
          <ListRow
            leading={<Avatar name="Mina Kang" color="coral" size="lg" />}
            title="Mina Kang"
            description="Editing Pricing"
            end={<Switch defaultChecked aria-label="Notify Mina" />}
          />
        </List>
        <ListGroupFooter>Changes apply to the whole workspace.</ListGroupFooter>
      </ListGroup>
    );
  }),
  frame: (children) => <div className="w-440">{children}</div>,
  examples: {
    'grouped-list': () => (
      <ListGroup className="mx-auto max-w-440">
        <ListGroupHeading>Workspace</ListGroupHeading>
        <List rowSize="sm">
          <ListRow
            icon={<User />}
            tint="mint"
            title="Account"
            description="mina@example.com"
            navigates
            href="#"
          />
          <ListRow
            icon={<Bell />}
            tint="mint"
            title="Notifications"
            value="Mentions only"
            navigates
            href="#"
          />
          <ListRow
            icon={<WandSparkles />}
            tint="amber"
            title="Agent edits shared components"
            description="Asks before changing instances"
            end={<Switch size="sm" defaultChecked aria-label="Agent edits shared components" />}
          />
          <ListRow
            icon={<KeyRound />}
            tint="slate"
            title="Providers"
            value="2 connected"
            navigates
            href="#"
          />
        </List>
        <ListGroupFooter>The agent never publishes without your approval.</ListGroupFooter>
        <List rowSize="sm" className="mt-12" aria-label="Danger zone">
          <ListRow title="Leave workspace" href="#" />
        </List>
      </ListGroup>
    ),
    'avatar-list': () => (
      <List heading="Members" headingEnd="4" className="mx-auto max-w-480">
        <ListRow
          leading={<Avatar name="Mina Kang" color="coral" size="lg" presence />}
          title="Mina Kang"
          description="mina@example.com, editing Pricing"
          end={
            <Badge variant="outline" radius="xs">
              Admin
            </Badge>
          }
        />
        <ListRow
          leading={<Avatar name="Jun Seo" color="iris" size="lg" />}
          title="Jun Seo"
          description="Invited 2 days ago"
          end={
            <Button variant="ghost" size="xs">
              Resend
            </Button>
          }
        />
        <ListRow
          leading={<Avatar name="Assistant" kind="agent" size="lg" />}
          title="Assistant"
          description="Agent, working on Team card"
        />
        <ListRow
          leading={<Avatar name="Dahee Han" color="mint" size="lg" />}
          title="Dahee Han"
          description="Viewer"
          end={
            <IconButton size="xs" label="Member actions">
              <Ellipsis />
            </IconButton>
          }
        />
      </List>
    ),
    'media-list': () => (
      <List rowSize="lg" className="mx-auto max-w-480">
        <ListRow
          href="#"
          thumb={<ThumbA />}
          title="Pricing / Desktop"
          description="4 frames, Mina, 2m ago"
          navigates
        />
        <ListRow
          href="#"
          thumb={<ThumbB />}
          duration="0:12"
          title="Checkout prototype"
          description="Recording, Jun, 1h ago"
          navigates
        />
        <ListRow
          href="#"
          thumb={<ThumbC />}
          title="Onboarding / iOS"
          description="7 frames, Assistant, yesterday"
          end={<Badge>Review</Badge>}
          navigates
        />
      </List>
    ),
    'section-header-in-a-list': () => (
      <div className="mx-auto grid w-full max-w-440 gap-20">
        <SectionHeader size="sm" title="Today" action={<Badge>3</Badge>} />
        <List rowSize="sm" aria-label="Today">
          <ListRow
            href="#"
            icon={<Frame />}
            tint="mint"
            title="Pricing / Desktop"
            description="Assistant applied spacing"
            value="2:41"
            navigates
          />
          <ListRow
            href="#"
            icon={<Component />}
            tint="iris"
            title="Button / Primary"
            description="Mina changed radius"
            value="1:12"
            navigates
          />
        </List>
        <SectionHeader
          size="sm"
          title="Earlier this week"
          description="Restorable for 30 days."
          action={
            <SectionHeaderLink href="#" chevron={false}>
              Show all
            </SectionHeaderLink>
          }
        />
      </div>
    ),
    // ── Former ListSelection (selectionMode)
    'list-selection-selection-list': () => (
      <div className="grid w-full grid-cols-2 items-start gap-14">
        <List heading="Appearance" selectionMode="single" defaultValue="dark">
          <ListRow itemValue="light" title="Light" />
          <ListRow itemValue="dark" title="Dark" />
          <ListRow itemValue="system" title="Match system" description="Follows your OS setting" />
        </List>
        <List
          heading="Notify me about"
          selectionMode="multiple"
          defaultValue={['mentions', 'approval']}
        >
          <ListRow itemValue="mentions" title="Mentions" />
          <ListRow itemValue="approval" title="Agent asks for approval" />
          <ListRow
            itemValue="publish"
            title="Every publish"
            description="Can be noisy on large teams"
          />
        </List>
      </div>
    ),
    'list-selection-radio-indicator': () => (
      <div className="mx-auto w-full max-w-384">
        <List heading="Appearance" selectionMode="single" indicator="radio" defaultValue="dark">
          <ListRow itemValue="light" title="Light" />
          <ListRow itemValue="dark" title="Dark" />
          <ListRow itemValue="system" title="Match system" description="Follows your OS setting" />
        </List>
      </div>
    ),
    // ── Former ListReorder (reorderable)
    'list-reorder-reorderable-list': () => (
      <List {...labels} reorderable heading="Theme priority" numbered className="mx-auto max-w-480">
        <ListRow
          itemValue="lagoon"
          title="Lagoon"
          description="Default"
          end={<span aria-hidden className="size-12 rounded-full bg-surface-inverse" />}
        />
        <ListRow itemValue="lagoon-dark" title="Lagoon Dark" description="Inherits Lagoon" />
        <ListRow itemValue="orbit-brand" title="Orbit Brand" description="Imported" />
        <ListRow
          itemValue="high-contrast"
          title="High contrast"
          description="Draft"
          end={<Badge>Draft</Badge>}
        />
      </List>
    ),
    // ── Former ListActions (rowActions)
    'list-actions-row-actions': () => (
      <div className="grid w-full grid-cols-2 items-start gap-14">
        <List heading="Swipe left" rowActions="swipe">
          <ListRow
            leading={<Avatar name="Mina Kang" color="coral" size="lg" />}
            title="Mina commented"
            description="Total should be bold, not the label."
            end="2m"
            actions={tray()}
          />
          <ListRow
            defaultOpen
            leading={<Avatar name="Assistant" kind="agent" size="lg" />}
            title="Assistant needs approval"
            description="Edit the shared Button component?"
            end="5m"
            actions={tray()}
          />
        </List>
        <List heading="Hover" rowActions="hover" rowActionsLabel="Row actions">
          <ListRow title="tokens.css" description="112 lines" actions={tools} />
          <ListRow title="PricingCard.tsx" description="48 lines" actions={tools} />
        </List>
      </div>
    ),
    // ── Collection with add row (ListAddRow)
    'append-list': () => (
      <List rowSize="xs" heading="Variant axes" headingEnd={options}>
        {axes}
        <ListAddRow>Add axis</ListAddRow>
      </List>
    ),
    'append-list-heading-band': () => (
      <List rowSize="xs" headingBand heading="Variant axes" headingEnd={options}>
        {axes}
        <ListAddRow>Add axis</ListAddRow>
      </List>
    ),
  },
});
