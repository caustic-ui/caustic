import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs.tsx';

export const fixture: Fixture = defineFixture({
  id: 'tabs',
  render: (props) => (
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
      <TabsContent value="components" className="pt-12 text-body text-text-secondary">
        Buttons, fields and menus.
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
