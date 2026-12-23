import { File, Folder, FolderOpen } from '../../icons/index.ts';
import { defineFixture, revealOnOf, type Fixture } from '../../lib/fixture.ts';
import { Tree, TreeItem } from './tree.tsx';

// A changed-files tree: folders carry a count, files the added and removed lines and a status letter.
// revealOn goes to the closed assets branch.
function Files({ revealOn, ...props }: Record<string, unknown>) {
  return (
    <Tree
      aria-label="Changed files"
      defaultExpanded={['src', 'src/components', 'docs']}
      defaultValue="src/components/button.tsx"
      {...props}
    >
      <TreeItem
        value="src"
        label="src"
        icon={<Folder />}
        openIcon={<FolderOpen />}
        end={<span>4</span>}
      >
        <TreeItem
          value="src/components"
          label="components"
          icon={<Folder />}
          openIcon={<FolderOpen />}
          end={<span>3</span>}
        >
          <TreeItem
            value="src/components/button.tsx"
            label="button.tsx"
            icon={<File />}
            end={
              <>
                <span>+24</span>
                <span>−3</span>
                <span>M</span>
              </>
            }
          />
          <TreeItem
            value="src/components/card.tsx"
            label="card.tsx"
            icon={<File />}
            end={
              <>
                <span>+118</span>
                <span>A</span>
              </>
            }
          />
          <TreeItem
            value="src/components/legacy-panel.tsx"
            label="legacy-panel.tsx"
            icon={<File />}
            muted
            end={
              <>
                <span>−77</span>
                <span>D</span>
              </>
            }
          />
        </TreeItem>
        <TreeItem
          value="src/index.ts"
          label="index.ts"
          icon={<File />}
          end={
            <>
              <span>+2</span>
              <span>M</span>
            </>
          }
        />
      </TreeItem>
      <TreeItem
        value="docs"
        label="docs"
        icon={<Folder />}
        openIcon={<FolderOpen />}
        end={<span>1</span>}
      >
        <TreeItem
          value="docs/guide.md"
          label="guide.md"
          icon={<File />}
          end={
            <>
              <span>+12</span>
              <span>−3</span>
              <span>M</span>
            </>
          }
        />
      </TreeItem>
      <TreeItem
        value="assets"
        label="assets"
        revealOn={revealOnOf(revealOn)}
        icon={<Folder />}
        openIcon={<FolderOpen />}
        end={<span>2</span>}
      >
        <TreeItem value="assets/logo.svg" label="logo.svg" icon={<File />} />
        <TreeItem value="assets/mark.svg" label="mark.svg" icon={<File />} />
      </TreeItem>
      <TreeItem
        value="README.md"
        label="README.md"
        icon={<File />}
        end={
          <>
            <span>+2</span>
            <span>−2</span>
            <span>R</span>
          </>
        }
      />
    </Tree>
  );
}

// Branch states: children loading, a branch with no children, a disabled row and a long name.
function States(props: Record<string, unknown>) {
  return (
    <Tree
      aria-label="Project"
      defaultExpanded={['generated', 'empty']}
      loadingLabel="Loading"
      emptyLabel="Empty"
      {...props}
    >
      <TreeItem
        value="generated"
        label="generated"
        icon={<Folder />}
        openIcon={<FolderOpen />}
        loading
      />
      <TreeItem
        value="empty"
        label="empty-folder"
        icon={<Folder />}
        openIcon={<FolderOpen />}
        branch
      />
      <TreeItem value="locked" label="locked.lock" icon={<File />} disabled />
      <TreeItem
        value="long"
        label="an-extremely-long-file-name-that-does-not-fit-the-row.tsx"
        icon={<File />}
        end={
          <>
            <span>+1902</span>
            <span>−473</span>
            <span>M</span>
          </>
        }
      />
    </Tree>
  );
}

export const fixture: Fixture = defineFixture({
  id: 'tree',
  render: (props) => (
    <div className="w-320">
      <Files {...props} />
    </div>
  ),
  examples: {
    tree: () => <Files />,
    'tree-guides': () => <Files guides />,
    'tree-small': () => <Files size="sm" guides />,
    'tree-states': () => <States />,
  },
});
