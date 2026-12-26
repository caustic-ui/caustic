import type { ReactNode, JSX } from 'react';
import { Fragment } from 'react';
import { Table, type TableColumn, type TableRow } from '@caustic-ui/react';
import { catalog, componentIds } from '../data.ts';
import { assetHref, hrefFor } from '../router.ts';
import { SITE_META } from '../site-meta.ts';
import { Bullets, Mono, Page, PageHeader, Section, SpecActions } from '../ui.tsx';
import { GrammarLaws } from './grammar-laws.tsx';

// "For agents": how a coding agent builds with Caustic. Consumer-facing; it describes the CLI and the skill, never
// the internal authoring process.

function Code({ label, children }: { label: string; children: string }) {
  return (
    <pre
      aria-label={label}
      className="m-0 overflow-x-auto rounded-md bg-bg-sunken px-16 py-12 font-mono text-code text-text shadow-[inset_0_0_0_1px_var(--cs-color-border-subtle)]"
    >
      <code>{children}</code>
    </pre>
  );
}

const commandColumns: TableColumn[] = [
  { key: 'command', header: 'Command' },
  { key: 'gives', header: 'What it gives' },
];

const commandRows: TableRow[] = [
  {
    id: 'status',
    command: 'npx @caustic-ui/cli',
    gives:
      'Status: catalog version, component count, archetypes and the next commands. Changes nothing.',
  },
  {
    id: 'discover',
    command: 'npx @caustic-ui/cli discover [--scope core|studio|all]',
    gives: 'Every frame, section, module and component in one line each.',
  },
  {
    id: 'archetypes',
    command:
      'npx @caustic-ui/cli archetypes [--unit frame|section|module] [--place page|pane|overlay] [--family f] [--after id] [--inside id]',
    gives:
      'Archetypes by what they are, by what goes before or after them, or by the slot they can stand in.',
  },
  {
    id: 'compose',
    command: 'npx @caustic-ui/cli compose <id1> <id2…> [--slot name=id1,id2]',
    gives:
      'Your own choice of archetypes and components put together: the layout, what parts neighbours, and what does not fit.',
  },
  {
    id: 'list',
    command: 'npx @caustic-ui/cli list --tree',
    gives: 'Every component by category, one line each, so nothing stays invisible.',
  },
  {
    id: 'find',
    command: 'npx @caustic-ui/cli find "<need>"',
    gives: 'Components ranked for a need in plain words, plus siblings to also consider.',
  },
  {
    id: 'icons',
    command: 'npx @caustic-ui/cli icons [query] [--category c] [--domain d] [--solid]',
    gives: `Search ${SITE_META.iconCount} MIT icons exported from @caustic-ui/react/icons (omit query for category/domain summary).`,
  },
  {
    id: 'show',
    command: 'npx @caustic-ui/cli show <ids> --depth brief|api|full',
    gives:
      'An archetype with its layout, the picks for its slots and its method; or a component, from intent and fit to the props of every part, guidance and alternatives.',
  },
  {
    id: 'grammar',
    command: 'npx @caustic-ui/cli grammar [domain]',
    gives: 'Typed Design Grammar, one section per domain (run it without a domain for the list).',
  },
  {
    id: 'tokens',
    command: 'npx @caustic-ui/cli tokens [group]',
    gives: 'The token utilities you may use, by group.',
  },
  {
    id: 'prompt',
    command: 'npx @caustic-ui/cli prompt <id>',
    gives:
      'One prompt that installs and fits a component: both install paths, fit rules, what not to change, checks and the source.',
  },
  {
    id: 'info',
    command: 'npx @caustic-ui/cli info',
    gives:
      'Installed Caustic packages and versions, catalog digest, tokens version and skill. Run it before writing code.',
  },
  {
    id: 'values',
    command: 'npx @caustic-ui/cli tokens --values',
    gives: 'Semantic colors with light and dark values and where to use each.',
  },
  {
    id: 'fonts',
    command: 'npx @caustic-ui/cli fonts [cdn|local|next|system]',
    gives:
      'Configures Geist, Geist Mono, and SUIT Variable fonts (auto-detects Electron, Next.js, or web; local downloads SHA-256-verified SUIT).',
  },
  {
    id: 'plan',
    command: 'npx @caustic-ui/cli plan "<requirement>"',
    gives:
      'What to build for a requirement: a frame when it needs one, the sections, and for every slot the first pick with the reason and what else fits.',
  },
  {
    id: 'plan-use',
    command: 'npx @caustic-ui/cli plan "<requirement>" --use <ids>',
    gives:
      'The same for archetypes you chose yourself. When its words pick nothing, plan lists what every archetype is best for, so that you can choose by meaning.',
  },
  {
    id: 'mcp',
    command: 'npx -y -p @caustic-ui/cli -p @modelcontextprotocol/sdk@1.32.2 caustic mcp',
    gives: `A local MCP server on stdio with ${SITE_META.mcpTools.length} tools: ${SITE_META.mcpTools.join(', ')}.`,
  },
  {
    id: 'client',
    command: 'npx @caustic-ui/cli init --client claude|agents|cursor|vscode',
    gives:
      'Writes the Caustic Constitution block into CLAUDE.md, AGENTS.md or .cursor/rules/caustic.mdc, with the MCP setup (.mcp.json, .cursor/mcp.json, .vscode/mcp.json). Run it again to refresh the block.',
  },
  {
    id: 'add',
    command: 'npx @caustic-ui/cli add <ids> --install',
    gives:
      'Copies components from the registry into the app with transitive dependencies and installs required npm packages (run init first).',
  },
  {
    id: 'check',
    command: 'npx @caustic-ui/cli check <files>',
    gives:
      'Static check against the tokens and the component APIs. Exit 0 clean, 1 errors to fix, 2 could not read the input.',
  },
  {
    id: 'audit',
    command: 'npx @caustic-ui/cli audit <url>',
    gives:
      'Opens the running app in a browser and measures row alignment, resize handles, focus rings, nested outlines, hidden navigation and colour area, at each --viewport you name. With --cdp it measures a page that is already open, for example behind a sign-in. It only reads and presses Tab, and needs Playwright.',
  },
];

const renderCommand = (row: TableRow, column: TableColumn): ReactNode =>
  column.key === 'command' ? (
    <Mono>{String(row.command)}</Mono>
  ) : (
    <span className="text-text-secondary">{String(row.gives)}</span>
  );

const session = `$ npx @caustic-ui/cli
Caustic catalog ${catalog.version}, ${Object.keys(catalog.components).length} components (${componentIds.length} core, ${Object.keys(catalog.components).length - componentIds.length} studio), ${catalog.archetypes.length} archetypes
next:
  npx @caustic-ui/cli plan "<requirement>"     the frame, the sections and what to put in every slot of them, for a requirement
  npx @caustic-ui/cli discover                 every frame, section, module and core component in one line each
  npx @caustic-ui/cli show <id…>               an archetype in full with its method, or a component
  npx @caustic-ui/cli compose <id…>            your own choice of archetypes and components, and what does not fit
  npx @caustic-ui/cli find "<need>"            route a need to fitting components
  npx @caustic-ui/cli show <id…> --depth api   full Root + Compound Sub-part props, variants, and guidance
  npx @caustic-ui/cli tokens | grammar         the tokens and the design grammar
  npx @caustic-ui/cli prompt <id>              a ready prompt that installs and fits a component
  npx @caustic-ui/cli info                     installed versions, catalog digest, tokens and skill
  npx @caustic-ui/cli check <files…>           check code against the tokens and the component API
  npx @caustic-ui/cli audit <url>              measure the running app in a browser: alignment, focus, outlines

$ npx @caustic-ui/cli plan "workspace account settings and preferences"
section borderless-ruled-flow: Topics down one column, open on the page, with one hairline between them …
…the layout, and for every slot what to put there, why, and what else fits…

$ npx @caustic-ui/cli find "mode switch in the titlebar" --limit 2
find "mode switch in the titlebar"
 1. segmented-control  SegmentedControl (form)
      Switch between two to five short, mutually exclusive views or modes in place.
 2. app-shell          AppShell (structure)
      Frame a web or desktop workspace with an optional icon rail, collapsible sidebar, sticky 48px header, fluid main stage and optional trailing aside.
also consider:
  - tabs: the choice swaps a whole panel of content under it (from segmented-control)
  - select: there are more than five options or the labels are long (from segmented-control)
  - toggle-group: several options can be on at once (from segmented-control)
  - split-layout: the screen only needs a two-column split inside an existing page rather than full application chrome (from app-shell)
  - side-panel: only one docked resizable panel is needed inside an existing workspace layout (from app-shell)
next: npx @caustic-ui/cli show segmented-control app-shell --depth api

$ npx @caustic-ui/cli show segmented-control nav-list side-panel --depth api
…props, parts, guidance, consider alternatives, and label requirements…

$ npx @caustic-ui/cli check src/editor.tsx
src/editor.tsx
  line 42: [token-literal] className="bg-[#0a84ff]"
    → use a semantic colour utility, for example bg-surface-inverse
1 error, 0 warnings`;

const workflow: { name: string; text: ReactNode }[] = [
  {
    name: 'Discover & Shape',
    text: 'Run plan for a frame, its sections and a pick for every slot, or discover to look around first.',
  },
  {
    name: 'Route',
    text: (
      <>
        For each region, <Mono>npx @caustic-ui/cli find</Mono> the need, or scan{' '}
        <Mono>npx @caustic-ui/cli list --tree</Mono>.
      </>
    ),
  },
  {
    name: 'Expand',
    text: (
      <>
        <Mono>npx @caustic-ui/cli show &lt;ids&gt; --depth api</Mono>; <Mono>full</Mono> only for
        what it builds with.
      </>
    ),
  },
  { name: 'Build', text: 'Compose parts inside their parents and style with token utilities.' },
  {
    name: 'Check',
    text: (
      <>
        <Mono>npx @caustic-ui/cli check</Mono> and fix every error, then{' '}
        <Mono>npx @caustic-ui/cli audit &lt;url&gt;</Mono> on the running app.
      </>
    ),
  },
  {
    name: 'Critique',
    text: 'One pass against the principles: hierarchy, density, emphasis in ink, depth, focus.',
  },
];

export function AgentsPage(): JSX.Element {
  return (
    <Page>
      <PageHeader
        eyebrow="Agents & Grammar"
        title="Building with Caustic"
        lead="Route UI requirements to components, expand props on demand, and verify tokens and component APIs offline with the CLI and MCP server."
        actions={
          <SpecActions mdPath="grammar.md" copyLabel="Copy grammar.md" viewLabel="grammar.md" />
        }
      />

      <Section
        id="setup"
        title="Setup"
        description="Install the CLI beside @caustic-ui/react and install the skill."
      >
        <Code label="Install">{`pnpm add @caustic-ui/react
pnpm add -D @caustic-ui/cli
npx @caustic-ui/cli        # status and next commands
npx @caustic-ui/cli init   # install skill and write caustic.json`}</Code>
        <Bullets
          items={[
            <Fragment key="skill">
              The skill lives in <Mono>packages/catalog/skills/caustic/</Mono>:{' '}
              <Mono>SKILL.md</Mono> holds the workflow and command map, with references loaded per
              step (routing, composition, tokens, check rules, critique).
            </Fragment>,
            <Fragment key="init">
              <Mono>npx @caustic-ui/cli init</Mono> installs into{' '}
              <Mono>.claude/skills/caustic/</Mono> (use <Mono>--dir</Mono> for another skills
              folder). <Mono>npx @caustic-ui/cli init --client claude</Mono> (or <Mono>agents</Mono>
              , <Mono>cursor</Mono>, <Mono>vscode</Mono>) writes the Caustic block into{' '}
              <Mono>CLAUDE.md</Mono>, <Mono>AGENTS.md</Mono>, or{' '}
              <Mono>.cursor/rules/caustic.mdc</Mono> and configures MCP in <Mono>.mcp.json</Mono>,{' '}
              <Mono>.cursor/mcp.json</Mono>, or <Mono>.vscode/mcp.json</Mono>.{' '}
              <Mono>@caustic-ui/react</Mono> also ships <Mono>AGENTS.md</Mono>.
            </Fragment>,
            <Fragment key="plain-text">
              Plain-text endpoints served by this site:{' '}
              <a href={assetHref('guide.md')}>
                <Mono>/guide.md</Mono>
              </a>
              ,{' '}
              <a href={assetHref('grammar.md')}>
                <Mono>/grammar.md</Mono>
              </a>
              ,{' '}
              <a href={assetHref('design-language.md')}>
                <Mono>/design-language.md</Mono>
              </a>
              ,{' '}
              <a href={assetHref('principles.md')}>
                <Mono>/principles.md</Mono>
              </a>
              , and{' '}
              <a href={assetHref('foundation/space.md')}>
                <Mono>/foundation/&lt;slug&gt;.md</Mono>
              </a>{' '}
              (or <Mono>Accept: text/markdown</Mono> on <Mono>/foundation/&lt;slug&gt;</Mono> when
              supported). The same data is packaged in <Mono>@caustic-ui/catalog</Mono>.
            </Fragment>,
          ]}
        />
      </Section>

      <Section
        id="grammar"
        title="Design grammar & principles"
        description="Authoritative specifications for tokens, composition rules, and live scale specimens."
      >
        <div className="grid grid-cols-1 gap-12 min-[640px]:grid-cols-2">
          <a
            href={hrefFor.designLanguage}
            className="grid gap-8 rounded-lg bg-surface p-16 no-underline transition-colors duration-quick hover:bg-surface-raised"
          >
            <span className="font-ui text-title-sm font-medium text-text">Design language</span>
            <span className="font-ui text-small text-text-secondary">
              Ink hierarchy, typography, spacing, and surface grammar.
            </span>
          </a>
          <a
            href={hrefFor.principles}
            className="grid gap-8 rounded-lg bg-surface p-16 no-underline transition-colors duration-quick hover:bg-surface-raised"
          >
            <span className="font-ui text-title-sm font-medium text-text">Principles</span>
            <span className="font-ui text-small text-text-secondary">
              Component composition rules, variant contracts, and review checks.
            </span>
          </a>
          <a
            href={hrefFor.archetypes}
            className="grid gap-8 rounded-lg bg-surface p-16 no-underline transition-colors duration-quick hover:bg-surface-raised"
          >
            <span className="font-ui text-title-sm font-medium text-text">Archetypes</span>
            <span className="font-ui text-small text-text-secondary">
              Frames, sections and modules, drawn with their slots and explained.
            </span>
          </a>
          <a
            href={hrefFor.foundation('space')}
            className="grid gap-8 rounded-lg bg-surface p-16 no-underline transition-colors duration-quick hover:bg-surface-raised"
          >
            <span className="font-ui text-title-sm font-medium text-text">Foundations</span>
            <span className="font-ui text-small text-text-secondary">
              Live token specimens for spacing, color, typography, and motion.
            </span>
          </a>
        </div>
      </Section>

      <Section
        id="laws"
        title="Grammar by domain"
        description="Each domain holds a few numbered laws. They name tokens and roles instead of pixels, so a theme or a density can change every size; a fixed number carries its reason."
      >
        <GrammarLaws />
      </Section>

      <Section id="cli" title="The CLI" description="Every command also prints JSON with --json.">
        <Table
          aria-label="caustic commands"
          columns={commandColumns}
          rows={commandRows}
          renderCell={renderCommand}
        />
      </Section>

      <Section
        id="workflow"
        title="The workflow"
        description={`${workflow.length} steps. Expand context one step at a time for only the components in use.`}
      >
        <ol className="m-0 grid list-decimal gap-8 pl-20 font-ui text-body text-text-secondary">
          {workflow.map((step) => (
            <li key={step.name}>
              <b className="font-medium text-text">{step.name}.</b> {step.text}
            </li>
          ))}
        </ol>
      </Section>

      <Section
        id="routing"
        title="Fit, not prohibition"
        description="Categories, keywords, and intent guide component selection without blocking valid overrides."
      >
        <Bullets
          items={[
            'Every component carries a category, keywords, and an explicit consumer intent to match tasks in plain words.',
            '“Also consider” highlights sibling components for adjacent use cases.',
            'A brief may adapt a component beyond its usual intent while preserving its accessibility contract and documenting why.',
            'Flag uniform card-and-button layouts during critique rather than treating them as defaults.',
          ]}
        />
      </Section>

      <Section
        id="session"
        title="An example session"
        description="An agent planning and building a workspace settings screen."
      >
        <Code label="Example session">{session}</Code>
      </Section>
    </Page>
  );
}
