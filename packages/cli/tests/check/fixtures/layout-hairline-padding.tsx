import { Card } from '@caustic-ui/react';

const PANE = 'flex min-h-0 flex-1 flex-col border-t bg-bg';
const FOOT = { sm: 'px-12 py-8', md: 'px-16' } as const;

export function Caught({ size }: { size: 'sm' | 'md' }) {
  const shared = 'border-t border-border-subtle';
  return (
    <Card>
      <div className="border-t border-border-subtle">against the line</div>
      <div className={shared}>once for the const</div>
      <div className={shared}>and not again here</div>
      <footer className={`border-t ${FOOT.md}`}>a part it states without a top padding</footer>
      <div className="h-40 border-t">a fixed height that does not centre</div>
      <div className="border-t border-b">two lines and no side</div>
    </Card>
  );
}

export function Passes({ size, foot }: { size: 'sm' | 'md'; foot: string }) {
  return (
    <Card>
      <table><tbody><tr className="border-t"><td className="py-8">the cell pads</td></tr></tbody></table>
      <div className="flex h-40 items-center border-t">the height centres it</div>
      <div className="border-s border-t">the outline of a panel</div>
      <div className={PANE}>a pane that scrolls</div>
      <footer className={`border-t ${foot}`}>padding from another file</footer>
      <footer className={`border-t ${FOOT[size]} pt-12`}>padded</footer>
    </Card>
  );
}
