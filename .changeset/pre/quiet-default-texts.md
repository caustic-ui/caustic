---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

**Breaking: components write no English text of their own, except on buttons.** Where a text carried meaning, an icon or a number stays. Screen readers still get an English name.

| Component | Before | Now, until you give the text |
|---|---|---|
| `Tree` `loadingLabel` | Loading | the busy mark |
| `Tree` `emptyLabel` | Empty | no line |
| `Thinking` `label` | Thinking | the moving orb, or the chevron |
| `BranchGraphFold` `label` | 31 commits folded | a fold icon and 31 |
| `BranchGraphLane` `forkLabel`, `mergeLabel` | Forked from main 3c9e1f2 | an icon and main 3c9e1f2 |
| `Table` `summary` | 3 of 12 selected | 3 / 12 |
| `AgentRequest` `lead` | Proposal: | the title |
| `FileUpload` `label` | Drop files or browse | browse |
| `DatePicker` `placeholder` | Select a date | the calendar icon |
| `DatePicker` `formatRangeLength` | 7 days | nothing |
| `OverflowCluster` `popoverLabel` | More items | no heading |
| `AppShell` `mobileNavTitle` | Navigation | no title |

Texts on buttons stay, such as "Accept", "Allow once" and "browse": without them nothing says what a press does.

New props set the hidden texts: `statusLabel` on `Thinking`, `labels` on `BranchGraph` (`folded`, `forkedFrom`, `mergedInto`) and `selectedLabel` on `Table`. An empty `DatePicker` without a placeholder takes its hidden name from `panelLabel`, so that name is now "Choose dates" or "Choose a date".

**What to change in your code.** To bring a text back, give it:

```tsx
<Tree loadingLabel="Loading" emptyLabel="Empty" />
<Thinking label="Thinking" />
<BranchGraphFold count={31} label="31 commits folded" />
<BranchGraphLane
  id="menu"
  name="feat/menu"
  forkFrom="3c9e1f2"
  forkLabel="Forked from main 3c9e1f2"
  mergedInto="9f2a1c0"
  mergeLabel="Merged into main 9f2a1c0"
/>
<Table selectable selectedKeys={keys} summary={`${keys.length} of ${rows.length} selected`} />
<AgentRequest lead="Proposal" title="Add saved cards" />
<FileUpload label="Drop files or" />
<DatePicker
  placeholder="Select a date"
  formatRangeLength={(days) => (days === 1 ? '1 day' : `${days} days`)}
/>
<OverflowCluster items={tags} popoverLabel="More items" />
<AppShell mobileNavTitle="Navigation" />
```
