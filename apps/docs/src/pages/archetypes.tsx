import { useState, type JSX, type ReactNode } from 'react';
import {
  Badge,
  Button,
  CopyLine,
  EmptyState,
  ListDescription,
  ListDescriptionRow,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectOption,
  Table,
  type TableColumn,
  type TableRow,
} from '@caustic-ui/react';
import { ArrowLeft } from '@caustic-ui/icons';
import { UNIT_TEXT } from '../../../../packages/catalog/src/specs/unit-text.ts';
import {
  ARCHETYPE_UNITS,
  EMPTY_WORDS,
  LEAD_WORDS,
  archetypeById,
  archetypes,
  countWords,
  groupsOf,
  picksOf,
  placesOf,
  slotsIn,
  words,
  type ArchetypeUnit,
  type Pick,
  type SlotNode,
  type UnitArchetype,
} from '../archetype-data.ts';
import { ArchetypeFigure, ArchetypeThumbnail, countMark } from '../archetype-figure.tsx';
import { componentIds, isPublicComponent } from '../data.ts';
import { hrefFor } from '../router.ts';
import { Bullets, Page, PageHeader, Section } from '../ui.tsx';

const PLURAL: Readonly<Record<ArchetypeUnit, string>> = {
  frame: 'Frames',
  section: 'Sections',
  module: 'Modules',
};
const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const LINK =
  'text-text underline decoration-border-strong underline-offset-4 transition-colors duration-quick hover:decoration-text';

// ───────────────────────── The list

type UnitFilter = 'all' | ArchetypeUnit;
const isUnitFilter = (v: string): v is UnitFilter =>
  v === 'all' || ARCHETYPE_UNITS.some((unit) => unit === v);

const inFamily = (a: UnitArchetype, family: string): boolean =>
  family === 'all' ||
  a.family === family ||
  Boolean(a.secondaryFamilies?.some((f) => f === family));

const FAMILIES = [
  ...new Set(archetypes.flatMap((a) => [a.family, ...(a.secondaryFamilies ?? [])])),
].toSorted();

const countOf = (unit: keyof typeof UNIT_TEXT): number =>
  unit === 'component' ? componentIds.length : archetypes.filter((a) => a.unit === unit).length;

function UnitGuide(): JSX.Element {
  const order = [...ARCHETYPE_UNITS, 'component'] as const;
  return (
    <dl className="m-0 grid gap-x-columns gap-y-sections min-[640px]:grid-cols-2 min-[1100px]:grid-cols-4">
      {order.map((unit) => (
        <div key={unit} className="grid content-start gap-8 border-t border-border pt-12">
          <dt className="flex items-baseline justify-between gap-8 font-ui text-title-sm font-medium text-text">
            {capital(unit)}
            <span className="text-small font-normal tabular-nums text-text-tertiary">
              {countOf(unit)}
            </span>
          </dt>
          <dd className="m-0 font-ui text-small text-text-secondary text-pretty">
            {UNIT_TEXT[unit].meaning}{' '}
            {unit === 'component' ? (
              <a href={hrefFor.home} className={LINK}>
                All components
              </a>
            ) : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ArchetypeLink({ archetype: a }: { archetype: UnitArchetype }): JSX.Element {
  return (
    <a
      href={hrefFor.archetype(a.id)}
      className="group grid min-w-0 content-start gap-12 rounded-lg no-underline"
    >
      <span className="relative block overflow-hidden rounded-lg bg-bg after:absolute after:inset-0 after:rounded-lg after:shadow-edge-strong after:transition-colors after:duration-quick group-hover:after:bg-fill-inverse">
        <ArchetypeThumbnail archetype={a} />
      </span>
      <span className="grid gap-4">
        <span className="font-ui text-body font-medium text-text">{a.name}</span>
        <span className="font-ui text-small text-text-secondary text-pretty">{a.bestFor}</span>
        <span className="font-ui text-caption text-text-tertiary">{words(a.family)}</span>
      </span>
    </a>
  );
}

export function ArchetypesPage(): JSX.Element {
  const [unit, setUnit] = useState<UnitFilter>('all');
  const [family, setFamily] = useState('all');
  const shown = archetypes.filter((a) => inFamily(a, family));
  const units = ARCHETYPE_UNITS.filter((u) => unit === 'all' || unit === u);
  const found = shown.filter((a) => unit === 'all' || a.unit === unit).length;

  return (
    <Page wide>
      <PageHeader
        eyebrow="Agents & Grammar"
        title="Archetypes"
        lead={`${archetypes.length} arrangements to start a screen from. Each one says where things stand, what may stand there, and what happens when the content is short, long or missing.`}
      />
      <UnitGuide />

      <div className="grid gap-24">
        <div className="flex flex-wrap items-center gap-12">
          <SegmentedControl
            size="sm"
            aria-label="Unit"
            value={unit}
            onValueChange={(v) => {
              if (isUnitFilter(v)) setUnit(v);
            }}
          >
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            {ARCHETYPE_UNITS.map((u) => (
              <SegmentedControlItem key={u} value={u}>
                {PLURAL[u]}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
          <Select
            size="sm"
            aria-label="Family"
            className="w-200"
            value={family}
            onValueChange={setFamily}
          >
            <SelectOption value="all">All families</SelectOption>
            {FAMILIES.map((f) => (
              <SelectOption key={f} value={f}>
                {capital(words(f))}
              </SelectOption>
            ))}
          </Select>
          <span role="status" className="font-ui text-small tabular-nums text-text-tertiary">
            {found} of {archetypes.length}
          </span>
        </div>

        {found === 0 ? (
          <EmptyState
            title="No archetype matches"
            description={`There is no ${unit} in this family yet.`}
            actions={
              <Button
                size="sm"
                variant="soft"
                onClick={() => {
                  setUnit('all');
                  setFamily('all');
                }}
              >
                Show all archetypes
              </Button>
            }
          />
        ) : null}
        <div className="grid gap-page-sections">
          {units.map((u) => {
            const items = shown.filter((a) => a.unit === u);
            return items.length > 0 ? (
              <Section key={u} id={u} title={PLURAL[u]}>
                <div className="grid gap-x-columns gap-y-sections min-[600px]:grid-cols-2 min-[1100px]:grid-cols-3">
                  {items.map((a) => (
                    <ArchetypeLink key={a.id} archetype={a} />
                  ))}
                </div>
              </Section>
            ) : null;
          })}
        </div>
      </div>
    </Page>
  );
}

// ───────────────────────── One archetype

function PickName({ pick }: { pick: Pick }): JSX.Element {
  if (pick.kind === 'text') return <>{capital(pick.id)} text</>;
  if (pick.kind === 'none') return <>{capital(words(pick.id))}</>;
  if (pick.kind === 'component')
    return isPublicComponent(pick.id) ? (
      <a href={hrefFor.component(pick.id)} className={LINK}>
        {pick.name}
      </a>
    ) : (
      <>{pick.name}</>
    );
  return (
    <a href={hrefFor.archetype(pick.id)} className={LINK}>
      {pick.name}
    </a>
  );
}

const MOST_OTHERS = 4;

function TakesCell({ picks }: { picks: readonly Pick[] }): JSX.Element {
  const [first, ...others] = picks;
  if (!first) return <>Nothing yet</>;
  const shown = others.slice(0, MOST_OTHERS);
  return (
    <span className="grid gap-4">
      <span className="font-medium text-text">
        <PickName pick={first} />
      </span>
      {first.kind === 'component' && first.when ? (
        <span className="text-small text-text-secondary">{capital(first.when)}</span>
      ) : null}
      {first.kind === 'none' ? (
        <span className="text-small text-text-secondary">
          No component does this yet: {first.instead}
        </span>
      ) : null}
      {shown.length > 0 ? (
        <span className="text-small text-text-tertiary">
          Or{' '}
          {shown.map((pick, i) => (
            <span key={`${pick.kind}-${pick.id}`}>
              {i > 0 ? ', ' : ''}
              <PickName pick={pick} />
            </span>
          ))}
          {others.length > shown.length ? `, and ${others.length - shown.length} more` : ''}
        </span>
      ) : null}
    </span>
  );
}

const SLOT_COLUMNS: TableColumn[] = [
  { key: 'slot', header: 'Slot' },
  { key: 'takes', header: 'What goes there' },
  { key: 'count', header: 'How many' },
  { key: 'empty', header: 'When empty' },
];

function slotCell(a: UnitArchetype, slot: SlotNode, column: string): ReactNode {
  switch (column) {
    case 'slot':
      return (
        <span className="grid gap-4">
          <span className="flex flex-wrap items-center gap-8 font-medium text-text">
            {slot.id}
            {slot.emphasis === 'focal' ? <Badge size="xs">leads</Badge> : null}
          </span>
          <span className="text-small text-text-secondary text-pretty">{slot.role}</span>
        </span>
      );
    case 'takes':
      return <TakesCell picks={picksOf(a, slot)} />;
    case 'count':
      return (
        <span className="text-small text-text-secondary">
          {capital(countWords(slot))}
          {slot.count?.lead ? `; ${LEAD_WORDS[slot.count.lead]}` : ''}
        </span>
      );
    default:
      return (
        <span className="text-small text-text-secondary">
          {slot.whenEmpty
            ? EMPTY_WORDS[slot.whenEmpty]
            : slot.optional
              ? 'It may be left out'
              : 'Always filled'}
        </span>
      );
  }
}

function SlotTable({ archetype: a }: { archetype: UnitArchetype }): JSX.Element {
  const slots = slotsIn(a.layout);
  const rows: TableRow[] = slots.map((slot) => ({ id: slot.id }));
  return (
    <>
      <div className="hidden min-[760px]:block">
        <Table
          aria-label={`Slots of ${a.name}`}
          columns={SLOT_COLUMNS}
          rows={rows}
          renderCell={(row, column) => {
            const slot = slots.find((s) => s.id === row.id);
            return slot ? slotCell(a, slot, column.key) : null;
          }}
        />
      </div>
      <ul className="m-0 grid list-none gap-0 p-0 min-[760px]:hidden">
        {slots.map((slot) => (
          <li
            key={slot.id}
            className="grid gap-12 border-t border-border-subtle py-16 font-ui text-body"
          >
            {slotCell(a, slot, 'slot')}
            {slotCell(a, slot, 'takes')}
            <span className="grid grid-cols-2 gap-16">
              {(['count', 'empty'] as const).map((key) => (
                <span key={key} className="grid content-start gap-4">
                  <span className="text-caption text-text-tertiary">
                    {SLOT_COLUMNS.find((c) => c.key === key)?.header}
                  </span>
                  {slotCell(a, slot, key)}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** What builds the groups around the slots; the rest is plain flex or grid. */
function BuiltWith({ archetype: a }: { archetype: UnitArchetype }): JSX.Element | null {
  const groups = groupsOf(a);
  if (groups.length === 0) return null;
  return (
    <div className="grid gap-8 font-ui text-body text-text-secondary">
      <p className="m-0">
        <span className="font-medium text-text">Built with</span>{' '}
        {groups.map(({ id, name }, i) => (
          <span key={id}>
            {i > 0 ? ', ' : ''}
            <a href={hrefFor.component(id)} className={LINK}>
              {name}
            </a>
          </span>
        ))}
      </p>
      {groups.map(({ id, name, how }) =>
        how ? (
          <p key={id} className="m-0 max-w-measure-prose text-small text-pretty">
            {name} with {how}.
          </p>
        ) : null,
      )}
    </div>
  );
}

const CASE_NAMES = {
  few: 'Little content',
  many: 'A lot of content',
  'long-text': 'Long text',
  empty: 'No content',
  narrow: 'A narrow window',
} as const;
const CASES = ['few', 'many', 'long-text', 'empty', 'narrow'] as const;

function Part({ title, children }: { title: string; children: ReactNode }): JSX.Element {
  return (
    <div className="grid content-start gap-12 border-t border-border pt-16">
      <h3 className="m-0 font-ui text-title-sm font-medium text-text">{title}</h3>
      {children}
    </div>
  );
}

function MethodCard({ archetype: a }: { archetype: UnitArchetype }): JSX.Element {
  const { method } = a;
  return (
    <div className="grid gap-sections">
      <p className="m-0 max-w-measure-prose font-ui text-prose text-text text-pretty">
        {method.why}
      </p>
      <div className="grid gap-x-columns gap-y-sections min-[900px]:grid-cols-2">
        <Part title="Keep">
          <Bullets items={[...method.keep]} />
        </Part>
        <Part title="Avoid">
          <Bullets items={[...a.avoid]} />
        </Part>
      </div>
      {method.vary.length > 0 ? (
        <Part title="Change">
          <ul className="m-0 grid list-none gap-16 p-0">
            {method.vary.map((v) => (
              <li key={v.what} className="grid gap-8 font-ui text-body">
                <span className="font-medium text-text">{capital(v.what)}</span>
                <span className="flex flex-wrap gap-8">
                  {v.options.map((option) => (
                    <Badge key={option} size="sm" variant="outline">
                      {option}
                    </Badge>
                  ))}
                </span>
                <span className="max-w-measure-prose text-text-secondary text-pretty">
                  {v.when}
                </span>
              </li>
            ))}
          </ul>
        </Part>
      ) : null}
      <Part title="What happens with">
        <ListDescription variant="ghost" flush valueWrap aria-label="Five cases">
          {CASES.map((key) => (
            <ListDescriptionRow key={key} term={CASE_NAMES[key]}>
              {method.cases[key]}
            </ListDescriptionRow>
          ))}
        </ListDescription>
      </Part>
    </div>
  );
}

function Neighbours({ archetype: a }: { archetype: UnitArchetype }): JSX.Element | null {
  const places = placesOf(a.id);
  const mixes = a.mixes.flatMap((mix) => {
    const other = mix.with === undefined ? undefined : archetypeById(mix.with);
    return other ? [{ other, note: mix.note, relation: mix.relation }] : [];
  });
  if (places.length === 0 && mixes.length === 0) return null;
  return (
    <Section
      id="around"
      title="Around it"
      description="Where it can stand, and what it goes well with."
    >
      <div className="grid gap-x-columns gap-y-sections min-[900px]:grid-cols-2">
        {places.length > 0 ? (
          <Part title="Stands in">
            <ul className="m-0 grid list-none gap-12 p-0 font-ui text-body">
              {places.map(({ host, slots }) => (
                <li key={host.id} className="grid gap-4">
                  <a href={hrefFor.archetype(host.id)} className={`w-fit ${LINK}`}>
                    {host.name}
                  </a>
                  <span className="text-small text-text-secondary">{slots.join(', ')}</span>
                </li>
              ))}
            </ul>
          </Part>
        ) : null}
        {mixes.length > 0 ? (
          <Part title="Goes with">
            <ul className="m-0 grid list-none gap-12 p-0 font-ui text-body">
              {mixes.map(({ other, note, relation }) => (
                <li key={`${other.id}-${relation}`} className="grid gap-4">
                  <a href={hrefFor.archetype(other.id)} className={`w-fit ${LINK}`}>
                    {other.name}
                  </a>
                  <span className="text-small text-text-secondary text-pretty">{note}</span>
                </li>
              ))}
            </ul>
          </Part>
        ) : null}
      </div>
    </Section>
  );
}

function Legend({ archetype: a }: { archetype: UnitArchetype }): JSX.Element {
  const slots = slotsIn(a.layout);
  const sample = slots.find((s) => s.count);
  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-24 gap-y-8 p-0 font-ui text-caption text-text-secondary">
      <li className="flex items-center gap-8">
        <span className="rounded-xs bg-text px-4 text-text-inverse">name</span>
        the slot that leads
      </li>
      {slots.some((s) => s.optional) ? (
        <li className="flex items-center gap-8">
          <span className="h-12 w-20 rounded-xs border border-dashed border-border-strong" />
          may be left out
        </li>
      ) : null}
      {sample ? (
        <li className="flex items-center gap-8">
          <span className="tabular-nums text-text-tertiary">{countMark(sample)}</span>
          {countWords(sample)}
        </li>
      ) : null}
    </ul>
  );
}

type Width = 'wide' | 'narrow';

function Drawing({ archetype: a }: { archetype: UnitArchetype }): JSX.Element {
  const [width, setWidth] = useState<Width>('wide');
  const [names, setNames] = useState(true);
  return (
    <div className="grid min-w-0 gap-16">
      <div className="flex flex-wrap items-center justify-between gap-12">
        <Legend archetype={a} />
        <div className="flex flex-wrap items-center gap-8">
          <SegmentedControl
            size="xs"
            aria-label="Slot names"
            value={names ? 'names' : 'plain'}
            onValueChange={(v) => setNames(v === 'names')}
          >
            <SegmentedControlItem value="names">Names</SegmentedControlItem>
            <SegmentedControlItem value="plain">Plain</SegmentedControlItem>
          </SegmentedControl>
          <SegmentedControl
            size="xs"
            aria-label="Window width"
            className="max-[640px]:hidden"
            value={width}
            onValueChange={(v) => setWidth(v === 'narrow' ? 'narrow' : 'wide')}
          >
            <SegmentedControlItem value="wide">Wide</SegmentedControlItem>
            <SegmentedControlItem value="narrow">Narrow</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </div>
      <div className={width === 'narrow' ? 'mx-auto w-full max-w-shell-list-lg' : 'min-w-0'}>
        <ArchetypeFigure archetype={a} named={names} />
      </div>
    </div>
  );
}

export function ArchetypePage({ id }: { id: string }): JSX.Element | null {
  const a = archetypeById(id);
  if (!a) return null;
  return (
    <Page wide>
      <div className="grid gap-24">
        <PageHeader
          eyebrow={
            <>
              <a
                href={hrefFor.archetypes}
                className="inline-flex items-center gap-icon-text text-text-secondary no-underline hover:text-text"
              >
                <ArrowLeft className="size-icon-small" />
                Archetypes
              </a>
              <Badge>{a.unit}</Badge>
              <span>{words(a.family)}</span>
            </>
          }
          title={a.name}
          lead={a.summary}
        />
        <div className="grid items-start gap-16 min-[900px]:grid-cols-2">
          <p className="m-0 max-w-measure-body font-ui text-body text-text-secondary text-pretty">
            <span className="font-medium text-text">Best for</span>{' '}
            {a.bestFor.charAt(0).toLowerCase()}
            {a.bestFor.slice(1)}
          </p>
          <CopyLine text={`npx @caustic-ui/cli show ${a.id}`} copyLabel="Copy command" />
        </div>
      </div>
      <Drawing archetype={a} />
      <BuiltWith archetype={a} />
      <Section
        id="slots"
        title="Slots"
        description="What can stand in each place, the first pick first. The names are the ones on the drawing."
      >
        <SlotTable archetype={a} />
      </Section>
      <Section id="method" title="Method">
        <MethodCard archetype={a} />
      </Section>
      <Neighbours archetype={a} />
    </Page>
  );
}
