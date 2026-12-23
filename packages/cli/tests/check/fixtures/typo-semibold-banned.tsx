import { Button, Card } from '@caustic-ui/react';

export function Weights() {
  return (
    <Card>
      <h2 className="text-title-sm font-semibold text-text">Heading</h2>
      <span className="text-body hover:font-semibold">Hover</span>
      <p className="text-body font-normal text-text-secondary">Regular</p>
      <span className="text-body font-medium text-text">Medium</span>
      <p className="text-body text-text-secondary">
        Saved to <strong className="font-emphasis text-text">Drafts</strong>.
      </p>
      <h3 className="text-title text-balance font-emphasis">Heading role</h3>
      <label className="text-body font-emphasis">Label</label>
      <Button className="font-emphasis">Save</Button>
      {/* caustic-disable-next-line typo-semibold-banned: this face has no visible step from 400 to 500 */}
      <h4 className="text-title-sm text-balance font-emphasis">Recorded reason</h4>
    </Card>
  );
}
