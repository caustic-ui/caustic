import { useEffect, type JSX } from 'react';
import { Toaster } from '@caustic-ui/react';
import { SettingsProvider } from './settings.tsx';
import { RouterProvider, useRoute, type Route } from './router.ts';
import { metaForRoute } from './seo.ts';
import { Shell } from './shell.tsx';
import { Home } from './pages/home.tsx';
import { ShowcasePage } from './pages/showcase.tsx';
import { IconsHubPage } from './pages/icons.tsx';
import { AgentsPage } from './pages/agents.tsx';
import { FoundationPage } from './pages/foundation.tsx';
import { ChangelogPage, DesignLanguagePage, InstallPage, PrinciplesPage } from './pages/docs.tsx';
import { ComponentPage } from './pages/component.tsx';

function AppShell(): JSX.Element {
  const route = useRoute();
  useEffect(() => {
    document.title = metaForRoute(route).title;
  }, [route]);
  return (
    <SettingsProvider>
      <Shell route={route}>
        {route.page === 'home' ? (
          <Home />
        ) : route.page === 'showcase' ? (
          <ShowcasePage />
        ) : route.page === 'icons' ? (
          <IconsHubPage />
        ) : route.page === 'install' ? (
          <InstallPage />
        ) : route.page === 'principles' ? (
          <PrinciplesPage />
        ) : route.page === 'design-language' ? (
          <DesignLanguagePage />
        ) : route.page === 'changelog' ? (
          <ChangelogPage />
        ) : route.page === 'agents' ? (
          <AgentsPage />
        ) : route.page === 'foundation' ? (
          <FoundationPage slug={route.slug} />
        ) : (
          <ComponentPage key={route.id} id={route.id} />
        )}
      </Shell>
      <Toaster label="Notifications" />
    </SettingsProvider>
  );
}

export function App({ initialRoute }: { initialRoute?: Route | undefined } = {}): JSX.Element {
  return (
    <RouterProvider initialRoute={initialRoute}>
      <AppShell />
    </RouterProvider>
  );
}
