import { Card } from '@caustic-ui/react';

export function Roles() {
  return (
    <div className="grid gap-dialog">
      <div className="flex gap-x-card p-cards" />
      <div className="px-fields py-blocks" />
      <div className="md:gap-popover" />
      <Card className="grid gap-cards p-card" />
      <div className="grid gap-fields p-dialog px-popover" />
      <div className="border-t pt-blocks pb-rows" />
      <div className="gap-y-rows py-card" />
    </div>
  );
}
