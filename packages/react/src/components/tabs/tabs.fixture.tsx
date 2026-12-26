import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs.tsx';

const action = (
  <Button data-slot="tabs-demo-action" size="sm">
    Add component
  </Button>
);

export const fixture: Fixture = defineFixture({
  id: 'tabs',
  // controls puts a button in the Components panel; the other panels stay plain text. section makes that panel a <section>
  // (asChild), whose element is in the page only while its tab is selected.
  render: ({ controls, section, ...props }) => (
    <Tabs defaultValue="components" {...props}>
      <TabsList aria-label="Library">
        <TabsTrigger value="tokens" count="128">
          Tokens
        </TabsTrigger>
        <TabsTrigger value="components" count="42">
          Components
        </TabsTrigger>
        <TabsTrigger value="assets">Assets</TabsTrigger>
      </TabsList>
      <TabsContent value="tokens" className="pt-12 text-body text-text-secondary">
        Color, type and space tokens.
      </TabsContent>
      <TabsContent
        value="components"
        asChild={section === true}
        className="pt-12 text-body text-text-secondary"
      >
        {section === true ? (
          <section>{action}</section>
        ) : controls === true ? (
          action
        ) : (
          'Buttons, fields and menus.'
        )}
      </TabsContent>
      <TabsContent value="assets" className="pt-12 text-body text-text-secondary">
        Icons and images.
      </TabsContent>
    </Tabs>
  ),
  examples: {
    default: () => (
      <Tabs defaultValue="general">
        <TabsList aria-label="Settings sections">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="members" count="12">
            Members
          </TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="pt-12 text-body text-text-secondary">
          Workspace profile and defaults.
        </TabsContent>
        <TabsContent value="members" className="pt-12 text-body text-text-secondary">
          Team access and invitations.
        </TabsContent>
      </Tabs>
    ),
  },
});
