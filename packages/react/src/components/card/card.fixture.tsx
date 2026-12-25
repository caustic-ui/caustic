import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock,
  Download,
  Ellipsis,
  GitBranch,
  History,
  Layers,
  Mail,
  Pencil,
  Sun,
  SwatchBook,
  WandSparkles,
} from '../../icons/index.ts';
import type { ReactNode } from 'react';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { cssVars } from '../../lib/css-vars.ts';
import { Avatar } from '../avatar/avatar.tsx';
import { Badge } from '../badge/badge.tsx';
import { Button } from '../button/button.tsx';
import { Checkbox } from '../checkbox/checkbox.tsx';
import { Field } from '../field/field.tsx';
import { IconButton } from '../icon-button/icon-button.tsx';
import { Input } from '../input/input.tsx';
import { Progress } from '../progress/progress.tsx';
import { SegmentedControl, SegmentedControlItem } from '../segmented-control/segmented-control.tsx';
import { Switch } from '../switch/switch.tsx';
import { CodeDiff, CodeDiffLine } from '../code-diff/code-diff.tsx';
import { List, ListRow } from '../list/list.tsx';
import { ListDescription, ListDescriptionRow } from '../list-description/list-description.tsx';
import { SettingsList, SettingsRow } from '../settings-list/settings-list.tsx';
import { Table } from '../table/table.tsx';
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardHeading,
  CardIcon,
  CardMeta,
  CardSpacer,
  CardTitle,
  CardTrailing,
  type CardFooterProps,
  type CardHeaderProps,
  type CardProps,
} from './card.tsx';

const grid =
  'grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*260)),1fr))] items-start gap-14';
const gridTwo =
  'grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*320)),1fr))] items-start gap-14';

type Axes = Pick<CardHeaderProps, 'headerAlign'> & Pick<CardFooterProps, 'footer'>;
type CaseProps = Axes & CardProps;

// Avatars are ringless (owner 2026-10-27); an overlapping stack cuts each one out of the card surface itself.
function Stack({ children }: { children: ReactNode }) {
  return (
    <div className="flex [&>*]:shadow-[0_0_0_2px_var(--cs-color-surface)] [&>*+*]:-ml-6">
      {children}
    </div>
  );
}

const rows = [
  {
    id: 'a',
    title: 'Pricing / Desktop',
    meta: 'Edited 2m ago',
    thumb: 'linear-gradient(150deg, oklch(.72 .08 220), oklch(.42 .09 260))',
  },
  {
    id: 'b',
    title: 'Checkout / iOS',
    meta: 'Edited 1h ago',
    thumb:
      'radial-gradient(circle at 70% 30%, oklch(.82 .12 80), transparent 55%), linear-gradient(200deg, oklch(.62 .14 30), oklch(.4 .08 300))',
  },
];

// ---- ported from card-surface
function Meter({ label, value, pct }: { label: string; value: string; pct: number }) {
  return (
    <div className="grid gap-8">
      <div className="flex justify-between text-small font-normal leading-19">
        <span className="text-text-secondary">{label}</span>
        <b className="font-medium tabular-nums text-text">{value}</b>
      </div>
      <Progress value={pct} aria-label={label} />
    </div>
  );
}

// ---- ported from card-glass: the stage art is a runtime value; it enters through a custom property.
const stage =
  'radial-gradient(circle at 18% 22%, oklch(.78 .13 205 / .9), transparent 42%), radial-gradient(circle at 82% 30%, oklch(.82 .12 80 / .85), transparent 40%), radial-gradient(circle at 55% 95%, oklch(.7 .14 158 / .7), transparent 45%), var(--cs-color-bg)';
const stageStyle = cssVars({ '--stage': stage });

// ---- ported from card-outline
const axes = [
  { id: 'size', title: 'Variant axis: Size', values: 'sm, md, lg' },
  { id: 'variant', title: 'Variant axis: Variant', values: 'surface, soft, outline' },
];

/** One instance per gateway case: the card with a header, a body and a footer, on the axes the case sets. */
function CaseCard(props: CaseProps) {
  const { headerAlign, footer, ...root } = props;
  return (
    <Card {...root}>
      <CardHeader headerAlign={headerAlign}>
        <CardIcon>
          <SwatchBook />
        </CardIcon>
        <CardHeading>
          <CardTitle>Card title</CardTitle>
          <CardDescription>One sentence about the card.</CardDescription>
        </CardHeading>
        <CardTrailing>
          <IconButton size="sm" label="More">
            <Ellipsis />
          </IconButton>
        </CardTrailing>
      </CardHeader>
      <CardBody>
        <p>Body text sits close under the header.</p>
      </CardBody>
      <CardFooter footer={footer}>
        <CardMeta>
          <Clock />
          Saved 2m ago
        </CardMeta>
        <CardSpacer />
        <Button variant="soft" size="sm">
          Open
        </Button>
      </CardFooter>
    </Card>
  );
}

// Rows inside a surface: their text starts where the title starts, and the hover and selection fill reaches past it.
const nestedRows = (flush = false) => (
  <>
    <ListDescription aria-label="Release">
      <ListDescriptionRow term="Branch" copyValue="main">
        main
      </ListDescriptionRow>
      <ListDescriptionRow term="Owner">Mina Kang</ListDescriptionRow>
    </ListDescription>
    <List aria-label="Region" selectionMode="single" defaultValue="seoul" rowSize="sm">
      <ListRow itemValue="seoul" title="Seoul" />
      <ListRow itemValue="tokyo" title="Tokyo" />
    </List>
    {!flush && (
      <>
        <SettingsList label="Alerts" size="sm">
          <SettingsRow label="Weekly report">On</SettingsRow>
          <SettingsRow label="Incidents">Off</SettingsRow>
        </SettingsList>
        <Table
          fit="content"
          size="sm"
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'runs', header: 'Runs', align: 'end' },
          ]}
          rows={[
            { id: '1', name: 'Build', runs: '12' },
            { id: '2', name: 'Test', runs: '48' },
          ]}
        />
        <CodeDiff aria-label="Changes to run.ts" filename="run.ts">
          <CodeDiffLine number={1}>const limit = 4;</CodeDiffLine>
          <CodeDiffLine number={2} kind="add">
            const retry = 2;
          </CodeDiffLine>
        </CodeDiff>
      </>
    )}
  </>
);

export const fixture: Fixture = defineFixture({
  id: 'card',
  frame: (children) => <div className="w-320 max-w-full">{children}</div>,
  render: (props: CaseProps) => <CaseCard {...props} />,
  examples: {
    'nested-rows': () => (
      <div className="w-480 max-w-full">
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Release</CardTitle>
            </CardHeading>
          </CardHeader>
          <CardBody>{nestedRows()}</CardBody>
        </Card>
      </div>
    ),
    // A flush card has no inset, so its rows keep their own padding.
    'nested-rows-flush': () => (
      <div className="w-480 max-w-full">
        <Card flush>{nestedRows(true)}</Card>
      </div>
    ),
    // A card in a list is the li itself: no wrapper element.
    'as-child': () => (
      <ul className="m-0 grid list-none gap-12 p-0">
        <Card asChild>
          <li>
            <CardTitle>First</CardTitle>
          </li>
        </Card>
        <Card asChild>
          <li>
            <CardTitle>Second</CardTitle>
          </li>
        </Card>
      </ul>
    ),
    'header-variations': () => (
      <div className={grid}>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Title only</CardTitle>
            </CardHeading>
          </CardHeader>
          <CardBody>
            <p>Short cards with one idea do not need a description.</p>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Title + description</CardTitle>
              <CardDescription>A sentence that says what this card is for.</CardDescription>
            </CardHeading>
          </CardHeader>
          <CardBody>
            <p>The description sits 2px under the title; the body starts one gap below.</p>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Trailing icon</CardTitle>
              <CardDescription>Menu, close or expand.</CardDescription>
            </CardHeading>
            <CardTrailing>
              <IconButton size="sm" label="More">
                <Ellipsis />
              </IconButton>
            </CardTrailing>
          </CardHeader>
          <CardBody>
            <p>
              The icon button is pulled into the corner so its hit area does not push the title
              down.
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardHeader headerAlign="center">
            <CardIcon>
              <SwatchBook />
            </CardIcon>
            <CardHeading>
              <CardTitle>Leading tile</CardTitle>
              <CardDescription>3 themes, 128 tokens</CardDescription>
            </CardHeading>
            <CardTrailing>
              <Badge tone="success" icon={<Check />}>
                AA
              </Badge>
            </CardTrailing>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader headerAlign="center">
            <CardIcon>
              <WandSparkles />
            </CardIcon>
            <CardHeading>
              <CardTitle>Trailing switch</CardTitle>
              <CardDescription>Agent may edit tokens</CardDescription>
            </CardHeading>
            <CardTrailing>
              <Switch defaultChecked aria-label="Agent may edit tokens" />
            </CardTrailing>
          </CardHeader>
        </Card>
      </div>
    ),
    'body-content': () => (
      <div className={gridTwo}>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Release notes</CardTitle>
              <CardDescription>v2.4, Oct 1</CardDescription>
            </CardHeading>
          </CardHeader>
          <CardBody>
            <p>
              Themes can now inherit from another theme. Overrides stay local, and every change is
              checked for contrast in both modes before it saves.
            </p>
            <p>The agent proposes inherited values instead of copying them.</p>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Seats</CardTitle>
              <CardDescription>Team plan</CardDescription>
            </CardHeading>
            <CardTrailing>
              <Badge>8 / 10</Badge>
            </CardTrailing>
          </CardHeader>
          <CardBody>
            <Progress value={80} aria-label="Seats used" />
            <div className="flex items-center justify-between gap-8">
              <Stack>
                <Avatar name="Mina Kim" color="coral" />
                <Avatar name="Jin Soo" color="iris" />
                <Avatar name="Dae Ho" color="mint" />
                <span className="relative inline-grid size-avatar-sm shrink-0 place-items-center rounded-full bg-surface-muted font-ui text-caption font-medium text-text-secondary shadow-[0_0_0_2px_var(--cs-color-surface)]">
                  +5
                </span>
              </Stack>
              <CardMeta>2 seats left</CardMeta>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Invite a teammate</CardTitle>
              <CardDescription>They join as an editor.</CardDescription>
            </CardHeading>
          </CardHeader>
          <CardBody>
            <Field label="Email" className="[&_[data-slot=field-label]]:leading-19">
              <Input prefix={<Mail />} placeholder="name@company.com" />
            </Field>
            <div className="flex items-center justify-between gap-8">
              <span className="text-small text-text-secondary">Role</span>
              <SegmentedControl size="xs" aria-label="Role" defaultValue="editor">
                <SegmentedControlItem value="viewer">Viewer</SegmentedControlItem>
                <SegmentedControlItem value="editor">Editor</SegmentedControlItem>
              </SegmentedControl>
            </div>
          </CardBody>
          <CardFooter footer="end">
            <Button size="sm">Send invite</Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Recent frames</CardTitle>
            </CardHeading>
            <CardMeta href="#" className="underline">
              See all
              <ChevronRight />
            </CardMeta>
          </CardHeader>
          <CardBody className="-mx-[calc(var(--spacing-inset-regular-x)-1px)] gap-0">
            {rows.map((r) => (
              <div
                key={r.id}
                className="relative flex min-h-64 items-center gap-12 px-14 py-8 [&+&]:before:absolute [&+&]:before:inset-x-0 [&+&]:before:left-74 [&+&]:before:top-0 [&+&]:before:h-px [&+&]:before:bg-border-subtle"
              >
                <span
                  className="h-36 w-48 flex-none rounded-sm shadow-edge [background:var(--thumb)]"
                  style={cssVars({ '--thumb': r.thumb })}
                />
                <span className="grid min-w-0 flex-1 gap-px">
                  <b className="truncate font-ui text-body font-medium text-text">{r.title}</b>
                  <span className="truncate text-small font-normal text-text-tertiary">
                    {r.meta}
                  </span>
                </span>
                <ChevronRight className="size-icon-lg flex-none text-text-tertiary" aria-hidden />
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    ),
    'footer-variations': () => (
      <div className={grid}>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Actions, right</CardTitle>
              <CardDescription>Plain footer, one gap above.</CardDescription>
            </CardHeading>
          </CardHeader>
          <CardFooter footer="end">
            <Button variant="ghost" size="sm">
              Dismiss
            </Button>
            <Button size="sm">Apply</Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Divided footer</CardTitle>
              <CardDescription>Body keeps its own bottom inset.</CardDescription>
            </CardHeading>
          </CardHeader>
          <CardBody>
            <p>Use a divider when the footer holds controls that act on the whole card.</p>
          </CardBody>
          <CardFooter footer="divided">
            <CardMeta>
              <Clock />
              Saved 2m ago
            </CardMeta>
            <CardSpacer />
            <Button variant="soft" size="sm">
              Open
            </Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>People + link</CardTitle>
              <CardDescription>Pricing refresh</CardDescription>
            </CardHeading>
          </CardHeader>
          <CardFooter>
            <Stack>
              <Avatar name="Mina Kim" color="coral" />
              <Avatar name="Caustic" kind="agent" />
            </Stack>
            <CardMeta>Mina and Caustic</CardMeta>
            <CardSpacer />
            <CardMeta href="#" className="text-text underline">
              Open
              <ArrowUpRight />
            </CardMeta>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Full-width action</CardTitle>
              <CardDescription>One primary step.</CardDescription>
            </CardHeading>
          </CardHeader>
          <CardFooter footer="block">
            <Button>Continue</Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Checkbox + buttons</CardTitle>
            </CardHeading>
          </CardHeader>
          <CardBody>
            <p>Publishing replaces v2.3 for everyone with the link.</p>
          </CardBody>
          <CardFooter footer="divided">
            <span className="inline-flex items-center gap-8">
              <Checkbox aria-label="Don't ask again" />
              <span className="text-small text-text-secondary">Don’t ask again</span>
            </span>
            <CardSpacer />
            <Button variant="ghost" size="sm">
              Cancel
            </Button>
            <Button size="sm">Publish</Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Status footer</CardTitle>
              <CardDescription>Export, React</CardDescription>
            </CardHeading>
          </CardHeader>
          <CardFooter footer="divided">
            <Badge tone="success" dot>
              Ready
            </Badge>
            <CardMeta>3 files, 48 KB</CardMeta>
            <CardSpacer />
            <IconButton size="sm" label="Download">
              <Download />
            </IconButton>
          </CardFooter>
        </Card>
      </div>
    ),
    // ---- ported examples: the former card-* components, now Card skins.
    'card-surface-surface-card': () => (
      <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*320)),1fr))] items-start gap-14">
        <Card>
          <CardHeader>
            <CardHeading>
              <CardTitle>Team plan</CardTitle>
              <CardDescription>Billed yearly, renews Mar 2027</CardDescription>
            </CardHeading>
            <CardTrailing>
              <IconButton size="sm" label="More">
                <Ellipsis />
              </IconButton>
            </CardTrailing>
          </CardHeader>
          <CardBody>
            <Meter label="Seats" value="8 / 10" pct={80} />
            <Meter label="Agent rounds" value="3,912 / 5,000" pct={78} />
          </CardBody>
          <CardFooter footer="divided">
            <CardMeta>Resets Nov 1</CardMeta>
            <CardSpacer />
            <Button variant="ghost" size="sm">
              Manage
            </Button>
            <Button size="sm">Upgrade</Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader headerAlign="center">
            <CardIcon>
              <GitBranch />
            </CardIcon>
            <CardHeading>
              <CardTitle>Lagoon Dark</CardTitle>
              <CardDescription>Inherits Lagoon, 14 overrides</CardDescription>
            </CardHeading>
            <CardTrailing>
              <Badge tone="success" icon={<Check />}>
                AA
              </Badge>
            </CardTrailing>
          </CardHeader>
          <CardBody>
            <div className="flex gap-6">
              <Badge token size="md" swatch="var(--cs-color-surface-inverse)">
                surface-inverse
              </Badge>
              <Badge token size="md" swatch="var(--cs-color-surface)">
                surface
              </Badge>
              <Badge token size="md">
                +12
              </Badge>
            </div>
          </CardBody>
        </Card>
      </div>
    ),
    // The glass look is the surface with the md elevation now (shadow md).
    'card-glass-glass-card': () => (
      <div
        className="relative grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,calc(var(--spacing)*260)),1fr))] items-start gap-14 overflow-hidden rounded-lg p-28 [background:var(--stage)]"
        style={stageStyle}
      >
        <Card shadow="md">
          <CardHeader>
            <CardHeading>
              <CardTitle>Now playing</CardTitle>
              <CardDescription>Agent session, Pricing refresh</CardDescription>
            </CardHeading>
            <CardTrailing>
              <Badge tone="info" dot>
                Live
              </Badge>
            </CardTrailing>
          </CardHeader>
          <CardBody>
            <Progress value={62} aria-label="Step 3 of 4" />
            <CardMeta className="leading-19">Step 3 of 4: Apply spacing and radius</CardMeta>
          </CardBody>
          <CardFooter footer="end">
            <Button variant="soft" size="sm">
              Pause
            </Button>
            <Button size="sm">Open</Button>
          </CardFooter>
        </Card>
        <Card shadow="md">
          <CardHeader headerAlign="center">
            <CardIcon>
              <Sun />
            </CardIcon>
            <CardHeading>
              <CardTitle>Light theme</CardTitle>
              <CardDescription>Preview over the canvas</CardDescription>
            </CardHeading>
            <CardTrailing>
              <Switch defaultChecked aria-label="Light theme" />
            </CardTrailing>
          </CardHeader>
        </Card>
      </div>
    ),
    'card-outline-outline-card': () => (
      <div className={grid}>
        {axes.map((a) => (
          <Card key={a.id} variant="outline">
            <CardHeader>
              <CardHeading>
                <CardTitle>{a.title}</CardTitle>
                <CardDescription>{a.values}</CardDescription>
              </CardHeading>
              <CardTrailing>
                <IconButton size="sm" label="Edit">
                  <Pencil />
                </IconButton>
              </CardTrailing>
            </CardHeader>
          </Card>
        ))}
      </div>
    ),
    // Spotlight is the resting surface now: the pointer light is gone.
    'card-spotlight-spotlight-card': () => (
      <div className={grid}>
        <Card>
          <CardHeader>
            <CardIcon>
              <Layers />
            </CardIcon>
          </CardHeader>
          <CardBody>
            <CardTitle className="leading-[inherit]">Layers</CardTitle>
            <p>Tree with drop hints, instances and agent marks.</p>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardIcon>
              <SwatchBook />
            </CardIcon>
          </CardHeader>
          <CardBody>
            <CardTitle className="leading-[inherit]">Tokens</CardTitle>
            <p>Bindings, graph and theme gallery.</p>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardIcon>
              <History />
            </CardIcon>
          </CardHeader>
          <CardBody>
            <CardTitle className="leading-[inherit]">History</CardTitle>
            <p>Revisions, diffs and visual compare.</p>
          </CardBody>
        </Card>
      </div>
    ),
  },
});
