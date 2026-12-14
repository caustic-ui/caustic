import { type JSX } from 'react';
import { SITE_META } from '../../site-meta.ts';
import { WAITLIST_EMAIL } from './editions.ts';

/* ── Buyer questions ─────────────────────────────────────────────────────── */
/** The questions BuyerFaq shows. The FAQPage structured data of a page that shows them reads the same list. */
export const FAQ: readonly { readonly q: string; readonly a: string }[] = [
  {
    q: 'How is this different from combining a free component library, a theme tool and a free design skill?',
    a: `You can assemble that stack, and each part does its own job well. The parts do not know about each other: the skill cannot look up the real props of the library, the theme tool does not see layout, and nothing checks the result. Caustic ships the components, the tokens, ${SITE_META.archetypeCount} archetypes, the agent skill and a ${SITE_META.checkRuleCount}-rule static check from one catalog, so what the agent is told, what it can look up and what is checked before merge agree.`,
  },
  {
    q: 'What is free, and what will be paid?',
    a: 'The core is MIT licensed and available now: components, tokens, icons, the catalog, the CLI, the MCP server and the check. Individual and Studio & Team add Pro archetypes and templates and are not on sale yet. Bespoke brand adaptation is open now.',
  },
  {
    q: 'Do I depend on your package forever?',
    a: 'No. Install the package, or copy component source into your repository with add. diff shows how your copies differ from the registry, and update brings them forward without overwriting files you edited.',
  },
  {
    q: 'Which coding agents does it work with?',
    a: 'Anything that can run a shell command. init writes the instructions for Claude Code, Cursor, VS Code and any agent that reads AGENTS.md, and registers the MCP server where the client keeps a project config.',
  },
  {
    q: 'What does the check actually catch?',
    a: `${SITE_META.checkRuleCount} static rules, among them literal colors and lengths, banned weights, nested cards, sibling margins and more than one primary action in a band. Each finding prints the rule, the line and the fix.`,
  },
  {
    q: 'Does it fit an existing React and Tailwind app?',
    a: 'It targets React 19 and Tailwind v4. The theme replaces the default Tailwind palette and scales with token utilities, and light and dark come from the same tokens with no dark: variants.',
  },
  {
    q: 'What happens when I join the waitlist?',
    a: `Clicking Email Founding Waitlist opens a prefilled email to ${WAITLIST_EMAIL} with the screens you picked. Nothing is stored on this page, nothing is charged and no account is created.`,
  },
] as const;

export function BuyerFaq(): JSX.Element {
  return (
    <div className="cx-faq">
      {FAQ.map((item, index) => (
        <details key={item.q} className="cx-faq-item" open={index === 0}>
          <summary>
            <span>{item.q}</span>
            <span className="cx-faq-mark" aria-hidden="true" />
          </summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}
