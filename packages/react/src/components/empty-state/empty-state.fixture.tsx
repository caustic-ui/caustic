import {
  FileImage,
  FolderOpen,
  Frame,
  ImagePlus,
  LayoutTemplate,
  PenTool,
  Plus,
  SearchX,
  Shapes,
  SwatchBook,
  Upload,
  WandSparkles,
} from '../../icons/index.ts';
import { defineFixture, type Fixture } from '../../lib/fixture.ts';
import { Button } from '../button/button.tsx';
import { EmptyState } from './empty-state.tsx';

export const fixture: Fixture = defineFixture({
  id: 'empty-state',
  render: (props) => (
    <EmptyState
      icon={<FolderOpen />}
      title="No projects yet"
      description="Projects hold your frames, themes and agent sessions. Start from a theme or describe a screen."
      actions={<Button size="sm">New project</Button>}
      {...props}
    />
  ),
  examples: {
    // An inline illustration keeps its own size; only Caustic icons (svg[data-icon]) take the icon step.
    illustration: () => (
      <EmptyState
        size="xs"
        media={
          <svg
            data-testid="illustration"
            viewBox="0 0 240 60"
            width={240}
            height={60}
            role="img"
            aria-label="Empty chart"
          >
            <rect x="0" y="40" width="240" height="2" fill="currentColor" opacity="0.4" />
            <rect x="20" y="20" width="24" height="20" fill="currentColor" opacity="0.4" />
            <rect x="60" y="10" width="24" height="30" fill="currentColor" opacity="0.4" />
          </svg>
        }
        title="No data yet"
      />
    ),
    'empty-state': () => (
      <>
        <EmptyState
          variant="dashed"
          icon={<FolderOpen />}
          title="No projects yet"
          description="Projects hold your frames, themes and agent sessions. Start from a theme or describe a screen."
          actions={
            <>
              <Button size="sm" iconStart={<Plus />}>
                New project
              </Button>
              <Button variant="soft" size="sm" iconStart={<WandSparkles />}>
                Describe a screen
              </Button>
            </>
          }
        />
        <EmptyState
          size="sm"
          variant="dashed"
          icon={<SearchX />}
          title="No tokens match “brnd”"
          description="Check the spelling or clear the filter."
          actions={
            <Button variant="soft" size="xs">
              Clear filter
            </Button>
          }
        />
      </>
    ),
    // Media in place of the icon (three icons) and three action objects on the ladder: ink, secondary, quiet.
    'empty-state-media': () => (
      <EmptyState
        variant="dashed"
        media={
          <>
            <Frame />
            <Shapes />
            <FileImage />
          </>
        }
        title="No frames on this page"
        description="Add a frame, import a design, or start from a template."
        actions={[
          { label: 'New frame', icon: <Plus /> },
          { label: 'Import', icon: <Upload /> },
          { label: 'Browse templates', icon: <LayoutTemplate /> },
        ]}
      />
    ),
    // A canvas prompt: the same region with the dashed outline and the bare icon, no orb or serif.
    'canvas-empty-empty-canvas': () => (
      <EmptyState
        variant="dashed"
        icon={<PenTool />}
        title="What are we designing today?"
        description="Describe a screen, paste a reference, or pick a theme to start from."
        actions={
          <>
            <Button variant="soft" size="sm" iconStart={<WandSparkles />}>
              Describe a screen
            </Button>
            <Button variant="soft" size="sm" iconStart={<SwatchBook />}>
              Browse themes
            </Button>
          </>
        }
      />
    ),
    // A canvas prompt with media in place of the icon and three action objects on the ladder.
    'canvas-empty-empty-canvas-media': () => (
      <EmptyState
        variant="dashed"
        media={
          <>
            <Frame />
            <PenTool />
            <LayoutTemplate />
          </>
        }
        title="Start from a frame"
        description="Draw a frame, drop an image, or let the agent lay out a first screen."
        actions={[
          { label: 'Describe a screen', icon: <WandSparkles /> },
          { label: 'Import image', icon: <ImagePlus /> },
          { label: 'Upload file', icon: <Upload /> },
        ]}
      />
    ),
    // The plain default at size sm (no outline): a toned icon, title, description and two actions.
    'empty-state-mixed': () => (
      <EmptyState
        size="sm"
        tone="info"
        icon={<Shapes />}
        title="Nothing on this layer yet"
        description="Ask the agent to fill it, or draw a frame."
        actions={[
          { label: 'Ask the agent', icon: <WandSparkles /> },
          { label: 'New frame', icon: <Frame /> },
        ]}
      />
    ),
  },
});
