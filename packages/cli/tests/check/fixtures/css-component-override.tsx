import { Card, MenuItem, Table } from '@caustic-ui/react';

export const FLAT_TABLE = 'rounded-none [&_[data-slot=table-cell]]:text-body [&_[data-slot=table-cell]:last-child]:pe-0';

export function Reaches() {
  return (
    <>
      <Table className={FLAT_TABLE} />
      <MenuItem className="[&>[data-slot=menu-icon]]:mt-2 hover:[&>[data-slot=menu-icon]_svg]:size-14">Two lines</MenuItem>
      <Card className="*:data-[slot=card-header]:items-start [&_.cs-caption]:uppercase">a</Card>
    </>
  );
}

export function Passes() {
  document.querySelector('[data-slot=table-cell]');
  return (
    <>
      <div className="[&_[data-slot=convo-meta]]:gap-8 [&>p]:truncate">the slot and the text of the app</div>
      <div className="[[data-slot=side-panel]_&]:hidden has-[[data-slot=badge]]:gap-8 [&:has([data-slot=badge])]:gap-8">styles itself</div>
      <div className="[&_[data-slot=table-cell]]:[--row-meta:none] [&_[data-slot=table]]:[-webkit-app-region:drag]">no look</div>
    </>
  );
}
