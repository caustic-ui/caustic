import {
  Component,
  Ellipsis,
  File,
  Folder,
  House,
  Image,
  Maximize,
  MessageSquare,
  Plus,
  Scan,
  SquareDashed,
  SwatchBook,
  ZoomIn,
  ZoomOut,
} from '../../icons/index.ts';
import { useId, type ReactNode } from 'react';
import { defined } from '../../lib/defined.ts';
import { defineFixture, withParts, type Fixture } from '../../lib/fixture.ts';
import { IconButton } from '../icon-button/icon-button.tsx';
import { Kbd } from '../kbd/kbd.tsx';
import { Menu, MenuItem } from '../menu/menu.tsx';
import {
  type NavListGroupProps,
  NavList,
  NavListGroup,
  NavListItem,
  NavListSubItem,
  type NavListItemProps,
  type NavListProps,
  type NavListSubItemProps,
} from './nav-list.tsx';

const frame = (children: ReactNode) => (
  <div className="w-full max-w-[calc(var(--spacing)*260)]">{children}</div>
);

const projectsSub = (
  <>
    <NavListSubItem href="#orbit-pay">Orbit Pay</NavListSubItem>
    <NavListSubItem href="#field-notes">Field Notes</NavListSubItem>
  </>
);

/** One landmark per case; the harness shows many cases on one page, so each gets a unique name. */
type ItemCaseProps = Pick<
  NavListItemProps,
  | 'current'
  | 'hot'
  | 'expanded'
  | 'defaultExpanded'
  | 'onExpandedChange'
  | 'revealOn'
  | 'status'
  | 'meta'
  | 'onClick'
  | 'onSelect'
  | 'itemProps'
> & {
  /** itemProps of the first sub-item (Orbit Pay). */
  subItemProps?: NavListSubItemProps['itemProps'];
};

/** Item-level props apply to the first item (Projects; with kind pages it carries the frame count), subItemProps to its first sub-item; onAdd goes to the Library group. */
function Cases(
  raw: Partial<NavListProps> & Partial<ItemCaseProps> & Pick<NavListGroupProps, 'onAdd'>,
) {
  const label = `Workspace ${useId()}`;
  {
    const {
      current,
      hot,
      expanded,
      defaultExpanded,
      status,
      meta,
      onClick,
      onSelect,
      onExpandedChange,
      revealOn,
      itemProps,
      subItemProps,
      onAdd,
      ...rest
    } = raw;
    return (
      <NavList aria-label={label} {...rest}>
        <NavListGroup>
          <NavListItem
            icon={<Folder />}
            href="#projects"
            {...defined({
              current,
              hot,
              count: hot ? 3 : rest.kind === 'pages' ? '4 frames' : undefined,
              status,
              meta,
            })}
            {...defined({ expanded, revealOn, itemProps })}
            defaultExpanded={defaultExpanded ?? true}
            {...defined({ onClick, onSelect, onExpandedChange })}
            sub={
              <>
                <NavListSubItem href="#orbit-pay" {...defined({ itemProps: subItemProps })}>
                  Orbit Pay
                </NavListSubItem>
                <NavListSubItem href="#field-notes">Field Notes</NavListSubItem>
              </>
            }
          >
            Projects
          </NavListItem>
          <NavListItem icon={<House />} href="#home">
            Home
          </NavListItem>
          <NavListItem icon={<SwatchBook />} count={128}>
            Themes
          </NavListItem>
        </NavListGroup>
        <NavListGroup heading="Library" addLabel="Add" {...defined({ onAdd })}>
          <NavListItem icon={<Image />} count={310}>
            Assets
          </NavListItem>
        </NavListGroup>
      </NavList>
    );
  }
}

export const fixture: Fixture = defineFixture({
  id: 'nav-list',
  frame,
  render: withParts((raw) => <Cases {...raw} />),
  examples: {
    // The rows touch the sides of the scroll box, so their focus band is inside their edge.
    'in-scroll': () => (
      <div className="h-160 w-260 overflow-y-auto">
        <NavList aria-label="Pages">
          <NavListGroup>
            {['Home', 'Sessions', 'Projects', 'Files', 'Members', 'Billing'].map((page) => (
              <NavListItem key={page} current={page === 'Home'}>
                {page}
              </NavListItem>
            ))}
          </NavListGroup>
        </NavList>
      </div>
    ),
    // Only the rows in view are mounted, so each one says its place in the whole list.
    'windowed-rows': () => (
      <div className="h-160 w-260 overflow-y-auto">
        <NavList aria-label="Runs">
          <NavListGroup>
            {[41, 42, 43, 44, 45, 46].map((run) => (
              <NavListItem
                key={run}
                href={`#run-${run}`}
                current={run === 42}
                itemProps={{ 'aria-posinset': run, 'aria-setsize': 500, 'data-index': run - 1 }}
              >
                Run {run}
              </NavListItem>
            ))}
          </NavListGroup>
        </NavList>
      </div>
    ),
    'navigation-list': () => (
      <div className="mx-auto w-full max-w-[calc(var(--spacing)*260)]">
        <NavList aria-label="Workspace">
          <NavListGroup>
            <NavListItem icon={<House />} current>
              Home
            </NavListItem>
            <NavListItem icon={<MessageSquare />} count={3} hot>
              Sessions
            </NavListItem>
            <NavListItem icon={<Folder />} defaultExpanded sub={projectsSub}>
              Projects
            </NavListItem>
            <NavListItem icon={<SwatchBook />} count={128}>
              Themes
            </NavListItem>
          </NavListGroup>
          <NavListGroup
            heading="Library"
            headingAction={
              <IconButton size="xs" label="Add">
                <Plus />
              </IconButton>
            }
          >
            <NavListItem icon={<Component />} count={42}>
              Components
            </NavListItem>
            <NavListItem icon={<Image />} count={310}>
              Assets
            </NavListItem>
          </NavListGroup>
        </NavList>
      </div>
    ),
    // Rows with and without actions, a long name, a count, a nested list: the rows keep one height and one spacing.
    'row-actions': () => (
      <div className="mx-auto w-full max-w-[calc(var(--spacing)*260)]">
        <NavList aria-label="Threads">
          <NavListGroup>
            <NavListItem meta="Mon">Onboarding</NavListItem>
            {[
              { name: 'Pricing', meta: 'now', current: true },
              { name: 'Checkout with a name that is longer than the row', meta: '2h' },
              { name: 'Empty states for every list in the app' },
            ].map(({ name, ...row }) => (
              <NavListItem
                key={name}
                {...row}
                rowActions={
                  <Menu
                    trigger={
                      <IconButton size="xs" label={`Actions for ${name}`}>
                        <Ellipsis />
                      </IconButton>
                    }
                  >
                    <MenuItem>Rename</MenuItem>
                    <MenuItem danger>Delete</MenuItem>
                  </Menu>
                }
              >
                {name}
              </NavListItem>
            ))}
            <NavListItem
              count={12}
              rowActions={
                <>
                  <IconButton size="xs" label="Add to Research">
                    <Plus />
                  </IconButton>
                  <IconButton size="xs" label="Actions for Research">
                    <Ellipsis />
                  </IconButton>
                </>
              }
              sub={projectsSub}
            >
              Research
            </NavListItem>
          </NavListGroup>
        </NavList>
      </div>
    ),
    // Three levels: Projects > Orbit Pay > its pages; each nested list draws its guide.
    nested: () => (
      <div className="mx-auto w-full max-w-[calc(var(--spacing)*260)]">
        <NavList aria-label="Workspace">
          <NavListGroup>
            <NavListItem icon={<House />}>Home</NavListItem>
            <NavListItem
              icon={<Folder />}
              defaultExpanded
              sub={
                <>
                  <NavListSubItem
                    defaultExpanded
                    sub={
                      <>
                        <NavListSubItem href="#pricing" current>
                          Pricing
                        </NavListSubItem>
                        <NavListSubItem href="#checkout">Checkout</NavListSubItem>
                      </>
                    }
                  >
                    Orbit Pay
                  </NavListSubItem>
                  <NavListSubItem href="#field-notes">Field Notes</NavListSubItem>
                </>
              }
            >
              Projects
            </NavListItem>
            <NavListItem icon={<SwatchBook />} count={128}>
              Themes
            </NavListItem>
          </NavListGroup>
          <NavListGroup
            heading="Library"
            headingAction={
              <IconButton size="xs" label="Add">
                <Plus />
              </IconButton>
            }
          >
            <NavListItem icon={<Component />} count={42}>
              Components
            </NavListItem>
          </NavListGroup>
        </NavList>
      </div>
    ),
    // Was page-list (zoom-menu-and-pages): kind pages, the zoom menu above it as in the specimen.
    'page-list-zoom-menu-and-pages': () => (
      <div className="grid gap-14">
        <Menu aria-label="Zoom" inline defaultOpen className="min-w-0">
          <MenuItem
            icon={<ZoomIn />}
            end={
              <>
                <Kbd>⌘</Kbd>
                <Kbd>+</Kbd>
              </>
            }
          >
            Zoom in
          </MenuItem>
          <MenuItem
            icon={<ZoomOut />}
            end={
              <>
                <Kbd>⌘</Kbd>
                <Kbd>−</Kbd>
              </>
            }
          >
            Zoom out
          </MenuItem>
          <MenuItem
            data-highlighted=""
            icon={<Maximize />}
            end={
              <>
                <Kbd>⇧</Kbd>
                <Kbd>1</Kbd>
              </>
            }
          >
            Fit all
          </MenuItem>
          <MenuItem
            icon={<Scan />}
            end={
              <>
                <Kbd>⇧</Kbd>
                <Kbd>2</Kbd>
              </>
            }
          >
            Fit selection
          </MenuItem>
          <MenuItem
            icon={<SquareDashed />}
            end={
              <>
                <Kbd>⇧</Kbd>
                <Kbd>0</Kbd>
              </>
            }
          >
            100%
          </MenuItem>
        </Menu>
        <NavList aria-label="Pages" kind="pages">
          <NavListGroup heading="Pages" addLabel="Add page">
            <NavListItem icon={<File />} current count="4 frames">
              Pricing
            </NavListItem>
            <NavListItem icon={<File />} count="7 frames">
              Checkout
            </NavListItem>
            <NavListItem icon={<File />} count="12 frames">
              Explorations
            </NavListItem>
          </NavListGroup>
        </NavList>
      </div>
    ),
    // Was session-list (sessions): kind sessions in a div group (not a landmark); the list fills the frame width.
    'session-list-sessions': () => (
      <NavList aria-label="Sessions" kind="sessions" as="div">
        <NavListGroup>
          <NavListItem status="running" current meta="now">
            Make pricing feel premium
          </NavListItem>
          <NavListItem status="review" meta="Review">
            Dark variant for Lagoon
          </NavListItem>
          <NavListItem status="failed" meta="Failed">
            Export checkout to React
          </NavListItem>
          <NavListItem status="done" meta="2h">
            Onboarding empty states
          </NavListItem>
          <NavListItem status="done" meta="Mon">
            Audit tap targets on iOS
          </NavListItem>
        </NavListGroup>
      </NavList>
    ),
  },
});
