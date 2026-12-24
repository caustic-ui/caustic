import { Button } from '@caustic-ui/react';

export function Icons() {
  return (
    <div>
      <Button>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M0 0h16v16z" /></svg>
        Save
      </Button>
      <svg width="24" height="24">
        <svg x="4"><circle cx="2" cy="2" r="2" /></svg>
      </svg>
      {/* caustic-disable-next-line inline-svg: empty-state illustration, decorative */}
      <svg viewBox="0 0 320 200" aria-hidden="true"><rect width="320" height="200" /></svg>
    </div>
  );
}
