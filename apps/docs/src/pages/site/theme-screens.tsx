import { type JSX } from 'react';
import { AnalyticsScreen } from './screens/analytics.tsx';
import { InboxScreen } from './screens/inbox.tsx';
import { ShowcaseScreen } from './screens/showcase.tsx';
import { WorkspaceSettingsScreen } from './screens/workspace-settings.tsx';

/*
 * The product screens of the theme tool's Screens tab. This file is the one
 * place that names them: the tab is laid out for exactly four, with a
 * switcher. To change a screen, change its entry here.
 */

export interface ThemeScreen {
  readonly id: string;
  /** The name on the switcher. */
  readonly label: string;
  /** The width the screen is laid out at before it is scaled to its frame. */
  readonly width: number;
  readonly Screen: () => JSX.Element;
}

/** The console in the tool: live, so its table also offers sorting (the landing page shows it without). */
function ConsoleScreen(): JSX.Element {
  return <ShowcaseScreen sortable />;
}

export const THEME_SCREENS: readonly ThemeScreen[] = [
  { id: 'analytics', label: 'Analytics', width: 1440, Screen: AnalyticsScreen },
  { id: 'inbox', label: 'Inbox', width: 1440, Screen: InboxScreen },
  { id: 'settings', label: 'Settings', width: 1440, Screen: WorkspaceSettingsScreen },
  { id: 'showcase', label: 'Console', width: 1440, Screen: ConsoleScreen },
] as const;
