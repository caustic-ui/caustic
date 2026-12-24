import type { JSX, ReactNode } from 'react';
import { Badge, Table, type TableColumn, type TableRow } from '@caustic-ui/react';
import grammar from '../../../../packages/catalog/generated/bundles/grammar.json';
import { hrefFor } from '../router.ts';
import { Bullets, Mono } from '../ui.tsx';

// The design grammar on the agents page, drawn from grammar.json alone: a new domain or law shows up here by itself.

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** The foundation page that explains a domain. A domain without one is written out in full below the table. */
const DOMAIN_PAGE: Record<string, string> = {
  boundary: 'space',
  spatial: 'space',
  sizing: 'sizes',
  typography: 'typography',
  geometry: 'radius',
  composition: 'space',
  'page-layout': 'space',
};

interface Domain {
  readonly id: string;
  readonly title: string;
  /** The laws it holds, as the title names them: "EL1-EL3". */
  readonly laws: string;
  readonly body: Record<string, unknown>;
}

function toDomain(id: string, body: unknown): Domain | null {
  if (!isRecord(body) || typeof body.title !== 'string') return null;
  const m = /^(?:Domain [A-Z]: )?(.+?)(?: \(([^()]+)\))?$/.exec(body.title);
  return {
    id,
    title: m?.[1] ?? body.title,
    laws: (m?.[2] ?? '').replace('-', '–'),
    body,
  };
}

const DOMAINS: readonly Domain[] = [
  ...Object.entries(grammar.domains).map(([id, body]) => toDomain(id, body)),
  toDomain('page-layout', grammar.pagePolicies),
].filter((d): d is Domain => d !== null);

const DOMAIN_BY_ID = new Map(DOMAINS.map((d) => [d.id, d] as const));

const DOMAIN_COLUMNS: TableColumn[] = [
  { key: 'title', header: 'Domain' },
  { key: 'laws', header: 'Laws' },
  { key: 'command', header: 'Read it' },
  { key: 'page', header: 'On this site' },
];

function renderDomainCell(row: TableRow, col: TableColumn): ReactNode {
  const domain = DOMAIN_BY_ID.get(row.id);
  if (!domain) return null;
  const page = DOMAIN_PAGE[domain.id];
  switch (col.key) {
    case 'title':
      return <span className="text-text">{domain.title}</span>;
    case 'laws':
      return <span className="whitespace-nowrap text-text-secondary">{domain.laws}</span>;
    case 'command':
      return <Mono>{`grammar ${domain.id}`}</Mono>;
    default:
      return (
        <a
          href={page === undefined ? `#law-${domain.id}` : hrefFor.foundation(page)}
          className="whitespace-nowrap text-text-secondary hover:text-text"
        >
          {page === undefined ? 'Below' : `Foundation, ${page}`}
        </a>
      );
  }
}

/** The sentences of a law after its rule: texts, lists, fixed numbers with their reason, and light and dark. */
function lawPoints(law: Record<string, unknown>): string[] {
  return Object.entries(law).flatMap(([key, value]): string[] => {
    if (key === 'title' || key === 'rule') return [];
    if (typeof value === 'string') return [key === 'formula' ? `Formula: ${value}.` : value];
    if (Array.isArray(value)) {
      const texts = value.filter((v): v is string => typeof v === 'string');
      return key === 'ladder' ? [`Order: ${texts.join(', ')}.`] : texts;
    }
    if (!isRecord(value)) return [];
    if (typeof value.value === 'number' && typeof value.reason === 'string') {
      const name = key.replace(/([A-Z])/g, (c) => ` ${c.toLowerCase()}`);
      return [`${name.charAt(0).toUpperCase()}${name.slice(1)}: ${value.value}. ${value.reason}`];
    }
    if (typeof value.light === 'string' && typeof value.dark === 'string')
      return [`Light: ${value.light}`, `Dark: ${value.dark}`];
    return [];
  });
}

const ROLE_COLUMNS: TableColumn[] = [
  { key: 'role', header: 'Role' },
  { key: 'rung', header: 'Rung' },
  { key: 'use', header: 'Use' },
  { key: 'components', header: 'Default of' },
];

const EMPHASIS_ROLES = grammar.domains.emphasis.EL2.roles;
const ROLE_BY_ID = new Map(EMPHASIS_ROLES.map((r) => [r.id, r] as const));
const ROLE_ROWS: TableRow[] = EMPHASIS_ROLES.map((r) => ({ id: r.id }));

function renderRoleCell(row: TableRow, col: TableColumn): ReactNode {
  const role = ROLE_BY_ID.get(row.id);
  if (!role) return null;
  switch (col.key) {
    case 'role':
      return <span className="whitespace-nowrap text-text">{role.id}</span>;
    case 'rung':
      return (
        <Badge size="xs" variant="soft">
          {role.rung}
        </Badge>
      );
    case 'use':
      return <span className="text-text-secondary">{role.use}</span>;
    default:
      return (
        <span className="text-small text-text-tertiary">
          {role.components.join(', ') || 'none'}
        </span>
      );
  }
}

function Law({ code, law }: { code: string; law: Record<string, unknown> }): JSX.Element {
  const points = lawPoints(law);
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8">
      <h4 className="m-0 font-ui text-body font-medium text-text">
        {code} {typeof law.title === 'string' ? law.title : ''}
      </h4>
      {typeof law.rule === 'string' ? (
        <p className="m-0 max-w-measure-prose font-ui text-body text-text-secondary text-pretty">
          {law.rule}
        </p>
      ) : null}
      {code === 'EL2' ? (
        <Table
          aria-label="Emphasis roles"
          columns={ROLE_COLUMNS}
          rows={ROLE_ROWS}
          renderCell={renderRoleCell}
        />
      ) : null}
      {points.length > 0 ? <Bullets items={points} /> : null}
    </div>
  );
}

export function GrammarLaws(): JSX.Element {
  return (
    <>
      <Table
        aria-label="Grammar domains"
        columns={DOMAIN_COLUMNS}
        rows={DOMAINS.map((d) => ({ id: d.id }))}
        renderCell={renderDomainCell}
      />
      {DOMAINS.filter((d) => DOMAIN_PAGE[d.id] === undefined).map((domain) => (
        <div
          key={domain.id}
          id={`law-${domain.id}`}
          className="grid min-w-0 scroll-mt-96 grid-cols-[minmax(0,1fr)] gap-24 pt-8"
        >
          <h3 className="m-0 font-ui text-title font-normal text-text text-balance">
            {domain.title}
          </h3>
          {Object.entries(domain.body).map(([code, law]) =>
            isRecord(law) ? <Law key={code} code={code} law={law} /> : null,
          )}
        </div>
      ))}
    </>
  );
}
